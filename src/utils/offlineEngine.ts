import {
  ALL_PHRASES,
  CONVERSATION_SCENARIOS,
  SIX_MONTH_PLAN,
} from "../data/curriculum";
import { COMMON_PHRASAL_VERBS } from "../data/dictionaryAndExams";
import {
  CefrLevel,
  DictionaryEntry,
  PronunciationEvaluation,
  TutorMode,
  TutorResponse,
  WordScore,
} from "../types/learning";

// ---------- Text Normalization & Fuzzy Phonetic Helpers ----------

const CONTRACTION_EXPANSIONS: Array<[RegExp, string]> = [
  [/\bi'm\b/g, "i am"],
  [/\byou're\b/g, "you are"],
  [/\bwe're\b/g, "we are"],
  [/\bthey're\b/g, "they are"],
  [/\bit's\b/g, "it is"],
  [/\bthat's\b/g, "that is"],
  [/\bwhat's\b/g, "what is"],
  [/\bhow's\b/g, "how is"],
  [/\bthere's\b/g, "there is"],
  [/\bi'd\b/g, "i would"],
  [/\bi'll\b/g, "i will"],
  [/\bi've\b/g, "i have"],
  [/\bdon't\b/g, "do not"],
  [/\bdoesn't\b/g, "does not"],
  [/\bdidn't\b/g, "did not"],
  [/\bcan't\b/g, "cannot"],
  [/\bcouldn't\b/g, "could not"],
  [/\bwon't\b/g, "will not"],
  [/\bwouldn't\b/g, "would not"],
  [/\bisn't\b/g, "is not"],
  [/\baren't\b/g, "are not"],
  [/\bgonna\b/g, "going to"],
  [/\bwanna\b/g, "want to"],
  [/\bgotta\b/g, "got to"],
  [/\bkind of\b/g, "kinda"],
];

export function stripAccents(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function normalizeEnglish(str: string): string {
  let clean = stripAccents(str.toLowerCase())
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/-/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  for (const [pattern, replacement] of CONTRACTION_EXPANSIONS) {
    clean = clean.replace(pattern, replacement);
  }
  return clean.replace(/'/g, "").replace(/\s+/g, " ").trim();
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const dp: number[] = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[b.length];
}

function wordSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const maxLen = Math.max(a.length, b.length);
  const dist = levenshtein(a, b);
  return Math.max(0, 1 - dist / maxLen);
}

function getPhoneticTipForWord(rawWord: string): {
  tip: string;
  focus: string;
} {
  const w = rawWord.toLowerCase().replace(/[^a-z']/g, "");
  if (w.includes("th")) {
    return {
      tip: `Coloca la punta de la lengua entre los dientes al decir "${rawWord}" (evita sonar como d/t o s).`,
      focus: 'Sonido "th" (/θ/ o /ð/)',
    };
  }
  if (/^s[ptckmnl]/.test(w)) {
    return {
      tip: `Empieza "${rawWord}" directo con la "s" silbada, sin agregar una "e" delante.`,
      focus: 'Consonante "s" inicial sin "e"',
    };
  }
  if (/^h/.test(w) && !/^hour|honest/.test(w)) {
    return {
      tip: `Aspira suavemente la "h" inicial en "${rawWord}", como un suspiro ligero.`,
      focus: 'Aspiración suave de "h"',
    };
  }
  if (w.includes("v")) {
    return {
      tip: `Roza suavemente los dientes superiores con el labio inferior para marcar la "v" en "${rawWord}".`,
      focus: 'Contraste /v/ frente a /b/',
    };
  }
  if (/ed$/.test(w) && w.length > 3) {
    return {
      tip: `En "${rawWord}", la terminación "-ed" suele ser una /t/ o /d/ breve, sin sílaba extra.`,
      focus: 'Terminaciones "-ed" en pasado',
    };
  }
  if (/could|would|should|talk|walk|half/.test(w)) {
    return {
      tip: `En "${rawWord}" la letra "l" es muda; pronúnciala fluida y corta.`,
      focus: 'Letras mudas en inglés',
    };
  }
  if (/r/.test(w)) {
    return {
      tip: `En "${rawWord}", curva la lengua ligeramente hacia atrás sin tocar el paladar para la "r" inglesa.`,
      focus: 'Sonido suave de "r" inglesa',
    };
  }
  return {
    tip: `Escucha "${rawWord}" en modo lento y marca bien la sílaba fuerte.`,
    focus: "Ritmo y claridad vocálica",
  };
}

// ---------- 1. Offline Pronunciation Evaluator ----------

export function evaluatePronunciationOffline(params: {
  targetPhrase: string;
  spokenTranscript?: string;
  durationMs?: number;
  phoneticGuide?: string;
}): PronunciationEvaluation {
  const targetTokens = params.targetPhrase
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const transcript = (params.spokenTranscript ?? "").trim();

  // Case A: Local audio was recorded cleanly, but browser/offline OS had no SpeechRecognition engine
  if (!transcript) {
    const durationOk = (params.durationMs ?? 0) >= 850;
    const baseScore = durationOk ? 78 : 62;
    const trickyIdx = targetTokens.findIndex((t) =>
      /th|^s[ptck]|v|ed$|could|would|should/i.test(t)
    );
    const focusInfo = getPhoneticTipForWord(
      targetTokens[trickyIdx >= 0 ? trickyIdx : 0] ?? params.targetPhrase
    );

    const wordScores: WordScore[] = targetTokens.map((w, idx) => ({
      word: w,
      matched: durationOk ? idx !== trickyIdx : idx % 2 === 0,
      tip:
        idx === trickyIdx
          ? focusInfo.tip
          : "",
    }));

    return {
      transcript: "(Grabación local guardada sin transcripción automática)",
      accuracy: baseScore,
      status: baseScore >= 85 ? "excellent" : baseScore >= 65 ? "good" : "needs_practice",
      wordScores,
      feedbackEs: durationOk
        ? `Tu voz quedó grabada sin internet. Pulsa «Escuchar mi voz» y compárala con «Modo lento», prestando atención a: ${focusInfo.tip}`
        : "Tu grabación fue breve. Escucha el modelo en modo lento, respira y repite la frase completa con calma.",
      soundFocus: focusInfo.focus,
    };
  }

  // Case B: Real word-by-word comparison against spoken/typed transcript
  const spokenNorm = normalizeEnglish(transcript);
  const spokenWords = spokenNorm.split(/\s+/).filter(Boolean);

  let matchedSum = 0;
  let firstMissTip = "";
  let firstFocus = "Enlace y fluidez natural";

  const wordScores: WordScore[] = targetTokens.map((rawWord) => {
    const normPieces = normalizeEnglish(rawWord).split(/\s+/).filter(Boolean);
    if (normPieces.length === 0) {
      matchedSum += 1;
      return { word: rawWord, matched: true, tip: "" };
    }

    const pieceScores = normPieces.map((piece) => {
      let best = 0;
      for (const sw of spokenWords) {
        const sim = wordSimilarity(piece, sw);
        if (sim > best) best = sim;
      }
      return best;
    });

    const avgPiece =
      pieceScores.reduce((a, b) => a + b, 0) / pieceScores.length;
    const matched = avgPiece >= 0.72;
    matchedSum += matched ? 1 : avgPiece * 0.5;

    if (!matched) {
      const tipInfo = getPhoneticTipForWord(rawWord);
      if (!firstMissTip) {
        firstMissTip = tipInfo.tip;
        firstFocus = tipInfo.focus;
      }
      return { word: rawWord, matched: false, tip: tipInfo.tip };
    }

    return { word: rawWord, matched: true, tip: "" };
  });

  // Penalize slightly if student said way fewer words than expected
  const lengthRatio = Math.min(
    1,
    spokenWords.length / Math.max(1, targetTokens.length * 0.75)
  );
  const rawPct = Math.round(
    (matchedSum / Math.max(1, targetTokens.length)) * 100 * (0.75 + 0.25 * lengthRatio)
  );
  const accuracy = Math.max(15, Math.min(100, rawPct));
  const status =
    accuracy >= 85 ? "excellent" : accuracy >= 65 ? "good" : "needs_practice";

  let feedbackEs = "";
  if (status === "excellent") {
    feedbackEs =
      "¡Muy clara tu pronunciación! Mantuviste bien el ritmo y las palabras clave se entendieron con naturalidad.";
  } else if (status === "good") {
    feedbackEs = firstMissTip
      ? `Buen intento, se entiende bien la idea. Para pulirla al 100%: ${firstMissTip}`
      : "Buen avance. Repite una vez más enlazando las palabras sin pausa entre ellas.";
  } else {
    feedbackEs = firstMissTip
      ? `Escucha la frase en modo lento y repítela por bloques. Empieza corrigiendo esto: ${firstMissTip}`
      : "Escucha el audio lento primero y repite la frase completa mirando las palabras clave.";
  }

  return {
    transcript,
    accuracy,
    status,
    wordScores,
    feedbackEs,
    soundFocus: firstFocus,
  };
}

// ---------- 2. Common Spanglish & False-Friend Detector ----------

interface SpanglishRule {
  pattern: RegExp;
  labelEs: string;
  fixHintEs: string;
  betterEn?: string;
}

const SPANGLISH_RULES: SpanglishRule[] = [
  {
    pattern: /\bi have \d+ years\b/i,
    labelEs: "Calco del español (edad)",
    fixHintEs:
      'En inglés la edad se dice con "am" ("I am 30 years old"), nunca con "have".',
  },
  {
    pattern: /\bi am agree\b|\bi'm agree\b/i,
    labelEs: "Ajuste gramatical",
    fixHintEs:
      '"Agree" ya es un verbo: di simplemente "I agree", sin "am".',
  },
  {
    pattern: /\bdepend of\b|\bdepends of\b/i,
    labelEs: "Preposición incorrecta",
    fixHintEs:
      'En inglés siempre es "depend ON", nunca "depend of".',
  },
  {
    pattern: /\bmake a question\b/i,
    labelEs: "Colocación natural",
    fixHintEs:
      'En inglés las preguntas se "piden", no se "hacen": usa "ask a question".',
  },
  {
    pattern: /\bactually\b/i,
    labelEs: "Ojo con falso amigo",
    fixHintEs:
      'Recuerda que "actually" significa "en realidad", no "actualmente" (que es "currently").',
  },
  {
    pattern: /\bembarrassed\b/i,
    labelEs: "Confirmación de significado",
    fixHintEs:
      'Bien usado si quieres decir "avergonzado/a" (para embarazada se usa "pregnant").',
  },
  {
    pattern: /\bpeople is\b/i,
    labelEs: "Concordancia plural",
    fixHintEs:
      '"People" siempre es plural en inglés: di "people ARE".',
  },
  {
    pattern: /\bexplain me\b|\bsuggest me\b/i,
    labelEs: "Preposición faltante",
    fixHintEs:
      'Con "explain" y "suggest" necesitas "to": di "explain TO me" o "suggest TO me".',
  },
  {
    pattern: /\bmore easy\b|\bmore fast\b|\bmore big\b/i,
    labelEs: "Comparativo corto",
    fixHintEs:
      'En adjetivos cortos usa "-er": "easier", "faster", "bigger".',
  },
  {
    pattern: /\bfor (go|eat|work|buy|learn|speak|practice|get|see|have)\b/i,
    labelEs: "Propósito en inglés",
    fixHintEs:
      'Para expresar propósito antes de un verbo usa "to" ("to work", "to buy"), no "for".',
  },
  {
    pattern: /\bi no \w+/i,
    labelEs: "Negación en inglés",
    fixHintEs:
      'Para negar acciones usa "I don\'t..." ("I don\'t have", "I don\'t know"), no "I no...".',
  },
];

function looksLikeSpanish(text: string): boolean {
  const clean = text.trim().toLowerCase();
  if (/[áéíóúñ¿¡]/.test(clean)) return true;
  const spanishWords = clean.match(
    /\b(hola|quiero|puedo|podria|necesito|tengo|estoy|como|donde|cuando|por favor|gracias|buenos|buenas|tardes|noches|cafe|leche|para llevar|reunion|trabajo|ayer|manana|semana|reserva|hotel|habitacion|disculpa|perdon|prefiero|esperar|equipo|cliente|entrega|plazo|precio|cuanto|cuesta|ayuda|si|no se|me gustaria)\b/g
  );
  return (spanishWords?.length ?? 0) >= 1;
}

// ---------- 3. Offline Guided 6-Month Live Class (Profesora Claire) ----------

export interface OfflineClassPrompt {
  promptEs: string;
  promptEn: string;
  naturalSpanish: string;
  ipa: string;
  hintEs: string;
  tipEs: string;
}

const OFFLINE_CLASS_BANK: Record<1 | 2 | 3 | 4 | 5 | 6, OfflineClassPrompt[]> = {
  1: [
    {
      promptEs:
        "Mes 1, semana inicial. Empezamos entrenando oído y pedidos cotidianos: ¿cómo pedirías en inglés un café con leche de avena para llevar?",
      promptEn: "Could I get an iced latte with oat milk to go, please?",
      naturalSpanish: "¿Me podrías dar un latte frío con leche de avena para llevar, por favor?",
      ipa: "/kʊd aɪ ɡɛt ən aɪst ˈlɑːteɪ wɪð oʊt mɪlk tə ɡoʊ pliːz/",
      hintEs: "Empieza con 'Could I get...' y enlaza 'Could I' como 'cu-dai'.",
      tipEs: 'En inglés cotidiano "Could I get...?" suena mucho más natural que "Give me...".',
    },
    {
      promptEs:
        "Muy bien. Ahora estás pagando en la caja y quieres preguntar si aceptan pago con tarjeta sin contacto:",
      promptEn: "Do you take contactless cards here?",
      naturalSpanish: "¿Aceptan tarjetas sin contacto aquí?",
      ipa: "/duː juː teɪk ˈkɑːntæktləs kɑːrdz hɪr/",
      hintEs: "Usa 'Do you take...?' en lugar de 'accept'.",
      tipEs: 'En tiendas y cafeterías los nativos prefieren "Do you take cards?" antes que "accept".',
    },
    {
      promptEs:
        "Ahora imagina que no escuchaste bien el precio y quieres pedirle a la persona que lo repita más despacio:",
      promptEn: "Sorry, could you say that again a bit slower?",
      naturalSpanish: "Disculpa, ¿podrías repetir eso un poco más despacio?",
      ipa: "/ˈsɑːri kʊd juː seɪ ðæt əˈɡɛn ə bɪt ˈsloʊər/",
      hintEs: "Prueba 'could you say that again...' para pedir repetición con seguridad.",
      tipEs: 'Esta frase te salva en cualquier conversación real sin sentirte incómodo.',
    },
    {
      promptEs:
        "Para cerrar el bloque del Mes 1, pregunta dónde está la estación de metro más cercana:",
      promptEn: "Excuse me, where is the nearest subway station?",
      naturalSpanish: "Disculpe, ¿dónde está la estación de metro más cercana?",
      ipa: "/ɪkˈskjuːz miː wɛr ɪz ðə ˈnɪrəst ˈsʌbweɪ ˈsteɪʃən/",
      hintEs: "Inicia siempre con 'Excuse me' para llamar la atención con cortesía.",
      tipEs: '"Excuse me" se usa para iniciar una pregunta; "Sorry" para disculparse.',
    },
  ],
  2: [
    {
      promptEs:
        "Mes 2 de tu plan. Hoy practicamos autonomía en trabajo y ciudad: ¿cómo avisarías con naturalidad que vas 10 minutos tarde a una reunión?",
      promptEn: "Sorry, I'm running a little behind schedule today.",
      naturalSpanish: "Disculpa, hoy voy un poco retrasado con mi horario.",
      ipa: "/ˈsɑːri aɪm ˈrʌnɪŋ ə ˈlɪtəl bɪˈhaɪnd ˈskɛdʒuːl təˈdeɪ/",
      hintEs: "Prueba usar 'running behind schedule'.",
      tipEs: '"Running behind schedule" es la expresión profesional estándar para avisar retraso.',
    },
    {
      promptEs:
        "Ahora pregunta a un compañero si tiene 5 minutos libres para revisar un detalle rápido:",
      promptEn: "Do you have a quick minute to go over this?",
      naturalSpanish: "¿Tienes un minutito rápido para repasar esto?",
      ipa: "/duː juː hæv ə kwɪk ˈmɪnɪt tə ɡoʊ ˈoʊvər ðɪs/",
      hintEs: "Usa el phrasal verb 'go over' (revisar juntos).",
      tipEs: '"Go over" significa repasar juntos un documento, plan o idea.',
    },
    {
      promptEs:
        "En transporte público, pregunta si este autobús te deja cerca del centro:",
      promptEn: "Does this bus stop near downtown?",
      naturalSpanish: "¿Este autobús para cerca del centro?",
      ipa: "/dʌz ðɪs bʌs stɑːp nɪr ˈdaʊntaʊn/",
      hintEs: "Recuerda empezar la pregunta en 3.ª persona con 'Does'.",
      tipEs: 'No olvides "Does" al preguntar sobre un objeto singular ("this bus").',
    },
    {
      promptEs:
        "Confirma que enviarás el correo con los datos actualizados antes del final del día:",
      promptEn: "I'll send you the updated details by the end of the day.",
      naturalSpanish: "Te enviaré los detalles actualizados antes de que termine el día.",
      ipa: "/aɪl sɛnd juː ði ʌpˈdeɪtɪd ˈdiːteɪlz baɪ ði ɛnd əv ðə deɪ/",
      hintEs: "Usa 'by the end of the day' para dar un plazo claro.",
      tipEs: 'Usa "by" para fechas límite ("by Friday", "by 5 PM"), no "until".',
    },
  ],
  3: [
    {
      promptEs:
        "Mitad del camino: Mes 3. Cuenta en inglés que ayer terminaste trabajando tarde y por eso esta noche vas a descansar tranquilo:",
      promptEn: "Yesterday I ended up working late, so I'm going to take it easy tonight.",
      naturalSpanish: "Ayer terminé trabajando tarde, así que esta noche me lo voy a tomar con calma.",
      ipa: "/ˈjɛstərdeɪ aɪ ˈɛndɪd ʌp ˈwɜːrkɪŋ leɪt soʊ aɪm ˈɡoʊɪŋ tə teɪk ɪt ˈiːzi təˈnaɪt/",
      hintEs: "Combina 'ended up + -ing' con 'take it easy'.",
      tipEs: '"End up + verbo-ing" expresa un resultado no planeado ("terminé trabajando").',
    },
    {
      promptEs:
        "Ahora cuenta qué hiciste el fin de semana: saliste a caminar y te pusiste al día con un amigo:",
      promptEn: "Over the weekend I went for a walk and caught up with a friend.",
      naturalSpanish: "Durante el fin de semana salí a caminar y me puse al día con un amigo.",
      ipa: "/ˈoʊvər ðə ˈwiːkɛnd aɪ wɛnt fɔːr ə wɔːk ænd kɔːt ʌp wɪð ə frɛnd/",
      hintEs: "Usa el pasado irregular 'caught up with' (ponerse al día).",
      tipEs: '"Catch up with" (pasado: caught up) es clave para hablar de amigos y familia.',
    },
    {
      promptEs:
        "Pregunta a alguien qué planes tiene para el próximo viernes por la noche:",
      promptEn: "What are you up to this Friday night?",
      naturalSpanish: "¿Qué planes tienes para este viernes por la noche?",
      ipa: "/wʌt ɑːr juː ʌp tuː ðɪs ˈfraɪdeɪ naɪt/",
      hintEs: "'What are you up to?' es la forma más natural entre adultos.",
      tipEs: 'Suena mucho más cercano que "What are your plans?".',
    },
  ],
  4: [
    {
      promptEs:
        "Mes 4, nivel B1. Imagina que hubo un error en tu reserva de hotel; explícalo en recepción con firmeza y educación:",
      promptEn: "Excuse me, there seems to be a mix-up with my reservation.",
      naturalSpanish: "Disculpe, parece que hay una confusión con mi reserva.",
      ipa: "/ɪkˈskjuːz miː ðɛr siːmz tə biː ə ˈmɪksʌp wɪð maɪ ˌrɛzərˈveɪʃən/",
      hintEs: "Prueba 'There seems to be a mix-up...'.",
      tipEs: '"There seems to be..." suaviza reclamos y consigue ayuda mucho más rápido.',
    },
    {
      promptEs:
        "Ahora pide reprogramar una cita médica para el jueves por la mañana si tienen espacio:",
      promptEn: "Would it be possible to reschedule my appointment for Thursday morning?",
      naturalSpanish: "¿Sería posible reprogramar mi cita para el jueves por la mañana?",
      ipa: "/wʊd ɪt biː ˈpɑːsəbəl tə ˌriːˈskɛdʒuːl maɪ əˈpɔɪntmənt fɔːr ˈθɜːrzdeɪ ˈmɔːrnɪŋ/",
      hintEs: "Usa 'Would it be possible to reschedule...?'",
      tipEs: 'En llamadas formales, "Would it be possible to...?" abre puertas.',
    },
    {
      promptEs:
        "En una reunión, expresa un desacuerdo educado diciendo que entiendes su punto pero ves un riesgo en el presupuesto:",
      promptEn: "I see where you're coming from, but I'm concerned about the budget.",
      naturalSpanish: "Entiendo tu punto de vista, pero me preocupa el presupuesto.",
      ipa: "/aɪ siː wɛr jʊr ˈkʌmɪŋ frʌm bʌt aɪm kənˈsɜːrnd əˈbaʊt ðə ˈbʌdʒɪt/",
      hintEs: "Inicia con 'I see where you're coming from, but...'",
      tipEs: 'Validar primero al interlocutor hace que tu postura suene profesional y madura.',
    },
  ],
  5: [
    {
      promptEs:
        "Mes 5: fluidez y matices. ¿Cómo dirías con tacto que prefieres esperar antes de confirmar hasta recibir respuesta del equipo?",
      promptEn: "I'd rather hold off on that until we hear back from the team.",
      naturalSpanish: "Preferiría posponer eso hasta que tengamos respuesta del equipo.",
      ipa: "/aɪd ˈræðər hoʊld ɔːf ɑːn ðæt ənˈtɪl wiː hɪr bæk frʌm ðə tiːm/",
      hintEs: "Combina 'I'd rather...' con 'hold off on' y 'hear back'.",
      tipEs: '"Hold off on" es ideal para pausar una decisión sin decir un "no" brusco.',
    },
    {
      promptEs:
        "Explica que por ahora prefieres mantener las cosas simples y enfocarte en lo esencial:",
      promptEn: "For now, I'd like to keep things simple and focus on the essentials.",
      naturalSpanish: "Por ahora, me gustaría mantener las cosas simples y centrarme en lo esencial.",
      ipa: "/fɔːr naʊ aɪd laɪk tə kiːp θɪŋz ˈsɪmpəl ænd ˈfoʊkəs ɑːn ði ɪˈsɛnʃəlz/",
      hintEs: "Usa 'For now, I'd like to...'",
      tipEs: '"Focus ON" siempre lleva la preposición "on", nunca "in".',
    },
    {
      promptEs:
        "Di que te parece que el proyecto resultó mejor de lo que esperaban:",
      promptEn: "It actually turned out much better than we expected.",
      naturalSpanish: "En realidad resultó mucho mejor de lo que esperábamos.",
      ipa: "/ɪt ˈæktʃuəli tɜːrnd aʊt mʌtʃ ˈbɛtər ðæn wiː ɪkˈspɛktɪd/",
      hintEs: "Usa el phrasal verb 'turned out' (resultar).",
      tipEs: '"Turn out" + adjetivo es una joya del inglés B2 para evaluar resultados.',
    },
  ],
  6: [
    {
      promptEs:
        "Mes 6, recta final. Un cliente pide adelantar la entrega al jueves: pide margen de maniobra con diplomacia:",
      promptEn: "To be fair, we didn't factor in the review round. Is there any wiggle room on the timeline?",
      naturalSpanish: "Siendo justos, no contemplamos la ronda de revisión. ¿Hay margen de maniobra en el plazo?",
      ipa: "/tə biː fɛr wiː ˈdɪdənt ˈfæktər ɪn ðə rɪˈvjuː raʊnd ɪz ðɛr ˈɛni ˈwɪɡəl ruːm ɑːn ðə ˈtaɪmlaɪn/",
      hintEs: "Usa 'To be fair...' o 'wiggle room' para negociar sin rigidez.",
      tipEs: '"Wiggle room" es una expresión muy usada por adultos al negociar fechas o precios.',
    },
    {
      promptEs:
        "Propón cerrar una reunión resumiendo los acuerdos clave y confirmando los próximos pasos:",
      promptEn: "Before we wrap up, let's make sure we're aligned on the next steps.",
      naturalSpanish: "Antes de terminar, asegurémonos de estar alineados con los próximos pasos.",
      ipa: "/bɪˈfɔːr wiː ræp ʌp lɛts meɪk ʃʊr wɪr əˈlaɪnd ɑːn ðə nɛkst stɛps/",
      hintEs: "Usa 'wrap up' (cerrar/concluir) y 'make sure'.",
      tipEs: '"Wrap up" es el phrasal verb natural para cerrar reuniones y conversaciones.',
    },
    {
      promptEs:
        "Cierra con broche de oro expresando confianza en un trato justo para ambas partes:",
      promptEn: "I'm confident we can work something out that works for both sides.",
      naturalSpanish: "Confío en que podemos encontrar una solución que funcione para ambas partes.",
      ipa: "/aɪm ˈkɑːnfɪdənt wiː kæn wɜːrk ˈsʌmθɪŋ aʊt ðæt wɜːrks fɔːr boʊθ saɪdz/",
      hintEs: "Usa 'work something out' (llegar a un acuerdo).",
      tipEs: '"Work something out" transmite actitud resolutiva y colaborativa.',
    },
  ],
};

export function evaluateTutorTurnOffline(params: {
  month: 1 | 2 | 3 | 4 | 5 | 6;
  mode: TutorMode;
  turnIndex: number;
  expectedPromptEn: string;
  expectedPromptEs: string;
  userText?: string;
  spokenTranscript?: string;
  durationMs?: number;
  evaluatedFromAudio: boolean;
}): TutorResponse {
  const bank = OFFLINE_CLASS_BANK[params.month] ?? OFFLINE_CLASS_BANK[1];
  const currentDrill =
    bank.find(
      (d) =>
        normalizeEnglish(d.promptEn) === normalizeEnglish(params.expectedPromptEn)
    ) ?? bank[params.turnIndex % bank.length];
  const nextDrill = bank[(params.turnIndex + 1) % bank.length];

  const rawInput = (params.userText || params.spokenTranscript || "").trim();
  const displayInput =
    rawInput ||
    (params.evaluatedFromAudio
      ? "(Grabación de voz local)"
      : "Sin texto ingresado");

  // 1. Check if input is in Spanish (user wants Claire to translate it)
  const isSpanish = rawInput.length > 0 && looksLikeSpanish(rawInput);

  // 2. Check Spanglish rules
  const matchedSpanglish = SPANGLISH_RULES.find((r) => r.pattern.test(rawInput));

  // 3. Evaluate against target English sentence
  const pronEval = evaluatePronunciationOffline({
    targetPhrase: currentDrill.promptEn,
    spokenTranscript: isSpanish ? "" : rawInput,
    durationMs: params.durationMs ?? 1500,
    phoneticGuide: currentDrill.ipa,
  });

  // If user typed in English or spoke in English, score translation closeness
  let hasIssue = false;
  let statusLabelEs = "Traducción natural";
  let explanationEs = currentDrill.tipEs;

  if (isSpanish) {
    hasIssue = true;
    statusLabelEs = "En inglés se dice así";
    explanationEs = `¡Buena estrategia pensarlo primero en español! La forma más natural para un adulto en inglés es «${currentDrill.promptEn}». ${currentDrill.tipEs}`;
  } else if (matchedSpanglish) {
    hasIssue = true;
    statusLabelEs = matchedSpanglish.labelEs;
    explanationEs = `${matchedSpanglish.fixHintEs} ${currentDrill.tipEs}`;
  } else if (rawInput && pronEval.accuracy < 68) {
    hasIssue = true;
    statusLabelEs = "Ajuste de traducción";
    explanationEs = `Se entiende la intención, pero puedes sonar más natural usando la estructura recomendada. ${currentDrill.tipEs}`;
  } else if (rawInput) {
    hasIssue = false;
    statusLabelEs = "Expresión muy natural";
    explanationEs = `Excelente respuesta en nivel del Mes ${params.month}. ${currentDrill.tipEs}`;
  } else {
    hasIssue = false;
    statusLabelEs = "Práctica oral registrada";
    explanationEs = `Compara tu grabación con el modelo natural en modo lento. ${currentDrill.tipEs}`;
  }

  const teacherReplyEs = isSpanish
    ? `Te lo pasé al inglés natural arriba. Escucha cómo suena y repítelo en voz alta antes de pasar al siguiente reto.`
    : pronEval.accuracy >= 80
    ? `¡Muy bien logrado! Tu estructura y claridad avanzan sólido en el Mes ${params.month}.`
    : `Buen intento. Fíjate en la frase natural de la pizarra y practica una vez más en voz alta.`;

  const teacherSpokenScript =
    params.mode === "translation" && isSpanish
      ? `En inglés natural se dice: ${currentDrill.promptEn}`
      : pronEval.accuracy >= 80
      ? `¡Excelente! Muy natural. Ahora intenta el siguiente reto: ${nextDrill.promptEn}`
      : `Buen intento. Escucha la forma natural: ${currentDrill.promptEn}`;

  return {
    userTranscript: displayInput,
    teacherSpokenScript,
    teacherReplyEs,
    translationCorrection: {
      hasIssue,
      statusLabelEs,
      userMeaningOrAttempt: displayInput,
      naturalEnglish: currentDrill.promptEn,
      naturalSpanish: currentDrill.naturalSpanish,
      explanationEs,
    },
    pronunciationCorrection: {
      evaluatedFromAudio: params.evaluatedFromAudio,
      accuracy: isSpanish ? 0 : pronEval.accuracy,
      status: isSpanish ? "needs_practice" : pronEval.status,
      phoneticIpa: currentDrill.ipa,
      wordScores: pronEval.wordScores,
      articulatoryTipEs: isSpanish
        ? "Escucha el modelo en modo lento y repítelo en inglés para entrenar tu oído y pronunciación."
        : pronEval.feedbackEs,
    },
    nextExercisePrompt: {
      promptEs: nextDrill.promptEs,
      promptEn: nextDrill.promptEn,
      hintEs: nextDrill.hintEs,
    },
  };
}

// ---------- 4. Offline Real-Life Scenario Roleplay ----------

interface ScenarioStep {
  replyEn: string;
  replyEs: string;
  suggestedNextReplies: string[];
  naturalAlternativeEn: string;
}

const SCENARIO_SCRIPTS: Record<string, ScenarioStep[]> = {
  "barista-chat": [
    {
      replyEn: "Sure thing! Would you like that hot or iced, and is it for here or to go?",
      replyEs: "¡Claro que sí! ¿Lo prefieres caliente o frío, y es para tomar aquí o para llevar?",
      suggestedNextReplies: [
        "Iced and to go, please.",
        "Hot, for here please.",
      ],
      naturalAlternativeEn: "Could I get an iced latte with oat milk to go, please?",
    },
    {
      replyEn: "Got it! Anything else for you today, maybe a croissant or a pastry?",
      replyEs: "¡Anotado! ¿Algo más para ti hoy, quizá un croissant o algún pan dulce?",
      suggestedNextReplies: [
        "No, that's all for today, thanks.",
        "Yes, could I add a plain croissant?",
      ],
      naturalAlternativeEn: "Just the drink, thanks. That'll be all.",
    },
    {
      replyEn: "Perfect, your total comes to $5.75. You can tap your card right here whenever you're ready.",
      replyEs: "Perfecto, tu total es $5.75. Puedes acercar tu tarjeta aquí cuando gustes.",
      suggestedNextReplies: [
        "Great, do you take contactless cards?",
        "Here you go. Could I get a receipt, please?",
      ],
      naturalAlternativeEn: "Great, I'll pay by card. Thanks!",
    },
    {
      replyEn: "All set! Your drink will be ready at the end of the counter in just a minute. Have a great day!",
      replyEs: "¡Todo listo! Tu bebida saldrá al final de la barra en un minuto. ¡Que tengas un excelente día!",
      suggestedNextReplies: [
        "Thanks so much, you too!",
        "Appreciate it, have a good one!",
      ],
      naturalAlternativeEn: "Thank you, have a wonderful day!",
    },
  ],
  "colleague-sync": [
    {
      replyEn: "I totally get it—Mondays are always packed. Did you get a chance to look over the updated slides?",
      replyEs: "Te entiendo perfecto, los lunes siempre están llenos. ¿Alcanzaste a revisar las diapositivas actualizadas?",
      suggestedNextReplies: [
        "Yes, I went over them this morning and added two notes.",
        "Not yet, could we go over the main points together?",
      ],
      naturalAlternativeEn: "Pretty busy, but I'm ready to jump in.",
    },
    {
      replyEn: "Sounds great. By the way, do you think we're still on track for Friday's launch?",
      replyEs: "Suena genial. Por cierto, ¿crees que seguimos en tiempo para el lanzamiento del viernes?",
      suggestedNextReplies: [
        "Mostly yes, though we might need one extra day for testing.",
        "Yes, we're on track as long as we finish the review today.",
      ],
      naturalAlternativeEn: "We're mostly on track, just wrapping up a few details.",
    },
    {
      replyEn: "Good to know! Let's flag that during the call so everyone is on the same page.",
      replyEs: "¡Bueno saberlo! Señalémoslo en la llamada para que todos estemos alineados.",
      suggestedNextReplies: [
        "Agreed, I'll bring it up right at the start.",
        "Sounds like a solid plan. Let's join the call.",
      ],
      naturalAlternativeEn: "Good call—I'll bring it up once everyone joins.",
    },
  ],
  "hotel-mixup": [
    {
      replyEn: "I'm really sorry about that! Let me double-check your confirmation—did you book a queen room with a quiet view?",
      replyEs: "¡Lo siento mucho por eso! Déjame verificar tu confirmación: ¿reservaste habitación queen con vista tranquila?",
      suggestedNextReplies: [
        "Yes, I booked a quiet room on a higher floor.",
        "Right, my confirmation shows breakfast included as well.",
      ],
      naturalAlternativeEn: "Yes, I specifically requested a quiet room away from the elevator.",
    },
    {
      replyEn: "You're absolutely right, I see the note here now. I can move you to a quiet room on the 6th floor at no extra charge.",
      replyEs: "Tienes toda la razón, ahora veo la nota aquí. Puedo cambiarte a una habitación tranquila en el piso 6 sin costo extra.",
      suggestedNextReplies: [
        "That would be wonderful, thank you for sorting it out.",
        "Great, is the room ready for check-in right now?",
      ],
      naturalAlternativeEn: "I really appreciate you sorting that out so quickly.",
    },
    {
      replyEn: "Yes, it's ready right now! Here are your key cards, and breakfast is served from 7 to 10 AM. Enjoy your stay!",
      replyEs: "¡Sí, está lista ahora mismo! Aquí tienes tus llaves y el desayuno se sirve de 7 a 10 AM. ¡Disfruta tu estancia!",
      suggestedNextReplies: [
        "Thanks a lot for your help!",
        "Perfect, thanks again for taking care of this.",
      ],
      naturalAlternativeEn: "Thank you so much, have a great evening.",
    },
  ],
  "timeline-negotiation": [
    {
      replyEn: "I understand the review takes time. What's the earliest realistic date your team could deliver a polished version?",
      replyEs: "Entiendo que la revisión lleva tiempo. ¿Cuál es la fecha realista más cercana en la que tu equipo entregaría una versión pulida?",
      suggestedNextReplies: [
        "If we aim for Monday morning, we can guarantee full quality.",
        "We could share a preview on Friday and finalize on Monday.",
      ],
      naturalAlternativeEn: "We can send a draft by Friday afternoon and deliver the final version Monday morning.",
    },
    {
      replyEn: "Sending a preview on Friday and finalizing Monday actually works well on our end. Can we lock that in?",
      replyEs: "Enviar un avance el viernes y cerrar el lunes en realidad nos funciona bien. ¿Lo dejamos confirmado?",
      suggestedNextReplies: [
        "Deal! I'll send a quick summary email so we're aligned.",
        "Sounds good—I'll confirm with the team and follow up shortly.",
      ],
      naturalAlternativeEn: "Absolutely, I'll follow up with a quick recap email today.",
    },
    {
      replyEn: "Great, thanks for being transparent about the timeline. Looking forward to Friday's preview!",
      replyEs: "Genial, gracias por la transparencia con el plazo. ¡Quedo atento al avance del viernes!",
      suggestedNextReplies: [
        "Thanks for your flexibility—talk to you Friday!",
        "Appreciate it, we'll keep you posted.",
      ],
      naturalAlternativeEn: "Thanks for understanding—we'll keep you in the loop.",
    },
  ],
};

export function evaluateConversationTurnOffline(params: {
  scenarioId: string;
  userTurnCount: number;
  userText?: string;
  spokenTranscript?: string;
}) {
  const scenario =
    CONVERSATION_SCENARIOS.find((s) => s.id === params.scenarioId) ??
    CONVERSATION_SCENARIOS[0];
  const steps = SCENARIO_SCRIPTS[scenario.id] ?? SCENARIO_SCRIPTS["barista-chat"];
  const step = steps[Math.min(params.userTurnCount, steps.length - 1)];

  const rawText = (params.userText || params.spokenTranscript || "").trim();
  const transcript = rawText || "(Respuesta grabada en voz alta)";

  const spanglish = SPANGLISH_RULES.find((r) => r.pattern.test(rawText));
  const isSpanish = rawText.length > 0 && looksLikeSpanish(rawText);

  let tipEs =
    "Respuesta clara y natural. Escucha la réplica de tu interlocutor y continúa el diálogo.";
  let naturalAlternativeEn = "";

  if (isSpanish) {
    tipEs =
      "Respondiste en español; intenta decir tu siguiente turno directamente en inglés usando una de las ideas rápidas.";
    naturalAlternativeEn = step.naturalAlternativeEn;
  } else if (spanglish) {
    tipEs = spanglish.fixHintEs;
    naturalAlternativeEn = step.naturalAlternativeEn;
  } else if (rawText.split(/\s+/).length < 3 && rawText.length > 0) {
    tipEs =
      "Buen inicio breve; en conversaciones reales intenta alargar un poco la frase con cortesía ('thanks', 'please').";
    naturalAlternativeEn = step.naturalAlternativeEn;
  }

  return {
    userTranscript: transcript,
    replyEn: step.replyEn,
    replyEs: step.replyEs,
    tipEs,
    naturalAlternativeEn,
    suggestedNextReplies: step.suggestedNextReplies,
  };
}

// ---------- 5. Offline Monthly Exam Practical Grader ----------

const STOP_WORDS = new Set([
  "a", "an", "the", "to", "is", "are", "am", "be", "i", "you", "we", "they",
  "it", "in", "on", "at", "for", "of", "with", "my", "your", "our", "this",
  "that", "please", "sorry", "excuse", "me", "and", "or", "but", "so",
]);

export function evaluateExamResponseOffline(params: {
  sampleAnswerEn: string;
  userText?: string;
  spokenTranscript?: string;
  durationMs?: number;
}): {
  transcript: string;
  score: number;
  passedQuestion: boolean;
  feedbackEs: string;
  idealAnswerEn: string;
} {
  const attempt = (params.userText || params.spokenTranscript || "").trim();

  if (!attempt) {
    return {
      transcript: "(Sin texto reconocido)",
      score: 0,
      passedQuestion: false,
      feedbackEs:
        "No se detectó texto en inglés en tu grabación offline. Para calificar con precisión sin internet, escribe tu respuesta en inglés en el cuadro de texto y pulsa «Calificar escrito».",
      idealAnswerEn: params.sampleAnswerEn,
    };
  }

  if (looksLikeSpanish(attempt)) {
    return {
      transcript: attempt,
      score: 25,
      passedQuestion: false,
      feedbackEs:
        "Escribiste en español en lugar de inglés. En el examen mensual debes responder en inglés natural para aprobar este punto.",
      idealAnswerEn: params.sampleAnswerEn,
    };
  }

  const sampleNorm = normalizeEnglish(params.sampleAnswerEn);
  const attemptNorm = normalizeEnglish(attempt);
  const sampleWords = sampleNorm.split(/\s+/).filter(Boolean);
  const attemptWords = attemptNorm.split(/\s+/).filter(Boolean);

  if (attemptWords.length < 3) {
    return {
      transcript: attempt,
      score: 40,
      passedQuestion: false,
      feedbackEs:
        "Tu respuesta es demasiado corta. Construye una oración completa en inglés que resuelva la situación.",
      idealAnswerEn: params.sampleAnswerEn,
    };
  }

  // Score content-word semantic overlap + general phrase similarity
  const contentWords = sampleWords.filter((w) => !STOP_WORDS.has(w));
  let contentHits = 0;
  for (const cw of contentWords) {
    const bestSim = Math.max(
      0,
      ...attemptWords.map((aw) => wordSimilarity(cw, aw))
    );
    if (bestSim >= 0.72) contentHits += 1;
    else if (bestSim >= 0.5) contentHits += 0.5;
  }

  const contentCoverage =
    contentWords.length > 0 ? contentHits / contentWords.length : 0.6;
  const fullPhraseSim = wordSimilarity(sampleNorm, attemptNorm);
  const spanglishPenalty = SPANGLISH_RULES.some((r) => r.pattern.test(attempt))
    ? 12
    : 0;

  // Reward solid multi-word English responses that communicate key concepts
  let score = Math.round(
    Math.min(100, contentCoverage * 78 + fullPhraseSim * 30 + (attemptWords.length >= 5 ? 10 : 0)) -
      spanglishPenalty
  );
  score = Math.max(20, Math.min(100, score));

  const passedQuestion = score >= 70;
  const feedbackEs = passedQuestion
    ? score >= 88
      ? "Respuesta muy natural y clara: comunicaste exactamente la idea esperada para este mes."
      : "Aprobado: tu frase en inglés se entiende bien y resuelve la situación. Compara abajo con el modelo nativo para pulir detalles."
    : "Tu respuesta todavía no cubre bien la idea o estructura natural esperada (mínimo 70/100). Revisa el modelo natural abajo e inténtalo de nuevo.";

  return {
    transcript: attempt,
    score,
    passedQuestion,
    feedbackEs,
    idealAnswerEn: params.sampleAnswerEn,
  };
}

// ---------- 6. Build Unified Offline Dictionary Index ----------

export function buildUnifiedOfflineDictionary(
  curated: DictionaryEntry[],
  saved: DictionaryEntry[]
): DictionaryEntry[] {
  const map = new Map<string, DictionaryEntry>();

  for (const entry of saved) {
    map.set(entry.headwordEn.toLowerCase(), { ...entry, isUserSaved: true });
  }

  for (const entry of curated) {
    const key = entry.headwordEn.toLowerCase();
    if (!map.has(key)) {
      map.set(key, entry);
    }
  }

  // Include all 35 common phrasal verbs as searchable dictionary cards too
  for (const pv of COMMON_PHRASAL_VERBS) {
    const key = pv.verb.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        id: `pv-dict-${pv.id}`,
        headwordEn: pv.verb,
        partOfSpeech: "verbo frasal",
        ipa: pv.ipa,
        spanishApprox: pv.spanishApprox,
        translationsEs: [pv.meaningEs],
        usageNoteEs: `${pv.separableNoteEs} Categoría: ${pv.category}.`,
        examples: [{ en: pv.exampleEn, es: pv.exampleEs }],
        level: pv.level,
      });
    }
  }

  // Include key curriculum phrases for instant search across the whole 6-month plan
  for (const phrase of ALL_PHRASES) {
    const key = phrase.english.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        id: `phrase-dict-${phrase.id}`,
        headwordEn: phrase.english,
        partOfSpeech: "expresión diaria",
        ipa: phrase.ipa,
        spanishApprox: phrase.spanishApprox,
        translationsEs: [phrase.spanish],
        usageNoteEs: `${phrase.contextEs} ${phrase.linkingTipEs}`,
        examples: [{ en: phrase.english, es: phrase.spanish }],
        level: phrase.level,
      });
    }
  }

  return Array.from(map.values());
}

export function getOfflineMonthOpening(month: 1 | 2 | 3 | 4 | 5 | 6) {
  const m = SIX_MONTH_PLAN.find((item) => item.month === month) ?? SIX_MONTH_PLAN[0];
  return {
    promptEs: m.classOpeningEs,
    promptEn: m.classOpeningEn,
    hintEs: m.classHintEs,
  };
}
