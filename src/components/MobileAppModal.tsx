import { useState } from "react";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Package,
  Share2,
  Smartphone,
  X,
} from "lucide-react";

export type MobileModalTab = "install" | "share" | "apk";

interface MobileAppModalProps {
  isOpen: boolean;
  initialTab?: MobileModalTab;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isInIframe: boolean;
  onInstall: () => Promise<unknown>;
  onClose: () => void;
}

const FALLBACK_SHARE_URL =
  "https://ais-pre-j5xcswedjvkeeywiw6uom7-288436127606.us-west2.run.app";

export function getShareableAppUrl(): string {
  if (typeof window === "undefined") {
    return FALLBACK_SHARE_URL;
  }
  const { origin, hostname } = window.location;
  if (
    hostname === "localhost" ||
    hostname === "127.0.0.1" ||
    hostname.includes("ais-dev-")
  ) {
    return FALLBACK_SHARE_URL;
  }
  return origin;
}

export function MobileAppModal({
  isOpen,
  initialTab = "install",
  isInstallable,
  isInstalled,
  isIOS,
  isInIframe,
  onInstall,
  onClose,
}: MobileAppModalProps) {
  const [activeTab, setActiveTab] = useState<MobileModalTab>(initialTab);
  const [copied, setCopied] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  if (!isOpen) {
    return null;
  }

  const shareUrl = getShareableAppUrl();
  const canNativeShare =
    typeof navigator !== "undefined" && typeof navigator.share === "function";

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setShareFeedback("Enlace copiado al portapapeles.");
      window.setTimeout(() => {
        setCopied(false);
        setShareFeedback(null);
      }, 2400);
    } catch {
      setShareFeedback("Selecciona y copia el enlace manualmente.");
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) {
      await handleCopyLink();
      return;
    }
    try {
      await navigator.share({
        title: "SpeakDay — Aprende inglés hablando",
        text: "Prueba SpeakDay en tu celular: clases en vivo con profesora de inglés y práctica diaria de pronunciación.",
        url: shareUrl,
      });
    } catch {
      // User cancelled share sheet
    }
  };

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(
    `Te comparto SpeakDay en prueba para aprender a hablar inglés en tu celular: ${shareUrl}`
  )}`;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mobile-app-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0284C7] text-white flex items-center justify-center shrink-0">
              <Smartphone className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="mobile-app-modal-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                SpeakDay en tu celular
              </h2>
              <p className="text-xs text-slate-500">
                Instala la app en Android o iPhone y úsala 100% sin internet ni
                claves API en cualquier lugar.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-4 text-xs sm:text-sm font-medium bg-slate-50/70">
          <button
            type="button"
            onClick={() => setActiveTab("install")}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "install"
                ? "border-[#0284C7] text-slate-900 font-semibold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Instalar en celular
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("share")}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "share"
                ? "border-[#0284C7] text-slate-900 font-semibold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Compartir prueba
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("apk")}
            className={`pb-2.5 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "apk"
                ? "border-[#0284C7] text-slate-900 font-semibold"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Generar APK (Android)
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto space-y-4 text-sm text-slate-700">
          {activeTab === "install" && (
            <div className="space-y-4">
              {isInstalled ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    SpeakDay ya está instalada como aplicación en este
                    dispositivo.
                  </span>
                </div>
              ) : isInstallable ? (
                <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-3">
                  <p className="text-sm font-medium text-slate-900">
                    Tu navegador permite instalar SpeakDay directamente con su
                    icono en la pantalla de inicio:
                  </p>
                  <button
                    type="button"
                    onClick={() => void onInstall()}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Instalar SpeakDay ahora
                  </button>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                  <p className="text-xs sm:text-sm text-slate-700">
                    {isInIframe
                      ? "Estás viendo la app dentro de una vista previa. Ábrela directamente en Chrome (Android) o Safari (iPhone) para instalarla en un toque:"
                      : isIOS
                      ? "En iPhone/iPad usa Safari para añadir SpeakDay como aplicación en tu pantalla de inicio:"
                      : "Sigue estos pasos en el navegador de tu celular para instalar SpeakDay sin pasar por tienda:"}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={shareUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Abrir enlace directo
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      {copied ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                      {copied ? "Copiado" : "Copiar enlace"}
                    </button>
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="font-semibold text-slate-900 text-xs uppercase tracking-wide">
                    Android (Google Chrome)
                  </div>
                  <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside">
                    <li>Abre el enlace de SpeakDay en Chrome.</li>
                    <li>
                      Toca el menú <span className="font-semibold">⋮</span>{" "}
                      arriba a la derecha.
                    </li>
                    <li>
                      Elige{" "}
                      <span className="font-semibold">
                        Instalar aplicación
                      </span>{" "}
                      o <span className="font-semibold">Añadir a inicio</span>.
                    </li>
                  </ol>
                </div>

                <div className="p-3.5 rounded-xl border border-slate-200 bg-white space-y-2">
                  <div className="font-semibold text-slate-900 text-xs uppercase tracking-wide">
                    iPhone / iPad (Safari)
                  </div>
                  <ol className="text-xs text-slate-600 space-y-1.5 list-decimal list-inside">
                    <li>Abre el enlace de SpeakDay en Safari.</li>
                    <li>
                      Toca el botón{" "}
                      <span className="font-semibold">Compartir</span> (cuadro
                      con flecha).
                    </li>
                    <li>
                      Selecciona{" "}
                      <span className="font-semibold">
                        Añadir a pantalla de inicio
                      </span>
                      .
                    </li>
                  </ol>
                </div>
              </div>
            </div>
          )}

          {activeTab === "share" && (
            <div className="space-y-4">
              <p className="text-sm text-slate-600">
                Envía este enlace a tus evaluadores para que abran SpeakDay en
                su celular y la instalen directamente mientras está en prueba:
              </p>

              <div className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2">
                <code className="font-mono text-xs text-slate-800 truncate select-all">
                  {shareUrl}
                </code>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 text-xs font-semibold transition-colors cursor-pointer"
                >
                  {copied ? (
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  {copied ? "Copiado" : "Copiar"}
                </button>
              </div>

              {shareFeedback && (
                <p className="text-xs font-medium text-emerald-700">
                  {shareFeedback}
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="flex-1 py-2.5 px-4 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  Compartir enlace
                </button>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2.5 px-4 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  Enviar por WhatsApp
                </a>
              </div>
            </div>
          )}

          {activeTab === "apk" && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-700 space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Package className="w-4 h-4 text-[#0284C7]" />
                  Cómo obtener un archivo .APK de prueba para Android
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  SpeakDay ya funciona como app móvil instalable (PWA) desde el
                  navegador. Si necesitas enviar un archivo{" "}
                  <span className="font-mono font-medium">.apk</span> instalable
                  por WhatsApp o Drive durante la prueba, puedes empaquetar esta
                  URL gratis en 2 minutos con PWABuilder:
                </p>
              </div>

              <ol className="space-y-2.5 text-xs sm:text-sm text-slate-700 list-decimal list-inside">
                <li>
                  Copia el enlace público de SpeakDay (asegúrate de que tu
                  app esté publicada/compartida):
                  <div className="mt-1.5 flex items-center gap-2">
                    <code className="flex-1 font-mono text-xs bg-slate-100 px-2.5 py-1.5 rounded-lg text-slate-800 truncate">
                      {shareUrl}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer shrink-0"
                    >
                      {copied ? "Copiado" : "Copiar"}
                    </button>
                  </div>
                </li>
                <li>
                  Abre{" "}
                  <span className="font-mono font-medium text-slate-900">
                    pwabuilder.com
                  </span>
                  , pega el enlace y haz clic en{" "}
                  <span className="font-semibold">Start</span>.
                </li>
                <li>
                  Entra en{" "}
                  <span className="font-semibold">
                    Package for stores → Android → Generate Package
                  </span>{" "}
                  y descarga el archivo{" "}
                  <span className="font-mono font-medium">.apk</span> listo para
                  compartir con tus evaluadores.
                </li>
              </ol>

              <a
                href="https://www.pwabuilder.com"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                Abrir PWABuilder para empaquetar APK
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
