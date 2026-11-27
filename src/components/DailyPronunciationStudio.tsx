import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Ear,
  Headphones,
  Mic,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from "lucide-react";
import { SIX_MONTH_PLAN } from "../data/curriculum";
import {
  PhraseItem,
  PronunciationEvaluation,
  SixMonthMilestone,
  VoiceOption,
} from "../types/learning";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import { playAudioUrl, playNativeEnglish } from "../utils/audioPlayer";
import { MotivationCard } from "./MotivationCard";

interface DailyPronunciationStudioProps {
  milestone: SixMonthMilestone;
  overallDay: number;
  phrases: PhraseItem[];
  listeningChallenge: {
    phrase: PhraseItem;
    optionsEs: string[];
  };
  practicedIds: string[];
  scoresByPhraseId: Record<string, number>;
  dailyCompleted: boolean;
  streakDays: number;
  xp: number;
  todayMinutes: number;
  dailyGoalMinutes: 15 | 20 | 30;
  preferredStudyTime: string;
  todayTutorTurnsCount: number;
  todayPhrasalsCount: number;
  failedSectionsCount: number;
  onSelectMonth: (month: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onChangeDailyGoal: (min: 15 | 20 | 30) => void;
  onChangePreferredTime: (time: string) => void;
  onPhraseEvaluated: (phraseId: string, accuracy: number) => void;
  onDailyCompleted: (dayNumber: number) => void;
  onOpenLiveClass: () => void;
  onOpenDictionary: () => void;
  onOpenFailedSection: () => void;
}

export function DailyPronunciationStudio({
  milestone,
  overallDay,
  phrases,
  listeningChallenge,
  practicedIds,
  scoresByPhraseId,
  dailyCompleted,
  streakDays,
  xp,
  todayMinutes,
  dailyGoalMinutes,
  preferredStudyTime,
  todayTutorTurnsCount,
  todayPhrasalsCount,
  failedSectionsCount,
  onSelectMonth,
  onChangeDailyGoal,
  onChangePreferredTime,
  onPhraseEvaluated,
  onDailyCompleted,
  onOpenLiveClass,
  onOpenDictionary,
  onOpenFailedSection,
}: DailyPronunciationStudioProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [voice, setVoice] = useState<VoiceOption>("Kore");
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const [isPlayingOwnVoice, setIsPlayingOwnVoice] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const [selectedWordIdx, setSelectedWordIdx] = useState<number | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [evaluations, setEvaluations] = useState<
    Record<string, PronunciationEvaluation>
  >({});

  // Step 1: Blind listening comprehension state
  const [listeningPick, setListeningPick] = useState<string | null>(null);
  const [showListeningText, setShowListeningText] = useState(false);
  const [isPlayingListening, setIsPlayingListening] = useState(false);

  const {
    isRecording,
    levels,
    elapsedMs,
    micError,
    lastClip,
    startRecording,
    stopRecording,
    clearClip,
    setMicError,
  } = useAudioRecorder();

  useEffect(() => {
    setActiveIndex(0);
    setListeningPick(null);
    setShowListeningText(false);
  }, [milestone.month]);

  const currentPhrase = phrases[activeIndex] ?? phrases[0];
  const currentEval = evaluations[currentPhrase.id] ?? null;

  useEffect(() => {
    setSelectedWordIdx(null);
    setEvalError(null);
    setTtsError(null);
    clearClip();
  }, [activeIndex, milestone.month, clearClip]);

  const handlePlayListeningWarmup = () => {
    setTtsError(null);
    playNativeEnglish({
      text: listeningChallenge.phrase.english,
      speed: "normal",
      voice,
      onStart: () => setIsPlayingListening(true),
      onEnd: () => setIsPlayingListening(false),
      onError: (msg) => setTtsError(msg),
    });
  };

  const handlePlayPhrase = useCallback(
    (speed: "normal" | "slow") => {
      setTtsError(null);
      playNativeEnglish({
        text: currentPhrase.english,
        speed,
        voice,
        onStart: () => setIsPlayingTts(true),
        onEnd: () => setIsPlayingTts(false),
        onError: (msg) => setTtsError(msg),
      });
    },
    [currentPhrase.english, voice]
  );

  const handlePlayWord = useCallback(
    (wordText: string, idx: number) => {
      setSelectedWordIdx(idx);
      setTtsError(null);
      const cleanWord = wordText.replace(/[?!.,]/g, "");
      playNativeEnglish({
        text: cleanWord,
        speed: "slow",
        voice,
        onStart: () => setIsPlayingTts(true),
        onEnd: () => setIsPlayingTts(false),
        onError: (msg) => setTtsError(msg),
      });
    },
    [voice]
  );

  const handleToggleRecord = async () => {
    setEvalError(null);
    setMicError(null);

    if (!isRecording) {
      await startRecording();
      return;
    }

    const clip = await stopRecording();
    if (!clip || !clip.base64) {
      setEvalError(
        "La grabación fue demasiado corta. Intenta hablar al menos 1 segundo."
      );
      return;
    }

    setIsEvaluating(true);
    try {
      const response = await fetch("/api/evaluate-pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: clip.base64,
          mimeType: clip.mimeType,
          targetPhrase: currentPhrase.english,
          phoneticGuide: `${currentPhrase.ipa} — ${currentPhrase.linkingTipEs}`,
          studentLevel: milestone.level,
        }),
      });

      const data = (await response.json()) as PronunciationEvaluation & {
        error?: string;
      };

      if (!response.ok || typeof data.accuracy !== "number") {
        throw new Error(
          data.error || "No se pudo analizar la pronunciación en este momento."
        );
      }

      setEvaluations((prev) => ({ ...prev, [currentPhrase.id]: data }));
      onPhraseEvaluated(currentPhrase.id, data.accuracy);

      const completedCount = phrases.filter(
        (p) =>
          p.id === currentPhrase.id ||
          Boolean(evaluations[p.id]) ||
          practicedIds.includes(p.id)
      ).length;
      if (completedCount >= phrases.length) {
        onDailyCompleted(overallDay);
      }
    } catch (err: unknown) {
      setEvalError(
        err instanceof Error
          ? err.message
          : "Error de conexión al evaluar tu pronunciación."
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  const handlePlayOwnVoice = () => {
    if (!lastClip?.objectUrl) return;
    setIsPlayingOwnVoice(true);
    playAudioUrl(lastClip.objectUrl, () => setIsPlayingOwnVoice(false));
  };

  const formatTimer = (ms: number) => {
    const secs = (ms / 1000).toFixed(1);
    return `${secs}s`;
  };

  const selectedWord =
    selectedWordIdx !== null ? currentPhrase.words[selectedWordIdx] : null;

  const dailyPracticedCount = phrases.filter(
    (p) => Boolean(evaluations[p.id]) || practicedIds.includes(p.id)
  ).length;

  const isListeningCorrect =
    listeningPick === listeningChallenge.phrase.spanish;

  return (
    <section
      aria-label="Clase diaria dentro del plan de 6 meses"
      className="space-y-6"
    >
      {/* Header + Month Selector (Mes 1 to Mes 6) */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="font-semibold text-[#0369A1]">
              Plan 6 meses · Mes {milestone.month} de 6
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              Día {overallDay}/180
            </span>
            <span aria-hidden="true">·</span>
            <span>Nivel {milestone.level}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {milestone.dailyMinutes} min hoy
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            {milestone.titleEs}
          </h1>
        </div>

        {/* 6-Month Stage Selector */}
        <div
          role="group"
          aria-label="Elegir mes del plan de 6 meses"
          className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80 self-start lg:self-auto"
        >
          {SIX_MONTH_PLAN.map((m) => (
            <button
              key={m.month}
              type="button"
              onClick={() => onSelectMonth(m.month)}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                milestone.month === m.month
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Mes {m.month}
            </button>
          ))}
        </div>
      </div>

      {/* Month Goal Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500">
            Meta de comprensión ({milestone.weeksLabel})
          </p>
          <p className="text-sm text-slate-800">{milestone.listeningGoalEs}</p>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500">
            Meta de habla del mes
          </p>
          <p className="text-sm text-slate-800">{milestone.speakingGoalEs}</p>
        </div>

        <div className="md:text-right space-y-1">
          <p className="text-xs text-slate-500">Progreso de hoy</p>
          <p className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
            {dailyPracticedCount}/{phrases.length} frases{" "}
            <span className="text-xs font-sans font-normal text-slate-500">
              · Racha {streakDays} {streakDays === 1 ? "día" : "días"}
            </span>
          </p>
        </div>
      </div>

      {/* Daily Motivation & Missions Hub */}
      <MotivationCard
        streakDays={streakDays}
        xp={xp}
        todayMinutes={todayMinutes}
        dailyGoalMinutes={dailyGoalMinutes}
        preferredStudyTime={preferredStudyTime}
        dailyChallengeDone={dailyCompleted}
        todayTutorTurnsCount={todayTutorTurnsCount}
        todayPhrasalsCount={todayPhrasalsCount}
        failedSectionsCount={failedSectionsCount}
        onChangeDailyGoal={onChangeDailyGoal}
        onChangePreferredTime={onChangePreferredTime}
        onOpenDictionary={onOpenDictionary}
        onOpenLiveClass={onOpenLiveClass}
        onOpenFailedSection={onOpenFailedSection}
      />

      {/* BLOCK 1: Blind Listening Warmup (Train the Ear First!) */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Headphones className="w-5 h-5 text-[#0284C7] shrink-0" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Paso 1 · Entrenamiento de oído (sin leer primero)
              </h2>
              <p className="text-xs text-slate-500">
                Escucha la frase a ritmo natural y elige qué significa antes de ver el texto.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePlayListeningWarmup}
              disabled={isPlayingListening}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              <span>
                {isPlayingListening ? "Escuchando..." : "Escuchar frase oculta"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setShowListeningText((v) => !v)}
              className="px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
            >
              {showListeningText ? "Ocultar texto" : "Revelar texto"}
            </button>
          </div>
        </div>

        {(showListeningText || listeningPick) && (
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3">
            <p className="font-display text-base font-semibold text-slate-900">
              “{listeningChallenge.phrase.english}”
            </p>
            <p className="font-mono text-xs text-slate-500">
              {listeningChallenge.phrase.ipa}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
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
                className={`text-left p-3.5 rounded-lg border text-sm font-medium transition-colors cursor-pointer ${cls}`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {listeningPick && (
          <div className="flex items-center gap-2 text-xs font-medium">
            {isListeningCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                <span className="text-[#059669]">
                  Oído afinado: entendiste el sentido completo sin leer.
                </span>
              </>
            ) : (
              <>
                <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                <span className="text-[#B45309]">
                  Vuelve a escucharla mirando las palabras para asociar el ritmo real.
                </span>
              </>
            )}
          </div>
        )}
      </div>

      {/* BLOCK 2: Daily Speaking & Pronunciation Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT ZONE: Interactive Speaking Stage */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">
                Paso 2 · Habla y enlaza
              </span>
              <span aria-hidden="true">·</span>
              <span>{currentPhrase.category}</span>
            </div>

            {/* Phrase Queue Selector */}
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
                    className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <span className="font-mono tabular-nums">0{idx + 1}</span>
                    {isDone && (
                      <Check
                        className="w-3.5 h-3.5 text-[#059669]"
                        aria-label="Practicada"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-4">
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
                  stateClasses = "bg-[#0284C7]/10 border-[#0284C7] text-[#0369A1]";
                }

                return (
                  <button
                    key={`${currentPhrase.id}-w-${idx}`}
                    type="button"
                    onClick={() => handlePlayWord(word.text, idx)}
                    className={`group inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xl sm:text-2xl font-display font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0284C7] ${stateClasses}`}
                    title={`Escuchar "${word.text}"`}
                  >
                    <span>{word.text}</span>
                    {wordEval &&
                      (wordEval.matched ? (
                        <Check
                          className="w-4 h-4 text-[#059669] shrink-0"
                          aria-label="Pronunciación clara"
                        />
                      ) : (
                        <AlertTriangle
                          className="w-4 h-4 text-[#D97706] shrink-0"
                          aria-label="Practicar esta palabra"
                        />
                      ))}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 pt-1">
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
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handlePlayPhrase("normal")}
                disabled={isPlayingTts}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>{isPlayingTts ? "Reproduciendo..." : "Escuchar nativo"}</span>
              </button>

              <button
                type="button"
                onClick={() => handlePlayPhrase("slow")}
                disabled={isPlayingTts}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 disabled:opacity-60 text-slate-800 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    voice === v
                      ? "bg-white text-slate-900 shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {v === "Kore" ? "Voz femenina" : "Voz masculina"}
                </button>
              ))}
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

          <div className="pt-5 border-t border-slate-200 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleToggleRecord}
                  disabled={isEvaluating}
                  className={`inline-flex items-center gap-2.5 px-5 py-3 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ${
                    isRecording
                      ? "bg-[#DC2626] hover:bg-red-700 text-white focus-visible:ring-[#DC2626]"
                      : "bg-slate-900 hover:bg-slate-800 text-white focus-visible:ring-slate-900"
                  } disabled:opacity-60`}
                >
                  {isRecording ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span>Detener y evaluar</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>
                        {isEvaluating
                          ? "Analizando pronunciación..."
                          : currentEval
                          ? "Volver a intentar"
                          : "Grabar mi voz"}
                      </span>
                    </>
                  )}
                </button>

                {lastClip && !isRecording && (
                  <button
                    type="button"
                    onClick={handlePlayOwnVoice}
                    disabled={isPlayingOwnVoice}
                    className="inline-flex items-center gap-2 px-3.5 py-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-4 h-4 text-slate-600" />
                    <span>
                      {isPlayingOwnVoice ? "Sonando..." : "Escuchar mi voz"}
                    </span>
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                <div
                  aria-hidden="true"
                  className="flex items-center gap-1 h-8 px-2"
                >
                  {levels.map((lvl, i) => (
                    <span
                      key={i}
                      style={{
                        transform: `scaleY(${isRecording ? Math.max(0.2, lvl) : 0.18})`,
                      }}
                      className={`w-1 h-7 rounded-full origin-center transition-transform duration-75 ${
                        isRecording ? "bg-[#DC2626]" : "bg-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs text-slate-500 tabular-nums w-10 text-right">
                  {isRecording ? formatTimer(elapsedMs) : "0.0s"}
                </span>
              </div>
            </div>

            {(micError || evalError) && (
              <div
                role="alert"
                className="flex items-start gap-2.5 text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{micError || evalError}</span>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT ZONE: Phonetic & Coaching Deck */}
        <aside className="lg:col-span-5 space-y-4">
          {currentEval ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  {currentEval.status === "excellent" ? (
                    <CheckCircle2 className="w-5 h-5 text-[#059669] shrink-0" />
                  ) : currentEval.status === "good" ? (
                    <CheckCircle2 className="w-5 h-5 text-[#0284C7] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" />
                  )}
                  <span
                    className={`text-sm font-semibold ${
                      currentEval.status === "excellent"
                        ? "text-[#059669]"
                        : currentEval.status === "good"
                        ? "text-[#0369A1]"
                        : "text-[#B45309]"
                    }`}
                  >
                    {currentEval.status === "excellent"
                      ? "Pronunciación muy clara"
                      : currentEval.status === "good"
                      ? "Buen ritmo, casi perfecto"
                      : "Sigue afinando estos sonidos"}
                  </span>
                </div>
                <span className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
                  {currentEval.accuracy}%
                </span>
              </div>

              <div className="bg-slate-50 rounded-lg p-3.5 space-y-1">
                <p className="text-xs text-slate-500">Lo que captó tu profesora:</p>
                <p className="text-sm font-medium text-slate-900">
                  “{currentEval.transcript || "Sin voz clara detectada"}”
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">
                  Devolución de Claire
                </p>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {currentEval.feedbackEs}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">
                  Foco:{" "}
                  <strong className="text-slate-800">
                    {currentEval.soundFocus}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={() => handleToggleRecord()}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reintentar</span>
                </button>
              </div>
            </div>
          ) : null}

          {selectedWord && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {selectedWord.text.replace(/[?!.,]/g, "")}
                </h3>
                <span className="font-mono text-xs text-slate-500">
                  {selectedWord.phonetic}
                </span>
              </div>
              <p className="text-sm text-slate-600">
                {selectedWord.noteEs ||
                  (selectedWord.stress
                    ? "Palabra clave acentuada dentro del ritmo de la frase."
                    : "Palabra de enlace rápida; mantén la vocal corta.")}
              </p>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="space-y-1.5">
              <h2 className="font-display text-base font-semibold text-slate-900">
                Cómo sonaría natural (enlace)
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {currentPhrase.linkingTipEs}
              </p>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-700">
                Cuándo usar esta frase
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {currentPhrase.contextEs}
              </p>
            </div>

            {scoresByPhraseId[currentPhrase.id] !== undefined && (
              <p className="text-xs font-mono text-slate-500 tabular-nums">
                Mejor precisión en esta frase: {scoresByPhraseId[currentPhrase.id]}%
              </p>
            )}

            {/* Next Phrase + Direct Transition to Live Class with Claire */}
            <div className="pt-4 border-t border-slate-100 space-y-2.5">
              {!dailyCompleted && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveIndex((prev) => (prev + 1) % phrases.length)
                  }
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-900 text-sm font-semibold transition-colors cursor-pointer"
                >
                  <span>
                    Siguiente frase (0{((activeIndex + 1) % phrases.length) + 1})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={onOpenLiveClass}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <span>
                  Paso 3 · Practicar el Mes {milestone.month} en clase con Claire
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
