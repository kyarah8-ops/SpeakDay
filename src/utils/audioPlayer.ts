import { VoiceOption } from "../types/learning";

const clientAudioCache = new Map<string, string>();
let currentAudio: HTMLAudioElement | null = null;

export interface PlayTtsOptions {
  text: string;
  speed?: "normal" | "slow";
  voice?: VoiceOption;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
}

export function stopActiveAudio() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio.currentTime = 0;
    currentAudio = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}

export async function playNativeEnglish({
  text,
  speed = "normal",
  voice = "Kore",
  onStart,
  onEnd,
  onError,
}: PlayTtsOptions): Promise<void> {
  stopActiveAudio();

  const key = `${voice}:${speed}:${text.trim()}`;
  let audioSrc = clientAudioCache.get(key);

  try {
    if (!audioSrc) {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, speed, voice }),
      });

      const data = (await response.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };

      if (!response.ok || !data.audioBase64) {
        throw new Error(data.error || "No se pudo cargar la voz nativa.");
      }

      audioSrc = `data:${data.mimeType || "audio/wav"};base64,${data.audioBase64}`;
      clientAudioCache.set(key, audioSrc);
    }

    const audio = new Audio(audioSrc);
    currentAudio = audio;

    audio.onplay = () => onStart?.();
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      onEnd?.();
      onError?.("Error al reproducir el archivo de audio.");
    };

    onStart?.();
    await audio.play();
  } catch (err: unknown) {
    const msg =
      err instanceof Error
        ? err.message
        : "Error al reproducir pronunciación nativa.";
    onEnd?.();
    onError?.(msg);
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
