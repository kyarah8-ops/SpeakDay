import dotenv from "dotenv";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "15mb" }));

function getSanitizedApiKey(): string {
  const apiKey = (process.env.GEMINI_API_KEY ?? "")
    .trim()
    .replace(/^["']|["']$/g, "");
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    throw new Error(
      "No se encontró la clave GEMINI_API_KEY. Verifica la configuración en Settings > Secrets."
    );
  }
  return apiKey;
}

function getAIClient(apiVersion?: "v1beta" | "v1"): GoogleGenAI {
  const apiKey = getSanitizedApiKey();
  return new GoogleGenAI({
    apiKey,
    ...(apiVersion ? { apiVersion } : {}),
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function isTransientError(err: unknown): boolean {
  const raw = err instanceof Error ? err.message : String(err ?? "");
  return /503|UNAVAILABLE|high demand|overloaded|429|RESOURCE_EXHAUSTED|500|INTERNAL|ETIMEDOUT|ECONNRESET|fetch failed/i.test(
    raw
  );
}

function formatGeminiError(err: unknown, fallbackEs: string): {
  status: number;
  message: string;
} {
  const raw = err instanceof Error ? err.message : String(err ?? "");

  if (/GEMINI_API_KEY/i.test(raw)) {
    return { status: 500, message: raw };
  }
  if (/API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      status: 403,
      message:
        "Tu clave GEMINI_API_KEY no tiene permisos o es inválida. Verifícala en las variables de entorno del servidor.",
    };
  }
  if (/503|UNAVAILABLE|high demand|overloaded/i.test(raw)) {
    return {
      status: 503,
      message:
        "El servicio de voz e inteligencia artificial tiene alta demanda en este instante. Intenta de nuevo en unos segundos.",
    };
  }
  if (/429|RESOURCE_EXHAUSTED|quota/i.test(raw)) {
    return {
      status: 429,
      message:
        "Se alcanzó temporalmente el límite de consultas por minuto de tu API key. Espera unos segundos y vuelve a intentar.",
    };
  }

  return { status: 500, message: fallbackEs };
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

type GenerateContentParams = Parameters<GoogleGenAI["models"]["generateContent"]>[0];

async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: GenerateContentParams,
  fallbackModels: string[] = []
) {
  const modelsToTry = [params.model, ...fallbackModels];
  let lastError: unknown;

  for (let mIdx = 0; mIdx < modelsToTry.length; mIdx++) {
    const model = modelsToTry[mIdx];
    const maxAttempts = mIdx === 0 ? 2 : 1;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await ai.models.generateContent({
          ...params,
          model,
        });
      } catch (err) {
        lastError = err;
        if (!isTransientError(err)) {
          throw err;
        }
        const hasMoreRetries =
          attempt < maxAttempts || mIdx < modelsToTry.length - 1;
        if (hasMoreRetries) {
          await sleep(attempt === 1 ? 650 : 1400);
        }
      }
    }
  }

  throw lastError;
}

// Simple in-memory cache for TTS audio clips (max 120 entries)
const ttsCache = new Map<string, string>();

app.post("/api/tts", async (req, res) => {
  try {
    const { text, speed = "normal", voice = "Kore" } = req.body as {
      text?: string;
      speed?: "normal" | "slow";
      voice?: "Kore" | "Puck" | "Zephyr";
    };

    if (!text || typeof text !== "string" || text.trim().length === 0) {
      res.status(400).json({ error: "Se requiere texto en inglés para generar audio." });
      return;
    }

    const cleanText = text.trim().slice(0, 400);
    const validVoice = ["Kore", "Puck", "Zephyr"].includes(voice) ? voice : "Kore";
    const cacheKey = `${validVoice}:${speed}:${cleanText}`;

    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: "audio/wav", cached: true });
      return;
    }

    const ai = getAIClient("v1beta");
    const styleInstruction =
      speed === "slow"
        ? "Clear, warm, slightly slower and well-articulated American English for a language learner"
        : "Natural, warm, conversational everyday American English";

    const response = await generateContentWithRetry(
      ai,
      {
        model: "gemini-3.8-flash-lite-tts",
        contents: [
          {
            role: "user",
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: styleInstruction,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: validVoice },
            },
          },
        },
      },
      ["gemini-3.8-flash-tts"]
    );

    const inlineAudio =
      response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
    const base64Audio = inlineAudio?.data;
    const mimeType = inlineAudio?.mimeType || "audio/wav";

    if (!base64Audio) {
      res.status(502).json({
        error: "No se pudo generar el audio de voz nativa en este momento.",
      });
      return;
    }

    if (ttsCache.size >= 120) {
      const firstKey = ttsCache.keys().next().value;
      if (firstKey) ttsCache.delete(firstKey);
    }
    ttsCache.set(cacheKey, base64Audio);

    res.json({ audioBase64: base64Audio, mimeType, cached: false });
  } catch (err: unknown) {
    console.error("TTS error:", err);
    const { status, message } = formatGeminiError(
      err,
      "Error al generar audio nativo."
    );
    res.status(status).json({ error: message });
  }
});

app.post("/api/evaluate-pronunciation", async (req, res) => {
  try {
    const {
      audioBase64,
      mimeType,
      targetPhrase,
      phoneticGuide,
      studentLevel = "A2",
    } = req.body as {
      audioBase64?: string;
      mimeType?: string;
      targetPhrase?: string;
      phoneticGuide?: string;
      studentLevel?: string;
    };

    if (!audioBase64 || !targetPhrase) {
      res.status(400).json({
        error: "Falta el audio grabado o la frase objetivo para evaluar.",
      });
      return;
    }

    const ai = getAIClient();

    const prompt = `You are a private 1-on-1 English pronunciation tutor teaching an adult Spanish-speaking student (current level: ${studentLevel}).
Listen carefully to the student's audio recording attempting to say this everyday English phrase:
Target phrase: "${targetPhrase}"
Phonetic focus guide: "${phoneticGuide || ""}"

Evaluate their actual spoken audio with the clarity and respect appropriate for an adult learner:
1. Transcribe accurately what you actually hear in the recording (if silence or unintelligible noise, state that clearly).
2. Score overall pronunciation clarity & accuracy from 0 to 100.
3. Classify status: "excellent" (85-100), "good" (65-84), or "needs_practice" (0-64).
4. Break down each word in the target phrase in exact order with matched (true/false) and a concise Spanish phonetic tip if a word needs adjustment (or empty string if pronounced clearly).
5. Give concise, practical private-tutor coaching in Spanish (max 2 clear sentences, using respectful adult 'tú' tone) explaining rhythm, word stress, linking, or specific articulatory placement.
6. Give a short 4-8 word Spanish label for the key sound to focus on next.`;

    const response = await generateContentWithRetry(
      ai,
      {
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: mimeType || "audio/webm",
                data: audioBase64,
              },
            },
            { text: prompt },
          ],
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: { type: Type.STRING },
              accuracy: { type: Type.INTEGER },
              status: {
                type: Type.STRING,
                enum: ["excellent", "good", "needs_practice"],
              },
              wordScores: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    word: { type: Type.STRING },
                    matched: { type: Type.BOOLEAN },
                    tip: { type: Type.STRING },
                  },
                  required: ["word", "matched", "tip"],
                },
              },
              feedbackEs: { type: Type.STRING },
              soundFocus: { type: Type.STRING },
            },
            required: [
              "transcript",
              "accuracy",
              "status",
              "wordScores",
              "feedbackEs",
              "soundFocus",
            ],
          },
        },
      },
      ["gemini-3.1-flash-lite"]
    );

    const rawText = (response.text ?? "{}").trim();
    const parsed = JSON.parse(rawText);
    res.json(parsed);
  } catch (err: unknown) {
    console.error("Evaluate pronunciation error:", err);
    const { status, message } = formatGeminiError(
      err,
      "No se pudo analizar tu grabación de voz."
    );
    res.status(status).json({ error: message });
  }
});

app.post("/api/tutor-session", async (req, res) => {
  try {
    const {
      mode = "comprehensive",
      studentLevel = "A2",
      history = [],
      audioBase64,
      mimeType,
      userText,
      expectedPromptEn,
      expectedPromptEs,
    } = req.body as {
      mode?: "comprehensive" | "translation" | "conversation";
      studentLevel?: string;
      history?: Array<{ role: "tutor" | "student"; text: string }>;
      audioBase64?: string;
      mimeType?: string;
      userText?: string;
      expectedPromptEn?: string;
      expectedPromptEs?: string;
    };

    if (!audioBase64 && (!userText || !userText.trim())) {
      res.status(400).json({
        error: "Envía tu voz o escribe algo para que la profesora pueda escucharte y corregirte.",
      });
      return;
    }

    const ai = getAIClient();

    const historySummary = (history || [])
      .slice(-6)
      .map((m) => `${m.role === "tutor" ? "Teacher Claire" : "Student"}: ${m.text}`)
      .join("\n");

    const modeInstruction =
      mode === "translation"
        ? "Focus strongly on Spanish-to-English translation accuracy. If the student spoke in Spanish or translated the Spanish prompt into English, evaluate how accurately and naturally they conveyed the meaning in adult English, catching false friends, preposition errors, and literal Spanish phrasing."
        : mode === "conversation"
        ? "Run a natural 1-on-1 adult spoken English conversation while actively listening for any translation slips (Spanglish/literal phrasing) AND pronunciation mistakes, giving warm concise corrections before advancing the dialogue."
        : "Act as a live private English teacher conducting a balanced speaking class: listen carefully to the student's spoken or written attempt, correct BOTH their translation/meaning accuracy and their English pronunciation, then naturally speak your response and guide the next short exercise.";

    const promptText = `You are Claire, a warm, experienced private English teacher leading a live 1-on-1 spoken class for an adult Spanish-speaking student (CEFR level: ${studentLevel}).
Class focus: ${mode}
Instructions: ${modeInstruction}

${expectedPromptEn ? `Current class target/question in English: "${expectedPromptEn}"` : ""}
${expectedPromptEs ? `Spanish meaning / prompt given to student: "${expectedPromptEs}"` : ""}

Recent class transcript:
${historySummary || "(Opening of live class)"}

${
  audioBase64
    ? "The student just spoke into the microphone (attached audio). They may have spoken in English, Spanish, or a mix. First transcribe accurately what you hear in userTranscript."
    : `The student typed: "${userText}". Use that exact text as userTranscript.`
}

Return a JSON object with:
1. userTranscript: Exact transcription of what the student said or typed.
2. teacherSpokenScript: Natural, conversational 1-3 sentence spoken response from Teacher Claire to be read aloud via TTS. Speak primarily in warm clear Spanish when explaining a correction, seamlessly inserting the key English phrase naturally, and end with your next short English prompt or question so the live class keeps flowing! Keep it under 45 words total so spoken playback feels crisp and live.
3. teacherReplyEs: Concise written explanation in Spanish (1-2 sentences) summarizing your main advice for the whiteboard.
4. translationCorrection:
   - hasIssue: boolean (true if there is a translation mistake, Spanglish/literal phrasing, wrong register, or if they spoke in Spanish and need the English translation).
   - statusLabelEs: short label like "Traducción natural" or "Ajuste de traducción" or "En inglés se dice así".
   - userMeaningOrAttempt: what the student meant or attempted.
   - naturalEnglish: the most natural, authentic adult English sentence for level ${studentLevel}.
   - naturalSpanish: accurate Spanish meaning of naturalEnglish.
   - explanationEs: 1-2 crisp sentences in Spanish explaining the translation nuance, false friend, or better word choice.
5. pronunciationCorrection:
   - evaluatedFromAudio: boolean (${audioBase64 ? "true" : "false"}).
   - accuracy: integer 0-100 (evaluate actual spoken English clarity if audio was provided; if the student spoke only Spanish or typed text, set to 0 and explain in articulatoryTipEs).
   - status: "excellent" (85-100), "good" (65-84), or "needs_practice" (0-64).
   - phoneticIpa: IPA transcription of naturalEnglish.
   - wordScores: array breaking down EVERY word of naturalEnglish (or the student's English words if practicing freely) in order: { word, matched: boolean, tip: brief Spanish tip if mispronounced or tricky, else "" }.
   - articulatoryTipEs: 1-2 clear Spanish sentences explaining mouth/tongue placement, linking, or stress for naturalEnglish (based on what you heard in audio, or key phonetic traps if text-only).
6. nextExercisePrompt:
   - promptEs: short Spanish cue for what the student should try next (e.g. "Ahora intenta responder en inglés:" or "Traduce y dilo en voz alta:").
   - promptEn: 1 short, natural everyday English question or model sentence for the next turn at level ${studentLevel}.
   - hintEs: short Spanish hint or starting words to help them respond.`;

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (audioBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "audio/webm",
          data: audioBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await generateContentWithRetry(
      ai,
      {
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              userTranscript: { type: Type.STRING },
              teacherSpokenScript: { type: Type.STRING },
              teacherReplyEs: { type: Type.STRING },
              translationCorrection: {
                type: Type.OBJECT,
                properties: {
                  hasIssue: { type: Type.BOOLEAN },
                  statusLabelEs: { type: Type.STRING },
                  userMeaningOrAttempt: { type: Type.STRING },
                  naturalEnglish: { type: Type.STRING },
                  naturalSpanish: { type: Type.STRING },
                  explanationEs: { type: Type.STRING },
                },
                required: [
                  "hasIssue",
                  "statusLabelEs",
                  "userMeaningOrAttempt",
                  "naturalEnglish",
                  "naturalSpanish",
                  "explanationEs",
                ],
              },
              pronunciationCorrection: {
                type: Type.OBJECT,
                properties: {
                  evaluatedFromAudio: { type: Type.BOOLEAN },
                  accuracy: { type: Type.INTEGER },
                  status: {
                    type: Type.STRING,
                    enum: ["excellent", "good", "needs_practice"],
                  },
                  phoneticIpa: { type: Type.STRING },
                  wordScores: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        word: { type: Type.STRING },
                        matched: { type: Type.BOOLEAN },
                        tip: { type: Type.STRING },
                      },
                      required: ["word", "matched", "tip"],
                    },
                  },
                  articulatoryTipEs: { type: Type.STRING },
                },
                required: [
                  "evaluatedFromAudio",
                  "accuracy",
                  "status",
                  "phoneticIpa",
                  "wordScores",
                  "articulatoryTipEs",
                ],
              },
              nextExercisePrompt: {
                type: Type.OBJECT,
                properties: {
                  promptEs: { type: Type.STRING },
                  promptEn: { type: Type.STRING },
                  hintEs: { type: Type.STRING },
                },
                required: ["promptEs", "promptEn", "hintEs"],
              },
            },
            required: [
              "userTranscript",
              "teacherSpokenScript",
              "teacherReplyEs",
              "translationCorrection",
              "pronunciationCorrection",
              "nextExercisePrompt",
            ],
          },
        },
      },
      ["gemini-3.1-flash-lite"]
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json(parsed);
  } catch (err: unknown) {
    console.error("Tutor session error:", err);
    const { status, message } = formatGeminiError(
      err,
      "No se pudo conectar con tu profesora privada."
    );
    res.status(status).json({ error: message });
  }
});

app.post("/api/conversation-turn", async (req, res) => {
  try {
    const {
      scenarioTitle,
      partnerRole,
      history,
      audioBase64,
      mimeType,
      userText,
    } = req.body as {
      scenarioTitle: string;
      partnerRole: string;
      history: Array<{ speaker: "partner" | "user"; text: string }>;
      audioBase64?: string;
      mimeType?: string;
      userText?: string;
    };

    if (!audioBase64 && !userText) {
      res.status(400).json({ error: "Envía tu voz o un mensaje para continuar." });
      return;
    }

    const ai = getAIClient();

    const historyLines = (history || [])
      .map((m) => `${m.speaker === "partner" ? partnerRole : "Learner"}: ${m.text}`)
      .join("\n");

    const promptText = `You are playing the role of "${partnerRole}" in a short, everyday English speaking practice scenario: "${scenarioTitle}".
Conversation so far:
${historyLines}

${
  audioBase64
    ? "The learner just responded with the attached audio clip. First transcribe their spoken English accurately in userTranscript."
    : `The learner responded: "${userText}". Copy that as userTranscript.`
}

Respond naturally as "${partnerRole}" in 1-2 short, realistic everyday English sentences (replyEn) that keep the conversation flowing naturally (and gently wrap up if 4+ turns have passed).
Also provide:
- replyEs: accurate Spanish translation of replyEn.
- tipEs: 1 concise sentence in Spanish giving constructive feedback on how natural the learner's response sounded or a quick pronunciation/phrasing tip.
- naturalAlternativeEn: a slightly more idiomatic everyday English alternative to what the learner said (or empty string if their response was already very natural).
- suggestedNextReplies: 2 short natural English phrases the learner could say next in this situation.`;

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];

    if (audioBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "audio/webm",
          data: audioBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await generateContentWithRetry(
      ai,
      {
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              userTranscript: { type: Type.STRING },
              replyEn: { type: Type.STRING },
              replyEs: { type: Type.STRING },
              tipEs: { type: Type.STRING },
              naturalAlternativeEn: { type: Type.STRING },
              suggestedNextReplies: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "userTranscript",
              "replyEn",
              "replyEs",
              "tipEs",
              "naturalAlternativeEn",
              "suggestedNextReplies",
            ],
          },
        },
      },
      ["gemini-3.1-flash-lite"]
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json(parsed);
  } catch (err: unknown) {
    console.error("Conversation turn error:", err);
    const { status, message } = formatGeminiError(
      err,
      "No se pudo procesar tu turno de conversación."
    );
    res.status(status).json({ error: message });
  }
});

app.post("/api/dictionary", async (req, res) => {
  try {
    const { query } = req.body as { query?: string };
    if (!query || typeof query !== "string" || query.trim().length === 0) {
      res.status(400).json({
        error: "Escribe una palabra o phrasal verb en inglés o español para buscar.",
      });
      return;
    }

    const cleanQuery = query.trim().slice(0, 120);
    const ai = getAIClient();

    const prompt = `You are an expert bilingual English-Spanish dictionary editor for adult Spanish-speaking learners.
Look up the user's query: "${cleanQuery}" (it may be in English or in Spanish, a single word, a phrasal verb, or a common everyday expression).
If the query is in Spanish, give the most natural everyday American English equivalent as headwordEn and translate/explain clearly.
Return a crisp, accurate JSON dictionary entry:
- headwordEn: canonical English word, phrasal verb, or expression.
- partOfSpeech: grammatical category in Spanish (e.g. "verbo frasal", "verbo", "sustantivo", "adjetivo", "expresión").
- ipa: accurate American English IPA transcription.
- spanishApprox: phonetic approximation readable by a Spanish speaker (e.g. "fí-guior aut").
- translationsEs: array of 1 to 3 clear Spanish meanings ordered by everyday frequency.
- usageNoteEs: 1-2 practical sentences in Spanish for adults explaining register, separable/inseparable rules (if phrasal verb), or how natives actually use it.
- falseFriendWarningEs: brief Spanish warning ONLY if there is a classic Spanglish/false-friend trap (otherwise empty string "").
- examples: array of 2 realistic adult everyday English sentences with natural Spanish translations ({ en, es }).
- relatedPhrasalVerbs: array of up to 3 related everyday English phrasal verbs or collocations (empty array if none).`;

    const response = await generateContentWithRetry(
      ai,
      {
        model: "gemini-4-hydrogen",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headwordEn: { type: Type.STRING },
              partOfSpeech: { type: Type.STRING },
              ipa: { type: Type.STRING },
              spanishApprox: { type: Type.STRING },
              translationsEs: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              usageNoteEs: { type: Type.STRING },
              falseFriendWarningEs: { type: Type.STRING },
              examples: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    en: { type: Type.STRING },
                    es: { type: Type.STRING },
                  },
                  required: ["en", "es"],
                },
              },
              relatedPhrasalVerbs: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              "headwordEn",
              "partOfSpeech",
              "ipa",
              "spanishApprox",
              "translationsEs",
              "usageNoteEs",
              "falseFriendWarningEs",
              "examples",
              "relatedPhrasalVerbs",
            ],
          },
        },
      },
      ["gemini-3.1-flash-lite"]
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json({
      id: `ai-${cleanQuery.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`,
      ...parsed,
    });
  } catch (err: unknown) {
    console.error("Dictionary lookup error:", err);
    const { status, message } = formatGeminiError(
      err,
      "No se pudo consultar el diccionario en este momento."
    );
    res.status(status).json({ error: message });
  }
});

app.post("/api/evaluate-exam-response", async (req, res) => {
  try {
    const {
      month = 1,
      level = "A1",
      situationEs,
      targetMeaningEs,
      sampleAnswerEn,
      audioBase64,
      mimeType,
      userText,
    } = req.body as {
      month?: number;
      level?: string;
      situationEs?: string;
      targetMeaningEs?: string;
      sampleAnswerEn?: string;
      audioBase64?: string;
      mimeType?: string;
      userText?: string;
    };

    if (!audioBase64 && (!userText || !userText.trim())) {
      res.status(400).json({
        error: "Graba tu respuesta en voz alta o escríbela en inglés para calificar este punto.",
      });
      return;
    }

    const ai = getAIClient();
    const promptText = `You are grading the practical speaking/translation question of the Month ${month} Exam (CEFR Level ${level}) for an adult Spanish-speaking student.
Situation given to student: "${situationEs || ""}"
Target meaning to convey in English: "${targetMeaningEs || ""}"
Reference natural English answer: "${sampleAnswerEn || ""}"

${
  audioBase64
    ? "The student answered by voice (attached audio). Transcribe what they actually said in English and grade BOTH meaning accuracy and spoken clarity."
    : `The student answered in writing: "${userText}". Grade grammar, naturalness, and meaning accuracy.`
}

Be fair yet rigorous (passing bar is 70/100):
- Give 80-100 if the English communicates the situation clearly, naturally, and intelligibly for level ${level}.
- Give 70-79 if understandable with minor grammar/pronunciation slips.
- Give 0-69 if incorrect, mostly Spanish, missing key meaning, or too unclear to pass.

Return JSON:
- transcript: exact transcription of student attempt
- score: integer 0-100
- passedQuestion: boolean (score >= 70)
- feedbackEs: 1-2 crisp sentences in Spanish explaining why they passed or what failed
- idealAnswerEn: natural adult English model answer`;

    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [];
    if (audioBase64) {
      parts.push({
        inlineData: {
          mimeType: mimeType || "audio/webm",
          data: audioBase64,
        },
      });
    }
    parts.push({ text: promptText });

    const response = await generateContentWithRetry(
      ai,
      {
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transcript: { type: Type.STRING },
              score: { type: Type.INTEGER },
              passedQuestion: { type: Type.BOOLEAN },
              feedbackEs: { type: Type.STRING },
              idealAnswerEn: { type: Type.STRING },
            },
            required: [
              "transcript",
              "score",
              "passedQuestion",
              "feedbackEs",
              "idealAnswerEn",
            ],
          },
        },
      },
      ["gemini-3.1-flash-lite"]
    );

    const parsed = JSON.parse((response.text ?? "{}").trim());
    res.json(parsed);
  } catch (err: unknown) {
    console.error("Exam response evaluation error:", err);
    const { status, message } = formatGeminiError(
      err,
      "No se pudo calificar la respuesta práctica del examen."
    );
    res.status(status).json({ error: message });
  }
});

async function startServer() {
  const PORT = Number(process.env.PORT) || 3000;

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`SpeakDay server listening on http://localhost:${PORT}`);
  });
}

startServer();
