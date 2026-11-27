import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Trophy,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  LESSON_MODULES,
  LEVEL_OVERVIEWS,
  SIX_MONTH_PLAN,
  SOUND_DRILLS,
} from "../data/curriculum";
import {
  ACHIEVEMENT_MILESTONES,
  COMMON_PHRASAL_VERBS,
  getLearnerRank,
} from "../data/dictionaryAndExams";
import {
  ProgressState,
  PronunciationEvaluation,
  SoundDrill,
} from "../types/learning";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import { playNativeEnglish } from "../utils/audioPlayer";

interface ProgressViewProps {
  progress: ProgressState;
  averageAccuracy: number;
  onOpenSection: (lessonId: string) => void;
  onOpenMonthExam: (month: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onResetProgress: () => void;
}

export function ProgressView({
  progress,
  averageAccuracy,
  onOpenSection,
  onOpenMonthExam,
  onResetProgress,
}: ProgressViewProps) {
  const [selectedDrill, setSelectedDrill] = useState<SoundDrill>(
    SOUND_DRILLS[0]
  );
  const [playingWord, setPlayingWord] = useState<string | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [drillEval, setDrillEval] = useState<PronunciationEvaluation | null>(
    null
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    isRecording,
    levels,
    micError,
    startRecording,
    stopRecording,
    setMicError,
  } = useAudioRecorder();

  const handleSelectDrill = (drill: SoundDrill) => {
    setSelectedDrill(drill);
    setDrillEval(null);
    setErrorMsg(null);
  };

  const handlePlaySample = (text: string, slow = false) => {
    setErrorMsg(null);
    playNativeEnglish({
      text,
      speed: slow ? "slow" : "normal",
      voice: "Kore",
      onStart: () => setPlayingWord(text),
      onEnd: () => setPlayingWord(null),
      onError: (msg) => setErrorMsg(msg),
    });
  };

  const handlePracticeDrillPhrase = async () => {
    setErrorMsg(null);
    setMicError(null);
    if (!isRecording) {
      await startRecording();
      return;
    }
    const clip = await stopRecording();
    if (!clip?.base64) {
      setErrorMsg("Grabación demasiado corta. Intenta de nuevo.");
      return;
    }
    setIsEvaluating(true);
    try {
      const res = await fetch("/api/evaluate-pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: clip.base64,
          mimeType: clip.mimeType,
          targetPhrase: selectedDrill.practicePhrase,
          phoneticGuide: `${selectedDrill.symbol} — ${selectedDrill.mouthGuideEs}`,
          studentLevel: progress.activeLevel,
        }),
      });
      const data = (await res.json()) as PronunciationEvaluation & {
        error?: string;
      };
      if (!res.ok || typeof data.accuracy !== "number") {
        throw new Error(data.error || "No se pudo evaluar el ejercicio.");
      }
      setDrillEval(data);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Error de conexión al evaluar sonido."
      );
    } finally {
      setIsEvaluating(false);
    }
  };

  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
      2,
      "0"
    )}-${String(d.getDate()).padStart(2, "0")}`;
    const label = d.toLocaleDateString("es-ES", { weekday: "short" });
    const minutes = progress.weeklyMinutes[key] ?? 0;
    return { key, label, minutes };
  });

  const maxMinutes = Math.max(5, ...last7Days.map((d) => d.minutes));

  return (
    <section
      aria-label="Avance por niveles, secciones y laboratorio de sonidos"
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Seguimiento por niveles y secciones</span>
            <span aria-hidden="true">·</span>
            <span>Nivel activo: {progress.activeLevel}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Tu avance detallado y laboratorio fonético
          </h1>
        </div>

        <button
          type="button"
          onClick={onResetProgress}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-600 cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reiniciar estadísticas</span>
        </button>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500 font-medium">Racha y constancia</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {progress.streakDays}{" "}
            <span className="text-sm font-sans font-normal text-slate-500">
              {progress.streakDays === 1 ? "día" : "días"} · {progress.xp} pts
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500 font-medium">Phrasal verbs</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {progress.masteredPhrasalIds.length}
            <span className="text-sm font-normal text-slate-400">
              /{COMMON_PHRASAL_VERBS.length}
            </span>
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500 font-medium">Precisión media</p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {averageAccuracy > 0 ? `${averageAccuracy}%` : "—"}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-1">
          <p className="text-xs text-slate-500 font-medium">
            Exámenes aprobados
          </p>
          <p className="font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {
              Object.values(progress.monthlyExamResults).filter(
                (r) => r.status === "passed"
              ).length
            }
            <span className="text-sm font-normal text-slate-400">/6</span>
          </p>
        </div>
      </div>

      {/* 6-Month Mastery Plan & Monthly Exam Status */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Ruta de 6 meses y exámenes mensuales
            </h2>
            <p className="text-xs text-slate-500">
              Mes activo: Mes {progress.activePlanMonth} de 6 · Rango actual:{" "}
              <strong className="text-slate-700">
                {getLearnerRank(progress.xp).titleEs}
              </strong>
            </p>
          </div>
          <span className="font-mono text-sm font-semibold text-[#0369A1] tabular-nums">
            {progress.completedPlanDays.length}/180 días completados
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SIX_MONTH_PLAN.map((m) => {
            const isCurrent = m.month === progress.activePlanMonth;
            const examRec = progress.monthlyExamResults[m.month];
            const isPassed = examRec?.status === "passed";
            const isFailed = examRec?.status === "failed";
            return (
              <div
                key={m.month}
                className={`rounded-lg border p-4 space-y-2 flex flex-col justify-between ${
                  isFailed
                    ? "border-red-300 bg-red-50/40"
                    : isPassed
                    ? "border-emerald-300 bg-emerald-50/30"
                    : isCurrent
                    ? "border-[#0284C7] bg-[#0284C7]/5"
                    : "border-slate-200 bg-slate-50/50"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span
                      className={
                        isFailed
                          ? "text-[#DC2626]"
                          : isPassed
                          ? "text-[#059669]"
                          : isCurrent
                          ? "text-[#0369A1]"
                          : "text-slate-900"
                      }
                    >
                      Mes {m.month} · Nivel {m.level}
                    </span>
                    {isPassed ? (
                      <span className="inline-flex items-center gap-1 text-[#059669]">
                        <Award className="w-3.5 h-3.5" />
                        <span className="font-mono">{examRec.score}%</span>
                      </span>
                    ) : isFailed ? (
                      <span className="inline-flex items-center gap-1 text-[#DC2626]">
                        <XCircle className="w-3.5 h-3.5" />
                        <span className="font-mono">Reprobado {examRec.score}%</span>
                      </span>
                    ) : (
                      <span className="text-slate-500 font-normal">
                        {isCurrent ? "En curso" : m.weeksLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-700 leading-relaxed">
                    <strong>Oído:</strong> {m.listeningGoalEs}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong>Habla:</strong> {m.speakingGoalEs}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenMonthExam(m.month)}
                  className={`mt-2 w-full py-1.5 px-3 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    isFailed
                      ? "bg-[#DC2626] hover:bg-red-700 text-white"
                      : isPassed
                      ? "border border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-50"
                      : "border border-slate-300 bg-white text-slate-800 hover:border-[#0284C7]"
                  }`}
                >
                  {isFailed
                    ? "Repetir sección y examen"
                    : isPassed
                    ? "Ver / repetir examen"
                    : "Ir al examen del mes"}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements & Motivation Badges */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Hitos de motivación
            </h2>
            <p className="text-xs text-slate-500">
              Objetivos reales para mantener tu hábito diario durante los 6 meses.
            </p>
          </div>
          <span className="font-mono text-xs text-slate-600 tabular-nums">
            {
              ACHIEVEMENT_MILESTONES.filter((a) =>
                a.isUnlocked({
                  streakDays: progress.streakDays,
                  xp: progress.xp,
                  masteredPhrasalsCount: progress.masteredPhrasalIds.length,
                  passedMonthsCount: Object.values(
                    progress.monthlyExamResults
                  ).filter((r) => r.status === "passed").length,
                  practicedPhrasesCount: progress.practicedPhraseIds.length,
                })
              ).length
            }
            /{ACHIEVEMENT_MILESTONES.length} desbloqueados
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENT_MILESTONES.map((ach) => {
            const unlocked = ach.isUnlocked({
              streakDays: progress.streakDays,
              xp: progress.xp,
              masteredPhrasalsCount: progress.masteredPhrasalIds.length,
              passedMonthsCount: Object.values(
                progress.monthlyExamResults
              ).filter((r) => r.status === "passed").length,
              practicedPhrasesCount: progress.practicedPhraseIds.length,
            });
            return (
              <div
                key={ach.id}
                className={`rounded-lg border p-4 flex items-start gap-3 ${
                  unlocked
                    ? "bg-sky-50/50 border-[#0284C7]/40"
                    : "bg-slate-50/70 border-slate-200 opacity-75"
                }`}
              >
                <Trophy
                  className={`w-5 h-5 shrink-0 mt-0.5 ${
                    unlocked ? "text-[#0284C7]" : "text-slate-400"
                  }`}
                />
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900">
                      {ach.titleEs}
                    </span>
                    <span className="text-slate-500">
                      · {unlocked ? "Logrado" : ach.targetLabelEs}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 leading-snug">
                    {ach.descriptionEs}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Level-by-Level & Section-by-Section Roadmap */}
      <div className="space-y-4">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Mapa de avance por niveles y secciones
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {progress.tutorSessionsCount} consultas con tutor privado
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {LEVEL_OVERVIEWS.map((lvl) => {
            const sections = LESSON_MODULES.filter(
              (m) => m.level === lvl.level
            );
            const totalPhrasesInLevel = sections.reduce(
              (acc, s) => acc + s.phrases.length,
              0
            );
            const practicedInLevel = sections.reduce(
              (acc, s) =>
                acc +
                s.phrases.filter((p) =>
                  progress.practicedPhraseIds.includes(p.id)
                ).length,
              0
            );
            const levelPct =
              totalPhrasesInLevel > 0
                ? Math.round((practicedInLevel / totalPhrasesInLevel) * 100)
                : 0;

            return (
              <div
                key={lvl.level}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {lvl.nameEs}
                    </h3>
                    <p className="text-xs text-slate-500">{lvl.goalEs}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#0369A1] tabular-nums shrink-0">
                    {levelPct}%
                  </span>
                </div>

                {/* Level Progress Bar */}
                <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${levelPct}%` }}
                    className="h-full bg-[#0284C7] rounded-full transition-all"
                  />
                </div>

                {/* Sections inside this level */}
                <div className="divide-y divide-slate-100 pt-1">
                  {sections.map((sec) => {
                    const secCompleted = progress.completedLessonIds.includes(
                      sec.id
                    );
                    const secFailed = progress.failedSectionIds.includes(
                      sec.id
                    );
                    const secPracticed = sec.phrases.filter((p) =>
                      progress.practicedPhraseIds.includes(p.id)
                    ).length;
                    const secScores = sec.phrases
                      .map((p) => progress.scoresByPhraseId[p.id])
                      .filter((v): v is number => typeof v === "number");
                    const secAvg =
                      secScores.length > 0
                        ? Math.round(
                            secScores.reduce((a, b) => a + b, 0) /
                              secScores.length
                          )
                        : null;

                    return (
                      <div
                        key={sec.id}
                        className="py-3 flex items-center justify-between gap-3 first:pt-1 last:pb-0"
                      >
                        <div className="space-y-0.5 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-700">
                              {sec.sectionCode}
                            </span>
                            {secFailed ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#DC2626]">
                                <AlertTriangle className="w-3 h-3" />
                                <span>Reprobada</span>
                              </span>
                            ) : secCompleted ? (
                              <Check
                                className="w-3.5 h-3.5 text-[#059669]"
                                aria-label="Aprobada"
                              />
                            ) : null}
                          </div>
                          <p className="text-sm font-medium text-slate-900 truncate">
                            {sec.titleEs}
                          </p>
                          <p className="font-mono text-xs text-slate-500 tabular-nums">
                            {secPracticed}/{sec.phrases.length} frases
                            {secAvg !== null ? ` · Media ${secAvg}%` : ""}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenSection(sec.id)}
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-semibold shrink-0 cursor-pointer whitespace-nowrap ${
                            secFailed
                              ? "border-red-300 bg-red-50 text-[#DC2626] hover:bg-red-100"
                              : "border-slate-200 hover:border-[#0284C7] hover:bg-slate-50 text-slate-800"
                          }`}
                        >
                          <span>
                            {secFailed
                              ? "Repetir"
                              : secCompleted
                              ? "Repasar"
                              : "Practicar"}
                          </span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekly Activity Strip */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-slate-900">
            Actividad de los últimos 7 días
          </h2>
          <span className="font-mono text-xs text-slate-500 tabular-nums">
            {progress.totalAttempts} intentos orales totales
          </span>
        </div>

        <div className="grid grid-cols-7 gap-3 pt-2 items-end h-28">
          {last7Days.map((day) => {
            const pct = Math.max(8, Math.round((day.minutes / maxMinutes) * 100));
            return (
              <div
                key={day.key}
                className="flex flex-col items-center justify-end gap-2 h-full"
              >
                <div className="w-full max-w-10 flex-1 flex items-end justify-center">
                  <div
                    style={{ height: `${pct}%` }}
                    className={`w-full rounded-md transition-all ${
                      day.minutes > 0 ? "bg-[#0284C7]" : "bg-slate-100"
                    }`}
                    title={`${day.minutes} min`}
                  />
                </div>
                <span className="text-xs text-slate-500 capitalize">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sound Drill Laboratory */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Laboratorio de sonidos difíciles para hispanohablantes
          </h2>
          <p className="text-sm text-slate-600">
            Selecciona un sonido, escucha los ejemplos y entrena la posición de la boca con una frase corta.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-2">
            {SOUND_DRILLS.map((drill) => {
              const isSelected = drill.id === selectedDrill.id;
              return (
                <button
                  key={drill.id}
                  type="button"
                  onClick={() => handleSelectDrill(drill)}
                  className={`w-full text-left p-4 rounded-xl border flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-white border-[#0284C7] ring-1 ring-[#0284C7]"
                      : "bg-white border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="space-y-0.5">
                    <p className="font-display text-sm font-semibold text-slate-900">
                      {drill.titleEs}
                    </p>
                    <p className="text-xs text-slate-500">{drill.contrastEs}</p>
                  </div>
                  <span className="font-mono text-sm font-semibold text-[#0369A1] shrink-0">
                    {drill.symbol}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex items-baseline justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-slate-900">
                {selectedDrill.titleEs}
              </h3>
              <span className="font-mono text-lg font-semibold text-[#0284C7]">
                {selectedDrill.symbol}
              </span>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-1">
              <p className="text-xs font-semibold text-slate-700">
                Cómo colocar la boca y la lengua
              </p>
              <p className="text-sm text-slate-700 leading-relaxed">
                {selectedDrill.mouthGuideEs}
              </p>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-600">
                Escucha la diferencia en estas palabras:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {selectedDrill.examples.map((ex) => (
                  <button
                    key={ex.word}
                    type="button"
                    onClick={() => handlePlaySample(ex.word, true)}
                    className="text-left p-3.5 rounded-lg border border-slate-200 hover:border-[#0284C7] hover:bg-slate-50 transition-colors space-y-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display text-base font-semibold text-slate-900">
                        {ex.word}
                      </span>
                      <Volume2
                        className={`w-4 h-4 ${
                          playingWord === ex.word
                            ? "text-[#0284C7]"
                            : "text-slate-400"
                        }`}
                      />
                    </div>
                    <p className="font-mono text-xs text-slate-500">{ex.ipa}</p>
                    <p className="text-xs text-slate-600">{ex.meaningEs}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-4">
              <div className="space-y-1">
                <p className="text-xs text-slate-500">Frase de entrenamiento:</p>
                <p className="font-display text-lg font-semibold text-slate-900">
                  “{selectedDrill.practicePhrase}”
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    handlePlaySample(selectedDrill.practicePhrase, false)
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Escuchar frase</span>
                </button>

                <button
                  type="button"
                  onClick={handlePracticeDrillPhrase}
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
                      <span>Detener y revisar</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>
                        {isEvaluating
                          ? "Analizando..."
                          : "Probar mi pronunciación"}
                      </span>
                    </>
                  )}
                </button>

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
              </div>

              {(micError || errorMsg) && (
                <p
                  role="alert"
                  className="text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
                >
                  {micError || errorMsg}
                </p>
              )}

              {drillEval && (
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {drillEval.status === "needs_practice" ? (
                        <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-[#059669]" />
                      )}
                      <span className="text-xs font-semibold text-slate-800">
                        Precisión del sonido
                      </span>
                    </div>
                    <span className="font-mono text-base font-semibold text-slate-900 tabular-nums">
                      {drillEval.accuracy}%
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{drillEval.feedbackEs}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
