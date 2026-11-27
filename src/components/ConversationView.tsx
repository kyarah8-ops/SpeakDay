import { FormEvent, useState } from "react";
import {
  AlertTriangle,
  Eye,
  EyeOff,
  Mic,
  RotateCcw,
  Send,
  Square,
  Volume2,
} from "lucide-react";
import { CONVERSATION_SCENARIOS } from "../data/curriculum";
import { ConversationScenario } from "../types/learning";
import { useAudioRecorder } from "../hooks/useAudioRecorder";
import { playNativeEnglish } from "../utils/audioPlayer";

interface TurnMessage {
  id: string;
  speaker: "partner" | "user";
  textEn: string;
  textEs?: string;
  tipEs?: string;
  alternativeEn?: string;
}

export function ConversationView() {
  const [scenario, setScenario] = useState<ConversationScenario>(
    CONVERSATION_SCENARIOS[0]
  );
  const [messages, setMessages] = useState<TurnMessage[]>([
    {
      id: "init-0",
      speaker: "partner",
      textEn: CONVERSATION_SCENARIOS[0].openingEn,
      textEs: CONVERSATION_SCENARIOS[0].openingEs,
    },
  ]);
  const [hints, setHints] = useState<string[]>(
    CONVERSATION_SCENARIOS[0].starterHints
  );
  const [showTranslations, setShowTranslations] = useState(false);
  const [textDraft, setTextDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [playingMsgId, setPlayingMsgId] = useState<string | null>(null);

  const {
    isRecording,
    levels,
    micError,
    startRecording,
    stopRecording,
    setMicError,
  } = useAudioRecorder();

  const selectScenario = (next: ConversationScenario) => {
    setScenario(next);
    setMessages([
      {
        id: `init-${next.id}`,
        speaker: "partner",
        textEn: next.openingEn,
        textEs: next.openingEs,
      },
    ]);
    setHints(next.starterHints);
    setErrorMsg(null);
    setTextDraft("");
  };

  const handlePlayLine = (msgId: string, text: string) => {
    playNativeEnglish({
      text,
      speed: "normal",
      voice: "Kore",
      onStart: () => setPlayingMsgId(msgId),
      onEnd: () => setPlayingMsgId(null),
      onError: (msg) => setErrorMsg(msg),
    });
  };

  const submitTurn = async (payload: {
    audioBase64?: string;
    mimeType?: string;
    userText?: string;
  }) => {
    setErrorMsg(null);
    setIsSending(true);
    try {
      const historyForApi = messages.map((m) => ({
        speaker: m.speaker,
        text: m.textEn,
      }));

      const res = await fetch("/api/conversation-turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          scenarioTitle: scenario.titleEs,
          partnerRole: scenario.partnerRole,
          history: historyForApi,
          ...payload,
        }),
      });

      const data = (await res.json()) as {
        userTranscript?: string;
        replyEn?: string;
        replyEs?: string;
        tipEs?: string;
        naturalAlternativeEn?: string;
        suggestedNextReplies?: string[];
        error?: string;
      };

      if (!res.ok || !data.replyEn) {
        throw new Error(
          data.error || "No se pudo continuar la conversación en este momento."
        );
      }

      const partnerMsgId = `p-${Date.now()}`;
      const nextMessages: TurnMessage[] = [
        ...messages,
        {
          id: `u-${Date.now()}`,
          speaker: "user",
          textEn: data.userTranscript || payload.userText || "(Audio)",
          tipEs: data.tipEs,
          alternativeEn: data.naturalAlternativeEn,
        },
        {
          id: partnerMsgId,
          speaker: "partner",
          textEn: data.replyEn,
          textEs: data.replyEs,
        },
      ];

      setMessages(nextMessages);
      if (data.suggestedNextReplies && data.suggestedNextReplies.length > 0) {
        setHints(data.suggestedNextReplies);
      }
      setTextDraft("");

      // Automatically play partner's natural English response
      handlePlayLine(partnerMsgId, data.replyEn);
    } catch (err: unknown) {
      setErrorMsg(
        err instanceof Error ? err.message : "Error de conexión al responder."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleToggleVoiceReply = async () => {
    setMicError(null);
    setErrorMsg(null);
    if (!isRecording) {
      await startRecording();
      return;
    }
    const clip = await stopRecording();
    if (!clip?.base64) {
      setErrorMsg("No se captó suficiente audio. Intenta hablar un poco más fuerte.");
      return;
    }
    await submitTurn({ audioBase64: clip.base64, mimeType: clip.mimeType });
  };

  const handleTextSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const clean = textDraft.trim();
    if (!clean || isSending) return;
    await submitTurn({ userText: clean });
  };

  return (
    <section aria-label="Práctica de conversación cotidiana" className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Diálogos breves guiados</span>
            <span aria-hidden="true">·</span>
            <span>Responde hablando o escribiendo</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Conversación práctica en situaciones reales
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowTranslations((v) => !v)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
          >
            {showTranslations ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            <span>{showTranslations ? "Ocultar traducción" : "Ver traducción"}</span>
          </button>

          <button
            type="button"
            onClick={() => selectScenario(scenario)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Scenario Picker Sidebar */}
        <aside className="lg:col-span-4 space-y-2.5">
          <p className="text-xs font-semibold text-slate-600 px-1">
            Elige una situación
          </p>
          {CONVERSATION_SCENARIOS.map((item) => {
            const isActive = item.id === scenario.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectScenario(item)}
                className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                  isActive
                    ? "bg-white border-[#0284C7] ring-1 ring-[#0284C7]"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <p className="font-display text-sm font-semibold text-slate-900">
                  {item.titleEs}
                </p>
                <p className="text-xs text-slate-500">
                  Nivel {item.level} · {item.partnerName}
                </p>
              </button>
            );
          })}

          <div className="bg-slate-100/80 rounded-xl p-4 space-y-1.5">
            <p className="text-xs font-semibold text-slate-700">Contexto</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              {scenario.situationEs}
            </p>
          </div>
        </aside>

        {/* Dialogue Stage */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl flex flex-col">
          {/* Messages feed */}
          <div className="p-6 space-y-5 max-h-[460px] overflow-y-auto">
            {messages.map((msg) => {
              const isPartner = msg.speaker === "partner";
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isPartner ? "items-start" : "items-end"
                  } space-y-1.5`}
                >
                  <span className="text-xs text-slate-500 px-1">
                    {isPartner ? scenario.partnerName : "Tú"}
                  </span>

                  <div
                    className={`max-w-[85%] rounded-xl px-4 py-3 space-y-2 ${
                      isPartner
                        ? "bg-slate-100 text-slate-900"
                        : "bg-[#0284C7] text-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm sm:text-base font-medium leading-relaxed">
                        {msg.textEn}
                      </p>
                      {isPartner && (
                        <button
                          type="button"
                          onClick={() => handlePlayLine(msg.id, msg.textEn)}
                          aria-label="Escuchar mensaje"
                          className="p-1.5 rounded-md bg-white/80 hover:bg-white text-slate-700 shrink-0 cursor-pointer"
                        >
                          <Volume2
                            className={`w-4 h-4 ${
                              playingMsgId === msg.id ? "text-[#0284C7]" : ""
                            }`}
                          />
                        </button>
                      )}
                    </div>

                    {isPartner && showTranslations && msg.textEs && (
                      <p className="text-xs text-slate-600 border-t border-slate-200/80 pt-1.5">
                        {msg.textEs}
                      </p>
                    )}
                  </div>

                  {/* Spanish Coach micro-tip for user turn */}
                  {!isPartner && (msg.tipEs || msg.alternativeEn) && (
                    <div className="max-w-[85%] text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 space-y-1">
                      {msg.tipEs && <p>{msg.tipEs}</p>}
                      {msg.alternativeEn && (
                        <p className="text-slate-800">
                          Alternativa natural:{" "}
                          <span className="font-semibold">
                            “{msg.alternativeEn}”
                          </span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Suggested quick replies */}
          {hints.length > 0 && (
            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/70 space-y-2">
              <p className="text-xs text-slate-500">
                Ideas rápidas para responder (puedes leer una en voz alta):
              </p>
              <div className="flex flex-wrap gap-2">
                {hints.map((hint, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTextDraft(hint)}
                    className="text-left text-xs px-3 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#0284C7] text-slate-700 transition-colors cursor-pointer"
                  >
                    “{hint}”
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Voice + Text Reply Controls */}
          <div className="p-4 sm:p-5 border-t border-slate-200 space-y-3">
            {(micError || errorMsg) && (
              <div
                role="alert"
                className="flex items-start gap-2 text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{micError || errorMsg}</span>
              </div>
            )}

            <form
              onSubmit={handleTextSubmit}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <button
                type="button"
                onClick={handleToggleVoiceReply}
                disabled={isSending}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isRecording
                    ? "bg-[#DC2626] hover:bg-red-700 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                } disabled:opacity-60`}
              >
                {isRecording ? (
                  <>
                    <Square className="w-4 h-4 fill-current" />
                    <span>Enviar voz</span>
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4" />
                    <span>{isSending ? "Procesando..." : "Responder hablando"}</span>
                  </>
                )}
              </button>

              {isRecording ? (
                <div className="flex-1 flex items-center gap-1 h-10 px-3 bg-slate-50 border border-slate-200 rounded-lg">
                  {levels.map((lvl, i) => (
                    <span
                      key={i}
                      style={{ transform: `scaleY(${Math.max(0.2, lvl)})` }}
                      className="w-1 h-6 bg-[#DC2626] rounded-full origin-center transition-transform duration-75"
                    />
                  ))}
                  <span className="ml-auto text-xs text-slate-500">
                    Habla en inglés...
                  </span>
                </div>
              ) : (
                <div className="flex-1 flex items-center gap-2">
                  <input
                    type="text"
                    value={textDraft}
                    onChange={(e) => setTextDraft(e.target.value)}
                    placeholder="O escribe tu respuesta en inglés..."
                    disabled={isSending}
                    className="flex-1 h-10 px-3.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:border-transparent"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !textDraft.trim()}
                    aria-label="Enviar respuesta escrita"
                    className="h-10 px-3.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] disabled:opacity-50 text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
