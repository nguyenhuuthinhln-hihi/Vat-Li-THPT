export type Grade = 10 | 11 | 12;

export type UserRole = 'teacher' | 'student';

export type AppTab =
  | 'dashboard'
  | 'knowledge'
  | 'exams'
  | 'leaderboard'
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

export type KnowledgeLevel = 'thpt' | 'olympiad' | 'modern';

export type PhysicsDomainId =
  | 'classical-mechanics'
  | 'oscillations-waves'
  | 'thermodynamics-statmech'
  | 'electromagnetism'
  | 'optics-photonics'
  | 'relativity'
  | 'quantum-mechanics'
  | 'atomic-molecular'
  | 'condensed-matter'
  | 'nuclear-particle'
  | 'astrophysics-cosmology'
  | 'experimental-physics';

export interface Lesson {
  id: string;
  grade: Grade;
  domainId?: PhysicsDomainId;
  level?: KnowledgeLevel;
  chapterId: string;
  chapterTitle: string;
  title: string;
  summary: string;
  keyPoints: string[];
  formulas: FormulaItem[];
  applicableConditions?: string[];
  pitfalls: string[];
  examples: WorkedExample[];
  relatedTopic?: string;
  tags: string[];
}

export type AiExpansionMode = 'proof' | 'ipho' | 'university';

export interface AiLessonExpansionEntry {
  lessonId: string;
  mode: AiExpansionMode;
  content: string;
  modelUsed: string;
  createdAt: string;
}

export type QuestionType = 'single_choice' | 'true_false' | 'short_answer' | 'essay';

export type CognitiveLevel = 'nhan-biet' | 'thong-hieu' | 'van-dung' | 'van-dung-cao';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  explanation: string;
  grade?: Grade;
  topic?: string;
  cognitiveLevel?: CognitiveLevel;
  tags?: string[];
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

export type ToleranceType = 'absolute' | 'percent';

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  correctValue: number;
  tolerance: number; // Giá trị sai số tuyệt đối (VD: 0.05) hoặc phần trăm (VD: 1 nghĩa là 1%)
  toleranceType?: ToleranceType; // mặc định 'absolute'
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

export type ResultReleasePolicy = 'after_submit' | 'after_exam_end';

export interface ExamSecurityConfig {
  strictMode: boolean; // Bắt buộc Toàn màn hình + Chống rời tab/copy
  maxViolations: number; // Mặc định 3 lần -> tự động thu bài
  shuffleQuestions: boolean; // Xáo trộn thứ tự câu hỏi theo mã thí sinh
  shuffleOptions: boolean; // Xáo trộn đáp án A, B, C, D theo mã thí sinh
  resultReleasePolicy: ResultReleasePolicy; // Mở đáp án ngay sau nộp hoặc sau giờ kết thúc phòng thi
  examEndTime?: string; // ISO string nếu resultReleasePolicy === 'after_exam_end'
}

export type ViolationType =
  | 'tab_switch'
  | 'window_blur'
  | 'exit_fullscreen'
  | 'context_menu'
  | 'copy_paste';

export interface ViolationEvent {
  id: string;
  type: ViolationType;
  message: string;
  timestamp: string;
}

export interface ExamDraft {
  draftKey: string; // `${studentId}__${examId}`
  examId: string;
  studentId: string;
  studentUsername: string;
  mode: ExamMode;
  startedAt: string;
  deadlineAt: string;
  answers: AnswerMap;
  flaggedIds: Record<string, boolean>;
  currentIndex: number;
  violationCount: number;
  violationLogs: ViolationEvent[];
  updatedAt: string;
}

export type ExamReleaseMode = 'practice' | 'contest';

export interface ExamContestConfig {
  releaseMode: ExamReleaseMode; // 'practice' (Luyện tập tự do) | 'contest' (Kỳ thi tập trung)
  roomCode: string; // Mã phòng thi 6 ký tự (VD: VL12A9)
  startTime?: string; // ISO datetime mở đề
  endTime?: string; // ISO datetime đóng đề
  freezeEnabled: boolean; // Đóng băng bảng xếp hạng cuối giờ
  freezeLastMinutes: number; // Mặc định 15 phút cuối
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  grade: Grade | 'all';
  durationMinutes: number;
  questions: Question[];
  assignedClasses?: string[]; // rỗng hoặc undefined = giao cho tất cả các lớp
  security?: ExamSecurityConfig;
  contest?: ExamContestConfig;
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

export type JudgeVerdict = 'AC' | 'PA' | 'WA' | 'UA' | 'PENDING';

export interface EssayRubricBreakdown {
  formula: string;
  substitution: string;
  result: string;
  units: string;
}

export interface QuestionResult {
  questionId: string;
  questionType: QuestionType;
  maxPoints: number;
  earnedPoints: number;
  verdict: JudgeVerdict;
  isFullyCorrect: boolean;
  isPartiallyCorrect: boolean;
  isAnswered: boolean;
  userAnswer: UserAnswer | undefined;
  parsedNumericValue?: number | null;
  correctSubCount?: number;
  teacherScore?: number;
  teacherNote?: string;
  aiScore?: number;
  aiFeedback?: string;
  aiCriteria?: EssayRubricBreakdown;
}

export type ExamMode = 'practice' | 'exam';
export type SubmissionStatus = 'pending_grading' | 'graded';

export type AutoSubmitReason = 'manual' | 'time_up' | 'max_violations';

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
  aiJudged?: boolean;
  aiModelUsed?: string;
  aiFallbackFrom?: string;
  violationCount?: number;
  violationLogs?: ViolationEvent[];
  autoSubmittedReason?: AutoSubmitReason;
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
  questionBank?: Question[]; // Ngân hàng câu hỏi chuẩn hóa do giáo viên quản lý
  examClassAssignments: Record<string, string[]>; // examId -> assigned classNames (empty = all)
  examSecurityOverrides?: Record<string, ExamSecurityConfig>; // examId -> security config
  examContestOverrides?: Record<string, ExamContestConfig>; // examId -> contest mode & room code
  attempts: ExamAttempt[];
  updatedAt: string;
}

export interface AppStorageData {
  version: number;
  theme: ThemeMode;
  currentUserId: string | null;
  accounts: UserAccount[];
  customExams: Exam[];
  questionBank: Question[];
  examClassAssignments: Record<string, string[]>;
  examSecurityOverrides: Record<string, ExamSecurityConfig>;
  examContestOverrides: Record<string, ExamContestConfig>;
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

