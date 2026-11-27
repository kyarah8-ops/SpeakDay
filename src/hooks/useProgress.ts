import { useCallback, useEffect, useState } from "react";
import { CefrLevel, ProgressState } from "../types/learning";
import { SIX_MONTH_PLAN } from "../data/curriculum";

const STORAGE_KEY = "speakday_progress_v3";

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const DEFAULT_PROGRESS: ProgressState = {
  activeLevel: "A1",
  activePlanMonth: 1,
  completedPlanDays: [],
  streakDays: 0,
  lastPracticeDate: null,
  practicedPhraseIds: [],
  completedLessonIds: [],
  dailyChallengeCompletedDate: null,
  scoresByPhraseId: {},
  weeklyMinutes: {},
  totalAttempts: 0,
  tutorSessionsCount: 0,
};

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem("speakday_progress_v2") ||
        localStorage.getItem("speakday_progress_v1");
      if (!raw) return DEFAULT_PROGRESS;
      return { ...DEFAULT_PROGRESS, ...JSON.parse(raw) } as ProgressState;
    } catch {
      return DEFAULT_PROGRESS;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota issues
    }
  }, [progress]);

  const setActiveLevel = useCallback((level: CefrLevel) => {
    const matchingMilestone = SIX_MONTH_PLAN.find((m) => m.level === level);
    setProgress((prev) => ({
      ...prev,
      activeLevel: level,
      activePlanMonth: matchingMilestone
        ? matchingMilestone.month
        : prev.activePlanMonth,
    }));
  }, []);

  const setActivePlanMonth = useCallback((month: 1 | 2 | 3 | 4 | 5 | 6) => {
    const milestone = SIX_MONTH_PLAN.find((m) => m.month === month);
    setProgress((prev) => ({
      ...prev,
      activePlanMonth: month,
      activeLevel: milestone ? milestone.level : prev.activeLevel,
    }));
  }, []);

  const recordPhrasePractice = useCallback(
    (phraseId: string, accuracy: number, minutesSpent = 1) => {
      const today = getTodayKey();
      const yesterday = getYesterdayKey();

      setProgress((prev) => {
        let nextStreak = prev.streakDays;
        if (prev.lastPracticeDate === today) {
          nextStreak = Math.max(1, prev.streakDays);
        } else if (prev.lastPracticeDate === yesterday) {
          nextStreak = prev.streakDays + 1;
        } else {
          nextStreak = 1;
        }

        const nextPracticed = prev.practicedPhraseIds.includes(phraseId)
          ? prev.practicedPhraseIds
          : [...prev.practicedPhraseIds, phraseId];

        const prevBest = prev.scoresByPhraseId[phraseId] ?? 0;
        const nextScores = {
          ...prev.scoresByPhraseId,
          [phraseId]: Math.max(prevBest, accuracy),
        };

        const nextWeekly = {
          ...prev.weeklyMinutes,
          [today]: (prev.weeklyMinutes[today] ?? 0) + minutesSpent,
        };

        return {
          ...prev,
          streakDays: nextStreak,
          lastPracticeDate: today,
          practicedPhraseIds: nextPracticed,
          scoresByPhraseId: nextScores,
          weeklyMinutes: nextWeekly,
          totalAttempts: prev.totalAttempts + 1,
        };
      });
    },
    []
  );

  const recordTutorTurn = useCallback(() => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    setProgress((prev) => {
      let nextStreak = prev.streakDays;
      if (prev.lastPracticeDate === today) {
        nextStreak = Math.max(1, prev.streakDays);
      } else if (prev.lastPracticeDate === yesterday) {
        nextStreak = prev.streakDays + 1;
      } else {
        nextStreak = 1;
      }
      return {
        ...prev,
        streakDays: nextStreak,
        lastPracticeDate: today,
        tutorSessionsCount: prev.tutorSessionsCount + 1,
        weeklyMinutes: {
          ...prev.weeklyMinutes,
          [today]: (prev.weeklyMinutes[today] ?? 0) + 2,
        },
      };
    });
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    setProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      return {
        ...prev,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
      };
    });
  }, []);

  const markDailyChallengeCompleted = useCallback((planDayNum?: number) => {
    const today = getTodayKey();
    setProgress((prev) => {
      const nextDays =
        planDayNum && !prev.completedPlanDays.includes(planDayNum)
          ? [...prev.completedPlanDays, planDayNum]
          : prev.completedPlanDays;
      return {
        ...prev,
        dailyChallengeCompletedDate: today,
        completedPlanDays: nextDays,
      };
    });
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const averageAccuracy = (() => {
    const values = Object.values(progress.scoresByPhraseId);
    if (values.length === 0) return 0;
    const sum = values.reduce((a, b) => a + b, 0);
    return Math.round(sum / values.length);
  })();

  return {
    progress,
    averageAccuracy,
    setActiveLevel,
    setActivePlanMonth,
    recordPhrasePractice,
    recordTutorTurn,
    markLessonCompleted,
    markDailyChallengeCompleted,
    resetProgress,
  };
}
