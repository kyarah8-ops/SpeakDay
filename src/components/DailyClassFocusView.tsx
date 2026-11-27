import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Ear,
  Headphones,
  Languages,
  Mic,
  Play,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import {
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
  onPhraseEvaluated: (phraseId: string, accuracy: number) => void;
  onDailyCompleted: (dayNumber: number) => void;
  onTutorTurnComplete: () => void;
  onExit: () => void;
}

type FocusStep = "listening" | "speaking" | "claire";

const TEACHER_PORTRAIT =
  "/src/assets/images/teacher_portrait_1795775847879.jpg";

export function DailyClassFocusView({
  milestone,
  overallDay,
  dayInMonth,
  todayLabel,
  phrases,
  listeningChallenge,
  practicedIds,
  scoresByPhraseId,
  dailyCompleted,
  streakDays,
  onPhraseEvaluated,
  onDailyCompleted,
  onTutorTurnComplete,
  onExit,
}: DailyClassFocusViewProps) {
  const [step, setStep] = useState<FocusStep>("listening");

  // Step 1: Listening state
  const [listeningPick, setListeningPick] = useState<string | null>(null);
  const [showListeningText, setShowListeningText] = useState(false);
  const [isPlayingListening, setIsPlayingListening] = useState(false);

  // Step 2: Speaking phrases state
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

  const currentPhrase = phrases[activeIndex] ?? phrases[0];
  const currentEval = currentPhrase ? evaluations[currentPhrase.id] ?? null : null;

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
      onPhraseEvaluated(currentPhrase.id, data.accuracy);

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
        promptEs: `Siguiente frase de hoy: ¿cómo dirías “${nextPhrase.spanish}”?`,
        promptEn: nextPhrase.english,
        hintEs: nextPhrase.linkingTipEs,
      });
    } else {
      setClairePrompt(data.nextExercisePrompt);
    }

    setClaireDraft("");
    onTutorTurnComplete();
    if (data.pronunciationCorrection.evaluatedFromAudio) {
      onPhraseEvaluated(
        `daily-claire-${overallDay}-${nextIdx}`,
        data.pronunciationCorrection.accuracy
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
      setClaireError("El audio fue muy corto. Intenta hablar al menos 1 segundo.");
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
    (dailyCompleted || dailyPracticedCount >= phrases.length) &&
    claireTurnCount >= 1;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Minimal focused top bar — ONLY today's class */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopActiveAudio();
              onExit();
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-semibold text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Salir</span>
          </button>

          <div className="text-center min-w-0">
            <p className="font-display text-sm sm:text-base font-bold text-slate-900 truncate">
              Clase de hoy · Día {overallDay}/180
            </p>
            <p className="text-[11px] sm:text-xs text-slate-500 truncate">
              {todayLabel} · Mes {milestone.month} (Día {dayInMonth}) · Nivel{" "}
              {milestone.level}
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono font-semibold text-[#0369A1] bg-sky-50 border border-sky-200 px-2.5 py-1 rounded-md shrink-0">
            <Calendar className="w-3.5 h-3.5" />
            <span>{milestone.dailyMinutes} min</span>
          </div>
        </div>

        {/* 3-Step Daily Class Stepper */}
        <div className="border-t border-slate-100 bg-slate-50/70">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-2 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleStepChange("listening")}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                step === "listening"
                  ? "bg-[#0284C7] text-white shadow-sm"
                  : listeningPick
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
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
              onClick={() => handleStepChange("speaking")}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                step === "speaking"
                  ? "bg-[#0284C7] text-white shadow-sm"
                  : dailyPracticedCount >= phrases.length
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
              }`}
            >
              {dailyPracticedCount >= phrases.length && step !== "speaking" ? (
                <Check className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <Mic className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">
                2. Frases ({dailyPracticedCount}/{phrases.length})
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleStepChange("claire")}
              className={`flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                step === "claire"
                  ? "bg-[#0284C7] text-white shadow-sm"
                  : claireTurnCount > 0
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-white text-slate-600 border border-slate-200 hover:text-slate-900"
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
      </header>

      {/* Focused Single-Day Class Content */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Today's Theme Summary Strip */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-[#0369A1]">
              Sesión asignada para hoy · {milestone.weeksLabel}
            </p>
            <h1 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
              {milestone.titleEs}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">
              Meta de hoy: {milestone.speakingGoalEs}
            </p>
          </div>
          <div className="sm:text-right shrink-0">
            <p className="text-xs text-slate-500">Avance de hoy</p>
            <p className="font-mono text-base font-semibold text-slate-900 tabular-nums">
              {dailyPracticedCount}/{phrases.length} frases · Racha {streakDays}{" "}
              {streakDays === 1 ? "día" : "días"}
            </p>
          </div>
        </div>

        {/* Completion Banner if finished */}
        {classFinishedToday && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-[#059669] shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-display text-base font-semibold text-emerald-950">
                  ¡Completaste la clase de hoy (Día {overallDay})!
                </p>
                <p className="text-xs sm:text-sm text-emerald-800">
                  Puedes seguir practicando frases con Claire o regresar al menú principal.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                stopActiveAudio();
                onExit();
              }}
              className="px-4 py-2 rounded-lg bg-[#059669] hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer shrink-0"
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
                    Escucha primero sin leer y selecciona lo que entendiste.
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
                  className="px-3 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs sm:text-sm font-medium text-slate-700 cursor-pointer whitespace-nowrap"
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

            {listeningPick && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
                  {isListeningCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
                      <span className="text-[#059669]">
                        ¡Excelente oído! Captaste la idea sin leer primero.
                      </span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                      <span className="text-[#B45309]">
                        Vuelve a escucharla viendo la frase para entrenar el ritmo.
                      </span>
                    </>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleStepChange("speaking")}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                >
                  <span>Pasar a las frases de hoy</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {!listeningPick && (
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={() => handleStepChange("speaking")}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
                >
                  <span>Saltar al Paso 2</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </section>
        )}

        {/* STEP 2: TODAY'S 3 SPEAKING PHRASES */}
        {step === "speaking" && currentPhrase && (
          <section className="space-y-5">
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#0369A1]">
                    Paso 2 · Frase {activeIndex + 1} de {phrases.length} del día
                  </p>
                  <p className="text-xs text-slate-500">
                    {currentPhrase.category} · Toca cualquier palabra para oírla lento
                  </p>
                </div>

                <div
                  role="tablist"
                  aria-label="Frases de la clase de hoy"
                  className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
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
                        className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                          isActive
                            ? "bg-white text-slate-900 shadow-sm"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        <span className="font-mono tabular-nums">
                          0{idx + 1}
                        </span>
                        {isDone && (
                          <Check className="w-3.5 h-3.5 text-[#059669]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Clickable words */}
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
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xl sm:text-2xl font-display font-semibold transition-colors cursor-pointer ${stateClasses}`}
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
                <p className="font-mono text-sm text-slate-600">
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

              {selectedWord && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-semibold text-slate-900">
                      {selectedWord.text.replace(/[?!.,]/g, "")}{" "}
                      <span className="font-mono text-xs font-normal text-slate-500">
                        {selectedWord.phonetic}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {selectedWord.noteEs ||
                        (selectedWord.stress
                          ? "Palabra acentuada clave dentro de la frase."
                          : "Palabra de enlace rápida; mantén la vocal corta.")}
                    </p>
                  </div>
                </div>
              )}

              {/* Audio playback controls */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handlePlayPhrase("normal")}
                    disabled={isPlayingTts}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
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
                    className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-medium cursor-pointer"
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
                      className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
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
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-lg text-sm font-semibold cursor-pointer ${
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
                        className="inline-flex items-center gap-2 px-3.5 py-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium cursor-pointer"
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

                {currentEval && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900">
                        {currentEval.status === "excellent"
                          ? "Pronunciación muy clara"
                          : currentEval.status === "good"
                          ? "Buen ritmo, casi perfecto"
                          : "Sigue afinando estos sonidos"}
                      </span>
                      <span className="font-mono text-xl font-bold text-slate-900 tabular-nums">
                        {currentEval.accuracy}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-600">
                      Captado:{" "}
                      <strong className="text-slate-900">
                        “{currentEval.transcript}”
                      </strong>
                    </p>
                    <p className="text-sm text-slate-700">
                      {currentEval.feedbackEs}
                    </p>
                    <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                      <span>Foco: {currentEval.soundFocus}</span>
                      <button
                        type="button"
                        onClick={handleTogglePhraseRecord}
                        className="inline-flex items-center gap-1 font-semibold text-[#0284C7] cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reintentar</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Linking Tip & Next Action */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-0.5 text-xs sm:text-sm text-slate-600">
                  <p>
                    <strong className="text-slate-800">Enlace natural:</strong>{" "}
                    {currentPhrase.linkingTipEs}
                  </p>
                  {scoresByPhraseId[currentPhrase.id] !== undefined && (
                    <p className="font-mono text-xs text-slate-500">
                      Mejor puntaje: {scoresByPhraseId[currentPhrase.id]}%
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {activeIndex < phrases.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => prev + 1)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>Siguiente frase (0{activeIndex + 2})</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleStepChange("claire")}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
                    >
                      <span>Paso 3 · Hablar con Claire</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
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
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer shrink-0"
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
                          <span className="font-mono text-sm font-bold text-slate-900">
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
