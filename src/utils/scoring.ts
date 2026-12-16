import type {
  AnswerMap,
  Exam,
  ExamAttempt,
  ExamMode,
  Question,
  QuestionResult,
  ShortAnswerQuestion,
  SingleChoiceQuestion,
  TrueFalseAnswer,
  TrueFalseQuestion,
  UserAnswer,
} from '../types';

/**
 * Trọng số chuẩn cấu trúc đề thi tốt nghiệp THPT từ năm 2025 (Bộ GD&ĐT):
 * - Phần I (Trắc nghiệm 4 lựa chọn): 0.25 điểm / câu
 * - Phần II (Trắc nghiệm Đúng/Sai 4 ý): tối đa 1.0 điểm / câu (1 ý đúng: 0.1, 2 ý: 0.25, 3 ý: 0.5, 4 ý: 1.0)
 * - Phần III (Trả lời ngắn): 0.5 điểm / câu (hoặc 0.25 tuỳ đề, ở đây dùng 0.5 để cân đối đề ngắn)
 * Sau đó quy đổi tuyến tính về thang điểm 10 chính xác đến 2 chữ số thập phân.
 */
export function getQuestionRawWeight(question: Question): number {
  switch (question.type) {
    case 'single_choice':
      return 0.25;
    case 'true_false':
      return 1.0;
    case 'short_answer':
      return 0.5;
  }
}

export function parseVietnameseNumber(raw: string): number | null {
  const cleaned = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/,/g, '.')
    .replace(/−/g, '-');
  if (!cleaned) return null;
  // Extract leading numeric token if user appended unit like "2,5 m/s"
  const match = cleaned.match(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/);
  if (!match) return null;
  const val = Number(match[0]);
  return Number.isFinite(val) ? val : null;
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
    return {
      questionId: q.id,
      questionType: q.type,
      maxPoints: scaledMaxPoints,
      earnedPoints: isCorrect ? scaledMaxPoints : 0,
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

    // Quy tắc chấm điểm chuẩn Bộ GD&ĐT 2025: 1 ý = 10%, 2 ý = 25%, 3 ý = 50%, 4 ý = 100%
    const ratioByCount = [0, 0.1, 0.25, 0.5, 1.0];
    const ratio = ratioByCount[correctSubCount] ?? 0;
    const earnedPoints = scaledMaxPoints * ratio;

    return {
      questionId: q.id,
      questionType: q.type,
      maxPoints: scaledMaxPoints,
      earnedPoints,
      isFullyCorrect: correctSubCount === 4,
      isPartiallyCorrect: correctSubCount > 0 && correctSubCount < 4,
      isAnswered: answeredCount > 0,
      userAnswer: tfAns,
      correctSubCount,
    };
  }

  // short_answer
  const q = question as ShortAnswerQuestion;
  const rawStr = typeof answer === 'string' ? answer : '';
  const parsed = parseVietnameseNumber(rawStr);
  const isAnswered = rawStr.trim().length > 0;
  const tol = Math.max(0, q.tolerance ?? 0.01);
  const isCorrect = parsed !== null && Math.abs(parsed - q.correctValue) <= tol + 1e-9;

  return {
    questionId: q.id,
    questionType: q.type,
    maxPoints: scaledMaxPoints,
    earnedPoints: isCorrect ? scaledMaxPoints : 0,
    isFullyCorrect: isCorrect,
    isPartiallyCorrect: false,
    isAnswered,
    userAnswer: rawStr,
  };
}

export function gradeExam(params: {
  exam: Exam;
  answers: AnswerMap;
  mode: ExamMode;
  startedAt: string;
  durationSeconds: number;
}): {
  attempt: ExamAttempt;
  wrongQuestions: Question[];
  correctQuestionIds: string[];
} {
  const { exam, answers, mode, startedAt, durationSeconds } = params;
  const totalRawWeight = exam.questions.reduce((acc, q) => acc + getQuestionRawWeight(q), 0);
  const scale = totalRawWeight > 0 ? 10 / totalRawWeight : 0;

  const results: QuestionResult[] = exam.questions.map((q) => {
    const scaledMax = getQuestionRawWeight(q) * scale;
    return evaluateQuestion(q, answers[q.id], scaledMax);
  });

  const rawScore10 = results.reduce((sum, r) => sum + r.earnedPoints, 0);
  const score10 = Math.min(10, Math.round(rawScore10 * 100) / 100);

  let fullyCorrectCount = 0;
  let partialCount = 0;
  let wrongCount = 0;
  const wrongQuestions: Question[] = [];
  const correctQuestionIds: string[] = [];

  results.forEach((res, idx) => {
    const q = exam.questions[idx];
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
    startedAt,
    finishedAt: new Date().toISOString(),
    durationSeconds: Math.max(1, Math.round(durationSeconds)),
    score10,
    totalQuestions: exam.questions.length,
    fullyCorrectCount,
    partialCount,
    wrongCount,
    results,
  };

  return { attempt, wrongQuestions, correctQuestionIds };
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
  return typeof answer === 'string' && answer.trim().length > 0;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
