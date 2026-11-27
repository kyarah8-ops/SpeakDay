import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Ear,
  Languages,
  Mic,
  Pause,
  Play,
  RotateCcw,
  Send,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import { SIX_MONTH_PLAN } from "../data/curriculum";
import {
  CefrLevel,
  PronunciationEvaluation,
  TutorMode,
  TutorResponse,
} from "../types/learning";
import { RecordedClip, useAudioRecorder } from "../hooks/useAudioRecorder";
import { playNativeEnglish, stopActiveAudio } from "../utils/audioPlayer";
import { ConversationView } from "./ConversationView";

interface TutorViewProps {
  activeLevel: CefrLevel;
  activePlanMonth: 1 | 2 | 3 | 4 | 5 | 6;
  onChangeLevel: (level: CefrLevel) => void;
  onChangePlanMonth: (month: 1 | 2 | 3 | 4 | 5 | 6) => void;
  onTutorTurnComplete: () => void;
  onPhrasePracticeScore: (phraseId: string, accuracy: number) => void;
}

interface ClassTurn {
  id: string;
  studentText: string;
  response: TutorResponse;
  repeatEval?: PronunciationEvaluation;
}

interface ClassPrompt {
  promptEs: string;
  promptEn: string;
  hintEs: string;
}

const TEACHER_PORTRAIT =
  "/src/assets/images/teacher_portrait_1795775847879.jpg";

function getMilestonePrompt(month: 1 | 2 | 3 | 4 | 5 | 6): ClassPrompt {
  const m = SIX_MONTH_PLAN.find((item) => item.month === month) ?? SIX_MONTH_PLAN[0];
  return {
    promptEs: m.classOpeningEs,
    promptEn: m.classOpeningEn,
    hintEs: m.classHintEs,
  };
}

const MODE_LABELS: Record<TutorMode, string> = {
  comprehensive: "Voz + Traducción",
  translation: "Traducir ES → EN",
  conversation: "Charla fluida",
};

export function TutorView({
  activeLevel,
  activePlanMonth,
  onChangeLevel,
  onChangePlanMonth,
  onTutorTurnComplete,
  onPhrasePracticeScore,
}: TutorViewProps) {
  const [classView, setClassView] = useState<"claire" | "scenarios">("claire");
  const [mode, setMode] = useState<TutorMode>("comprehensive");
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [handsFreeClass, setHandsFreeClass] = useState(false);
  const [classStarted, setClassStarted] = useState(false);

  const [turns, setTurns] = useState<ClassTurn[]>([]);
  const [currentPrompt, setCurrentPrompt] = useState<ClassPrompt>(() =>
    getMilestonePrompt(activePlanMonth)
  );
  const [spokenSubtitle, setSpokenSubtitle] = useState<string>(
    "Hola, soy Claire, tu profesora de inglés. Pulsa «Iniciar clase» y hablaremos toda la sesión: te escucharé y corregiré tanto tu traducción como tu pronunciación."
  );

  const [draft, setDraft] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isTeacherSpeaking, setIsTeacherSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [portraitError, setPortraitError] = useState(false);

  const [practicingTurnId, setPracticingTurnId] = useState<string | null>(null);
  const [isEvaluatingRepeat, setIsEvaluatingRepeat] = useState(false);

  const mainRec = useAudioRecorder();
  const repeatRec = useAudioRecorder();

  const handsFreeRef = useRef(handsFreeClass);
  handsFreeRef.current = handsFreeClass;
  const autoSpeakRef = useRef(autoSpeak);
  autoSpeakRef.current = autoSpeak;
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      stopActiveAudio();
    };
  }, []);

  // Reset opening prompt when user switches month/level before starting
  useEffect(() => {
    if (turns.length === 0) {
      setCurrentPrompt(getMilestonePrompt(activePlanMonth));
    }
  }, [activePlanMonth, turns.length]);

  const sendTurnRef = useRef<
    (payload: {
      audioBase64?: string;
      mimeType?: string;
      userText?: string;
    }) => Promise<void>
  >(async () => {});

  const startHandsFreeListen = useCallback(() => {
    if (!isMountedRef.current || !handsFreeRef.current) return;
    mainRec.startRecording({
      autoStopOnSilence: true,
      onAutoClip: (clip: RecordedClip) => {
        if (!isMountedRef.current) return;
        if (clip.base64 && clip.durationMs > 500) {
          sendTurnRef.current({
            audioBase64: clip.base64,
            mimeType: clip.mimeType,
          });
        }
      },
    });
  }, [mainRec]);

  const speakAsTeacher = useCallback(
    (
      text: string,
      options?: { speed?: "normal" | "slow"; triggerListenAfter?: boolean }
    ) => {
      setSpokenSubtitle(text);
      if (!autoSpeakRef.current) {
        if (options?.triggerListenAfter && handsFreeRef.current) {
          startHandsFreeListen();
        }
        return;
      }

      playNativeEnglish({
        text,
        speed: options?.speed ?? "normal",
        voice: "Kore",
        onStart: () => {
          if (isMountedRef.current) setIsTeacherSpeaking(true);
        },
        onEnd: () => {
          if (!isMountedRef.current) return;
          setIsTeacherSpeaking(false);
          if (options?.triggerListenAfter && handsFreeRef.current) {
            startHandsFreeListen();
          }
        },
        onError: (msg) => {
          if (!isMountedRef.current) return;
          setIsTeacherSpeaking(false);
          setErrorMsg(msg);
        },
      });
    },
    [startHandsFreeListen]
  );

  const sendTurn = useCallback(
    async (payload: {
      audioBase64?: string;
      mimeType?: string;
      userText?: string;
    }) => {
      setErrorMsg(null);
      setIsAnalyzing(true);
      setClassStarted(true);

      try {
        const history = turns.flatMap((t) => [
          { role: "student" as const, text: t.studentText },
          {
            role: "tutor" as const,
            text: `${t.response.teacherSpokenScript} | Natural: ${t.response.translationCorrection.naturalEnglish}`,
          },
        ]);

        const res = await fetch("/api/tutor-session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode,
            studentLevel: activeLevel,
            history,
            expectedPromptEn: currentPrompt.promptEn,
            expectedPromptEs: currentPrompt.promptEs,
            ...payload,
          }),
        });

        const data = (await res.json()) as TutorResponse & { error?: string };
        if (!res.ok || !data.translationCorrection) {
          throw new Error(
            data.error || "No se pudo recibir respuesta de la profesora."
          );
        }

        const newTurn: ClassTurn = {
          id: `turn-${Date.now()}`,
          studentText: data.userTranscript || payload.userText || "(Audio)",
          response: data,
        };

        setTurns((prev) => [...prev, newTurn]);
        setCurrentPrompt(data.nextExercisePrompt);
        setDraft("");
        onTutorTurnComplete();

        if (data.pronunciationCorrection.evaluatedFromAudio) {
          onPhrasePracticeScore(
            `class-${newTurn.id}`,
            data.pronunciationCorrection.accuracy
          );
        }

        speakAsTeacher(data.teacherSpokenScript, {
          speed: "normal",
          triggerListenAfter: true,
        });
      } catch (err: unknown) {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Error de conexión durante la clase."
        );
      } finally {
        setIsAnalyzing(false);
      }
    },
    [
      activeLevel,
      currentPrompt.promptEn,
      currentPrompt.promptEs,
      mode,
      onPhrasePracticeScore,
      onTutorTurnComplete,
      speakAsTeacher,
      turns,
    ]
  );

  sendTurnRef.current = sendTurn;

  const handleStartLiveClass = () => {
    setErrorMsg(null);
    setClassStarted(true);
    const opening = getMilestonePrompt(activePlanMonth);
    setCurrentPrompt(opening);
    const script = `Hola, bienvenido a tu clase del mes ${activePlanMonth}, nivel ${activeLevel}. ${opening.promptEs}`;
    speakAsTeacher(script, {
      speed: "normal",
      triggerListenAfter: handsFreeClass,
    });
  };

  const handleToggleManualMic = async () => {
    setErrorMsg(null);
    mainRec.setMicError(null);
    stopActiveAudio();
    setIsTeacherSpeaking(false);

    if (!mainRec.isRecording) {
      await mainRec.startRecording(
        handsFreeClass
          ? {
              autoStopOnSilence: true,
              onAutoClip: (clip) => {
                if (clip.base64 && clip.durationMs > 450) {
                  sendTurn({
                    audioBase64: clip.base64,
                    mimeType: clip.mimeType,
                  });
                }
              },
            }
          : undefined
      );
      return;
    }

    const clip = await mainRec.stopRecording();
    if (!clip?.base64) {
      setErrorMsg("El audio fue muy corto. Intenta hablar al menos 1 segundo.");
      return;
    }
    await sendTurn({ audioBase64: clip.base64, mimeType: clip.mimeType });
  };

  const handleSubmitText = async (e: FormEvent) => {
    e.preventDefault();
    const clean = draft.trim();
    if (!clean || isAnalyzing) return;
    stopActiveAudio();
    setIsTeacherSpeaking(false);
    await sendTurn({ userText: clean });
  };

  const handleRepeatPhraseCheck = async (turn: ClassTurn) => {
    repeatRec.setMicError(null);
    setErrorMsg(null);
    stopActiveAudio();
    setIsTeacherSpeaking(false);

    if (!repeatRec.isRecording) {
      setPracticingTurnId(turn.id);
      await repeatRec.startRecording();
      return;
    }

    const clip = await repeatRec.stopRecording();
    if (!clip?.base64) {
      setPracticingTurnId(null);
      setErrorMsg("Grabación muy corta. Intenta repetir la frase completa.");
      return;
    }

    setIsEvaluatingRepeat(true);
    try {
      const target = turn.response.translationCorrection.naturalEnglish;
      const res = await fetch("/api/evaluate-pronunciation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          audioBase64: clip.base64,
          mimeType: clip.mimeType,
          targetPhrase: target,
          phoneticGuide: turn.response.pronunciationCorrection.phoneticIpa,
          studentLevel: activeLevel,
        }),
      });
      const evalData = (await res.json()) as PronunciationEvaluation & {
        error?: string;
      };
      if (!res.ok || typeof evalData.accuracy !== "number") {
        throw new Error(evalData.error || "No se pudo evaluar tu repetición.");
      }

      setTurns((prev) =>
        prev.map((item) =>
          item.id === turn.id ? { ...item, repeatEval: evalData } : item
        )
      );
      onPhrasePracticeScore(`repeat-${turn.id}`, evalData.accuracy);

      speakAsTeacher(evalData.feedbackEs, {
        speed: "normal",
        triggerListenAfter: false,
      });
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "No se pudo analizar tu pronunciación."
      );
    } finally {
      setIsEvaluatingRepeat(false);
      setPracticingTurnId(null);
    }
  };

  const handleResetClass = () => {
    stopActiveAudio();
    setIsTeacherSpeaking(false);
    if (mainRec.isRecording) mainRec.stopRecording();
    setTurns([]);
    setClassStarted(false);
    setCurrentPrompt(getMilestonePrompt(activePlanMonth));
    setSpokenSubtitle(
      "Clase reiniciada. Pulsa «Iniciar clase» o habla directamente para comenzar."
    );
    setErrorMsg(null);
  };

  const latestTurn = turns.length > 0 ? turns[turns.length - 1] : null;
  const previousTurns = turns.length > 1 ? turns.slice(0, -1).reverse() : [];

  const teacherStateLabel = mainRec.isRecording
    ? "Escuchándote hablar..."
    : isAnalyzing || isEvaluatingRepeat
    ? "Analizando pronunciación y traducción..."
    : isTeacherSpeaking
    ? "Profesora Claire hablando..."
    : classStarted
    ? "Tu turno · Lista para escucharte"
    : "Profesora Claire · Lista para iniciar";

  return (
    <section
      aria-label="Clase en vivo con profesora de inglés"
      className="space-y-6"
    >
      {/* Workspace Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="font-semibold text-[#0369A1]">
              Plan 6 meses · Mes {activePlanMonth}
            </span>
            <span aria-hidden="true">·</span>
            <span>Nivel {activeLevel}</span>
            <span aria-hidden="true">·</span>
            <span>Corrección oral de pronunciación y traducción</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Tu profesora de inglés en clase en vivo
          </h1>
        </div>

        {/* View, Month & Focus Controls */}
        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-auto">
          <div
            role="group"
            aria-label="Tipo de práctica en vivo"
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
          >
            <button
              type="button"
              onClick={() => setClassView("claire")}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                classView === "claire"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Profesora Claire
            </button>
            <button
              type="button"
              onClick={() => {
                stopActiveAudio();
                setIsTeacherSpeaking(false);
                setClassView("scenarios");
              }}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                classView === "scenarios"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Escenarios reales
            </button>
          </div>

          {classView === "claire" && (
            <>
              <div
                role="group"
                aria-label="Mes del plan de 6 meses"
                className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
              >
                {SIX_MONTH_PLAN.map((m) => (
                  <button
                    key={m.month}
                    type="button"
                    onClick={() => {
                      onChangePlanMonth(m.month);
                      onChangeLevel(m.level);
                    }}
                    className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      activePlanMonth === m.month
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    M{m.month}
                  </button>
                ))}
              </div>

              <div
                role="group"
                aria-label="Enfoque de la clase"
                className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80"
              >
                {(Object.keys(MODE_LABELS) as TutorMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      mode === m
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {MODE_LABELS[m]}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {classView === "scenarios" ? (
        <ConversationView />
      ) : (
      <>

      {/* Main Split Classroom: Left Teacher Presence (5 cols) / Right Corrections Whiteboard (7 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Profesora Claire Live Video/Audio Presence */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          {/* Portrait */}
          <div className="relative aspect-square w-full max-w-sm mx-auto rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80">
            {!portraitError ? (
              <img
                src={TEACHER_PORTRAIT}
                alt="Profesora Claire escuchando y guiando la clase de inglés"
                referrerPolicy="no-referrer"
                onError={() => setPortraitError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-600 font-display text-lg font-semibold">
                Profesora Claire
              </div>
            )}

            {/* Measured dark gradient scrim at bottom for readable live status */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-4 flex items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="font-display text-base font-semibold text-white">
                  Profesora Claire
                </p>
                <p className="text-xs text-slate-200">{teacherStateLabel}</p>
              </div>

              {/* Real live audio activity bars ONLY when speaking or recording */}
              {(isTeacherSpeaking || mainRec.isRecording) && (
                <div
                  aria-hidden="true"
                  className="flex items-center gap-1 h-7 px-2 bg-white/15 backdrop-blur-sm rounded-md"
                >
                  {(mainRec.isRecording
                    ? mainRec.levels.slice(0, 7)
                    : [0.45, 0.85, 0.65, 0.95, 0.55, 0.8, 0.45]
                  ).map((lvl, idx) => (
                    <span
                      key={idx}
                      style={{ transform: `scaleY(${Math.max(0.25, lvl)})` }}
                      className={`w-1 h-5 rounded-full origin-center transition-transform duration-150 ${
                        mainRec.isRecording ? "bg-red-400" : "bg-sky-300"
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Live Teacher Spoken Subtitle */}
          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                Voz de la profesora
              </span>
              <div className="flex items-center gap-1.5">
                {isTeacherSpeaking ? (
                  <button
                    type="button"
                    onClick={() => {
                      stopActiveAudio();
                      setIsTeacherSpeaking(false);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 cursor-pointer"
                  >
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pausar</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      speakAsTeacher(spokenSubtitle, {
                        speed: "normal",
                        triggerListenAfter: false,
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Escuchar</span>
                  </button>
                )}
              </div>
            </div>
            <p className="text-sm text-slate-800 leading-relaxed">
              “{spokenSubtitle}”
            </p>
          </div>

          {/* Primary Class Controls */}
          <div className="space-y-3 pt-1">
            {!classStarted ? (
              <button
                type="button"
                onClick={handleStartLiveClass}
                className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>Iniciar clase con voz</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleManualMic}
                  disabled={isAnalyzing}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    mainRec.isRecording
                      ? "bg-[#DC2626] hover:bg-red-700 text-white"
                      : "bg-slate-900 hover:bg-slate-800 text-white"
                  } disabled:opacity-60`}
                >
                  {mainRec.isRecording ? (
                    <>
                      <Square className="w-4 h-4 fill-current" />
                      <span>Terminar y corregir</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4" />
                      <span>
                        {isAnalyzing ? "Evaluando..." : "Hablar a Claire"}
                      </span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleResetClass}
                  title="Reiniciar clase"
                  aria-label="Reiniciar clase"
                  className="px-3.5 py-3 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Continuous Class / Auto-Voice Toggles */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const next = !autoSpeak;
                  setAutoSpeak(next);
                  if (!next) {
                    stopActiveAudio();
                    setIsTeacherSpeaking(false);
                  }
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  autoSpeak
                    ? "bg-slate-900 text-white border-slate-900"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                {autoSpeak ? (
                  <Volume2 className="w-3.5 h-3.5" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5" />
                )}
                <span>Voz automática</span>
              </button>

              <button
                type="button"
                onClick={() => setHandsFreeClass((v) => !v)}
                className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  handsFreeClass
                    ? "bg-[#0284C7] text-white border-[#0284C7]"
                    : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                }`}
              >
                <Mic className="w-3.5 h-3.5" />
                <span>Manos libres</span>
              </button>
            </div>
            <p className="text-[11px] text-slate-500 leading-snug">
              {handsFreeClass
                ? "Manos libres activo: el micrófono detecta automáticamente cuando terminas tu frase y Claire te responde por voz."
                : "Modo manual: pulsa «Hablar a Claire» cuando quieras responder o activa «Manos libres» para conversación continua."}
            </p>
          </div>
        </aside>

        {/* RIGHT COLUMN: Whiteboard (Current Prompt + Pronunciation & Translation Corrections) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Active Class Prompt Card */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0369A1]">
                Consigna actual de la profesora
              </span>
              <button
                type="button"
                onClick={() =>
                  speakAsTeacher(currentPrompt.promptEn, {
                    speed: "normal",
                    triggerListenAfter: false,
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0284C7] cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Oír ejemplo en inglés</span>
              </button>
            </div>

            <p className="text-base font-medium text-slate-900">
              {currentPrompt.promptEs}
            </p>
            <p className="font-display text-lg font-semibold text-slate-800">
              “{currentPrompt.promptEn}”
            </p>
            <p className="text-xs text-slate-500">
              Pista: {currentPrompt.hintEs}
            </p>
          </div>

          {/* Input / Live Mic Bar right below prompt */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
            {(mainRec.micError || repeatRec.micError || errorMsg) && (
              <div
                role="alert"
                className="flex items-start gap-2 text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>
                  {mainRec.micError || repeatRec.micError || errorMsg}
                </span>
              </div>
            )}

            <form
              onSubmit={handleSubmitText}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <button
                type="button"
                onClick={handleToggleManualMic}
                disabled={isAnalyzing}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  mainRec.isRecording
                    ? "bg-[#DC2626] hover:bg-red-700 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                } disabled:opacity-60`}
              >
                {mainRec.isRecording ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>Enviar voz</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>{isAnalyzing ? "Revisando..." : "Responder hablando"}</span>
                  </>
                )}
              </button>

              {mainRec.isRecording ? (
                <div className="flex-1 flex items-center gap-1 h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg">
                  {mainRec.levels.map((lvl, i) => (
                    <span
                      key={i}
                      style={{ transform: `scaleY(${Math.max(0.2, lvl)})` }}
                      className="w-1 h-6 bg-[#DC2626] rounded-full origin-center transition-transform duration-75"
                    />
                  ))}
                  <span className="ml-auto font-mono text-xs text-slate-600 tabular-nums">
                    {(mainRec.elapsedMs / 1000).toFixed(1)}s
                  </span>
                </div>
              ) : (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    placeholder="O escribe tu intento en inglés o en español para traducirlo..."
                    disabled={isAnalyzing}
                    className="flex-1 h-10 px-3.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={isAnalyzing || !draft.trim()}
                    aria-label="Enviar respuesta"
                    className="h-10 px-3.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* Dual Correction Whiteboard (Latest Turn) */}
          {latestTurn && (
            <div className="space-y-4">
              {/* Student transcript strip */}
              <div className="flex items-center justify-between gap-3 px-1 text-xs text-slate-500">
                <span>
                  Tu último turno:{" "}
                  <strong className="text-slate-800">
                    “{latestTurn.studentText}”
                  </strong>
                </span>
              </div>

              {/* 1. TRANSLATION & MEANING CORRECTION CARD */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Languages className="w-4 h-4 text-[#0284C7]" />
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Corrección de traducción y sentido
                    </h2>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      latestTurn.response.translationCorrection.hasIssue
                        ? "text-[#B45309]"
                        : "text-[#059669]"
                    }`}
                  >
                    {latestTurn.response.translationCorrection.hasIssue ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {latestTurn.response.translationCorrection.statusLabelEs}
                    </span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-1">
                    <p className="text-[11px] font-medium text-slate-500">
                      Lo que expresaste
                    </p>
                    <p className="text-sm text-slate-800">
                      {
                        latestTurn.response.translationCorrection
                          .userMeaningOrAttempt
                      }
                    </p>
                  </div>

                  <div className="bg-emerald-50/50 border border-emerald-200 rounded-lg p-3.5 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-[#059669]">
                        Inglés natural recomendado
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          speakAsTeacher(
                            latestTurn.response.translationCorrection
                              .naturalEnglish,
                            { speed: "normal", triggerListenAfter: false }
                          )
                        }
                        aria-label="Escuchar inglés natural"
                        className="text-[#059669] hover:text-emerald-800 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="font-display text-base font-semibold text-slate-900">
                      {latestTurn.response.translationCorrection.naturalEnglish}
                    </p>
                    <p className="text-xs text-slate-600">
                      {latestTurn.response.translationCorrection.naturalSpanish}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {latestTurn.response.translationCorrection.explanationEs}
                </p>
              </div>

              {/* 2. PRONUNCIATION CORRECTION CARD */}
              <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Mic className="w-4 h-4 text-[#0284C7]" />
                    <h2 className="font-display text-base font-semibold text-slate-900">
                      Corrección de pronunciación
                    </h2>
                  </div>

                  {latestTurn.response.pronunciationCorrection
                    .evaluatedFromAudio ? (
                    <span className="font-mono text-lg font-semibold text-slate-900 tabular-nums">
                      {latestTurn.response.pronunciationCorrection.accuracy}%
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Guía fonética lista para hablar
                    </span>
                  )}
                </div>

                {/* Clickable word-by-word tokens */}
                <div className="flex flex-wrap gap-1.5">
                  {latestTurn.response.pronunciationCorrection.wordScores.map(
                    (w, i) => {
                      const evaluated =
                        latestTurn.response.pronunciationCorrection
                          .evaluatedFromAudio;
                      const style = !evaluated
                        ? "bg-slate-50 border-slate-200 text-slate-800 hover:border-[#0284C7]"
                        : w.matched
                        ? "bg-emerald-50 border-emerald-300 text-emerald-950"
                        : "bg-amber-50 border-amber-300 text-amber-950";

                      return (
                        <button
                          key={`${latestTurn.id}-pw-${i}`}
                          type="button"
                          onClick={() =>
                            speakAsTeacher(w.word.replace(/[?!.,]/g, ""), {
                              speed: "slow",
                              triggerListenAfter: false,
                            })
                          }
                          title={w.tip || `Escuchar "${w.word}"`}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-sm font-medium cursor-pointer transition-colors ${style}`}
                        >
                          <span>{w.word}</span>
                          {evaluated &&
                            (w.matched ? (
                              <Check className="w-3.5 h-3.5 text-[#059669]" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-[#D97706]" />
                            ))}
                        </button>
                      );
                    }
                  )}
                </div>

                <p className="font-mono text-xs text-slate-500">
                  {latestTurn.response.pronunciationCorrection.phoneticIpa}
                </p>

                <p className="text-sm text-slate-700 leading-relaxed">
                  {latestTurn.response.pronunciationCorrection.articulatoryTipEs}
                </p>

                {/* Inline pronunciation repeat drill */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      speakAsTeacher(
                        latestTurn.response.translationCorrection.naturalEnglish,
                        { speed: "slow", triggerListenAfter: false }
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-medium cursor-pointer whitespace-nowrap"
                  >
                    <Ear className="w-3.5 h-3.5" />
                    <span>Oír lento</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRepeatPhraseCheck(latestTurn)}
                    disabled={isEvaluatingRepeat}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      repeatRec.isRecording &&
                      practicingTurnId === latestTurn.id
                        ? "bg-[#DC2626] text-white"
                        : "bg-slate-900 hover:bg-slate-800 text-white"
                    } disabled:opacity-60`}
                  >
                    {repeatRec.isRecording &&
                    practicingTurnId === latestTurn.id ? (
                      <>
                        <Square className="w-3 h-3 fill-current" />
                        <span>Detener repetición</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        <span>
                          {isEvaluatingRepeat &&
                          practicingTurnId === latestTurn.id
                            ? "Evaluando..."
                            : "Practicar esta frase en voz alta"}
                        </span>
                      </>
                    )}
                  </button>

                  {latestTurn.repeatEval && (
                    <span className="ml-auto font-mono text-xs font-semibold text-[#059669] tabular-nums">
                      Repetición: {latestTurn.repeatEval.accuracy}%
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Previous corrections log */}
          {previousTurns.length > 0 && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
              <p className="text-xs font-semibold text-slate-600">
                Correcciones anteriores de esta clase
              </p>
              <div className="divide-y divide-slate-100">
                {previousTurns.map((prev) => (
                  <div
                    key={prev.id}
                    className="py-2.5 flex items-center justify-between gap-4 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="text-xs text-slate-500 truncate">
                        Tú: “{prev.studentText}”
                      </p>
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {prev.response.translationCorrection.naturalEnglish}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakAsTeacher(
                          prev.response.translationCorrection.naturalEnglish,
                          { speed: "normal", triggerListenAfter: false }
                        )
                      }
                      aria-label="Escuchar frase anterior"
                      className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-50 text-slate-600 shrink-0 cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      </>
      )}
    </section>
  );
}
