export type Grade = 10 | 11 | 12;

export type AppTab = 'dashboard' | 'knowledge' | 'exams' | 'builder' | 'wrongbook';

export interface FormulaVariable {
  symbol: string;
  meaning: string;
  unit: string;
}

export interface FormulaItem {
  id: string;
  name: string;
  latex: string;
  note?: string;
  variables: FormulaVariable[];
}

export interface WorkedExample {
  id: string;
  title: string;
  problem: string;
  solution: string;
  answer: string;
}

export interface Lesson {
  id: string;
  grade: Grade;
  chapterId: string;
  chapterTitle: string;
  title: string;
  summary: string;
  keyPoints: string[];
  formulas: FormulaItem[];
  pitfalls: string[];
  examples: WorkedExample[];
  tags: string[];
}

export type QuestionType = 'single_choice' | 'true_false' | 'short_answer';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  explanation: string;
  grade?: Grade;
  topic?: string;
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'single_choice';
  options: [string, string, string, string];
  correctIndex: number; // 0..3
}

export interface TrueFalseStatement {
  id: 'a' | 'b' | 'c' | 'd';
  text: string;
  isTrue: boolean;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true_false';
  statements: [
    TrueFalseStatement,
    TrueFalseStatement,
    TrueFalseStatement,
    TrueFalseStatement,
  ];
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  correctValue: number;
  tolerance: number;
  unit?: string;
}

export type Question = SingleChoiceQuestion | TrueFalseQuestion | ShortAnswerQuestion;

export interface Exam {
  id: string;
  title: string;
  description: string;
  grade: Grade | 'all';
  durationMinutes: number;
  questions: Question[];
  isCustom?: boolean;
  createdAt: string;
  updatedAt?: string;
}

export type SingleChoiceAnswer = number | null;
export type TrueFalseAnswer = Partial<Record<'a' | 'b' | 'c' | 'd', boolean>>;
export type ShortAnswerValue = string;

export type UserAnswer = SingleChoiceAnswer | TrueFalseAnswer | ShortAnswerValue;

export type AnswerMap = Record<string, UserAnswer>;

export interface QuestionResult {
  questionId: string;
  questionType: QuestionType;
  maxPoints: number;
  earnedPoints: number;
  isFullyCorrect: boolean;
  isPartiallyCorrect: boolean;
  isAnswered: boolean;
  userAnswer: UserAnswer | undefined;
  correctSubCount?: number;
}

export type ExamMode = 'practice' | 'exam';

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  grade: Grade | 'all';
  mode: ExamMode;
  startedAt: string;
  finishedAt: string;
  durationSeconds: number;
  score10: number;
  totalQuestions: number;
  fullyCorrectCount: number;
  partialCount: number;
  wrongCount: number;
  results: QuestionResult[];
}

export interface WrongQuestionEntry {
  question: Question;
  examId: string;
  examTitle: string;
  wrongCount: number;
  lastWrongAt: string;
  mastered: boolean;
}

export type ThemeMode = 'light' | 'dark';

export interface AppStorageData {
  version: number;
  theme: ThemeMode;
  bookmarkedLessonIds: string[];
  completedLessonIds: string[];
  customExams: Exam[];
  attempts: ExamAttempt[];
  wrongBook: WrongQuestionEntry[];
}
