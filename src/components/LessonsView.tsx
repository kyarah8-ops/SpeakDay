import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Ear,
  Mic,
  Square,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  DAILY_SESSION_MINUTES,
  LESSON_MODULES,
  LEVEL_OVERVIEWS,
  SECTION_TARGET_HOURS,
  SECTION_TARGET_MINUTES,
  SIX_MONTH_PLAN,
} from "../data/curriculum";
import { MONTHLY_EXAMS } from "../data/dictionaryAndExams";
import {
  CefrLevel,
  LessonModule,
  MonthlyExamRecord,
  PronunciationEvaluation,
} from "../types/learning";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import { playNativeEnglish } from "../utils/audioPlayer";
import { evaluatePronunciationOffline } from "../utils/offlineEngine";
import { MonthlyExamRunner } from "./MonthlyExamRunner";

interface LessonsViewProps {
  activeLevel: CefrLevel;
  activePlanMonth: 1 | 2 | 3 | 4 | 5 | 6;
  completedLessonIds: string[];
  failedSectionIds: string[];
  monthlyExamResults: Record<number, MonthlyExamRecord>;
  practicedPhraseIds: string[];
  scoresByPhraseId: Record<string, number>;
  sectionMinutesById: Record<string, number>;
  initialLessonId?: string | null;
  onSelectLevel: (level: CefrLevel) => void;
  onSelectMonth: (month: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onPhraseEvaluated: (
    phraseId: string,
    accuracy: number,
    sectionId?: string
  ) => void;
  onLessonCompleted: (lessonId: string) => void;
  onFinishMonthlyExam: (result: {
    month: 1 | 2 | 3 | 4 | 5 | 6;
    score: number;
    passed: boolean;
    wrongTopics: string[];
    sectionIds: string[];
  }) => void;
  onClearInitialLesson?: () => void;
}

export function LessonsView({
  activeLevel,
  activePlanMonth,
  completedLessonIds,
  failedSectionIds,
  monthlyExamResults,
  practicedPhraseIds,
  scoresByPhraseId,
  sectionMinutesById,
  initialLessonId,
  onSelectLevel,
  onSelectMonth,
  onPhraseEvaluated,
  onLessonCompleted,
  onFinishMonthlyExam,
  onClearInitialLesson,
}: LessonsViewProps) {
  const [activeLesson, setActiveLesson] = useState<LessonModule | null>(null);
  const [activeExamMonth, setActiveExamMonth] = useState<
    1 | 2 | 3 | 4 | 5 | 6 | null
  >(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isPlayingTts, setIsPlayingTts] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evalResult, setEvalResult] = useState<PronunciationEvaluation | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  const {
    isRecording,
    levels,
    micError,
    startRecording,
    stopRecording,
    setMicError,
  } = useAudioRecorder();

  useEffect(() => {
    if (initialLessonId) {
      const target = LESSON_MODULES.find((m) => m.id === initialLessonId);
      if (target) {
        onSelectLevel(target.level);
        setActiveLesson(target);
        setStepIdx(0);
        setSelectedOption(null);
        setEvalResult(null);
        setErrorMsg(null);
      }
      onClearInitialLesson?.();
    }
  }, [initialLessonId, onClearInitialLesson, onSelectLevel]);

  const levelInfo =
    LEVEL_OVERVIEWS.find((l) => l.level === activeLevel) ?? LEVEL_OVERVIEWS[0];
  const levelSections = LESSON_MODULES.filter((m) => m.level === activeLevel);
  const completedInLevel = levelSections.filter((s) =>
    completedLessonIds.includes(s.id)
  ).length;

  const openLesson = (lesson: LessonModule) => {
    setActiveExamMonth(null);
    setActiveLesson(lesson);
    setStepIdx(0);
    setSelectedOption(null);
    setEvalResult(null);
    setErrorMsg(null);
  };

  const handleSelectPhraseStep = (nextIndex: number) => {
    setStepIdx(nextIndex);
    setSelectedOption(null);
    setEvalResult(null);
    setErrorMsg(null);
  };

  if (activeExamMonth !== null) {
    const examConfig =
      MONTHLY_EXAMS.find((e) => e.month === activeExamMonth) ??
      MONTHLY_EXAMS[0];
    return (
      <MonthlyExamRunner
        exam={examConfig}
        previousRecord={monthlyExamResults[activeExamMonth]}
        onFinishExam={onFinishMonthlyExam}
        onClose={() => setActiveExamMonth(null)}
        onReviewSection={(sectionId) => {
          setActiveExamMonth(null);
          const sec = LESSON_MODULES.find((m) => m.id === sectionId);
          if (sec) openLesson(sec);
        }}
      />
    );
  }

  if (activeLesson) {
    const phrase = activeLesson.phrases[stepIdx];
    const isClozeCorrect = selectedOption === phrase.clozePrompt.missing;
    const isLastStep = stepIdx === activeLesson.phrases.length - 1;

    const handleListen = (speed: "normal" | "slow") => {
      setErrorMsg(null);
      playNativeEnglish({
        text: phrase.english,
        speed,
        voice: "Kore",
        onStart: () => setIsPlayingTts(true),
        onEnd: () => setIsPlayingTts(false),
        onError: (msg) => setErrorMsg(msg),
      });
    };

    const handleRecordToggle = async () => {
      setErrorMsg(null);
      setMicError(null);
      if (!isRecording) {
        await startRecording();
        return;
      }

      const clip = await stopRecording();
      if (!clip || clip.durationMs < 350) {
        setErrorMsg("La grabación fue muy corta. Inténtalo de nuevo.");
        return;
      }

      setIsEvaluating(true);
      try {
        const data = evaluatePronunciationOffline({
          targetPhrase: phrase.english,
          spokenTranscript: clip.transcript,
          durationMs: clip.durationMs,
          phoneticGuide: phrase.ipa,
        });
        setEvalResult(data);
        onPhraseEvaluated(phrase.id, data.accuracy, activeLesson.id);
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "No se pudo evaluar el audio en este momento."
        );
      } finally {
        setIsEvaluating(false);
      }
    };

    const handleNext = () => {
      if (isLastStep) {
        onLessonCompleted(activeLesson.id);
        setActiveLesson(null);
      } else {
        handleSelectPhraseStep(stepIdx + 1);
      }
    };

    return (
      <section aria-label="Sección interactiva activa" className="space-y-6">
        {/* Top bar of lesson runner */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <button
            type="button"
            onClick={() => setActiveLesson(null)}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver a {activeLesson.level}</span>
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              Nivel {activeLesson.level} · {activeLesson.sectionCode}
            </span>
            <span aria-hidden="true">·</span>
            <span>{activeLesson.titleEs}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700 tabular-nums">
              {((sectionMinutesById[activeLesson.id] ?? 0) / 60).toFixed(1)} h /{" "}
              {SECTION_TARGET_HOURS} h
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700 tabular-nums">
              Paso {stepIdx + 1} de {activeLesson.phrases.length}
            </span>
          </div>
        </div>

        {/* Step progress bar */}
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${activeLesson.phrases.length}, minmax(0, 1fr))`,
          }}
          aria-hidden="true"
        >
          {activeLesson.phrases.map((p, idx) => (
            <div
              key={p.id}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= stepIdx ? "bg-[#0284C7]" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        {/* Interactive 2-step micro-lesson */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Exercise 1: Interactive Cloze / Natural Choice */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">
                Ejercicio 1 · Completa la expresión natural
              </p>
              <h2 className="font-display text-xl font-semibold text-slate-900">
                {phrase.spanish}
              </h2>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-5">
              <p className="font-display text-xl sm:text-2xl font-semibold text-slate-900 leading-relaxed">
                {phrase.clozePrompt.before}{" "}
                <span
                  className={`inline-block min-w-20 px-2.5 py-0.5 rounded-md border text-center mx-1 ${
                    selectedOption
                      ? isClozeCorrect
                        ? "bg-emerald-50 border-emerald-300 text-emerald-900"
                        : "bg-amber-50 border-amber-300 text-amber-900"
                      : "bg-white border-dashed border-slate-400 text-slate-400"
                  }`}
                >
                  {selectedOption || "______"}
                </span>{" "}
                {phrase.clozePrompt.after}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {phrase.clozePrompt.options.map((option) => {
                const isPicked = selectedOption === option;
                const isRight = option === phrase.clozePrompt.missing;
                let btnStyle =
                  "border-slate-200 bg-white text-slate-800 hover:border-[#0284C7] hover:bg-slate-50";
                if (isPicked) {
                  btnStyle = isRight
                    ? "border-emerald-400 bg-emerald-50 text-emerald-900"
                    : "border-amber-400 bg-amber-50 text-amber-900";
                }

                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedOption(option)}
                    className={`px-4 py-2.5 rounded-lg border text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${btnStyle}`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            {selectedOption && (
              <div
                className={`rounded-lg p-4 border text-sm space-y-1 ${
                  isClozeCorrect
                    ? "bg-emerald-50/70 border-emerald-200 text-emerald-950"
                    : "bg-amber-50/70 border-amber-200 text-amber-950"
                }`}
              >
                <div className="flex items-center gap-2 font-semibold">
                  {isClozeCorrect ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                      <span>Correcto</span>
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                      <span>
                        La opción natural es “{phrase.clozePrompt.missing}”
                      </span>
                    </>
                  )}
                </div>
                <p className="text-slate-700 leading-relaxed">
                  {phrase.clozePrompt.explanationEs}
                </p>
              </div>
            )}
          </div>

          {/* Exercise 2: Listen & Speak Out Loud */}
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500">
                Ejercicio 2 · Escucha y dilo en voz alta
              </p>
              <h3 className="font-display text-2xl font-semibold text-slate-900 text-balance">
                {phrase.english}
              </h3>
              <p className="font-mono text-xs text-slate-500 pt-1">
                {phrase.ipa}
              </p>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              {phrase.linkingTipEs}
            </p>

            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleListen("normal")}
                disabled={isPlayingTts}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Volume2 className="w-4 h-4" />
                <span>Escuchar nativo</span>
              </button>

              <button
                type="button"
                onClick={() => handleListen("slow")}
                disabled={isPlayingTts}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-100 hover:bg-slate-200/80 disabled:opacity-60 text-slate-800 text-sm font-medium transition-colors cursor-pointer whitespace-nowrap"
              >
                <Ear className="w-4 h-4 text-slate-600" />
                <span>Lento</span>
              </button>

              <button
                type="button"
                onClick={handleRecordToggle}
                disabled={isEvaluating}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  isRecording
                    ? "bg-[#DC2626] hover:bg-red-700 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                } disabled:opacity-60`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>Detener</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>
                      {isEvaluating ? "Evaluando..." : "Practicar voz"}
                    </span>
                  </>
                )}
              </button>
            </div>

            {isRecording && (
              <div className="flex items-center gap-1 h-7" aria-hidden="true">
                {levels.map((lvl, idx) => (
                  <span
                    key={idx}
                    style={{ transform: `scaleY(${Math.max(0.2, lvl)})` }}
                    className="w-1 h-6 bg-[#DC2626] rounded-full origin-center transition-transform duration-75"
                  />
                ))}
              </div>
            )}

            {(micError || errorMsg) && (
              <p
                role="alert"
                className="text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {micError || errorMsg}
              </p>
            )}

            {evalResult && (
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Evaluación del profesor
                  </span>
                  <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                    {evalResult.accuracy}%
                  </span>
                </div>
                <p className="text-sm text-slate-700">{evalResult.feedbackEs}</p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>
                  {isLastStep ? "Completar sección" : "Siguiente frase"}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Programa por niveles y secciones" className="space-y-6">
      {/* Header & CEFR Level Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Programa estructurado para adultos</span>
            <span aria-hidden="true">·</span>
            <span>Avance por niveles A1 a B2</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Niveles y secciones de inglés real
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Seleccionar nivel CEFR"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80 self-start lg:self-auto"
        >
          {LEVEL_OVERVIEWS.map((lvl) => {
            const isActive = activeLevel === lvl.level;
            const sectionsForLvl = LESSON_MODULES.filter(
              (m) => m.level === lvl.level
            );
            const doneCount = sectionsForLvl.filter((s) =>
              completedLessonIds.includes(s.id)
            ).length;

            return (
              <button
                key={lvl.level}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectLevel(lvl.level)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>Nivel {lvl.level}</span>
                <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                  {doneCount}/{sectionsForLvl.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Level Summary Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {levelInfo.nameEs}
          </h2>
          <p className="text-sm text-slate-700">{levelInfo.goalEs}</p>
          <p className="text-xs text-slate-500">{levelInfo.recommendedForEs}</p>
        </div>

        <div className="shrink-0 space-y-1.5 md:text-right">
          <p className="text-xs text-slate-500">Progreso del nivel</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {completedInLevel}/{levelSections.length}{" "}
            <span className="text-sm font-sans font-normal text-slate-500">
              secciones
            </span>
          </p>
        </div>
      </div>

      {/* 6-Month Timeline Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-700">
            Calendario de 6 meses (30 min diarios · 30 h por sección para dominar inglés hablado)
          </p>
          <span className="text-xs text-slate-500">
            Haz clic en un mes para ver sus secciones
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {SIX_MONTH_PLAN.map((m) => {
            const isSelectedMonth = m.month === activePlanMonth;
            const examRec = monthlyExamResults[m.month];
            return (
              <button
                key={m.month}
                type="button"
                onClick={() => onSelectMonth(m.month)}
                className={`text-left p-3 rounded-lg border transition-colors cursor-pointer space-y-1 ${
                  isSelectedMonth
                    ? "bg-[#0284C7]/5 border-[#0284C7]"
                    : examRec?.status === "failed"
                    ? "bg-red-50/50 border-red-200 hover:border-red-300"
                    : examRec?.status === "passed"
                    ? "bg-emerald-50/40 border-emerald-200 hover:border-emerald-300"
                    : "bg-slate-50/70 border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span
                    className={
                      isSelectedMonth
                        ? "text-[#0369A1]"
                        : examRec?.status === "failed"
                        ? "text-[#DC2626]"
                        : "text-slate-900"
                    }
                  >
                    Mes {m.month}
                  </span>
                  <span className="font-mono text-slate-500">
                    {examRec
                      ? `${examRec.score}%`
                      : m.level}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                  {m.titleEs.replace(`Mes ${m.month} · `, "")}
                </p>
                {examRec && (
                  <p
                    className={`text-[10px] font-semibold ${
                      examRec.status === "passed"
                        ? "text-[#059669]"
                        : "text-[#DC2626]"
                    }`}
                  >
                    {examRec.status === "passed" ? "Aprobado" : "Reprobado"}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Monthly Exam Card for Active Month */}
      {(() => {
        const activeExam =
          MONTHLY_EXAMS.find((e) => e.month === activePlanMonth) ??
          MONTHLY_EXAMS[0];
        const examRec = monthlyExamResults[activePlanMonth];
        const isPassed = examRec?.status === "passed";
        const isFailed = examRec?.status === "failed";

        return (
          <div
            className={`border rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 ${
              isFailed
                ? "bg-red-50/60 border-red-300"
                : isPassed
                ? "bg-emerald-50/50 border-emerald-300"
                : "bg-white border-slate-200"
            }`}
          >
            <div className="space-y-1.5 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                {isPassed ? (
                  <span className="inline-flex items-center gap-1 text-[#059669]">
                    <Award className="w-4 h-4" />
                    <span>Examen aprobado ({examRec.score}%)</span>
                  </span>
                ) : isFailed ? (
                  <span className="inline-flex items-center gap-1 text-[#DC2626]">
                    <XCircle className="w-4 h-4" />
                    <span>
                      Sección reprobada ({examRec.score}% · mínimo{" "}
                      {activeExam.passingScore}%)
                    </span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#0369A1]">
                    <ClipboardCheck className="w-4 h-4" />
                    <span>Evaluación mensual obligatoria</span>
                  </span>
                )}
                <span aria-hidden="true" className="text-slate-400">
                  ·
                </span>
                <span className="text-slate-600 font-normal">
                  Mes {activePlanMonth} (Nivel {activeExam.level})
                </span>
              </div>

              <h2 className="font-display text-lg font-semibold text-slate-900">
                {activeExam.titleEs}
              </h2>
              <p className="text-sm text-slate-600">
                {isFailed
                  ? "No alcanzaste el 70% en tu último intento. Repasa las secciones marcadas como reprobadas abajo y vuelve a presentar el examen."
                  : isPassed
                  ? "Ya aprobaste este mes con nota suficiente. Puedes repetir el examen cuando quieras para mejorar tu calificación."
                  : "Evalúa oído, phrasal verbs, traducción natural y respuesta hablada. Si obtienes menos del 70%, reprobarás las secciones de este mes."}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setActiveExamMonth(activePlanMonth)}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isFailed
                  ? "bg-[#DC2626] hover:bg-red-700 text-white"
                  : isPassed
                  ? "bg-slate-900 hover:bg-slate-800 text-white"
                  : "bg-[#0284C7] hover:bg-[#0369A1] text-white"
              }`}
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>
                {isFailed
                  ? `Reintentar examen Mes ${activePlanMonth}`
                  : isPassed
                  ? "Repetir examen"
                  : `Rendir examen Mes ${activePlanMonth}`}
              </span>
            </button>
          </div>
        );
      })()}

      {/* Sections Grid for Active Level */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {levelSections.map((section) => {
          const isCompleted = completedLessonIds.includes(section.id);
          const isFailedSection = failedSectionIds.includes(section.id);
          const practicedCount = section.phrases.filter((p) =>
            practicedPhraseIds.includes(p.id)
          ).length;

          const sectionScores = section.phrases
            .map((p) => scoresByPhraseId[p.id])
            .filter((s): s is number => typeof s === "number");
          const avgSectionScore =
            sectionScores.length > 0
              ? Math.round(
                  sectionScores.reduce((a, b) => a + b, 0) /
                    sectionScores.length
                )
              : null;

          return (
            <article
              key={section.id}
              className={`bg-white border rounded-xl overflow-hidden flex flex-col justify-between transition-colors ${
                isFailedSection
                  ? "border-red-300 ring-1 ring-red-200"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <div>
                <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                  {!imgErrors[section.id] ? (
                    <img
                      src={section.imageUrl}
                      alt={section.imageAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setImgErrors((prev) => ({
                          ...prev,
                          [section.id]: true,
                        }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 p-6 text-center">
                      <span className="font-display text-lg font-semibold text-slate-600">
                        {section.titleEs}
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-6 space-y-3">
                  {/* Unboxed metadata with typographic separators */}
                  <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-700">
                        {section.sectionCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>Mes {section.monthNumber}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {section.durationMin} min
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">
                        {section.phrases.length} frases
                      </span>
                    </div>

                    {isFailedSection ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#DC2626]">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        <span>Sección reprobada</span>
                      </span>
                    ) : isCompleted ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#059669]">
                        <Check className="w-3.5 h-3.5" />
                        <span>Aprobada</span>
                      </span>
                    ) : null}
                  </div>

                  <h3 className="font-display text-xl font-semibold text-slate-900">
                    {section.titleEs}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {section.subtitleEs}
                  </p>

                  {/* 30-hour section progress bar */}
                  {(() => {
                    const secMin = sectionMinutesById[section.id] ?? 0;
                    const secHours = (secMin / 60).toFixed(1);
                    const secPct = Math.min(
                      100,
                      Math.round((secMin / SECTION_TARGET_MINUTES) * 100)
                    );
                    const sessionsLeft = Math.max(
                      0,
                      Math.ceil(
                        (SECTION_TARGET_MINUTES - secMin) / DAILY_SESSION_MINUTES
                      )
                    );
                    return (
                      <div className="pt-2 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-slate-500 font-medium">
                            Meta de sección
                          </span>
                          <span className="font-mono font-semibold text-slate-800 tabular-nums">
                            {secHours} h / {SECTION_TARGET_HOURS} h
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div
                            style={{ width: `${secPct}%` }}
                            className={`h-full rounded-full transition-all ${
                              secPct >= 100 ? "bg-[#059669]" : "bg-[#0284C7]"
                            }`}
                          />
                        </div>
                        <p className="text-[11px] font-mono text-slate-500 tabular-nums">
                          {sessionsLeft === 0
                            ? "30 horas completadas"
                            : `${sessionsLeft} sesiones de 30 min restantes`}
                        </p>
                      </div>
                    );
                  })()}
                </div>
              </div>

              <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-4">
                <div className="text-xs font-mono text-slate-500 tabular-nums">
                  {practicedCount}/{section.phrases.length} practicadas
                  {avgSectionScore !== null && (
                    <span className="text-slate-700">
                      {" "}
                      · Media {avgSectionScore}%
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openLesson(section)}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isFailedSection
                      ? "bg-[#DC2626] hover:bg-red-700"
                      : "bg-[#0284C7] hover:bg-[#0369A1]"
                  }`}
                >
                  <span>
                    {isFailedSection
                      ? "Repetir sección"
                      : isCompleted
                      ? "Repasar sección"
                      : "Iniciar sección"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
