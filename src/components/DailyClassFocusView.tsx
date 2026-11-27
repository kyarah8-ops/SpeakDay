import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Ear,
  Headphones,
  Languages,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import {
  DAILY_SESSION_MINUTES,
  SECTION_TARGET_HOURS,
  SECTION_TARGET_MINUTES,
} from "../data/curriculum";
import {
  LessonModule,
  PhraseItem,
  PronunciationEvaluation,
  SixMonthMilestone,
  TutorResponse,
  VoiceOption,
} from "../types/learning";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import {
  playAudioUrl,
  playNativeEnglish,
  stopActiveAudio,
} from "../utils/audioPlayer";
import {
  evaluatePronunciationOffline,
  evaluateTutorTurnOffline,
} from "../utils/offlineEngine";

interface DailyClassFocusViewProps {
  milestone: SixMonthMilestone;
  activeSection: LessonModule;
  sectionMinutesSpent: number;
  overallDay: number;
  dayInMonth: number;
  todayLabel: string;
  phrases: PhraseItem[];
  listeningChallenge: {
    phrase: PhraseItem;
    optionsEs: string[];
  };
  practicedIds: string[];
  scoresByPhraseId: Record<string, number>;
  dailyCompleted: boolean;
  streakDays: number;
  onLogStudyMinute: (sectionId: string) => void;
  onPhraseEvaluated: (phraseId: string, accuracy: number, sectionId: string) => void;
  onDailyCompleted: (dayNumber: number) => void;
  onTutorTurnComplete: (sectionId: string) => void;
  onExit: () => void;
}

type FocusStep = "listening" | "speaking" | "claire";

const TEACHER_PORTRAIT =
  "/src/assets/images/teacher_portrait_1795775847879.jpg";

const SESSION_TOTAL_SECONDS = DAILY_SESSION_MINUTES * 60;

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function DailyClassFocusView({
  milestone,
  activeSection,
  sectionMinutesSpent,
  overallDay,
  dayInMonth,
  todayLabel,
  phrases,
  listeningChallenge,
  practicedIds,
  scoresByPhraseId,
  dailyCompleted,
  streakDays,
  onLogStudyMinute,
  onPhraseEvaluated,
  onDailyCompleted,
  onTutorTurnComplete,
  onExit,
}: DailyClassFocusViewProps) {
  const [step, setStep] = useState<FocusStep>("listening");

  // 30-minute session timer state
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerPaused, setIsTimerPaused] = useState(false);
  const loggedMinutesRef = useRef(0);

  // Step 1: Listening state
  const [listeningPick, setListeningPick] = useState<string | null>(null);
  const [showListeningText, setShowListeningText] = useState(false);
  const [isPlayingListening, setIsPlayingListening] = useState(false);

  // Step 2: Speaking phrases state (9 phrases per day)
  const [activeIndex, setActiveIndex] = useState(0);
  const [voice, setVoice] = useState<VoiceOption>("Kore");
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const [isPlayingOwnVoice, setIsPlayingOwnVoice] = useState(false);
  const [selectedWordIdx, setSelectedWordIdx] = useState<number | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluations, setEvaluations] = useState<
    Record<string, PronunciationEvaluation>
  >({});

  // Step 3: Claire oral practice for today's class
  const [claireDraft, setClaireDraft] = useState("");
  const [claireTurnCount, setClaireTurnCount] = useState(0);
  const [clairePrompt, setClairePrompt] = useState<{
    promptEs: string;
    promptEn: string;
    hintEs: string;
  }>(() => {
    const first = phrases[0];
    return first
      ? {
          promptEs: `Aplica lo de hoy: ¿cómo dirías en inglés “${first.spanish}”?`,
          promptEn: first.english,
          hintEs: first.linkingTipEs,
        }
      : {
          promptEs: milestone.classOpeningEs,
          promptEn: milestone.classOpeningEn,
          hintEs: milestone.classHintEs,
        };
  });
  const [claireLatest, setClaireLatest] = useState<{
    studentText: string;
    response: TutorResponse;
  } | null>(null);
  const [claireError, setClaireError] = useState<string | null>(null);
  const [portraitError, setPortraitError] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);

  const phraseRec = useAudioRecorder();
  const claireRec = useAudioRecorder();

  useEffect(() => {
    return () => {
      stopActiveAudio();
    };
  }, []);

  // Tick timer every second when active
  useEffect(() => {
    if (isTimerPaused) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [isTimerPaused]);

  // Credit each completed active minute into today's total & the active section's 30h tracker
  useEffect(() => {
    const wholeMinutes = Math.floor(elapsedSeconds / 60);
    if (wholeMinutes > loggedMinutesRef.current) {
      const delta = wholeMinutes - loggedMinutesRef.current;
      loggedMinutesRef.current = wholeMinutes;
      for (let i = 0; i < delta; i++) {
        onLogStudyMinute(activeSection.id);
      }
    }
  }, [elapsedSeconds, activeSection.id, onLogStudyMinute]);

  const currentPhrase = phrases[activeIndex] ?? phrases[0];
  const currentEval = currentPhrase
    ? evaluations[currentPhrase.id] ?? null
    : null;

  useEffect(() => {
    setSelectedWordIdx(null);
    setEvalError(null);
    setTtsError(null);
    phraseRec.clearClip();
  }, [activeIndex, phraseRec.clearClip]);

  const dailyPracticedCount = phrases.filter(
    (p) => Boolean(evaluations[p.id]) || practicedIds.includes(p.id)
  ).length;

  const isListeningCorrect =
    listeningPick === listeningChallenge.phrase.spanish;

  const remainingSeconds = Math.max(0, SESSION_TOTAL_SECONDS - elapsedSeconds);
  const timerGoalReached = elapsedSeconds >= SESSION_TOTAL_SECONDS;
  const timerPct = Math.min(100, (elapsedSeconds / SESSION_TOTAL_SECONDS) * 100);

  // Unified session progress (10% listening + 50% 9 phrases + 15% Claire + 25% 30-min timer)
  const listeningWeight = listeningPick ? 10 : 0;
  const phrasesWeight =
    phrases.length > 0 ? (dailyPracticedCount / phrases.length) * 50 : 0;
  const claireWeight = claireTurnCount >= 1 ? 15 : 0;
  const timerWeight = (timerPct / 100) * 25;
  const unifiedProgressPct = Math.min(
    100,
    Math.round(listeningWeight + phrasesWeight + claireWeight + timerWeight)
  );

  const sectionHoursSpent = (sectionMinutesSpent / 60).toFixed(1);
  const sectionPct = Math.min(
    100,
    Math.round((sectionMinutesSpent / SECTION_TARGET_MINUTES) * 100)
  );
  const remainingSectionSessions = Math.max(
    0,
    Math.ceil((SECTION_TARGET_MINUTES - sectionMinutesSpent) / DAILY_SESSION_MINUTES)
  );

  const handleStepChange = (nextStep: FocusStep) => {
    stopActiveAudio();
    setTtsError(null);
    setStep(nextStep);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePlayListening = () => {
    setTtsError(null);
    playNativeEnglish({
      text: listeningChallenge.phrase.english,
      speed: "normal",
      voice,
      onStart: () => setIsPlayingListening(true),
      onEnd: () => setIsPlayingListening(false),
      onError: (msg) => {
        setIsPlayingListening(false);
        setTtsError(msg);
      },
    });
  };

  const handlePlayPhrase = useCallback(
    (speed: "normal" | "slow") => {
      if (!currentPhrase) return;
      setTtsError(null);
      playNativeEnglish({
        text: currentPhrase.english,
        speed,
        voice,
        onStart: () => setIsPlayingTts(true),
        onEnd: () => setIsPlayingTts(false),
        onError: (msg) => {
          setIsPlayingTts(false);
          setTtsError(msg);
        },
      });
    },
    [currentPhrase, voice]
  );

  const handlePlayWord = useCallback(
    (wordText: string, idx: number) => {
      setSelectedWordIdx(idx);
      setTtsError(null);
      playNativeEnglish({
        text: wordText.replace(/[?!.,]/g, ""),
        speed: "slow",
        voice,
        onStart: () => setIsPlayingTts(true),
        onEnd: () => setIsPlayingTts(false),
        onError: (msg) => {
          setIsPlayingTts(false);
          setTtsError(msg);
        },
      });
    },
    [voice]
  );

  const handleTogglePhraseRecord = async () => {
    if (!currentPhrase) return;
    setEvalError(null);
    phraseRec.setMicError(null);
    stopActiveAudio();

    if (!phraseRec.isRecording) {
      await phraseRec.startRecording();
      return;
    }

    const clip = await phraseRec.stopRecording();
    if (!clip || clip.durationMs < 350) {
      setEvalError(
        "La grabación fue muy corta. Intenta hablar al menos 1 segundo."
      );
      return;
    }

    setIsEvaluating(true);
    try {
      const data = evaluatePronunciationOffline({
        targetPhrase: currentPhrase.english,
        spokenTranscript: clip.transcript,
        durationMs: clip.durationMs,
        phoneticGuide: `${currentPhrase.ipa} — ${currentPhrase.linkingTipEs}`,
      });

      setEvaluations((prev) => ({ ...prev, [currentPhrase.id]: data }));
      onPhraseEvaluated(currentPhrase.id, data.accuracy, activeSection.id);

      const completedNow = phrases.filter(
        (p) =>
          p.id === currentPhrase.id ||
          Boolean(evaluations[p.id]) ||
          practicedIds.includes(p.id)
      ).length;
      if (completedNow >= phrases.length) {
        onDailyCompleted(overallDay);
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const handlePlayOwnVoice = () => {
    if (!phraseRec.lastClip?.objectUrl) return;
    setIsPlayingOwnVoice(true);
    playAudioUrl(phraseRec.lastClip.objectUrl, () =>
      setIsPlayingOwnVoice(false)
    );
  };

  const runClaireTurn = (payload: {
    userText?: string;
    spokenTranscript?: string;
    durationMs?: number;
    evaluatedFromAudio: boolean;
  }) => {
    setClaireError(null);
    const data = evaluateTutorTurnOffline({
      month: milestone.month,
      mode: "comprehensive",
      turnIndex: claireTurnCount,
      expectedPromptEn: clairePrompt.promptEn,
      expectedPromptEs: clairePrompt.promptEs,
      userText: payload.userText,
      spokenTranscript: payload.spokenTranscript,
      durationMs: payload.durationMs,
      evaluatedFromAudio: payload.evaluatedFromAudio,
    });

    setClaireLatest({
      studentText: data.userTranscript || payload.userText || "(Audio local)",
      response: data,
    });

    const nextIdx = claireTurnCount + 1;
    setClaireTurnCount(nextIdx);
    if (nextIdx < phrases.length) {
      const nextPhrase = phrases[nextIdx];
      setClairePrompt({
        promptEs: `Frase ${nextIdx + 1} de hoy: ¿cómo dirías “${nextPhrase.spanish}”?`,
        promptEn: nextPhrase.english,
        hintEs: nextPhrase.linkingTipEs,
      });
    } else {
      setClairePrompt(data.nextExercisePrompt);
    }

    setClaireDraft("");
    onTutorTurnComplete(activeSection.id);
    if (data.pronunciationCorrection.evaluatedFromAudio) {
      onPhraseEvaluated(
        `daily-claire-${overallDay}-${nextIdx}`,
        data.pronunciationCorrection.accuracy,
        activeSection.id
      );
    }

    playNativeEnglish({
      text: data.teacherSpokenScript,
      speed: "normal",
      voice: "Kore",
      onError: () => {},
    });
  };

  const handleToggleClaireMic = async () => {
    setClaireError(null);
    claireRec.setMicError(null);
    stopActiveAudio();

    if (!claireRec.isRecording) {
      await claireRec.startRecording();
      return;
    }

    const clip = await claireRec.stopRecording();
    if (!clip || clip.durationMs < 350) {
      setClaireError(
        "El audio fue muy corto. Intenta hablar al menos 1 segundo."
      );
      return;
    }

    runClaireTurn({
      spokenTranscript: clip.transcript,
      durationMs: clip.durationMs,
      evaluatedFromAudio: true,
    });
  };

  const handleSubmitClaireText = (e: FormEvent) => {
    e.preventDefault();
    const clean = claireDraft.trim();
    if (!clean) return;
    stopActiveAudio();
    runClaireTurn({ userText: clean, evaluatedFromAudio: false });
  };

  const selectedWord =
    selectedWordIdx !== null && currentPhrase
      ? currentPhrase.words[selectedWordIdx]
      : null;

  const classFinishedToday =
    timerGoalReached ||
    ((dailyCompleted || dailyPracticedCount >= phrases.length) &&
      claireTurnCount >= 1);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Compact sticky focus top bar (<=15% mobile height) with 30:00 timer + progress bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopActiveAudio();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Salir</span>
          </button>

          <div className="text-center min-w-0">
            <p className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
              Clase de hoy · Día {overallDay}/180
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 truncate">
              {todayLabel} · {activeSection.sectionCode} · Nivel{" "}
              {milestone.level}
            </p>
          </div>

          {/* Live 30:00 Countdown Timer + Pause/Resume */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div
              aria-live="off"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs sm:text-sm font-mono font-semibold tabular-nums whitespace-nowrap ${
                timerGoalReached
                  ? "bg-emerald-50 border-emerald-200 text-[#059669]"
                  : isTimerPaused
                  ? "bg-amber-50 border-amber-200 text-[#B45309]"
                  : "bg-slate-50 border-slate-200 text-slate-900"
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span>
                {timerGoalReached
                  ? "30:00"
                  : formatClock(remainingSeconds)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setIsTimerPaused((p) => !p)}
              aria-label={
                isTimerPaused
                  ? "Reanudar cronómetro de clase"
                  : "Pausar cronómetro de clase"
              }
              title={isTimerPaused ? "Reanudar" : "Pausar"}
              className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer shrink-0"
            >
              {isTimerPaused ? (
                <Play className="w-3.5 h-3.5 fill-current" />
              ) : (
                <Pause className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Continuous Unified Session Progress Bar */}
        <div
          className="h-1.5 w-full bg-slate-100 overflow-hidden"
          role="progressbar"
          aria-valuenow={unifiedProgressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Avance de la clase diaria de 30 minutos"
        >
          <div
            style={{ width: `${unifiedProgressPct}%` }}
            className={`h-full transition-all duration-300 ${
              unifiedProgressPct >= 100 ? "bg-[#059669]" : "bg-[#0284C7]"
            }`}
          />
        </div>
      </header>

      {/* Focused Single-Day Class Content */}
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-7 space-y-5">
        {/* Compact 3-Step Switcher + Session Summary Strip */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-semibold text-[#0369A1]">
                  Sesión de 30 min · Mes {milestone.month} (Día {dayInMonth})
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums text-slate-700">
                  Avance {unifiedProgressPct}%
                </span>
                {isTimerPaused && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-[#B45309]">
                      Cronómetro en pausa
                    </span>
                  </>
                )}
              </div>
              <h1 className="font-display text-lg sm:text-xl font-semibold text-slate-900 text-balance">
                {activeSection.sectionCode}: {activeSection.titleEs}
              </h1>
              <p className="text-xs sm:text-sm text-slate-600">
                {milestone.speakingGoalEs}
              </p>
            </div>

            {/* Real 30-Hour Section Progress Box */}
            <div className="md:w-72 shrink-0 bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-slate-700">
                  Meta de esta sección
                </span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {sectionHoursSpent} h / {SECTION_TARGET_HOURS} h
                </span>
              </div>
              <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                <div
                  style={{ width: `${sectionPct}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${
                    sectionPct >= 100 ? "bg-[#059669]" : "bg-[#0284C7]"
                  }`}
                />
              </div>
              <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                {remainingSectionSessions === 0
                  ? "Meta de 30 horas completada"
                  : `${remainingSectionSessions} sesiones de 30 min restantes · Racha ${streakDays}d`}
              </p>
            </div>
          </div>

          {/* 3-Step Segmented Navigation */}
          <div
            role="tablist"
            aria-label="Pasos de la clase de hoy"
            className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
          >
            <button
              type="button"
              role="tab"
              aria-selected={step === "listening"}
              onClick={() => handleStepChange("listening")}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                step === "listening"
                  ? "bg-white text-slate-900 shadow-sm"
                  : listeningPick
                  ? "text-[#059669] hover:text-emerald-800"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {listeningPick && step !== "listening" ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Headphones className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">1. Oído</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={step === "speaking"}
              onClick={() => handleStepChange("speaking")}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                step === "speaking"
                  ? "bg-white text-slate-900 shadow-sm"
                  : dailyPracticedCount >= phrases.length
                  ? "text-[#059669] hover:text-emerald-800"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {dailyPracticedCount >= phrases.length && step !== "speaking" ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Mic className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate font-mono tabular-nums">
                2. Frases ({dailyPracticedCount}/{phrases.length})
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={step === "claire"}
              onClick={() => handleStepChange("claire")}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-md text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                step === "claire"
                  ? "bg-white text-slate-900 shadow-sm"
                  : claireTurnCount > 0
                  ? "text-[#059669] hover:text-emerald-800"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {claireTurnCount > 0 && step !== "claire" ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Languages className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">3. Con Claire</span>
            </button>
          </div>
        </div>

        {/* Completion Banner if 30:00 reached or all 9 phrases + Claire completed */}
        {classFinishedToday && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-display text-base font-semibold text-emerald-950">
                  {timerGoalReached
                    ? `¡Meta de 30 minutos cumplida hoy (Día ${overallDay})!`
                    : `¡Completaste las ${phrases.length} frases y la práctica oral de hoy!`}
                </p>
                <p className="text-xs sm:text-sm text-emerald-800">
                  Tu tiempo ya se sumó a {activeSection.sectionCode} ({sectionHoursSpent} h / {SECTION_TARGET_HOURS} h). Puedes seguir repasando o volver al menú.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                stopActiveAudio();
                onExit();
              }}
              className="px-4 py-2.5 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Volver al inicio
            </button>
          </div>
        )}

        {/* STEP 1: BLIND LISTENING FOR TODAY */}
        {step === "listening" && (
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Headphones className="w-5 h-5 text-[#0284C7] shrink-0" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Paso 1 · Entrenamiento de oído de hoy
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500">
                    Escucha primero sin leer y elige el significado correcto antes de practicar las {phrases.length} frases de hoy.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePlayListening}
                  disabled={isPlayingListening}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>
                    {isPlayingListening ? "Escuchando..." : "Escuchar frase"}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowListeningText((v) => !v)}
                  className="px-3.5 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer whitespace-nowrap"
                >
                  {showListeningText ? "Ocultar texto" : "Ver texto"}
                </button>
              </div>
            </div>

            {ttsError && (
              <p
                role="alert"
                className="text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {ttsError}
              </p>
            )}

            {(showListeningText || listeningPick) && (
              <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3">
                <p className="font-display text-lg font-semibold text-slate-900">
                  “{listeningChallenge.phrase.english}”
                </p>
                <p className="font-mono text-xs text-slate-500 mt-0.5">
                  {listeningChallenge.phrase.ipa}
                </p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-2.5">
              {listeningChallenge.optionsEs.map((option) => {
                const picked = listeningPick === option;
                const right = option === listeningChallenge.phrase.spanish;
                let cls =
                  "border-slate-200 bg-white text-slate-800 hover:border-[#0284C7] hover:bg-slate-50";
                if (listeningPick) {
                  if (right) {
                    cls = "border-emerald-400 bg-emerald-50 text-emerald-950";
                  } else if (picked) {
                    cls = "border-amber-400 bg-amber-50 text-amber-950";
                  }
                }
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => {
                      setListeningPick(option);
                      setShowListeningText(true);
                    }}
                    className={`text-left p-4 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${cls}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {listeningPick ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                  {isListeningCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                      <span className="text-[#059669]">
                        Excelente oído: captaste el sentido sin leer primero.
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                      <span className="text-[#B45309]">
                        Vuelve a escucharla mirando el texto para fijar el ritmo.
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleStepChange("speaking")}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>Practicar las {phrases.length} frases de hoy</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => handleStepChange("speaking")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <span>Ir directo a las {phrases.length} frases</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* STEP 2: TODAY'S 9 SPEAKING PHRASES (Two-Zone Layout on Desktop) */}
        {step === "speaking" && currentPhrase && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* LEFT ZONE: Interactive Phrase & Voice Recorder (7 cols) */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#0369A1]">
                    Paso 2 · Frase {activeIndex + 1} de {phrases.length}
                  </span>
                  <span>{currentPhrase.category}</span>
                </div>

                {/* Compact 9-Phrase Selector Bar */}
                <div
                  role="tablist"
                  aria-label="Frases de pronunciación de hoy"
                  className="grid grid-cols-5 sm:grid-cols-9 gap-1.5"
                >
                  {phrases.map((phrase, idx) => {
                    const isActive = idx === activeIndex;
                    const isDone =
                      Boolean(evaluations[phrase.id]) ||
                      practicedIds.includes(phrase.id);
                    return (
                      <button
                        key={phrase.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveIndex(idx)}
                        className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-lg border text-xs font-mono font-semibold tabular-nums transition-colors cursor-pointer ${
                          isActive
                            ? "bg-[#0284C7] border-[#0284C7] text-white"
                            : isDone
                            ? "bg-emerald-50 border-emerald-200 text-[#059669]"
                            : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300"
                        }`}
                      >
                        <span>{String(idx + 1).padStart(2, "0")}</span>
                        {isDone && !isActive && (
                          <Check className="w-3 h-3 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clickable word-by-word tokens */}
              <div className="space-y-3 pt-1">
                <div className="flex flex-wrap items-baseline gap-2">
                  {currentPhrase.words.map((word, idx) => {
                    const wordEval = currentEval?.wordScores?.[idx];
                    const isSelected = selectedWordIdx === idx;
                    let stateClasses =
                      "bg-slate-50 border-slate-200 text-slate-900 hover:border-[#0284C7] hover:bg-[#0284C7]/5";
                    if (wordEval) {
                      stateClasses = wordEval.matched
                        ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                        : "bg-amber-50 border-amber-300 text-amber-950";
                    } else if (isSelected) {
                      stateClasses =
                        "bg-[#0284C7]/10 border-[#0284C7] text-[#0369A1]";
                    }

                    return (
                      <button
                        key={`${currentPhrase.id}-w-${idx}`}
                        type="button"
                        onClick={() => handlePlayWord(word.text, idx)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-lg sm:text-2xl font-display font-semibold transition-colors cursor-pointer ${stateClasses}`}
                      >
                        <span>{word.text}</span>
                        {wordEval &&
                          (wordEval.matched ? (
                            <Check className="w-4 h-4 text-[#059669]" />
                          ) : (
                            <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                          ))}
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-1">
                  <p className="font-mono text-xs sm:text-sm text-slate-600">
                    {currentPhrase.ipa}
                  </p>
                  <p className="text-sm text-slate-500">
                    Guía aproximada:{" "}
                    <span className="font-medium text-slate-700">
                      “{currentPhrase.spanishApprox}”
                    </span>
                  </p>
                  <p className="text-base font-medium text-slate-800 pt-1">
                    {currentPhrase.spanish}
                  </p>
                </div>
              </div>

              {/* Audio playback controls */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayPhrase("normal")}
                    disabled={isPlayingTts}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>
                      {isPlayingTts ? "Reproduciendo..." : "Escuchar normal"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePlayPhrase("slow")}
                    disabled={isPlayingTts}
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium cursor-pointer whitespace-nowrap"
                  >
                    <Ear className="w-4 h-4 text-slate-600" />
                    <span>Modo lento</span>
                  </button>
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                  {(["Kore", "Puck"] as VoiceOption[]).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVoice(v)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
                        voice === v
                          ? "bg-white text-slate-900 shadow-sm"
                          : "text-slate-600"
                      }`}
                    >
                      {v === "Kore" ? "Femenina" : "Masculina"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Record voice */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleTogglePhraseRecord}
                      disabled={isEvaluating}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap ${
                        phraseRec.isRecording
                          ? "bg-[#DC2626] hover:bg-red-700 text-white"
                          : "bg-slate-900 hover:bg-slate-800 text-white"
                      } disabled:opacity-60`}
                    >
                      {phraseRec.isRecording ? (
                        <>
                          <Square className="w-4 h-4 fill-current" />
                          <span>Detener y evaluar</span>
                        </>
                      ) : (
                        <>
                          <Mic className="w-4 h-4" />
                          <span>
                            {isEvaluating
                              ? "Evaluando..."
                              : currentEval
                              ? "Grabar de nuevo"
                              : "Practicar en voz alta"}
                          </span>
                        </>
                      )}
                    </button>

                    {phraseRec.lastClip && !phraseRec.isRecording && (
                      <button
                        type="button"
                        onClick={handlePlayOwnVoice}
                        disabled={isPlayingOwnVoice}
                        className="inline-flex items-center gap-2 px-3.5 py-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-4 h-4" />
                        <span>
                          {isPlayingOwnVoice ? "Sonando..." : "Oír mi voz"}
                        </span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <div
                      aria-hidden="true"
                      className="flex items-center gap-1 h-7"
                    >
                      {phraseRec.levels.slice(0, 10).map((lvl, i) => (
                        <span
                          key={i}
                          style={{
                            transform: `scaleY(${
                              phraseRec.isRecording
                                ? Math.max(0.2, lvl)
                                : 0.18
                            })`,
                          }}
                          className={`w-1 h-6 rounded-full origin-center transition-transform duration-75 ${
                            phraseRec.isRecording
                              ? "bg-[#DC2626]"
                              : "bg-slate-300"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="font-mono text-xs text-slate-500 tabular-nums w-9 text-right">
                      {phraseRec.isRecording
                        ? `${(phraseRec.elapsedMs / 1000).toFixed(1)}s`
                        : "0.0s"}
                    </span>
                  </div>
                </div>

                {(phraseRec.micError || evalError || ttsError) && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{phraseRec.micError || evalError || ttsError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT ZONE: Coaching & Pronunciation Deck (5 cols) */}
            <aside className="lg:col-span-5 space-y-4">
              {currentEval && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 text-sm font-semibold ${
                        currentEval.status === "excellent"
                          ? "text-[#059669]"
                          : currentEval.status === "good"
                          ? "text-[#0369A1]"
                          : "text-[#B45309]"
                      }`}
                    >
                      {currentEval.status === "needs_practice" ? (
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                      )}
                      <span>
                        {currentEval.status === "excellent"
                          ? "Pronunciación muy clara"
                          : currentEval.status === "good"
                          ? "Buen ritmo, casi perfecto"
                          : "Sigue afinando estos sonidos"}
                      </span>
                    </span>
                    <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                      {currentEval.accuracy}%
                    </span>
                  </div>

                  <div className="bg-slate-50 rounded-lg p-3 space-y-0.5">
                    <p className="text-[11px] text-slate-500">Captado:</p>
                    <p className="text-sm font-medium text-slate-900">
                      “{currentEval.transcript}”
                    </p>
                  </div>

                  <p className="text-sm text-slate-700 leading-relaxed">
                    {currentEval.feedbackEs}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
                    <span>Foco: {currentEval.soundFocus}</span>
                    <button
                      type="button"
                      onClick={handleTogglePhraseRecord}
                      className="inline-flex items-center gap-1 font-semibold text-[#0284C7] cursor-pointer whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reintentar</span>
                    </button>
                  </div>
                </div>
              )}

              {selectedWord && (
                <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {selectedWord.text.replace(/[?!.,]/g, "")}
                    </h3>
                    <span className="font-mono text-xs text-slate-500">
                      {selectedWord.phonetic}
                    </span>
                  </div>
                  <p className="text-sm text-slate-600">
                    {selectedWord.noteEs ||
                      (selectedWord.stress
                        ? "Palabra acentuada clave dentro de la frase."
                        : "Palabra de enlace rápida; mantén la vocal corta.")}
                  </p>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="space-y-1">
                  <h2 className="font-display text-sm font-semibold text-slate-900">
                    Enlace natural
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {currentPhrase.linkingTipEs}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 space-y-1">
                  <h3 className="text-xs font-semibold text-slate-700">
                    Cuándo usar esta frase
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {currentPhrase.contextEs}
                  </p>
                </div>

                {scoresByPhraseId[currentPhrase.id] !== undefined && (
                  <p className="text-xs font-mono text-slate-500 tabular-nums">
                    Mejor precisión: {scoresByPhraseId[currentPhrase.id]}%
                  </p>
                )}

                <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
                  {activeIndex < phrases.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => prev + 1)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>
                        Siguiente frase (
                        {String(activeIndex + 2).padStart(2, "0")}/
                        {String(phrases.length).padStart(2, "0")})
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStepChange("claire")}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>Paso 3 · Cierre oral con Claire</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </aside>
          </section>
        )}

        {/* STEP 3: TODAY'S GUIDED SPEAKING PRACTICE WITH CLAIRE */}
        {step === "claire" && (
          <section className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  {!portraitError ? (
                    <img
                      src={TEACHER_PORTRAIT}
                      alt="Profesora Claire"
                      referrerPolicy="no-referrer"
                      onError={() => setPortraitError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs font-bold text-slate-600">
                      Claire
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#0369A1]">
                    Paso 3 · Cierre oral de la clase de hoy
                  </p>
                  <h2 className="font-display text-lg font-semibold text-slate-900">
                    Practica hoy con Profesora Claire
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    playNativeEnglish({
                      text: clairePrompt.promptEn,
                      speed: "normal",
                      voice: "Kore",
                      onError: () => {},
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Volume2 className="w-3.5 h-3.5 text-[#0284C7]" />
                  <span>Oír ejemplo</span>
                </button>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-1.5">
                <p className="text-sm sm:text-base font-medium text-slate-900">
                  {clairePrompt.promptEs}
                </p>
                <p className="font-display text-base sm:text-lg font-semibold text-slate-800">
                  “{clairePrompt.promptEn}”
                </p>
                <p className="text-xs text-slate-500">
                  Pista: {clairePrompt.hintEs}
                </p>
              </div>

              {(claireError || claireRec.micError) && (
                <div
                  role="alert"
                  className="flex items-start gap-2 text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{claireError || claireRec.micError}</span>
                </div>
              )}

              <form
                onSubmit={handleSubmitClaireText}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
              >
                <button
                  type="button"
                  onClick={handleToggleClaireMic}
                  className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    claireRec.isRecording
                      ? "bg-[#DC2626] hover:bg-red-700 text-white"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  }`}
                >
                  {claireRec.isRecording ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span>Enviar voz</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>Responder hablando</span>
                    </>
                  )}
                </button>

                {claireRec.isRecording ? (
                  <div className="flex-1 flex items-center gap-1 h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg">
                    {claireRec.levels.slice(0, 12).map((lvl, i) => (
                      <span
                        key={i}
                        style={{ transform: `scaleY(${Math.max(0.2, lvl)})` }}
                        className="w-1 h-6 bg-[#DC2626] rounded-full origin-center transition-transform duration-75"
                      />
                    ))}
                    <span className="ml-auto font-mono text-xs text-slate-600 tabular-nums">
                      {(claireRec.elapsedMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                ) : (
                  <div className="flex-1 flex items-center gap-2">
                    <input
                      type="text"
                      value={claireDraft}
                      onChange={(e) => setClaireDraft(e.target.value)}
                      placeholder="O escribe tu respuesta en inglés o español..."
                      className="flex-1 h-10 px-3.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                    />
                    <button
                      type="submit"
                      disabled={!claireDraft.trim()}
                      aria-label="Enviar respuesta"
                      className="h-10 px-3.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white inline-flex items-center justify-center cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </form>

              {claireLatest && (
                <div className="space-y-3 pt-2 border-t border-slate-100">
                  <p className="text-xs text-slate-500">
                    Tu respuesta:{" "}
                    <strong className="text-slate-800">
                      “{claireLatest.studentText}”
                    </strong>
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="bg-emerald-50/60 border border-emerald-200 rounded-lg p-3.5 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#059669]">
                          {claireLatest.response.translationCorrection.statusLabelEs}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            playNativeEnglish({
                              text: claireLatest.response.translationCorrection
                                .naturalEnglish,
                              speed: "normal",
                              voice: "Kore",
                              onError: () => {},
                            })
                          }
                          aria-label="Escuchar frase natural"
                          className="text-[#059669] cursor-pointer"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="font-display text-sm sm:text-base font-semibold text-slate-900">
                        {claireLatest.response.translationCorrection.naturalEnglish}
                      </p>
                      <p className="text-xs text-slate-600">
                        {claireLatest.response.translationCorrection.explanationEs}
                      </p>
                    </div>

                    <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-semibold text-slate-600">
                          Pronunciación
                        </span>
                        {claireLatest.response.pronunciationCorrection
                          .evaluatedFromAudio && (
                          <span className="font-mono text-sm font-bold text-slate-900 tabular-nums">
                            {claireLatest.response.pronunciationCorrection.accuracy}%
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-slate-500">
                        {claireLatest.response.pronunciationCorrection.phoneticIpa}
                      </p>
                      <p className="text-xs text-slate-700">
                        {claireLatest.response.pronunciationCorrection.articulatoryTipEs}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
