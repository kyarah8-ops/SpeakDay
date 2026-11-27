import { useState } from "react";
import {
  Bell,
  CalendarPlus,
  CheckCircle2,
  Circle,
  Flame,
  Trophy,
} from "lucide-react";
import {
  getDailyCoachMotivation,
  getLearnerRank,
} from "../data/dictionaryAndExams";

interface MotivationCardProps {
  streakDays: number;
  xp: number;
  todayMinutes: number;
  dailyGoalMinutes: 15 | 20 | 30 | 45;
  preferredStudyTime: string;
  dailyChallengeDone: boolean;
  todayTutorTurnsCount: number;
  todayPhrasalsCount: number;
  failedSectionsCount: number;
  onChangeDailyGoal: (min: 15 | 20 | 30 | 45) => void;
  onChangePreferredTime: (time: string) => void;
  onOpenDictionary: () => void;
  onOpenLiveClass: () => void;
  onOpenFailedSection?: () => void;
}

function downloadDailyReminderIcs(studyTime: string, dailyMinutes: number) {
  const [hhStr, mmStr] = studyTime.split(":");
  const hh = Number(hhStr) || 8;
  const mm = Number(mmStr) || 30;

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");

  const startHour = String(hh).padStart(2, "0");
  const startMin = String(mm).padStart(2, "0");

  const endDate = new Date(y, now.getMonth(), now.getDate(), hh, mm + dailyMinutes);
  const endHour = String(endDate.getHours()).padStart(2, "0");
  const endMin = String(endDate.getMinutes()).padStart(2, "0");

  const ics = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SpeakDay//Daily English Study//ES",
    "BEGIN:VEVENT",
    `UID:speakday-daily-reminder-${Date.now()}@speakday.app`,
    `DTSTART:${y}${m}${d}T${startHour}${startMin}00`,
    `DTEND:${y}${m}${d}T${endHour}${endMin}00`,
    "RRULE:FREQ=DAILY",
    `SUMMARY:SpeakDay · ${dailyMinutes} min de inglés diario`,
    "DESCRIPTION:Practica tu clase diaria de pronunciación y phrasal verbs con Profesora Claire.",
    "BEGIN:VALARM",
    "TRIGGER:-PT5M",
    "ACTION:DISPLAY",
    "DESCRIPTION:Tu sesión diaria de SpeakDay",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "speakday-recordatorio-diario.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function MotivationCard({
  streakDays,
  xp,
  todayMinutes,
  dailyGoalMinutes,
  preferredStudyTime,
  dailyChallengeDone,
  todayTutorTurnsCount,
  todayPhrasalsCount,
  failedSectionsCount,
  onChangeDailyGoal,
  onChangePreferredTime,
  onOpenDictionary,
  onOpenLiveClass,
  onOpenFailedSection,
}: MotivationCardProps) {
  const [notifFeedback, setNotifFeedback] = useState<string | null>(null);

  const rank = getLearnerRank(xp);
  const coach = getDailyCoachMotivation({
    streakDays,
    todayMinutes,
    dailyGoalMinutes,
    failedSectionsCount,
  });

  const pctToday = Math.min(
    100,
    Math.round((todayMinutes / dailyGoalMinutes) * 100)
  );

  const mission1Done = dailyChallengeDone;
  const mission2Done = todayTutorTurnsCount >= 2;
  const mission3Done = todayPhrasalsCount >= 2;

  const handleEnableNotification = async () => {
    if (typeof Notification === "undefined") {
      setNotifFeedback(
        "Usa «Agregar a calendario» para recibir alertas diarias en tu celular."
      );
      return;
    }
    try {
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        setNotifFeedback(
          `Recordatorio activo para tu meta de las ${preferredStudyTime}.`
        );
      } else {
        setNotifFeedback(
          "Permiso de aviso no concedido. Puedes descargar el recordatorio de calendario."
        );
      }
    } catch {
      setNotifFeedback(
        "Descarga el evento de calendario para recibir avisos diarios en tu teléfono."
      );
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5">
      {/* Top motivation summary */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0369A1]">
              <Trophy className="w-3.5 h-3.5" />
              <span>{rank.titleEs}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{xp} pts constancia</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-mono tabular-nums text-slate-700">
              <Flame className="w-3.5 h-3.5 text-[#D97706]" />
              <span>
                Racha: {streakDays} {streakDays === 1 ? "día" : "días"}
              </span>
            </span>
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            {coach.headlineEs}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            {coach.messageEs}
          </p>
        </div>

        {/* Daily minute bar + goal selector */}
        <div className="lg:w-72 shrink-0 space-y-2 bg-slate-50 border border-slate-200/80 rounded-lg p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Tiempo de hoy</span>
            <span className="font-mono font-semibold text-slate-900 tabular-nums">
              {todayMinutes}/{dailyGoalMinutes} min
            </span>
          </div>
          <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
            <div
              style={{ width: `${pctToday}%` }}
              className={`h-full rounded-full transition-all ${
                pctToday >= 100 ? "bg-[#059669]" : "bg-[#0284C7]"
              }`}
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="text-[11px] text-slate-500">Meta diaria:</span>
            <div className="flex items-center gap-1">
              {([15, 20, 30, 45] as const).map((min) => (
                <button
                  key={min}
                  type="button"
                  onClick={() => onChangeDailyGoal(min)}
                  className={`px-2 py-0.5 rounded text-[11px] font-mono font-semibold cursor-pointer transition-colors ${
                    dailyGoalMinutes === min
                      ? "bg-slate-900 text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {min}m
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 3 Daily Missions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div
          className={`rounded-lg border p-3.5 flex items-start gap-2.5 ${
            mission1Done
              ? "bg-emerald-50/50 border-emerald-200"
              : "bg-slate-50/60 border-slate-200"
          }`}
        >
          {mission1Done ? (
            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
          ) : (
            <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-900">
              Misión 1 · Frases del día (+30 pts)
            </p>
            <p className="text-xs text-slate-600">
              {mission1Done
                ? "Completada hoy."
                : "Completa las 9 frases de práctica oral de hoy."}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenLiveClass}
          className={`text-left rounded-lg border p-3.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
            mission2Done
              ? "bg-emerald-50/50 border-emerald-200"
              : "bg-slate-50/60 border-slate-200 hover:border-[#0284C7]"
          }`}
        >
          {mission2Done ? (
            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
          ) : (
            <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-900">
              Misión 2 · Clase con Claire ({Math.min(2, todayTutorTurnsCount)}/2)
            </p>
            <p className="text-xs text-slate-600">
              {mission2Done
                ? "Conversación del día asegurada."
                : "Responde 2 turnos en clase en vivo."}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenDictionary}
          className={`text-left rounded-lg border p-3.5 flex items-start gap-2.5 transition-colors cursor-pointer ${
            mission3Done
              ? "bg-emerald-50/50 border-emerald-200"
              : "bg-slate-50/60 border-slate-200 hover:border-[#0284C7]"
          }`}
        >
          {mission3Done ? (
            <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
          ) : (
            <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
          )}
          <div className="space-y-0.5">
            <p className="text-xs font-semibold text-slate-900">
              Misión 3 · Phrasal Verbs ({Math.min(2, todayPhrasalsCount)}/2)
            </p>
            <p className="text-xs text-slate-600">
              {mission3Done
                ? "Vocabulario diario dominado."
                : "Domina 2 phrasal verbs en el Diccionario."}
            </p>
          </div>
        </button>
      </div>

      {/* Daily Habit Reminder Bar + Failed Section Alert */}
      <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <label htmlFor="study-time-input" className="font-medium">
            Tu horario diario:
          </label>
          <input
            id="study-time-input"
            type="time"
            value={preferredStudyTime}
            onChange={(e) => onChangePreferredTime(e.target.value)}
            className="px-2 py-1 rounded border border-slate-200 bg-slate-50 font-mono text-xs text-slate-800"
          />
          <button
            type="button"
            onClick={() =>
              downloadDailyReminderIcs(preferredStudyTime, dailyGoalMinutes)
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>Agregar a calendario</span>
          </button>
          <button
            type="button"
            onClick={() => void handleEnableNotification()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
          >
            <Bell className="w-3.5 h-3.5" />
            <span>Activar aviso</span>
          </button>
        </div>

        {failedSectionsCount > 0 && onOpenFailedSection && (
          <button
            type="button"
            onClick={onOpenFailedSection}
            className="text-xs font-semibold text-[#B45309] hover:text-amber-900 underline underline-offset-2 cursor-pointer self-start sm:self-auto"
          >
            Tienes {failedSectionsCount}{" "}
            {failedSectionsCount === 1
              ? "sección reprobada por repetir"
              : "secciones reprobadas por repetir"}
          </button>
        )}
      </div>

      {notifFeedback && (
        <p className="text-xs text-[#0369A1] font-medium">{notifFeedback}</p>
      )}
    </div>
  );
}
