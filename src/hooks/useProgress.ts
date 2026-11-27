import { useCallback, useEffect, useState } from "react";
import {
  CefrLevel,
  DictionaryEntry,
  MonthlyExamRecord,
  ProgressState,
} from "../types/learning";
import { SIX_MONTH_PLAN } from "../data/curriculum";

const STORAGE_KEY = "speakday_progress_v5";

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
  failedSectionIds: [],
  monthlyExamResults: {},
  masteredPhrasalIds: [],
  savedDictionaryEntries: [],
  xp: 0,
  dailyGoalMinutes: 30,
  preferredStudyTime: "08:30",
  dailyChallengeCompletedDate: null,
  dailyPhrasalCountDate: null,
  dailyPhrasalCountToday: 0,
  dailyTutorTurnsDate: null,
  dailyTutorTurnsToday: 0,
  scoresByPhraseId: {},
  sectionMinutesById: {},
  weeklyMinutes: {},
  totalAttempts: 0,
  tutorSessionsCount: 0,
};

function computeNextStreak(prev: ProgressState, today: string, yesterday: string): number {
  if (prev.lastPracticeDate === today) {
    return Math.max(1, prev.streakDays);
  }
  if (prev.lastPracticeDate === yesterday) {
    return prev.streakDays + 1;
  }
  return 1;
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressState>(() => {
    try {
      const raw =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem("speakday_progress_v4") ||
        localStorage.getItem("speakday_progress_v3") ||
        localStorage.getItem("speakday_progress_v2") ||
        localStorage.getItem("speakday_progress_v1");
      if (!raw) return DEFAULT_PROGRESS;
      const parsed = JSON.parse(raw) as Partial<ProgressState>;
      const migratedGoal =
        !localStorage.getItem(STORAGE_KEY) && parsed.dailyGoalMinutes === 15
          ? 30
          : parsed.dailyGoalMinutes ?? 30;
      return {
        ...DEFAULT_PROGRESS,
        ...parsed,
        dailyGoalMinutes: migratedGoal,
        sectionMinutesById: parsed.sectionMinutesById ?? {},
      } as ProgressState;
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

  const setDailyGoalMinutes = useCallback((minutes: 15 | 20 | 30 | 45) => {
    setProgress((prev) => ({
      ...prev,
      dailyGoalMinutes: minutes,
    }));
  }, []);

  const setPreferredStudyTime = useCallback((time: string) => {
    setProgress((prev) => ({
      ...prev,
      preferredStudyTime: time,
    }));
  }, []);

  const recordStudyMinutes = useCallback(
    (minutes: number, sectionId?: string) => {
      if (minutes <= 0) return;
      const today = getTodayKey();
      const yesterday = getYesterdayKey();
      setProgress((prev) => {
        const nextStreak = computeNextStreak(prev, today, yesterday);
        const nextSectionMinutes = sectionId
          ? {
              ...prev.sectionMinutesById,
              [sectionId]: (prev.sectionMinutesById[sectionId] ?? 0) + minutes,
            }
          : prev.sectionMinutesById;

        return {
          ...prev,
          streakDays: nextStreak,
          lastPracticeDate: today,
          sectionMinutesById: nextSectionMinutes,
          weeklyMinutes: {
            ...prev.weeklyMinutes,
            [today]: (prev.weeklyMinutes[today] ?? 0) + minutes,
          },
        };
      });
    },
    []
  );

  const recordPhrasePractice = useCallback(
    (
      phraseId: string,
      accuracy: number,
      minutesSpent = 2,
      sectionId?: string
    ) => {
      const today = getTodayKey();
      const yesterday = getYesterdayKey();

      setProgress((prev) => {
        const nextStreak = computeNextStreak(prev, today, yesterday);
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

        const nextSectionMinutes = sectionId
          ? {
              ...prev.sectionMinutesById,
              [sectionId]:
                (prev.sectionMinutesById[sectionId] ?? 0) + minutesSpent,
            }
          : prev.sectionMinutesById;

        const bonusXp = accuracy >= 80 ? 15 : 10;

        return {
          ...prev,
          streakDays: nextStreak,
          lastPracticeDate: today,
          practicedPhraseIds: nextPracticed,
          scoresByPhraseId: nextScores,
          sectionMinutesById: nextSectionMinutes,
          weeklyMinutes: nextWeekly,
          totalAttempts: prev.totalAttempts + 1,
          xp: prev.xp + bonusXp,
        };
      });
    },
    []
  );

  const recordTutorTurn = useCallback((sectionId?: string) => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    setProgress((prev) => {
      const nextStreak = computeNextStreak(prev, today, yesterday);
      const turnsToday =
        prev.dailyTutorTurnsDate === today ? prev.dailyTutorTurnsToday + 1 : 1;
      const nextSectionMinutes = sectionId
        ? {
            ...prev.sectionMinutesById,
            [sectionId]: (prev.sectionMinutesById[sectionId] ?? 0) + 3,
          }
        : prev.sectionMinutesById;

      return {
        ...prev,
        streakDays: nextStreak,
        lastPracticeDate: today,
        tutorSessionsCount: prev.tutorSessionsCount + 1,
        dailyTutorTurnsDate: today,
        dailyTutorTurnsToday: turnsToday,
        sectionMinutesById: nextSectionMinutes,
        xp: prev.xp + 15,
        weeklyMinutes: {
          ...prev.weeklyMinutes,
          [today]: (prev.weeklyMinutes[today] ?? 0) + 3,
        },
      };
    });
  }, []);

  const markLessonCompleted = useCallback((lessonId: string) => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    setProgress((prev) => {
      const alreadyCompleted = prev.completedLessonIds.includes(lessonId);
      const nextCompleted = alreadyCompleted
        ? prev.completedLessonIds
        : [...prev.completedLessonIds, lessonId];
      const nextFailed = prev.failedSectionIds.filter((id) => id !== lessonId);
      const nextStreak = computeNextStreak(prev, today, yesterday);

      return {
        ...prev,
        streakDays: nextStreak,
        lastPracticeDate: today,
        completedLessonIds: nextCompleted,
        failedSectionIds: nextFailed,
        sectionMinutesById: {
          ...prev.sectionMinutesById,
          [lessonId]: (prev.sectionMinutesById[lessonId] ?? 0) + 5,
        },
        xp: prev.xp + (alreadyCompleted ? 5 : 25),
        weeklyMinutes: {
          ...prev.weeklyMinutes,
          [today]: (prev.weeklyMinutes[today] ?? 0) + 5,
        },
      };
    });
  }, []);

  const markDailyChallengeCompleted = useCallback((planDayNum?: number) => {
    const today = getTodayKey();
    setProgress((prev) => {
      const firstToday = prev.dailyChallengeCompletedDate !== today;
      const nextDays =
        planDayNum && !prev.completedPlanDays.includes(planDayNum)
          ? [...prev.completedPlanDays, planDayNum]
          : prev.completedPlanDays;
      return {
        ...prev,
        dailyChallengeCompletedDate: today,
        completedPlanDays: nextDays,
        xp: prev.xp + (firstToday ? 30 : 0),
      };
    });
  }, []);

  const toggleMasteredPhrasal = useCallback((phrasalId: string) => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    setProgress((prev) => {
      const exists = prev.masteredPhrasalIds.includes(phrasalId);
      if (exists) {
        return {
          ...prev,
          masteredPhrasalIds: prev.masteredPhrasalIds.filter(
            (id) => id !== phrasalId
          ),
        };
      }
      const nextStreak = computeNextStreak(prev, today, yesterday);
      const phrasalsToday =
        prev.dailyPhrasalCountDate === today
          ? prev.dailyPhrasalCountToday + 1
          : 1;

      return {
        ...prev,
        streakDays: nextStreak,
        lastPracticeDate: today,
        masteredPhrasalIds: [...prev.masteredPhrasalIds, phrasalId],
        dailyPhrasalCountDate: today,
        dailyPhrasalCountToday: phrasalsToday,
        xp: prev.xp + 15,
        weeklyMinutes: {
          ...prev.weeklyMinutes,
          [today]: (prev.weeklyMinutes[today] ?? 0) + 2,
        },
      };
    });
  }, []);

  const saveDictionaryEntry = useCallback((entry: DictionaryEntry) => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    setProgress((prev) => {
      const exists = prev.savedDictionaryEntries.some(
        (e) =>
          e.headwordEn.toLowerCase() === entry.headwordEn.toLowerCase()
      );
      const nextStreak = computeNextStreak(prev, today, yesterday);
      if (exists) return prev;
      return {
        ...prev,
        streakDays: nextStreak,
        lastPracticeDate: today,
        savedDictionaryEntries: [
          { ...entry, isUserSaved: true },
          ...prev.savedDictionaryEntries,
        ],
        xp: prev.xp + 10,
        weeklyMinutes: {
          ...prev.weeklyMinutes,
          [today]: (prev.weeklyMinutes[today] ?? 0) + 1,
        },
      };
    });
  }, []);

  const removeDictionaryEntry = useCallback((headwordEn: string) => {
    setProgress((prev) => ({
      ...prev,
      savedDictionaryEntries: prev.savedDictionaryEntries.filter(
        (e) => e.headwordEn.toLowerCase() !== headwordEn.toLowerCase()
      ),
    }));
  }, []);

  const recordMonthlyExamResult = useCallback(
    (params: {
      month: 1 | 2 | 3 | 4 | 5 | 6;
      score: number;
      passed: boolean;
      wrongTopics: string[];
      sectionIds: string[];
    }) => {
      const { month, score, passed, wrongTopics, sectionIds } = params;
      const today = getTodayKey();
      const yesterday = getYesterdayKey();

      setProgress((prev) => {
        const prevRecord = prev.monthlyExamResults[month];
        const attempts = (prevRecord?.attempts ?? 0) + 1;
        const nextRecord: MonthlyExamRecord = {
          month,
          status: passed ? "passed" : "failed",
          score,
          attempts,
          lastAttemptDate: today,
          wrongTopics,
        };

        const nextStreak = computeNextStreak(prev, today, yesterday);

        // If FAILED -> FAIL THE SECTION! Remove from completedLessonIds and mark in failedSectionIds
        // If PASSED -> Clear from failedSectionIds, ensure sections are marked completed, award XP
        let nextCompleted = prev.completedLessonIds;
        let nextFailed = prev.failedSectionIds;

        if (passed) {
          nextFailed = prev.failedSectionIds.filter(
            (id) => !sectionIds.includes(id)
          );
          const toAdd = sectionIds.filter((id) => !nextCompleted.includes(id));
          nextCompleted = [...nextCompleted, ...toAdd];
        } else {
          nextCompleted = prev.completedLessonIds.filter(
            (id) => !sectionIds.includes(id)
          );
          const toFail = sectionIds.filter((id) => !nextFailed.includes(id));
          nextFailed = [...nextFailed, ...toFail];
        }

        const nextMonth =
          passed && prev.activePlanMonth === month && month < 6
            ? ((month + 1) as 1 | 2 | 3 | 4 | 5 | 6)
            : prev.activePlanMonth;
        const nextMilestone = SIX_MONTH_PLAN.find(
          (m) => m.month === nextMonth
        );

        return {
          ...prev,
          streakDays: nextStreak,
          lastPracticeDate: today,
          monthlyExamResults: {
            ...prev.monthlyExamResults,
            [month]: nextRecord,
          },
          completedLessonIds: nextCompleted,
          failedSectionIds: nextFailed,
          activePlanMonth: nextMonth,
          activeLevel: nextMilestone ? nextMilestone.level : prev.activeLevel,
          xp: prev.xp + (passed ? 100 : 15),
          weeklyMinutes: {
            ...prev.weeklyMinutes,
            [today]: (prev.weeklyMinutes[today] ?? 0) + 5,
          },
        };
      });
    },
    []
  );

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  const averageAccuracy = (() => {
    const values = Object.values(progress.scoresByPhraseId);
    if (values.length === 0) return 0;
    const sum = values.reduce((a, b) => a + b, 0);
    return Math.round(sum / values.length);
  })();

  const today = getTodayKey();
  const todayMinutes = progress.weeklyMinutes[today] ?? 0;
  const todayPhrasalsCount =
    progress.dailyPhrasalCountDate === today
      ? progress.dailyPhrasalCountToday
      : 0;
  const todayTutorTurnsCount =
    progress.dailyTutorTurnsDate === today ? progress.dailyTutorTurnsToday : 0;

  return {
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
  };
}
