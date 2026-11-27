import { useCallback, useEffect, useRef, useState } from "react";

export interface RecordedClip {
  base64: string;
  mimeType: string;
  objectUrl: string;
  durationMs: number;
  transcript: string;
}

export interface StartRecordingOptions {
  autoStopOnSilence?: boolean;
  lang?: "en-US" | "es-ES";
  onAutoClip?: (clip: RecordedClip) => void;
}

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionInstanceLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionInstanceLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const BAR_COUNT = 18;

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [levels, setLevels] = useState<number[]>(() => Array(BAR_COUNT).fill(0.12));
  const [elapsedMs, setElapsedMs] = useState(0);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [micError, setMicError] = useState<string | null>(null);
  const [lastClip, setLastClip] = useState<RecordedClip | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstanceLike | null>(null);
  const finalTranscriptRef = useRef<string>("");
  const interimTranscriptRef = useRef<string>("");
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startTimeRef = useRef<number>(0);
  const resolveStopRef = useRef<((clip: RecordedClip | null) => void) | null>(null);
  const autoCallbackRef = useRef<((clip: RecordedClip) => void) | null>(null);

  const speechSupported = Boolean(getSpeechRecognitionCtor());

  const stopRecognition = useCallback(() => {
    const rec = recognitionRef.current;
    if (rec) {
      recognitionRef.current = null;
      try {
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.stop();
      } catch {
        // Ignore already-stopped recognition
      }
    }
  }, []);

  const cleanupStreams = useCallback(() => {
    stopRecognition();
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== "closed") {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setLevels(Array(BAR_COUNT).fill(0.12));
  }, [stopRecognition]);

  useEffect(() => {
    return () => {
      cleanupStreams();
      if (lastClip?.objectUrl) {
        URL.revokeObjectURL(lastClip.objectUrl);
      }
    };
  }, [cleanupStreams, lastClip?.objectUrl]);

  const startRecording = useCallback(
    async (options?: StartRecordingOptions) => {
      setMicError(null);
      setLiveTranscript("");
      finalTranscriptRef.current = "";
      interimTranscriptRef.current = "";
      autoCallbackRef.current = options?.onAutoClip ?? null;

      if (!navigator.mediaDevices?.getUserMedia) {
        setMicError(
          "Tu navegador no permite acceso al micrófono en este entorno."
        );
        return false;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: {
            echoCancellation: true,
            noiseSuppression: true,
            autoGainControl: true,
          },
        });
        streamRef.current = stream;

        // Start built-in browser speech recognition alongside local audio recording
        const RecognitionCtor = getSpeechRecognitionCtor();
        if (RecognitionCtor) {
          try {
            const recognition = new RecognitionCtor();
            recognition.lang = options?.lang ?? "en-US";
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.maxAlternatives = 1;
            recognition.onresult = (ev: SpeechRecognitionEventLike) => {
              let finals = "";
              let interims = "";
              for (let i = 0; i < ev.results.length; i++) {
                const res = ev.results[i];
                const text = res[0]?.transcript ?? "";
                if (res.isFinal) {
                  finals += `${text} `;
                } else {
                  interims += `${text} `;
                }
              }
              finalTranscriptRef.current = finals.trim();
              interimTranscriptRef.current = interims.trim();
              const combined = `${finals} ${interims}`.trim();
              setLiveTranscript(combined);
            };
            recognition.onerror = () => {
              // Silent fallback: local recording still works offline
            };
            recognition.start();
            recognitionRef.current = recognition;
          } catch {
            // Device/offline mode may not support speech recognition; local recording still succeeds
          }
        }

        const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : MediaRecorder.isTypeSupported("audio/mp4")
          ? "audio/mp4"
          : "";

        const recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);

        chunksRef.current = [];
        recorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunksRef.current.push(ev.data);
          }
        };

        recorder.onstop = () => {
          const finalMime = recorder.mimeType || mimeType || "audio/webm";
          const blob = new Blob(chunksRef.current, { type: finalMime });
          const durationMs = Date.now() - startTimeRef.current;
          const capturedTranscript = `${finalTranscriptRef.current} ${interimTranscriptRef.current}`
            .replace(/\s+/g, " ")
            .trim();

          const reader = new FileReader();
          reader.onloadend = () => {
            const resultStr =
              typeof reader.result === "string" ? reader.result : "";
            const base64 = resultStr.includes(",")
              ? resultStr.split(",")[1]
              : "";
            const objectUrl = URL.createObjectURL(blob);

            const clip: RecordedClip = {
              base64,
              mimeType: finalMime.split(";")[0],
              objectUrl,
              durationMs,
              transcript: capturedTranscript,
            };

            setLastClip((prev) => {
              if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl);
              return clip;
            });

            if (resolveStopRef.current) {
              resolveStopRef.current(clip);
              resolveStopRef.current = null;
            } else if (autoCallbackRef.current) {
              const cb = autoCallbackRef.current;
              autoCallbackRef.current = null;
              cb(clip);
            }
          };
          reader.readAsDataURL(blob);
          cleanupStreams();
        };

        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        let speechDetected = false;
        let lastVoiceAt = Date.now();
        let autoStopped = false;

        const updateBars = () => {
          analyser.getByteFrequencyData(dataArray);
          const nextBars: number[] = [];
          let sum = 0;
          for (let i = 0; i < BAR_COUNT; i++) {
            const bin = dataArray[i % dataArray.length] ?? 0;
            sum += bin;
            nextBars.push(Math.max(0.12, Math.min(1, bin / 180)));
          }
          setLevels(nextBars);

          if (options?.autoStopOnSilence && !autoStopped) {
            const avg = sum / BAR_COUNT;
            const now = Date.now();
            if (avg > 18) {
              speechDetected = true;
              lastVoiceAt = now;
            } else if (
              speechDetected &&
              now - startTimeRef.current > 1300 &&
              now - lastVoiceAt > 1650
            ) {
              autoStopped = true;
              if (recorder.state !== "inactive") {
                setIsRecording(false);
                stopRecognition();
                recorder.stop();
                return;
              }
            }
          }

          rafRef.current = requestAnimationFrame(updateBars);
        };
        rafRef.current = requestAnimationFrame(updateBars);

        mediaRecorderRef.current = recorder;
        startTimeRef.current = Date.now();
        setElapsedMs(0);
        timerRef.current = window.setInterval(() => {
          setElapsedMs(Date.now() - startTimeRef.current);
        }, 100);

        recorder.start(150);
        setIsRecording(true);
        return true;
      } catch {
        cleanupStreams();
        setMicError(
          "No se pudo activar el micrófono. Verifica los permisos del navegador para grabar tu voz."
        );
        return false;
      }
    },
    [cleanupStreams, stopRecognition]
  );

  const stopRecording = useCallback((): Promise<RecordedClip | null> => {
    autoCallbackRef.current = null;
    stopRecognition();
    return new Promise((resolve) => {
      const rec = mediaRecorderRef.current;
      if (!rec || rec.state === "inactive") {
        setIsRecording(false);
        cleanupStreams();
        resolve(null);
        return;
      }
      resolveStopRef.current = resolve;
      setIsRecording(false);
      rec.stop();
    });
  }, [cleanupStreams, stopRecognition]);

  const clearClip = useCallback(() => {
    setLiveTranscript("");
    setLastClip((prev) => {
      if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl);
      return null;
    });
  }, []);

  return {
    isRecording,
    levels,
    elapsedMs,
    liveTranscript,
    speechSupported,
    micError,
    lastClip,
    startRecording,
    stopRecording,
    clearClip,
    setMicError,
  };
}
