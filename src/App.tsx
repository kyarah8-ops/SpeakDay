import { useMemo, useState } from "react";
import { TopBar } from "./components/TopBar";
import { DailyPronunciationStudio } from "./components/DailyPronunciationStudio";
import { LessonsView } from "./components/LessonsView";
import { TutorView } from "./components/TutorView";
import { ConversationView } from "./components/ConversationView";
import { ProgressView } from "./components/ProgressView";
import { getDailySixMonthSession } from "./data/curriculum";
import { getTodayKey, useProgress } from "./hooks/useProgress";
import { AppTab } from "./types/learning";
import { stopActiveAudio } from "./utils/audioPlayer";

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>("tutor");
  const [pendingSectionId, setPendingSectionId] = useState<string | null>(null);
  const todayKey = getTodayKey();

  const {
    progress,
    averageAccuracy,
    setActiveLevel,
    setActivePlanMonth,
    recordPhrasePractice,
    recordTutorTurn,
    markLessonCompleted,
    markDailyChallengeCompleted,
    resetProgress,
  } = useProgress();

  const dailySession = useMemo(
    () => getDailySixMonthSession(progress.activePlanMonth, todayKey),
    [progress.activePlanMonth, todayKey]
  );

  const handleSelectTab = (tab: AppTab) => {
    stopActiveAudio();
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleOpenSectionFromProgress = (sectionId: string) => {
    setPendingSectionId(sectionId);
    handleSelectTab("lessons");
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onStartLiveClass={() => handleSelectTab("tutor")}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {activeTab === "tutor" && (
          <TutorView
            activeLevel={progress.activeLevel}
            activePlanMonth={progress.activePlanMonth}
            onChangeLevel={setActiveLevel}
            onChangePlanMonth={setActivePlanMonth}
            onTutorTurnComplete={recordTutorTurn}
            onPhrasePracticeScore={(id, acc) => recordPhrasePractice(id, acc, 1)}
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
            onSelectMonth={setActivePlanMonth}
            onPhraseEvaluated={(id, acc) => recordPhrasePractice(id, acc, 1)}
            onDailyCompleted={(dayNum) => markDailyChallengeCompleted(dayNum)}
            onOpenLiveClass={() => handleSelectTab("tutor")}
          />
        )}

        {activeTab === "lessons" && (
          <LessonsView
            activeLevel={progress.activeLevel}
            activePlanMonth={progress.activePlanMonth}
            completedLessonIds={progress.completedLessonIds}
            practicedPhraseIds={progress.practicedPhraseIds}
            scoresByPhraseId={progress.scoresByPhraseId}
            initialLessonId={pendingSectionId}
            onSelectLevel={setActiveLevel}
            onSelectMonth={setActivePlanMonth}
            onPhraseEvaluated={(id, acc) => recordPhrasePractice(id, acc, 1)}
            onLessonCompleted={markLessonCompleted}
            onClearInitialLesson={() => setPendingSectionId(null)}
          />
        )}

        {activeTab === "conversation" && <ConversationView />}

        {activeTab === "progress" && (
          <ProgressView
            progress={progress}
            averageAccuracy={averageAccuracy}
            onOpenSection={handleOpenSectionFromProgress}
            onResetProgress={resetProgress}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>SpeakDay · Plan de 6 meses para adultos · Niveles A1–B2</span>
          <div className="flex items-center gap-4">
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
              onClick={() => handleSelectTab("progress")}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Progreso
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
