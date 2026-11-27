export type AppTab =
  | "tutor"
  | "daily"
  | "lessons"
  | "dictionary"
  | "progress";

export type CefrLevel = "A1" | "A2" | "B1" | "B2";

export type VoiceOption = "Kore" | "Puck" | "Zephyr";

export type TutorMode = "comprehensive" | "translation" | "conversation";

export type PhrasalVerbCategory =
  | "Rutina diaria"
  | "Trabajo y gestiones"
  | "Vida social y viajes"
  | "Imprevistos y soluciones";

export interface WordSegment {
  text: string;
  phonetic: string;
  stress: boolean;
  noteEs?: string;
}

export interface PhraseItem {
  id: string;
  lessonId: string;
  level: CefrLevel;
  category: string;
  english: string;
  spanish: string;
  ipa: string;
  spanishApprox: string;
  linkingTipEs: string;
  contextEs: string;
  words: WordSegment[];
  clozePrompt: {
    before: string;
    missing: string;
    after: string;
    options: string[];
    explanationEs: string;
  };
}

export interface LessonModule {
  id: string;
  sectionCode: string;
  titleEs: string;
  subtitleEs: string;
  level: CefrLevel;
  monthNumber: number;
  durationMin: number;
  imageUrl: string;
  imageAlt: string;
  phrases: PhraseItem[];
}

export interface LevelOverview {
  level: CefrLevel;
  nameEs: string;
  goalEs: string;
  recommendedForEs: string;
}

export interface SixMonthMilestone {
  month: 1 | 2 | 3 | 4 | 5 | 6;
  weeksLabel: string;
  level: CefrLevel;
  titleEs: string;
  listeningGoalEs: string;
  speakingGoalEs: string;
  dailyMinutes: number;
  sectionIds: string[];
  classOpeningEs: string;
  classOpeningEn: string;
  classHintEs: string;
}

export interface SoundDrill {
  id: string;
  symbol: string;
  titleEs: string;
  contrastEs: string;
  mouthGuideEs: string;
  examples: Array<{
    word: string;
    ipa: string;
    meaningEs: string;
  }>;
  practicePhrase: string;
}

export interface ConversationScenario {
  id: string;
  level: CefrLevel;
  titleEs: string;
  situationEs: string;
  partnerRole: string;
  partnerName: string;
  imageUrl: string;
  openingEn: string;
  openingEs: string;
  starterHints: string[];
}

export interface PhrasalVerbItem {
  id: string;
  verb: string;
  ipa: string;
  spanishApprox: string;
  meaningEs: string;
  category: PhrasalVerbCategory;
  level: CefrLevel;
  monthNumber: 1 | 2 | 3 | 4 | 5 | 6;
  separableNoteEs: string;
  exampleEn: string;
  exampleEs: string;
}

export interface DictionaryEntry {
  id: string;
  headwordEn: string;
  partOfSpeech: string;
  ipa: string;
  spanishApprox: string;
  translationsEs: string[];
  usageNoteEs: string;
  falseFriendWarningEs?: string;
  examples: Array<{
    en: string;
    es: string;
  }>;
  relatedPhrasalVerbs?: string[];
  level?: CefrLevel;
  isUserSaved?: boolean;
}

export interface MonthlyExamQuestion {
  id: string;
  skillType: "listening" | "phrasal_verb" | "translation" | "context";
  skillLabelEs: string;
  promptEs: string;
  audioTextEn?: string;
  options: string[];
  correctOption: string;
  explanationEs: string;
}

export interface MonthlyExamConfig {
  month: 1 | 2 | 3 | 4 | 5 | 6;
  level: CefrLevel;
  titleEs: string;
  passingScore: number;
  sectionIds: string[];
  questions: MonthlyExamQuestion[];
  practicalPrompt: {
    situationEs: string;
    targetMeaningEs: string;
    sampleAnswerEn: string;
    hintEs: string;
  };
}

export interface MonthlyExamRecord {
  month: 1 | 2 | 3 | 4 | 5 | 6;
  status: "passed" | "failed";
  score: number;
  attempts: number;
  lastAttemptDate: string;
  wrongTopics: string[];
}

export interface WordScore {
  word: string;
  matched: boolean;
  tip: string;
}

export interface PronunciationEvaluation {
  transcript: string;
  accuracy: number;
  status: "excellent" | "good" | "needs_practice";
  wordScores: WordScore[];
  feedbackEs: string;
  soundFocus: string;
}

export interface TranslationCorrection {
  hasIssue: boolean;
  statusLabelEs: string;
  userMeaningOrAttempt: string;
  naturalEnglish: string;
  naturalSpanish: string;
  explanationEs: string;
}

export interface PronunciationCorrection {
  evaluatedFromAudio: boolean;
  accuracy: number;
  status: "excellent" | "good" | "needs_practice";
  phoneticIpa: string;
  wordScores: WordScore[];
  articulatoryTipEs: string;
}

export interface NextExercisePrompt {
  promptEs: string;
  promptEn: string;
  hintEs: string;
}

export interface TutorResponse {
  userTranscript: string;
  teacherSpokenScript: string;
  teacherReplyEs: string;
  translationCorrection: TranslationCorrection;
  pronunciationCorrection: PronunciationCorrection;
  nextExercisePrompt: NextExercisePrompt;
}

export interface ProgressState {
  activeLevel: CefrLevel;
  activePlanMonth: 1 | 2 | 3 | 4 | 5 | 6;
  completedPlanDays: number[];
  streakDays: number;
  lastPracticeDate: string | null;
  practicedPhraseIds: string[];
  completedLessonIds: string[];
  failedSectionIds: string[];
  monthlyExamResults: Record<number, MonthlyExamRecord>;
  masteredPhrasalIds: string[];
  savedDictionaryEntries: DictionaryEntry[];
  xp: number;
  dailyGoalMinutes: 15 | 20 | 30 | 45;
  preferredStudyTime: string;
  dailyChallengeCompletedDate: string | null;
  dailyPhrasalCountDate: string | null;
  dailyPhrasalCountToday: number;
  dailyTutorTurnsDate: string | null;
  dailyTutorTurnsToday: number;
  scoresByPhraseId: Record<string, number>;
  sectionMinutesById: Record<string, number>;
  weeklyMinutes: Record<string, number>;
  totalAttempts: number;
  tutorSessionsCount: number;
}
