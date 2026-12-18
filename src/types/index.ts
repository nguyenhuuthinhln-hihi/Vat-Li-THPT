export type Grade = 10 | 11 | 12;

export type UserRole = 'teacher' | 'student';

export type AppTab =
  | 'dashboard'
  | 'knowledge'
  | 'exams'
  | 'builder'
  | 'wrongbook'
  | 'grading'
  | 'students'
  | 'sync';

export interface UserAccount {
  id: string;
  username: string;
  password: string;
  fullName: string;
  role: UserRole;
  className: string; // e.g. '10A1', '12A1', or 'Giáo viên'
  locked: boolean;
  createdAt: string;
  updatedAt?: string;
}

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

export type QuestionType = 'single_choice' | 'true_false' | 'short_answer' | 'essay';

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

export interface EssayQuestion extends BaseQuestion {
  type: 'essay';
  maxPoints: number; // Trọng số điểm câu tự luận (ví dụ: 1.0, 2.0)
  sampleAnswer?: string;
}

export type Question =
  | SingleChoiceQuestion
  | TrueFalseQuestion
  | ShortAnswerQuestion
  | EssayQuestion;

export interface Exam {
  id: string;
  title: string;
  description: string;
  grade: Grade | 'all';
  durationMinutes: number;
  questions: Question[];
  assignedClasses?: string[]; // rỗng hoặc undefined = giao cho tất cả các lớp
  isCustom?: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt?: string;
}

export type SingleChoiceAnswer = number | null;
export type TrueFalseAnswer = Partial<Record<'a' | 'b' | 'c' | 'd', boolean>>;
export type ShortAnswerValue = string;
export type EssayAnswerValue = string;

export type UserAnswer =
  | SingleChoiceAnswer
  | TrueFalseAnswer
  | ShortAnswerValue
  | EssayAnswerValue;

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
  teacherScore?: number;
  teacherNote?: string;
}

export type ExamMode = 'practice' | 'exam';
export type SubmissionStatus = 'pending_grading' | 'graded';

export interface ExamAttempt {
  id: string;
  examId: string;
  examTitle: string;
  grade: Grade | 'all';
  mode: ExamMode;
  studentId: string;
  studentName: string;
  studentUsername: string;
  studentClass: string;
  startedAt: string;
  finishedAt: string;
  durationSeconds: number;
  hasEssay: boolean;
  status: SubmissionStatus;
  objectiveScore: number; // Điểm phần tự động (TN + Đ/S + TLN) trên thang 10
  essayMaxScore: number; // Quỹ điểm tự luận trên thang 10
  essayScore: number; // Điểm tự luận giáo viên đã chấm
  score10: number; // Điểm tổng hiện hành (thang 10)
  manualScoreOverride?: number | null; // Nếu GV điều chỉnh trực tiếp điểm tổng
  teacherComment?: string;
  gradedBy?: string;
  gradedAt?: string;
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

export interface UserPersonalData {
  bookmarkedLessonIds: string[];
  completedLessonIds: string[];
  wrongBook: WrongQuestionEntry[];
}

export interface SharedAppData {
  accounts: UserAccount[];
  customExams: Exam[];
  examClassAssignments: Record<string, string[]>; // examId -> assigned classNames (empty = all)
  attempts: ExamAttempt[];
  updatedAt: string;
}

export interface AppStorageData {
  version: number;
  theme: ThemeMode;
  currentUserId: string | null;
  accounts: UserAccount[];
  customExams: Exam[];
  examClassAssignments: Record<string, string[]>;
  attempts: ExamAttempt[];
  personalByUser: Record<string, UserPersonalData>;
}

export interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId: string;
}

export type SyncConnectionState = 'local' | 'connecting' | 'connected' | 'error';

export interface GeminiModelOption {
  id: string;
  label: string;
  isFromApi?: boolean;
}

export interface GeminiConfig {
  apiKey: string;
  model: string;
  schemaVersion?: number;
  discoveredModels?: GeminiModelOption[];
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  modelUsed?: string;
  fallbackNotice?: string;
  createdAt: string;
}

export interface AiExplainRequest {
  question: Question;
  userAnswerText?: string;
  correctAnswerText: string;
  sourceLabel?: string;
}

