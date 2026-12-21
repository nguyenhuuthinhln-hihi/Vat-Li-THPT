import type {
  AnswerMap,
  AutoSubmitReason,
  EssayQuestion,
  EssayRubricBreakdown,
  Exam,
  ExamAttempt,
  ExamMode,
  JudgeVerdict,
  Question,
  QuestionResult,
  ShortAnswerQuestion,
  SingleChoiceQuestion,
  TrueFalseAnswer,
  TrueFalseQuestion,
  UserAccount,
  UserAnswer,
  ViolationEvent,
} from '../types';
import { hasEssayAnswerContent } from './visionUtils';

/**
 * Trọng số chuẩn cấu trúc đề thi tốt nghiệp THPT (Bộ GD&ĐT) + Tự luận:
 * - Phần I (Trắc nghiệm 4 lựa chọn - MCQ): 0.25
 * - Phần II (Trắc nghiệm Đúng/Sai 4 ý): 1.0 (lũy tiến: 1 ý = 0.1, 2 ý = 0.25, 3 ý = 0.5, 4 ý = 1.0)
 * - Phần III (Trả lời ngắn - Số học / Vật lí): 0.5
 * - Phần IV (Tự luận): lấy theo `maxPoints` của câu hỏi (mặc định 2.0)
 * Quy đổi tuyến tính tổng trọng số về thang điểm 10 chính xác đến 2 chữ số thập phân.
 */
export function getQuestionRawWeight(question: Question): number {
  switch (question.type) {
    case 'single_choice':
      return 0.25;
    case 'true_false':
      return 1.0;
    case 'short_answer':
      return 0.5;
    case 'essay':
      return Math.max(0.25, question.maxPoints || 2.0);
  }
}

/**
 * Chuẩn hóa chuỗi nhập số học / Vật lí của học sinh:
 * - Chấp nhận cả dấu phẩy (9,8) và dấu chấm (9.8) thập phân
 * - Chấp nhận ký hiệu khoa học (2,5e-3 hoặc 2,5*10^-3 hoặc 2.5x10^3)
 * - Tự động lược bỏ khoảng trắng, ký hiệu '=' / '≈' và đơn vị vật lí đi kèm (VD: "v = 9,8 m/s2" -> 9.8)
 */
export function parseVietnameseNumber(raw: string): number | null {
  if (!raw || typeof raw !== 'string') return null;

  let cleaned = raw
    .trim()
    .replace(/,/g, '.')
    .replace(/[−–—]/g, '-')
    .replace(/^\s*[a-zA-ZÀ-ỹ0-9_]+\s*[=≈:]\s*/, '') // Bỏ tiền tố kiểu "g = " hoặc "v ≈ "
    .replace(/\s+/g, '');

  if (!cleaned) return null;

  // Hỗ trợ dạng 2.5x10^-3, 2.5*10^3, 2.5×10^-2
  const sciMatch = cleaned.match(
    /^([+-]?(?:\d+\.?\d*|\.\d+))[x×*]10\^?\(?([+-]?\d+)\)?/i,
  );
  if (sciMatch) {
    const mantissa = Number(sciMatch[1]);
    const exp = Number(sciMatch[2]);
    if (Number.isFinite(mantissa) && Number.isFinite(exp)) {
      const val = mantissa * Math.pow(10, exp);
      return Number.isFinite(val) ? val : null;
    }
  }

  // Hỗ trợ dạng phân số đơn giản a/b (VD: "3/4")
  const fracMatch = cleaned.match(/^([+-]?(?:\d+\.?\d*|\.\d+))\/([+-]?(?:\d+\.?\d*|\.\d+))$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return num / den;
    }
  }

  // Trích xuất giá trị số đầu tiên (tự lược bỏ đơn vị thừa như m/s2, °C, A, J, kN...)
  const numMatch = cleaned.match(/[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
  if (!numMatch) return null;
  const val = Number(numMatch[0]);
  return Number.isFinite(val) ? val : null;
}

export function computeAllowedDelta(question: ShortAnswerQuestion): number {
  const tol = Math.max(0, question.tolerance ?? 0.01);
  if (question.toleranceType === 'percent') {
    return Math.abs(question.correctValue) * (tol / 100);
  }
  return tol;
}

export function deriveVerdict(params: {
  isAnswered: boolean;
  earnedPoints: number;
  maxPoints: number;
  isPending?: boolean;
}): JudgeVerdict {
  if (!params.isAnswered) return 'UA';
  if (params.isPending) return 'PENDING';
  if (params.maxPoints > 0 && params.earnedPoints >= params.maxPoints - 0.01) return 'AC';
  if (params.earnedPoints > 0) return 'PA';
  return 'WA';
}

export function getResultVerdict(res: QuestionResult): JudgeVerdict {
  if (res.verdict) return res.verdict;
  if (!res.isAnswered) return 'UA';
  if (res.isFullyCorrect) return 'AC';
  if (res.isPartiallyCorrect) return 'PA';
  return 'WA';
}

export function evaluateQuestion(
  question: Question,
  answer: UserAnswer | undefined,
  scaledMaxPoints: number,
): QuestionResult {
  if (question.type === 'single_choice') {
    const q = question as SingleChoiceQuestion;
    const selected = typeof answer === 'number' ? answer : null;
    const isAnswered = selected !== null;
    const isCorrect = selected === q.correctIndex;
    const earnedPoints = isCorrect ? scaledMaxPoints : 0;
    return {
      questionId: q.id,
      questionType: q.type,
      maxPoints: scaledMaxPoints,
      earnedPoints,
      verdict: deriveVerdict({ isAnswered, earnedPoints, maxPoints: scaledMaxPoints }),
      isFullyCorrect: isCorrect,
      isPartiallyCorrect: false,
      isAnswered,
      userAnswer: selected,
    };
  }

  if (question.type === 'true_false') {
    const q = question as TrueFalseQuestion;
    const tfAns: TrueFalseAnswer =
      answer && typeof answer === 'object' ? (answer as TrueFalseAnswer) : {};
    const keys: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
    let answeredCount = 0;
    let correctSubCount = 0;

    for (const key of keys) {
      const stmt = q.statements.find((s) => s.id === key);
      const userVal = tfAns[key];
      if (typeof userVal === 'boolean') {
        answeredCount += 1;
        if (stmt && userVal === stmt.isTrue) {
          correctSubCount += 1;
        }
      }
    }

    // Quy chế thi THPT chuẩn: 1 ý = 0.1, 2 ý = 0.25, 3 ý = 0.5, 4 ý = 1.0
    const ratioByCount = [0, 0.1, 0.25, 0.5, 1.0];
    const ratio = ratioByCount[correctSubCount] ?? 0;
    const earnedPoints = round2(scaledMaxPoints * ratio);
    const isAnswered = answeredCount > 0;

    return {
      questionId: q.id,
      questionType: q.type,
      maxPoints: scaledMaxPoints,
      earnedPoints,
      verdict: deriveVerdict({ isAnswered, earnedPoints, maxPoints: scaledMaxPoints }),
      isFullyCorrect: correctSubCount === 4,
      isPartiallyCorrect: correctSubCount > 0 && correctSubCount < 4,
      isAnswered,
      userAnswer: tfAns,
      correctSubCount,
    };
  }

  if (question.type === 'short_answer') {
    const q = question as ShortAnswerQuestion;
    const rawStr = typeof answer === 'string' ? answer : '';
    const parsed = parseVietnameseNumber(rawStr);
    const isAnswered = rawStr.trim().length > 0;
    const allowedDelta = computeAllowedDelta(q);
    const isCorrect = parsed !== null && Math.abs(parsed - q.correctValue) <= allowedDelta + 1e-9;
    const earnedPoints = isCorrect ? scaledMaxPoints : 0;

    return {
      questionId: q.id,
      questionType: q.type,
      maxPoints: scaledMaxPoints,
      earnedPoints,
      verdict: deriveVerdict({ isAnswered, earnedPoints, maxPoints: scaledMaxPoints }),
      isFullyCorrect: isCorrect,
      isPartiallyCorrect: false,
      isAnswered,
      userAnswer: rawStr,
      parsedNumericValue: parsed,
    };
  }

  // essay (sẽ được AI tự động chấm hoặc Giáo viên chấm; hỗ trợ cả gõ chữ LaTeX lẫn ảnh chụp vở viết tay)
  const q = question as EssayQuestion;
  const rawStr = typeof answer === 'string' ? answer : '';
  const isAnswered = hasEssayAnswerContent(rawStr);
  return {
    questionId: q.id,
    questionType: 'essay',
    maxPoints: scaledMaxPoints,
    earnedPoints: 0,
    verdict: isAnswered ? 'PENDING' : 'UA',
    isFullyCorrect: false,
    isPartiallyCorrect: false,
    isAnswered,
    userAnswer: rawStr,
  };
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function gradeExam(params: {
  exam: Exam;
  answers: AnswerMap;
  mode: ExamMode;
  startedAt: string;
  durationSeconds: number;
  student: UserAccount;
  violationCount?: number;
  violationLogs?: ViolationEvent[];
  autoSubmittedReason?: AutoSubmitReason;
}): {
  attempt: ExamAttempt;
  wrongQuestions: Question[];
  correctQuestionIds: string[];
} {
  const {
    exam,
    answers,
    mode,
    startedAt,
    durationSeconds,
    student,
    violationCount = 0,
    violationLogs = [],
    autoSubmittedReason = 'manual',
  } = params;

  const totalRawWeight = exam.questions.reduce((acc, q) => acc + getQuestionRawWeight(q), 0);
  const scale = totalRawWeight > 0 ? 10 / totalRawWeight : 0;

  const results: QuestionResult[] = exam.questions.map((q) => {
    const scaledMax = round2(getQuestionRawWeight(q) * scale);
    return evaluateQuestion(q, answers[q.id], scaledMax);
  });

  const hasEssay = exam.questions.some((q) => q.type === 'essay');
  const objectiveRaw = results
    .filter((r) => r.questionType !== 'essay')
    .reduce((sum, r) => sum + r.earnedPoints, 0);
  const essayMaxRaw = results
    .filter((r) => r.questionType === 'essay')
    .reduce((sum, r) => sum + r.maxPoints, 0);

  const objectiveScore = Math.min(10, round2(objectiveRaw));
  const essayMaxScore = Math.min(10, round2(essayMaxRaw));
  const score10 = objectiveScore;

  let fullyCorrectCount = 0;
  let partialCount = 0;
  let wrongCount = 0;
  const wrongQuestions: Question[] = [];
  const correctQuestionIds: string[] = [];

  results.forEach((res, idx) => {
    const q = exam.questions[idx];
    if (q.type === 'essay') return;
    if (res.isFullyCorrect) {
      fullyCorrectCount += 1;
      correctQuestionIds.push(q.id);
    } else if (res.isPartiallyCorrect) {
      partialCount += 1;
      wrongQuestions.push(q);
    } else {
      wrongCount += 1;
      wrongQuestions.push(q);
    }
  });

  const attempt: ExamAttempt = {
    id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    examId: exam.id,
    examTitle: exam.title,
    grade: exam.grade,
    mode,
    studentId: student.id,
    studentName: student.fullName,
    studentUsername: student.username,
    studentClass: student.className,
    startedAt,
    finishedAt: new Date().toISOString(),
    durationSeconds: Math.max(1, Math.round(durationSeconds)),
    hasEssay,
    status: hasEssay ? 'pending_grading' : 'graded',
    objectiveScore,
    essayMaxScore,
    essayScore: 0,
    score10,
    manualScoreOverride: null,
    teacherComment: '',
    violationCount,
    violationLogs,
    autoSubmittedReason,
    totalQuestions: exam.questions.length,
    fullyCorrectCount,
    partialCount,
    wrongCount,
    results,
  };

  return { attempt, wrongQuestions, correctQuestionIds };
}

/**
 * Áp dụng kết quả chấm Tự luận tự động từ Gemini AI Judge vào bài nộp.
 * Cập nhật điểm từng câu tự luận, verdict (AC/PA/WA/UA), nhận xét lỗi sai từng bước & điểm tổng sơ bộ;
 * vẫn giữ status 'pending_grading' (với aiJudged = true) để Giáo viên có thể duyệt/chỉnh sửa trong tab Chấm bài.
 */
export function applyAiEssayJudging(
  attempt: ExamAttempt,
  params: {
    essayJudgments: Array<{
      questionId: string;
      score: number;
      feedback: string;
      criteria?: EssayRubricBreakdown;
    }>;
    overallComment: string;
    modelUsed: string;
    fallbackFrom?: string;
  },
): ExamAttempt {
  let essayTotal = 0;
  const updatedResults: QuestionResult[] = attempt.results.map((r) => {
    if (r.questionType !== 'essay') return r;
    if (!r.isAnswered) {
      return {
        ...r,
        earnedPoints: 0,
        aiScore: 0,
        verdict: 'UA',
        isFullyCorrect: false,
        isPartiallyCorrect: false,
        aiFeedback: 'Học sinh bỏ trống câu tự luận này (0 điểm).',
      };
    }
    const found = params.essayJudgments.find((j) => j.questionId === r.questionId);
    const clamped = found
      ? Math.max(0, Math.min(r.maxPoints, round2(found.score)))
      : 0;
    essayTotal += clamped;
    const verdict = deriveVerdict({
      isAnswered: true,
      earnedPoints: clamped,
      maxPoints: r.maxPoints,
    });
    return {
      ...r,
      earnedPoints: clamped,
      aiScore: clamped,
      aiFeedback: found?.feedback || '',
      aiCriteria: found?.criteria,
      verdict,
      isFullyCorrect: verdict === 'AC',
      isPartiallyCorrect: verdict === 'PA',
    };
  });

  const essayScore = round2(essayTotal);
  const score10 = Math.min(10, round2(attempt.objectiveScore + essayScore));

  return {
    ...attempt,
    results: updatedResults,
    essayScore,
    score10,
    aiJudged: true,
    aiModelUsed: params.modelUsed,
    aiFallbackFrom: params.fallbackFrom,
    teacherComment: attempt.teacherComment || params.overallComment,
  };
}

export function applyTeacherGrading(
  attempt: ExamAttempt,
  params: {
    essayScores: Record<string, number>;
    essayNotes: Record<string, string>;
    manualScoreOverride: number | null;
    teacherComment: string;
    gradedBy: string;
  },
): ExamAttempt {
  let essayTotal = 0;
  const updatedResults: QuestionResult[] = attempt.results.map((r) => {
    if (r.questionType !== 'essay') return r;
    const raw = params.essayScores[r.questionId];
    const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(r.maxPoints, round2(raw))) : 0;
    essayTotal += clamped;
    const verdict = deriveVerdict({
      isAnswered: r.isAnswered,
      earnedPoints: clamped,
      maxPoints: r.maxPoints,
    });
    return {
      ...r,
      earnedPoints: clamped,
      teacherScore: clamped,
      teacherNote: params.essayNotes[r.questionId] ?? '',
      verdict,
      isFullyCorrect: verdict === 'AC',
      isPartiallyCorrect: verdict === 'PA',
    };
  });

  const essayScore = round2(essayTotal);
  const autoSum = Math.min(10, round2(attempt.objectiveScore + essayScore));
  const finalScore =
    params.manualScoreOverride !== null && Number.isFinite(params.manualScoreOverride)
      ? Math.max(0, Math.min(10, round2(params.manualScoreOverride)))
      : autoSum;

  return {
    ...attempt,
    results: updatedResults,
    essayScore,
    manualScoreOverride:
      params.manualScoreOverride !== null && Number.isFinite(params.manualScoreOverride)
        ? Math.max(0, Math.min(10, round2(params.manualScoreOverride)))
        : null,
    score10: finalScore,
    teacherComment: params.teacherComment.trim(),
    gradedBy: params.gradedBy,
    gradedAt: new Date().toISOString(),
    status: 'graded',
  };
}

export function isQuestionAnswered(question: Question, answer: UserAnswer | undefined): boolean {
  if (question.type === 'single_choice') {
    return typeof answer === 'number';
  }
  if (question.type === 'true_false') {
    if (!answer || typeof answer !== 'object') return false;
    const obj = answer as TrueFalseAnswer;
    return (
      typeof obj.a === 'boolean' ||
      typeof obj.b === 'boolean' ||
      typeof obj.c === 'boolean' ||
      typeof obj.d === 'boolean'
    );
  }
  if (question.type === 'essay') {
    return hasEssayAnswerContent(answer);
  }
  return typeof answer === 'string' && answer.trim().length > 0;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
