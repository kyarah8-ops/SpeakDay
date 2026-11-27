import { CheckCircle2 } from "lucide-react";

interface OfflineIndicatorProps {
  isOnline: boolean;
}

export function OfflineIndicator({ isOnline }: OfflineIndicatorProps) {
  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-950"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 text-center">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
        <span>
          Modo sin internet activo · Todas las clases, audios, phrasal verbs,
          diccionario y exámenes funcionan 100% offline en tu dispositivo.
        </span>
      </div>
    </div>
  );
}
