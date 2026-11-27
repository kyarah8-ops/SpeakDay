import { VoiceOption } from "../types/learning";

let currentAudio: HTMLAudioElement | null = null;
let cachedVoices: SpeechSynthesisVoice[] = [];

export interface PlayTtsOptions {
  text: string;
  speed?: "normal" | "slow";
  voice?: VoiceOption;
  lang?: "en" | "es";
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    return [];
  }
  const list = window.speechSynthesis.getVoices();
  if (list && list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    loadVoices();
  };
}

function detectLanguage(text: string): "en" | "es" {
  const lower = text.toLowerCase();
  if (/[áéíóúñ¿¡]/i.test(lower)) {
    return "es";
  }
  const spanishHints =
    /\b(hola|soy|tu|profesora|clase|mes|nivel|traduce|intenta|bien|excelente|repite|ahora|en inglés|muy bien|pronunciación|traducción|siguiente|escucha)\b/i;
  if (spanishHints.test(lower)) {
    return "es";
  }
  return "en";
}

function pickBestVoice(
  lang: "en" | "es",
  voicePref: VoiceOption
): SpeechSynthesisVoice | null {
  const voices = loadVoices();
  if (voices.length === 0) return null;

  const langPrefix = lang === "es" ? "es" : "en";
  const matching = voices.filter((v) =>
    v.lang.toLowerCase().startsWith(langPrefix)
  );
  if (matching.length === 0) return null;

  // Prefer US English or Latin/US Spanish, prioritizing local/offline voices first
  const preferredLocales =
    lang === "es"
      ? ["es-mx", "es-us", "es-419", "es-es"]
      : ["en-us", "en-gb", "en-au"];

  const wantMale = voicePref === "Puck";
  const maleKeywords = /male|david|mark|alex|daniel|guy|matthew|james|puck|george|diego|jorge|carlos/i;
  const femaleKeywords = /female|samantha|aria|jenny|zira|karen|victoria|ava|allison|google us english|susan|monica|paulina|sabina|helena/i;

  const scoreVoice = (v: SpeechSynthesisVoice): number => {
    let score = 0;
    const vLang = v.lang.toLowerCase();
    const vName = v.name.toLowerCase();

    if (v.localService) score += 25;
    const locIdx = preferredLocales.findIndex((loc) => vLang.startsWith(loc));
    if (locIdx !== -1) score += 20 - locIdx * 3;
    if (/natural|neural|enhanced|premium|google|samantha|aria|jenny/i.test(vName)) {
      score += 12;
    }
    if (wantMale && maleKeywords.test(vName)) score += 15;
    if (!wantMale && femaleKeywords.test(vName)) score += 15;
    return score;
  };

  const sorted = [...matching].sort((a, b) => scoreVoice(b) - scoreVoice(a));
  return sorted[0] ?? null;
}

export function stopActiveAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore browser synthesis cancel errors
    }
  }
}

export async function playNativeEnglish({
  text,
  speed = "normal",
  voice = "Kore",
  lang,
  onStart,
  onEnd,
  onError,
}: PlayTtsOptions): Promise<void> {
  stopActiveAudio();

  const cleanText = text.trim();
  if (!cleanText) {
    onEnd?.();
    return;
  }

  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    onEnd?.();
    onError?.(
      "Tu navegador no incluye motor de síntesis de voz integrado. Prueba en Chrome, Edge o Safari."
    );
    return;
  }

  try {
    const resolvedLang = lang ?? detectLanguage(cleanText);
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = resolvedLang === "es" ? "es-MX" : "en-US";
    utterance.rate = speed === "slow" ? 0.68 : 0.96;
    utterance.pitch = voice === "Puck" ? 0.92 : 1.02;

    const chosen = pickBestVoice(resolvedLang, voice);
    if (chosen) {
      utterance.voice = chosen;
      utterance.lang = chosen.lang;
    }

    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      onEnd?.();
    };

    utterance.onstart = () => {
      onStart?.();
    };
    utterance.onend = () => {
      finishOnce();
    };
    utterance.onerror = (ev) => {
      // "interrupted" or "canceled" happen normally when user clicks another button
      if (ev.error === "interrupted" || ev.error === "canceled") {
        finishOnce();
        return;
      }
      finishOnce();
      onError?.(
        "No se pudo reproducir la voz del dispositivo. Verifica que el volumen esté activado."
      );
    };

    onStart?.();
    window.speechSynthesis.speak(utterance);
  } catch {
    onEnd?.();
    onError?.(
      "No se pudo iniciar la voz integrada en este dispositivo."
    );
  }
}

export function playAudioUrl(
  url: string,
  onEnd?: () => void
): HTMLAudioElement {
  stopActiveAudio();
  const audio = new Audio(url);
  currentAudio = audio;
  audio.onended = () => {
    if (currentAudio === audio) currentAudio = null;
    onEnd?.();
  };
  audio.play().catch(() => onEnd?.());
  return audio;
}
