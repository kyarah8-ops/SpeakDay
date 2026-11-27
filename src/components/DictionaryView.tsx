import { FormEvent, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookMarked,
  BookOpen,
  Check,
  Ear,
  Layers,
  Plus,
  Search,
  Trash2,
  Volume2,
} from "lucide-react";
import {
  COMMON_PHRASAL_VERBS,
  CURATED_DICTIONARY,
} from "../data/dictionaryAndExams";
import {
  CefrLevel,
  DictionaryEntry,
  PhrasalVerbCategory,
  PhrasalVerbItem,
} from "../types/learning";
import { playNativeEnglish } from "../utils/audioPlayer";
import {
  buildUnifiedOfflineDictionary,
  stripAccents,
} from "../utils/offlineEngine";

interface DictionaryViewProps {
  masteredPhrasalIds: string[];
  savedDictionaryEntries: DictionaryEntry[];
  onToggleMasteredPhrasal: (id: string) => void;
  onSaveDictionaryEntry: (entry: DictionaryEntry) => void;
  onRemoveDictionaryEntry: (headwordEn: string) => void;
}

type SubTab = "phrasals" | "dictionary";

const CATEGORIES: Array<"Todos" | PhrasalVerbCategory> = [
  "Todos",
  "Rutina diaria",
  "Trabajo y gestiones",
  "Vida social y viajes",
  "Imprevistos y soluciones",
];

const LEVELS: Array<"Todos" | CefrLevel> = ["Todos", "A1", "A2", "B1", "B2"];

export function DictionaryView({
  masteredPhrasalIds,
  savedDictionaryEntries,
  onToggleMasteredPhrasal,
  onSaveDictionaryEntry,
  onRemoveDictionaryEntry,
}: DictionaryViewProps) {
  const [subTab, setSubTab] = useState<SubTab>("phrasals");

  // Phrasal verbs filters
  const [phrasalSearch, setPhrasalSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "Todos" | PhrasalVerbCategory
  >("Todos");
  const [levelFilter, setLevelFilter] = useState<"Todos" | CefrLevel>("Todos");
  const [onlyPending, setOnlyPending] = useState(false);

  // Offline dictionary search & personal custom word creator
  const [dictQuery, setDictQuery] = useState("");
  const [onlySavedDict, setOnlySavedDict] = useState(false);
  const [showAddWord, setShowAddWord] = useState(false);
  const [customEn, setCustomEn] = useState("");
  const [customEs, setCustomEs] = useState("");
  const [customExample, setCustomExample] = useState("");
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [playingText, setPlayingText] = useState<string | null>(null);

  const handleSpeak = (text: string, speed: "normal" | "slow" = "normal") => {
    setLookupError(null);
    playNativeEnglish({
      text,
      speed,
      voice: "Kore",
      lang: "en",
      onStart: () => setPlayingText(text),
      onEnd: () => setPlayingText(null),
      onError: (msg) => setLookupError(msg),
    });
  };

  const filteredPhrasals = useMemo(() => {
    const q = stripAccents(phrasalSearch.trim().toLowerCase());
    return COMMON_PHRASAL_VERBS.filter((pv) => {
      if (categoryFilter !== "Todos" && pv.category !== categoryFilter) {
        return false;
      }
      if (levelFilter !== "Todos" && pv.level !== levelFilter) {
        return false;
      }
      if (onlyPending && masteredPhrasalIds.includes(pv.id)) {
        return false;
      }
      if (!q) return true;
      return (
        stripAccents(pv.verb.toLowerCase()).includes(q) ||
        stripAccents(pv.meaningEs.toLowerCase()).includes(q) ||
        stripAccents(pv.exampleEn.toLowerCase()).includes(q) ||
        stripAccents(pv.exampleEs.toLowerCase()).includes(q)
      );
    });
  }, [
    phrasalSearch,
    categoryFilter,
    levelFilter,
    onlyPending,
    masteredPhrasalIds,
  ]);

  // Unified offline index: saved notebook + expanded curated dictionary + 35 phrasal verbs + curriculum phrases
  const allLocalDictionary = useMemo(
    () => buildUnifiedOfflineDictionary(CURATED_DICTIONARY, savedDictionaryEntries),
    [savedDictionaryEntries]
  );

  const filteredDictionary = useMemo(() => {
    const q = stripAccents(dictQuery.trim().toLowerCase());
    return allLocalDictionary.filter((entry) => {
      if (onlySavedDict && !entry.isUserSaved) {
        return false;
      }
      if (!q) return true;
      return (
        stripAccents(entry.headwordEn.toLowerCase()).includes(q) ||
        entry.translationsEs.some((t) =>
          stripAccents(t.toLowerCase()).includes(q)
        ) ||
        stripAccents(entry.usageNoteEs.toLowerCase()).includes(q) ||
        entry.examples.some(
          (ex) =>
            stripAccents(ex.en.toLowerCase()).includes(q) ||
            stripAccents(ex.es.toLowerCase()).includes(q)
        )
      );
    });
  }, [dictQuery, allLocalDictionary, onlySavedDict]);

  const handleAddCustomWord = (e: FormEvent) => {
    e.preventDefault();
    const en = customEn.trim();
    const es = customEs.trim();
    if (!en || !es) return;

    const newEntry: DictionaryEntry = {
      id: `custom-${Date.now()}`,
      headwordEn: en,
      partOfSpeech: "nota personal",
      ipa: "Voz del dispositivo lista",
      spanishApprox: "Escucha el botón de audio",
      translationsEs: [es],
      usageNoteEs: "Guardada en tu cuaderno personal sin conexión.",
      examples: customExample.trim()
        ? [{ en: customExample.trim(), es }]
        : [],
      isUserSaved: true,
    };
    onSaveDictionaryEntry(newEntry);
    setCustomEn("");
    setCustomEs("");
    setCustomExample("");
    setShowAddWord(false);
    setDictQuery(en);
  };

  const isSavedEntry = (headwordEn: string) =>
    savedDictionaryEntries.some(
      (s) => s.headwordEn.toLowerCase() === headwordEn.toLowerCase()
    );

  const renderPhrasalCard = (pv: PhrasalVerbItem) => {
    const isMastered = masteredPhrasalIds.includes(pv.id);

    return (
      <article
        key={pv.id}
        className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors ${
          isMastered ? "border-emerald-300 bg-emerald-50/20" : "border-slate-200"
        }`}
      >
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>{pv.category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">Nivel {pv.level}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono">Mes {pv.monthNumber}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-slate-900">
                {pv.verb}
              </h3>
              <p className="font-mono text-xs text-slate-500">
                {pv.ipa} · aprox. “{pv.spanishApprox}”
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleSpeak(pv.verb, "normal")}
              aria-label={`Escuchar ${pv.verb}`}
              className={`p-2 rounded-lg border transition-colors shrink-0 cursor-pointer ${
                playingText === pv.verb
                  ? "bg-[#0284C7] border-[#0284C7] text-white"
                  : "bg-slate-50 border-slate-200 text-slate-700 hover:border-[#0284C7]"
              }`}
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>

          <p className="text-sm font-semibold text-slate-800">{pv.meaningEs}</p>

          <div className="bg-slate-50 border border-slate-200/80 rounded-lg p-3.5 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm font-medium text-slate-900 leading-snug">
                “{pv.exampleEn}”
              </p>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleSpeak(pv.exampleEn, "normal")}
                  title="Escuchar ejemplo normal"
                  aria-label="Escuchar ejemplo normal"
                  className="p-1.5 rounded-md border border-slate-200 bg-white hover:border-[#0284C7] text-slate-700 cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleSpeak(pv.exampleEn, "slow")}
                  title="Escuchar ejemplo lento"
                  aria-label="Escuchar ejemplo lento"
                  className="p-1.5 rounded-md border border-slate-200 bg-white hover:border-[#0284C7] text-slate-600 cursor-pointer"
                >
                  <Ear className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600">{pv.exampleEs}</p>
          </div>

          <p className="text-xs text-slate-500">{pv.separableNoteEs}</p>
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onToggleMasteredPhrasal(pv.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              isMastered
                ? "bg-emerald-600 text-white hover:bg-emerald-700"
                : "bg-slate-900 text-white hover:bg-slate-800"
            }`}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{isMastered ? "Dominado" : "Marcar dominado (+15 pts)"}</span>
          </button>
        </div>
      </article>
    );
  };

  const renderDictionaryCard = (entry: DictionaryEntry, highlight = false) => {
    const saved = isSavedEntry(entry.headwordEn);

    return (
      <article
        key={entry.id}
        className={`bg-white border rounded-xl p-5 sm:p-6 space-y-4 ${
          highlight ? "border-[#0284C7] ring-1 ring-[#0284C7]" : "border-slate-200"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#0369A1]">
                {entry.partOfSpeech}
              </span>
              {entry.level && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono">Nivel {entry.level}</span>
                </>
              )}
              {saved && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#059669]">
                    En tu cuaderno
                  </span>
                </>
              )}
            </div>
            <h3 className="font-display text-2xl font-bold text-slate-900">
              {entry.headwordEn}
            </h3>
            <p className="font-mono text-xs text-slate-500">
              {entry.ipa} · aprox. “{entry.spanishApprox}”
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleSpeak(entry.headwordEn, "normal")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Escuchar</span>
            </button>
            <button
              type="button"
              onClick={() => handleSpeak(entry.headwordEn, "slow")}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium cursor-pointer whitespace-nowrap"
            >
              <Ear className="w-3.5 h-3.5" />
              <span>Lento</span>
            </button>
            {saved ? (
              <button
                type="button"
                onClick={() => onRemoveDictionaryEntry(entry.headwordEn)}
                title="Quitar de mi cuaderno"
                aria-label="Quitar de mi cuaderno"
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-200 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSaveDictionaryEntry(entry)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold cursor-pointer whitespace-nowrap"
              >
                <BookMarked className="w-3.5 h-3.5" />
                <span>Guardar (+10 pts)</span>
              </button>
            )}
          </div>
        </div>

        <div className="space-y-1">
          <p className="text-xs font-semibold text-slate-500">
            Significado en español
          </p>
          <p className="text-base font-semibold text-slate-900">
            {entry.translationsEs.join(" · ")}
          </p>
        </div>

        <p className="text-sm text-slate-700 leading-relaxed">
          {entry.usageNoteEs}
        </p>

        {entry.falseFriendWarningEs && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 flex items-start gap-2 text-xs text-amber-950">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>{entry.falseFriendWarningEs}</span>
          </div>
        )}

        {entry.examples.length > 0 && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-semibold text-slate-500">
              Ejemplos reales de uso diario
            </p>
            <div className="space-y-2">
              {entry.examples.map((ex, i) => (
                <div
                  key={i}
                  className="bg-slate-50 border border-slate-200/80 rounded-lg p-3 flex items-start justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <p className="text-sm font-medium text-slate-900">
                      {ex.en}
                    </p>
                    <p className="text-xs text-slate-600">{ex.es}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSpeak(ex.en, "normal")}
                    aria-label="Escuchar ejemplo"
                    className="p-1.5 rounded-md border border-slate-200 bg-white hover:border-[#0284C7] text-slate-700 shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {entry.relatedPhrasalVerbs && entry.relatedPhrasalVerbs.length > 0 && (
          <p className="text-xs text-slate-500 pt-1">
            Relacionados:{" "}
            <span className="font-mono text-slate-800">
              {entry.relatedPhrasalVerbs.join(" · ")}
            </span>
          </p>
        )}
      </article>
    );
  };

  return (
    <section
      aria-label="Phrasal Verbs más comunes y Diccionario inglés-español"
      className="space-y-6"
    >
      {/* Header + Sub-tab Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <span>Vocabulario práctico para adultos</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {masteredPhrasalIds.length}/{COMMON_PHRASAL_VERBS.length} phrasal
              verbs dominados
            </span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Phrasal Verbs comunes y Diccionario bilingüe
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Cambiar entre Phrasal Verbs y Diccionario"
          className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80 self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === "phrasals"}
            onClick={() => setSubTab("phrasals")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === "phrasals"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>Phrasal Verbs ({COMMON_PHRASAL_VERBS.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === "dictionary"}
            onClick={() => setSubTab("dictionary")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subTab === "dictionary"
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Diccionario ES ↔ EN</span>
          </button>
        </div>
      </div>

      {lookupError && (
        <div
          role="alert"
          className="flex items-start gap-2 text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5"
        >
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{lookupError}</span>
        </div>
      )}

      {subTab === "phrasals" ? (
        <div className="space-y-5">
          {/* Filter & Search Bar */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={phrasalSearch}
                  onChange={(e) => setPhrasalSearch(e.target.value)}
                  placeholder="Buscar phrasal verb o significado (ej. figure out, posponer, pickup...)"
                  className="w-full h-10 pl-10 pr-4 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white"
                />
              </div>

              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200/80 self-start md:self-auto">
                {LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevelFilter(lvl)}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      levelFilter === lvl
                        ? "bg-white text-slate-900 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    {lvl === "Todos" ? "Todos" : lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                      categoryFilter === cat
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={onlyPending}
                  onChange={(e) => setOnlyPending(e.target.checked)}
                  className="rounded border-slate-300 text-[#0284C7] focus:ring-[#0284C7]"
                />
                <span>Solo pendientes por dominar</span>
              </label>
            </div>
          </div>

          {filteredPhrasals.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <p className="font-display text-base font-semibold text-slate-900">
                No hay phrasal verbs con ese filtro
              </p>
              <p className="text-sm text-slate-500">
                Prueba limpiar la búsqueda o consultar la palabra en la pestaña
                de Diccionario ES ↔ EN.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredPhrasals.map(renderPhrasalCard)}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* 100% Offline Instant Dictionary Search + Custom Word Saver */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Diccionario bilingüe integrado sin internet ({allLocalDictionary.length} entradas)
                </h2>
                <p className="text-xs text-slate-500">
                  Busca al instante en inglés o español entre palabras clave,
                  falsos amigos, phrasal verbs y frases del plan de 6 meses, o
                  agrega tus propias palabras al cuaderno.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowAddWord((v) => !v)}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{showAddWord ? "Cerrar formulario" : "Añadir palabra propia"}</span>
              </button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={dictQuery}
                  onChange={(e) => setDictQuery(e.target.value)}
                  placeholder="Ej.: schedule, recibo, actually, put off, presupuesto, cita..."
                  className="w-full h-11 pl-10 pr-4 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7] focus:bg-white"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs text-slate-600 cursor-pointer select-none whitespace-nowrap">
                <input
                  type="checkbox"
                  checked={onlySavedDict}
                  onChange={(e) => setOnlySavedDict(e.target.checked)}
                  className="rounded border-slate-300 text-[#0284C7] focus:ring-[#0284C7]"
                />
                <span>Solo mi cuaderno ({savedDictionaryEntries.length})</span>
              </label>
            </div>

            {showAddWord && (
              <form
                onSubmit={handleAddCustomWord}
                className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5"
              >
                <input
                  type="text"
                  value={customEn}
                  onChange={(e) => setCustomEn(e.target.value)}
                  placeholder="Palabra o frase en inglés *"
                  required
                  className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
                <input
                  type="text"
                  value={customEs}
                  onChange={(e) => setCustomEs(e.target.value)}
                  placeholder="Significado en español *"
                  required
                  className="h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={customExample}
                    onChange={(e) => setCustomExample(e.target.value)}
                    placeholder="Ejemplo en inglés (opcional)"
                    className="flex-1 h-10 px-3 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0284C7]"
                  />
                  <button
                    type="submit"
                    className="px-4 h-10 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Guardar
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900">
                {dictQuery.trim()
                  ? `Resultados encontrados (${filteredDictionary.length})`
                  : onlySavedDict
                  ? `Tu cuaderno personal (${filteredDictionary.length})`
                  : `Diccionario integrado y falsos amigos (${filteredDictionary.length})`}
              </h2>
              <span className="font-mono text-xs text-slate-500 tabular-nums">
                {savedDictionaryEntries.length} guardadas en cuaderno
              </span>
            </div>

            {filteredDictionary.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-3">
                <p className="text-sm text-slate-700">
                  No encontramos “{dictQuery}” en el diccionario integrado. Puedes
                  añadirla tú mismo a tu cuaderno personal para escucharla y
                  repasarla siempre sin conexión.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCustomEn(dictQuery.trim());
                    setShowAddWord(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Guardar “{dictQuery.trim()}” en mi cuaderno</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {filteredDictionary.map((entry) =>
                  renderDictionaryCard(entry, false)
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
