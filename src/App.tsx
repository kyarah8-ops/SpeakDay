import { useMemo, useState } from "react";
import { Download, Share2, Smartphone, X } from "lucide-react";
import { TopBar } from "./components/TopBar";
import { DailyPronunciationStudio } from "./components/DailyPronunciationStudio";
import { LessonsView } from "./components/LessonsView";
import { TutorView } from "./components/TutorView";
import { DictionaryView } from "./components/DictionaryView";
import { ProgressView } from "./components/ProgressView";
import { OfflineIndicator } from "./components/OfflineIndicator";
import { MobileAppModal, MobileModalTab } from "./components/MobileAppModal";
import { DailyClassFocusView } from "./components/DailyClassFocusView";
import { getDailySixMonthSession } from "./data/curriculum";
import { getTodayKey, useProgress } from "./hooks/useProgress";
import { usePWAInstall } from "./hooks/usePWAInstall";
import { useOnlineStatus } from "./hooks/useOnlineStatus";
import { AppTab } from "./types/learning";
import { stopActiveAudio } from "./utils/audioPlayer";

const MOBILE_BANNER_DISMISSED_KEY = "speakday_mobile_banner_dismissed_v1";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("tutor");
  const [isDailyClassOpen, setIsDailyClassOpen] = useState(false);
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);
  const [mobileModalOpen, setMobileModalOpen] = useState(false);
  const [mobileModalTab, setMobileModalTab] = useState<MobileModalTab>("install");
  const [bannerDismissed, setBannerDismissed] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(MOBILE_BANNER_DISMISSED_KEY) === "1";
    } catch {
      return false;
    }
  });

  const todayKey = getTodayKey();
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, isInIframe, install } =
    usePWAInstall();

  const {
    progress,
    averageAccuracy,
    todayMinutes,
    todayPhrasalsCount,
    todayTutorTurnsCount,
    setActiveLevel,
    setActivePlanMonth,
    setDailyGoalMinutes,
    setPreferredStudyTime,
    recordStudyMinutes,
    recordPhrasePractice,
    recordTutorTurn,
    markLessonCompleted,
    markDailyChallengeCompleted,
    toggleMasteredPhrasal,
    saveDictionaryEntry,
    removeDictionaryEntry,
    recordMonthlyExamResult,
    resetProgress,
  } = useProgress();

  const dailySession = useMemo(
    () => getDailySixMonthSession(progress.activePlanMonth, todayKey),
    [progress.activePlanMonth, todayKey]
  );

  const todayLabel = useMemo(() => {
    try {
      return new Intl.DateTimeFormat("es-ES", {
        day: "numeric",
        month: "long",
      }).format(new Date());
    } catch {
      return todayKey;
    }
  }, [todayKey]);

  const handleSelectTab = (tab: AppTab) => {
    stopActiveAudio();
    setIsDailyClassOpen(false);
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenTodayClass = () => {
    stopActiveAudio();
    setIsDailyClassOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenSectionFromProgress = (sectionId: string) => {
    setPendingSectionId(sectionId);
    handleSelectTab("lessons");
  };

  const handleOpenMonthExamFromProgress = (month: 1 | 2 | 3 | 4 | 5 | 6) => {
    setActivePlanMonth(month);
    handleSelectTab("lessons");
  };

  const openMobileModal = (tab: MobileModalTab) => {
    setMobileModalTab(tab);
    setMobileModalOpen(true);
  };

  const handlePrimaryInstallClick = async () => {
    if (isInstallable) {
      const result = await install();
      if (result.outcome === "accepted") {
        return;
      }
    }
    openMobileModal("install");
  };

  const handleDismissBanner = () => {
    setBannerDismissed(true);
    try {
      sessionStorage.setItem(MOBILE_BANNER_DISMISSED_KEY, "1");
    } catch {
      // Ignore storage failures
    }
  };

  if (isDailyClassOpen) {
    return (
      <DailyClassFocusView
        milestone={dailySession.milestone}
        activeSection={dailySession.activeSection}
        sectionMinutesSpent={
          progress.sectionMinutesById[dailySession.activeSection.id] ?? 0
        }
        overallDay={dailySession.overallDay}
        dayInMonth={dailySession.dayInMonth}
        todayLabel={todayLabel}
        phrases={dailySession.phrases}
        listeningChallenge={dailySession.listeningChallenge}
        practicedIds={progress.practicedPhraseIds}
        scoresByPhraseId={progress.scoresByPhraseId}
        dailyCompleted={progress.dailyChallengeCompletedDate === todayKey}
        streakDays={progress.streakDays}
        onLogStudyMinute={(secId) => recordStudyMinutes(1, secId)}
        onPhraseEvaluated={(id, acc, secId) =>
          recordPhrasePractice(id, acc, 2, secId)
        }
        onDailyCompleted={(dayNum) => markDailyChallengeCompleted(dayNum)}
        onTutorTurnComplete={(secId) => recordTutorTurn(secId)}
        onExit={() => {
          stopActiveAudio();
          setIsDailyClassOpen(false);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onStartLiveClass={handleOpenTodayClass}
      />

      <OfflineIndicator isOnline={isOnline} />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-9">
        {!isInstalled && !bannerDismissed && (
          <div className="mb-6 bg-white border border-slate-200 rounded-xl px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200 text-[#0284C7] flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                  Descarga SpeakDay en tu celular o compártela en prueba
                </p>
                <p className="text-xs text-slate-500">
                  Instálala como app en Android/iPhone o genera el paquete APK para evaluadores.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              <button
                type="button"
                onClick={() => void handlePrimaryInstallClick()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                Instalar app
              </button>
              <button
                type="button"
                onClick={() => openMobileModal("share")}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                Compartir / APK
              </button>
              <button
                type="button"
                onClick={handleDismissBanner}
                aria-label="Ocultar aviso de instalación"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === "tutor" && (
          <TutorView
            activeLevel={progress.activeLevel}
            activePlanMonth={progress.activePlanMonth}
            onChangeLevel={setActiveLevel}
            onChangePlanMonth={setActivePlanMonth}
            onTutorTurnComplete={() =>
              recordTutorTurn(dailySession.activeSection.id)
            }
            onPhrasePracticeScore={(id, acc) =>
              recordPhrasePractice(id, acc, 2, dailySession.activeSection.id)
            }
          />
        )}

        {activeTab === "daily" && (
          <DailyPronunciationStudio
            milestone={dailySession.milestone}
            overallDay={dailySession.overallDay}
            phrases={dailySession.phrases}
            listeningChallenge={dailySession.listeningChallenge}
            practicedIds={progress.practicedPhraseIds}
            scoresByPhraseId={progress.scoresByPhraseId}
            dailyCompleted={progress.dailyChallengeCompletedDate === todayKey}
            streakDays={progress.streakDays}
            xp={progress.xp}
            todayMinutes={todayMinutes}
            dailyGoalMinutes={progress.dailyGoalMinutes}
            preferredStudyTime={progress.preferredStudyTime}
            todayTutorTurnsCount={todayTutorTurnsCount}
            todayPhrasalsCount={todayPhrasalsCount}
            failedSectionsCount={progress.failedSectionIds.length}
            onSelectMonth={setActivePlanMonth}
            onChangeDailyGoal={setDailyGoalMinutes}
            onChangePreferredTime={setPreferredStudyTime}
            onPhraseEvaluated={(id, acc) =>
              recordPhrasePractice(id, acc, 2, dailySession.activeSection.id)
            }
            onDailyCompleted={(dayNum) => markDailyChallengeCompleted(dayNum)}
            onOpenLiveClass={() => handleSelectTab("tutor")}
            onOpenDictionary={() => handleSelectTab("dictionary")}
            onOpenFailedSection={() => {
              if (progress.failedSectionIds[0]) {
                setPendingSectionId(progress.failedSectionIds[0]);
              }
              handleSelectTab("lessons");
            }}
          />
        )}

        {activeTab === "lessons" && (
          <LessonsView
            activeLevel={progress.activeLevel}
            activePlanMonth={progress.activePlanMonth}
            completedLessonIds={progress.completedLessonIds}
            failedSectionIds={progress.failedSectionIds}
            monthlyExamResults={progress.monthlyExamResults}
            practicedPhraseIds={progress.practicedPhraseIds}
            scoresByPhraseId={progress.scoresByPhraseId}
            sectionMinutesById={progress.sectionMinutesById}
            initialLessonId={pendingSectionId}
            onSelectLevel={setActiveLevel}
            onSelectMonth={setActivePlanMonth}
            onPhraseEvaluated={(id, acc, secId) =>
              recordPhrasePractice(id, acc, 2, secId)
            }
            onLessonCompleted={markLessonCompleted}
            onFinishMonthlyExam={recordMonthlyExamResult}
            onClearInitialLesson={() => setPendingSectionId(null)}
          />
        )}

        {activeTab === "dictionary" && (
          <DictionaryView
            masteredPhrasalIds={progress.masteredPhrasalIds}
            savedDictionaryEntries={progress.savedDictionaryEntries}
            onToggleMasteredPhrasal={toggleMasteredPhrasal}
            onSaveDictionaryEntry={saveDictionaryEntry}
            onRemoveDictionaryEntry={removeDictionaryEntry}
          />
        )}

        {activeTab === "progress" && (
          <ProgressView
            progress={progress}
            averageAccuracy={averageAccuracy}
            onOpenSection={handleOpenSectionFromProgress}
            onOpenMonthExam={handleOpenMonthExamFromProgress}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>SpeakDay · Plan de 6 meses para adultos · Niveles A1–B2</span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => openMobileModal("install")}
              className="inline-flex items-center gap-1.5 font-medium text-[#0284C7] hover:text-[#0369A1] transition-colors cursor-pointer"
            >
              <Smartphone className="w-3.5 h-3.5" />
              Instalar / Compartir APK
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("tutor")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Clase en vivo
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("daily")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Práctica diaria
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("lessons")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Niveles
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("dictionary")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Diccionario
            </button>
            <button
              type="button"
              onClick={() => handleSelectTab("progress")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Progreso
            </button>
          </div>
        </div>
      </footer>

      {mobileModalOpen && (
        <MobileAppModal
          key={mobileModalTab}
          isOpen={mobileModalOpen}
          initialTab={mobileModalTab}
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          isInIframe={isInIframe}
          onInstall={install}
          onClose={() => setMobileModalOpen(false)}
        />
      )}
    </div>
  );
}
