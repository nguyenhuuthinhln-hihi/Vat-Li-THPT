import type { Exam, ExamSecurityConfig, Question, QuestionType } from '../types';

export const DEFAULT_EXAM_SECURITY: ExamSecurityConfig = {
  strictMode: true,
  maxViolations: 3,
  shuffleQuestions: true,
  shuffleOptions: true,
  resultReleasePolicy: 'after_submit',
};

export function resolveExamSecurity(
  exam: Exam,
  overrides?: Record<string, ExamSecurityConfig>,
): ExamSecurityConfig {
  const override = overrides?.[exam.id];
  const base = override ?? exam.security;
  if (!base) return { ...DEFAULT_EXAM_SECURITY };
  return {
    strictMode: typeof base.strictMode === 'boolean' ? base.strictMode : true,
    maxViolations:
      typeof base.maxViolations === 'number' && base.maxViolations >= 1
        ? Math.min(10, Math.round(base.maxViolations))
        : 3,
    shuffleQuestions: typeof base.shuffleQuestions === 'boolean' ? base.shuffleQuestions : true,
    shuffleOptions: typeof base.shuffleOptions === 'boolean' ? base.shuffleOptions : true,
    resultReleasePolicy:
      base.resultReleasePolicy === 'after_exam_end' ? 'after_exam_end' : 'after_submit',
    examEndTime: base.examEndTime,
  };
}

/**
 * FNV-1a 32-bit string hash -> deterministic seed từ mã thí sinh + mã đề
 */
function hashStringToSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}

/**
 * Mulberry32 deterministic PRNG
 */
function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function deterministicShuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export interface RandomizedQuestionEntry {
  question: Question;
  /**
   * Với câu trắc nghiệm 4 lựa chọn: optionOrder[displayIdx] = originalOptionIdx.
   * Khi học sinh chọn đáp án ở vị trí hiển thị `displayIdx`, hệ thống lưu `originalOptionIdx`
   * vào AnswerMap nên chấm điểm luôn khớp 100% đáp án gốc!
   */
  optionOrder: [number, number, number, number];
}

export function buildRandomizedExamQuestions(params: {
  exam: Exam;
  studentSeed?: string | null;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}): RandomizedQuestionEntry[] {
  const { exam, studentSeed, shuffleQuestions, shuffleOptions } = params;
  if (!exam || !Array.isArray(exam.questions) || exam.questions.length === 0) {
    return [];
  }

  const safeSeed = (typeof studentSeed === 'string' ? studentSeed : '').trim().toLowerCase() || 'default_candidate';
  const safeExamId = typeof exam.id === 'string' && exam.id ? exam.id : 'exam_default';
  const baseSeed = hashStringToSeed(`${safeSeed}::${safeExamId}`);
  const rng = createSeededRng(baseSeed);

  // Loại bỏ các phần tử rỗng/hỏng nếu có từ dữ liệu cũ
  let orderedQuestions = exam.questions.filter(
    (q): q is Question => Boolean(q && typeof q === 'object' && typeof q.id === 'string' && q.type),
  );

  if (shuffleQuestions && orderedQuestions.length > 1) {
    // Xáo trộn từng phần riêng (Phần I, II, III, IV) để giữ đúng cấu trúc đề chuẩn GDPT mới
    const sectionOrder: QuestionType[] = ['single_choice', 'true_false', 'short_answer', 'essay'];
    const grouped: Question[] = [];
    const seenIds = new Set<string>();
    for (const qType of sectionOrder) {
      const bucket = orderedQuestions.filter((q) => q.type === qType);
      if (bucket.length > 0) {
        for (const item of deterministicShuffle(bucket, rng)) {
          grouped.push(item);
          seenIds.add(item.id);
        }
      }
    }
    // Giữ lại bất kì câu nào không khớp sectionOrder (phòng trường hợp mở rộng loại mới)
    for (const item of orderedQuestions) {
      if (!seenIds.has(item.id)) grouped.push(item);
    }
    orderedQuestions = grouped;
  }

  return orderedQuestions.map((q) => {
    if (
      q.type === 'single_choice' &&
      shuffleOptions &&
      Array.isArray(q.options) &&
      q.options.length >= 4
    ) {
      const qRng = createSeededRng(hashStringToSeed(`${safeSeed}::${safeExamId}::${q.id}`));
      const perm = deterministicShuffle([0, 1, 2, 3], qRng) as [number, number, number, number];
      return { question: q, optionOrder: perm };
    }
    return { question: q, optionOrder: [0, 1, 2, 3] };
  });
}

export function isResultLockedForStudent(security: ExamSecurityConfig): {
  locked: boolean;
  unlockTimeText?: string;
} {
  if (security.resultReleasePolicy !== 'after_exam_end' || !security.examEndTime) {
    return { locked: false };
  }
  const endMs = new Date(security.examEndTime).getTime();
  if (!Number.isFinite(endMs)) return { locked: false };
  if (Date.now() < endMs) {
    return {
      locked: true,
      unlockTimeText: new Date(endMs).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }),
    };
  }
  return { locked: false };
}
