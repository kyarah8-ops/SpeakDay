import { useCallback, useEffect, useRef, useState } from "react";

export interface RecordedClip {
  base64: string;
  mimeType: string;
  objectUrl: string;
  durationMs: number;
}

export interface StartRecordingOptions {
  autoStopOnSilence?: boolean;
  onAutoClip?: (clip: RecordedClip) => void;
}

const BAR_COUNT = 18;

export function useAudioRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [levels, setLevels] = useState<number[]>(() => Array(BAR_COUNT).fill(0.12));
  const [elapsedMs, setElapsedMs] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [lastClip, setLastClip] = useState<RecordedClip | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startTimeRef = useRef<number>(0);
  const resolveStopRef = useRef<((clip: RecordedClip | null) => void) | null>(null);
  const autoCallbackRef = useRef<((clip: RecordedClip) => void) | null>(null);

  const cleanupStreams = useCallback(() => {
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
  }, []);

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
    [cleanupStreams]
  );

  const stopRecording = useCallback((): Promise<RecordedClip | null> => {
    autoCallbackRef.current = null;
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
  }, [cleanupStreams]);

  const clearClip = useCallback(() => {
    setLastClip((prev) => {
      if (prev?.objectUrl) URL.revokeObjectURL(prev.objectUrl);
      return null;
    });
  }, []);

  return {
    isRecording,
    levels,
    elapsedMs,
    micError,
    lastClip,
    startRecording,
    stopRecording,
    clearClip,
    setMicError,
  };
}
