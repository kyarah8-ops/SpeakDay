import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Mic,
  RotateCcw,
  Square,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  MonthlyExamConfig,
  MonthlyExamRecord,
} from "../types/learning";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import { playNativeEnglish } from "../utils/audioPlayer";

interface MonthlyExamRunnerProps {
  exam: MonthlyExamConfig;
  previousRecord?: MonthlyExamRecord;
  onFinishExam: (result: {
    month: 1 | 2 | 3 | 4 | 5 | 6;
    score: number;
    passed: boolean;
    wrongTopics: string[];
    sectionIds: string[];
  }) => void;
  onClose: () => void;
  onReviewSection: (sectionId: string) => void;
}

interface PracticalEvalResult {
  transcript: string;
  score: number;
  passedQuestion: boolean;
  feedbackEs: string;
  idealAnswerEn: string;
}

export function MonthlyExamRunner({
  exam,
  previousRecord,
  onFinishExam,
  onClose,
  onReviewSection,
}: MonthlyExamRunnerProps) {
  const totalSteps = exam.questions.length + 1;
  const [step, setStep] = useState(0); // 0..3 = MCQs, 4 = Practical speaking/writing, 5 = Verdict
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [practicalText, setPracticalText] = useState("");
  const [practicalEval, setPracticalEval] =
    useState<PracticalEvalResult | null>(null);
  const [isGradingPractical, setIsGradingPractical] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [finalScore, setFinalScore] = useState<number | null>(null);
  const [finalPassed, setFinalPassed] = useState<boolean>(false);
  const [wrongTopicsList, setWrongTopicsList] = useState<string[]>([]);

  const {
    isRecording,
    levels,
    micError,
    startRecording,
    stopRecording,
    setMicError,
  } = useAudioRecorder();

  const isPracticalStep = step === exam.questions.length;
  const isResultStep = step === totalSteps;
  const currentQuestion =
    !isPracticalStep && !isResultStep ? exam.questions[step] : null;

  const handlePlayQuestionAudio = (text: string) => {
    setErrorMsg(null);
    playNativeEnglish({
      text,
      speed: "normal",
      voice: "Kore",
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: (msg) => setErrorMsg(msg),
    });
  };

  const evaluatePractical = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    userText?: string;
  }) => {
    setErrorMsg(null);
    setIsGradingPractical(true);
    try {
      const res = await fetch("/api/evaluate-exam-response", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          month: exam.month,
          level: exam.level,
          situationEs: exam.practicalPrompt.situationEs,
          targetMeaningEs: exam.practicalPrompt.targetMeaningEs,
          sampleAnswerEn: exam.practicalPrompt.sampleAnswerEn,
          ...payload,
        }),
      });

      const data = (await res.json()) as PracticalEvalResult & {
        error?: string;
      };
      if (!res.ok || typeof data.score !== "number") {
        throw new Error(data.error || "No se pudo calificar esta respuesta.");
      }
      setPracticalEval(data);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Error de conexión al evaluar tu respuesta práctica."
      );
    } finally {
      setIsGradingPractical(false);
    }
  };

  const handleRecordPracticalToggle = async () => {
    setMicError(null);
    setErrorMsg(null);
    if (!isRecording) {
      await startRecording();
      return;
    }
    const clip = await stopRecording();
    if (!clip?.base64) {
      setErrorMsg("Grabación muy corta. Habla al menos 1 segundo.");
      return;
    }
    await evaluatePractical({
      audioBase64: clip.base64,
      mimeType: clip.mimeType,
    });
  };

  const handleSubmitPracticalText = async () => {
    const clean = practicalText.trim();
    if (!clean) return;
    await evaluatePractical({ userText: clean });
  };

  const handleFinalizeExam = () => {
    if (!practicalEval) return;

    const wrongTopics: string[] = [];
    let mcqPoints = 0;

    for (const q of exam.questions) {
      if (answers[q.id] === q.correctOption) {
        mcqPoints += 20;
      } else {
        wrongTopics.push(q.skillLabelEs);
      }
    }

    const practicalPoints = Math.round(practicalEval.score * 0.2);
    if (!practicalEval.passedQuestion) {
      wrongTopics.push("Respuesta práctica en inglés");
    }

    const total = Math.min(100, mcqPoints + practicalPoints);
    const passed = total >= exam.passingScore;

    setFinalScore(total);
    setFinalPassed(passed);
    setWrongTopicsList(wrongTopics);
    setStep(totalSteps);

    onFinishExam({
      month: exam.month,
      score: total,
      passed,
      wrongTopics,
      sectionIds: exam.sectionIds,
    });
  };

  const handleRestartExam = () => {
    setStep(0);
    setAnswers({});
    setPracticalText("");
    setPracticalEval(null);
    setFinalScore(null);
    setWrongTopicsList([]);
    setErrorMsg(null);
  };

  return (
    <section
      aria-label={exam.titleEs}
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Niveles</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-800">{exam.titleEs}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">
            Aprobación mínima: {exam.passingScore}%
          </span>
        </div>
      </div>

      {/* Warning / Rule reminder */}
      {!isResultStep && (
        <div className="bg-slate-50 border border-slate-200/80 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <span>
            Evaluación de 5 puntos (20 pts c/u).{" "}
            <strong className="text-slate-900">
              Si obtienes menos de {exam.passingScore}%, reprobarás las
              secciones del Mes {exam.month}
            </strong>{" "}
            y deberás repasarlas antes de repetir el examen.
          </span>
          {previousRecord && (
            <span className="font-mono text-slate-700 tabular-nums">
              Último resultado: {previousRecord.score}% (
              {previousRecord.status === "passed" ? "Aprobado" : "Reprobado"})
            </span>
          )}
        </div>
      )}

      {/* Progress Dots */}
      {!isResultStep && (
        <div
          className="grid gap-2"
          style={{
            gridTemplateColumns: `repeat(${totalSteps}, minmax(0, 1fr))`,
          }}
          aria-hidden="true"
        >
          {Array.from({ length: totalSteps }).map((_, idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-colors ${
                idx <= step ? "bg-[#0284C7]" : "bg-slate-200"
              }`}
            />
          ))}
        </div>
      )}

      {/* MCQ Step */}
      {currentQuestion && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#0369A1]">
              Punto {step + 1} de {totalSteps} · {currentQuestion.skillLabelEs}
            </p>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {currentQuestion.promptEs}
            </h2>
          </div>

          {currentQuestion.audioTextEn && (
            <div>
              <button
                type="button"
                onClick={() =>
                  handlePlayQuestionAudio(currentQuestion.audioTextEn!)
                }
                disabled={isPlayingAudio}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                <span>
                  {isPlayingAudio ? "Reproduciendo audio..." : "Escuchar audio del examen"}
                </span>
              </button>
            </div>
          )}

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt) => {
              const selected = answers[currentQuestion.id] === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() =>
                    setAnswers((prev) => ({
                      ...prev,
                      [currentQuestion.id]: opt,
                    }))
                  }
                  className={`w-full text-left p-4 rounded-xl border text-sm font-medium transition-colors cursor-pointer ${
                    selected
                      ? "border-[#0284C7] bg-sky-50 text-slate-900 ring-1 ring-[#0284C7]"
                      : "border-slate-200 bg-white text-slate-800 hover:border-slate-300"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 disabled:opacity-40 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={!answers[currentQuestion.id]}
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
            >
              <span>Siguiente punto</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Practical Speaking / Translation Step */}
      {isPracticalStep && (
        <div className="space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#0369A1]">
              Punto {totalSteps} de {totalSteps} · Prueba práctica con Claire
            </p>
            <h2 className="font-display text-xl font-semibold text-slate-900">
              {exam.practicalPrompt.situationEs}
            </h2>
            <p className="text-sm text-slate-600">
              Objetivo a expresar en inglés:{" "}
              <strong className="text-slate-900">
                “{exam.practicalPrompt.targetMeaningEs}”
              </strong>
            </p>
            <p className="text-xs text-slate-500">
              Pista: {exam.practicalPrompt.hintEs}
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleRecordPracticalToggle}
                disabled={isGradingPractical}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer ${
                  isRecording
                    ? "bg-[#DC2626] hover:bg-red-700 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                } disabled:opacity-50`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>Detener y calificar voz</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>
                      {isGradingPractical
                        ? "Calificando respuesta..."
                        : "Responder hablando en inglés"}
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

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={practicalText}
                onChange={(e) => setPracticalText(e.target.value)}
                disabled={isGradingPractical || isRecording}
                placeholder="O escribe aquí tu respuesta completa en inglés..."
                className="flex-1 h-10 px-3.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
              />
              <button
                type="button"
                disabled={isGradingPractical || !practicalText.trim()}
                onClick={() => void handleSubmitPracticalText()}
                className="px-4 h-10 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer whitespace-nowrap"
              >
                Calificar escrito
              </button>
            </div>
          </div>

          {(micError || errorMsg) && (
            <p
              role="alert"
              className="text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
            >
              {micError || errorMsg}
            </p>
          )}

          {practicalEval && (
            <div
              className={`rounded-xl border p-4 space-y-2 ${
                practicalEval.passedQuestion
                  ? "bg-emerald-50/70 border-emerald-200"
                  : "bg-amber-50/70 border-amber-200"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-semibold text-slate-800">
                  Calificación de respuesta práctica
                </span>
                <span className="font-mono text-base font-bold text-slate-900 tabular-nums">
                  {practicalEval.score}/100
                </span>
              </div>
              <p className="text-xs text-slate-600">
                Tu intento: “{practicalEval.transcript}”
              </p>
              <p className="text-sm text-slate-800">
                {practicalEval.feedbackEs}
              </p>
              <p className="text-xs text-slate-700">
                Modelo natural:{" "}
                <strong className="text-slate-900">
                  {practicalEval.idealAnswerEn}
                </strong>
              </p>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={!practicalEval}
              onClick={handleFinalizeExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-40 text-white text-sm font-semibold cursor-pointer"
            >
              <span>Ver nota final del Mes {exam.month}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Final Verdict */}
      {isResultStep && finalScore !== null && (
        <div className="space-y-6">
          <div
            className={`rounded-xl border p-6 space-y-3 ${
              finalPassed
                ? "bg-emerald-50 border-emerald-300"
                : "bg-red-50 border-red-300"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {finalPassed ? (
                  <Award className="w-8 h-8 text-[#059669] shrink-0" />
                ) : (
                  <XCircle className="w-8 h-8 text-[#DC2626] shrink-0" />
                )}
                <div>
                  <p
                    className={`text-xs font-bold uppercase tracking-wide ${
                      finalPassed ? "text-[#059669]" : "text-[#DC2626]"
                    }`}
                  >
                    {finalPassed
                      ? `Mes ${exam.month} aprobado`
                      : `Sección reprobada · Mes ${exam.month}`}
                  </p>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    {finalPassed
                      ? "¡Felicidades! Dominaste este mes."
                      : "No alcanzaste el 70% mínimo requerido."}
                  </h2>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className="text-xs text-slate-600">Nota final</p>
                <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums">
                  {finalScore}%
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-800 leading-relaxed">
              {finalPassed
                ? `Las secciones del Mes ${exam.month} quedan aprobadas y sumaste +100 puntos de constancia. Ya puedes avanzar al siguiente mes.`
                : `Las secciones del Mes ${exam.month} quedaron marcadas como REPROBADAS. Para mantener un inglés real y sólido, repasa primero la sección marcada y vuelve a presentar el examen.`}
            </p>

            {!finalPassed && wrongTopicsList.length > 0 && (
              <div className="bg-white/80 border border-red-200 rounded-lg p-3 text-xs text-red-950 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span>
                  Áreas a reforzar:{" "}
                  <strong>{wrongTopicsList.join(" · ")}</strong>
                </span>
              </div>
            )}
          </div>

          {/* Question-by-question breakdown */}
          <div className="space-y-2.5">
            <h3 className="font-display text-base font-semibold text-slate-900">
              Revisión de tus respuestas
            </h3>
            {exam.questions.map((q, idx) => {
              const userPick = answers[q.id];
              const ok = userPick === q.correctOption;
              return (
                <div
                  key={q.id}
                  className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-700">
                      {idx + 1}. {q.skillLabelEs}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        ok ? "text-[#059669]" : "text-[#DC2626]"
                      }`}
                    >
                      {ok ? (
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" />
                      )}
                      <span>{ok ? "+20 pts" : "0 pts"}</span>
                    </span>
                  </div>
                  <p className="text-sm font-medium text-slate-900">
                    {q.promptEs}
                  </p>
                  {!ok && (
                    <p className="text-xs text-[#DC2626]">
                      Tu respuesta: {userPick} · Correcta:{" "}
                      <strong>{q.correctOption}</strong>
                    </p>
                  )}
                  <p className="text-xs text-slate-600">{q.explanationEs}</p>
                </div>
              );
            })}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
            {!finalPassed && exam.sectionIds[0] && (
              <button
                type="button"
                onClick={() => onReviewSection(exam.sectionIds[0])}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#DC2626] hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                <span>Ir a repetir la sección reprobada</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleRestartExam}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reintentar examen</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold cursor-pointer"
            >
              Volver a Niveles
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
