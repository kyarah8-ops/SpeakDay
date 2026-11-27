import { WifiOff } from "lucide-react";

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
      className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900"
    >
      <div className="max-w-6xl mx-auto flex items-center justify-center gap-2 text-center">
        <WifiOff className="w-3.5 h-3.5 text-amber-700 shrink-0" />
        <span>
          Sin conexión a internet. Puedes repasar el plan de 6 meses y lecciones
          guardadas; la voz y corrección en vivo requieren conexión.
        </span>
      </div>
    </div>
  );
}
