import type {
  AppStorageData,
  Exam,
  ExamAttempt,
  Question,
  ThemeMode,
  WrongQuestionEntry,
} from '../types';

const STORAGE_KEY = 'vatli_thpt_data_v1';
const CURRENT_VERSION = 1;

function detectDefaultTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function createDefaultStorageData(): AppStorageData {
  return {
    version: CURRENT_VERSION,
    theme: detectDefaultTheme(),
    bookmarkedLessonIds: [],
    completedLessonIds: [],
    customExams: [],
    attempts: [],
    wrongBook: [],
  };
}

function normalizeStorageData(raw: unknown): AppStorageData {
  const defaults = createDefaultStorageData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Partial<AppStorageData>;
  return {
    version: CURRENT_VERSION,
    theme: obj.theme === 'dark' || obj.theme === 'light' ? obj.theme : defaults.theme,
    bookmarkedLessonIds: Array.isArray(obj.bookmarkedLessonIds)
      ? obj.bookmarkedLessonIds.filter((x): x is string => typeof x === 'string')
      : [],
    completedLessonIds: Array.isArray(obj.completedLessonIds)
      ? obj.completedLessonIds.filter((x): x is string => typeof x === 'string')
      : [],
    customExams: Array.isArray(obj.customExams) ? (obj.customExams as Exam[]) : [],
    attempts: Array.isArray(obj.attempts) ? (obj.attempts as ExamAttempt[]) : [],
    wrongBook: Array.isArray(obj.wrongBook) ? (obj.wrongBook as WrongQuestionEntry[]) : [],
  };
}

export const storageService = {
  load(): AppStorageData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultStorageData();
      return normalizeStorageData(JSON.parse(raw));
    } catch {
      return createDefaultStorageData();
    }
  },

  save(data: AppStorageData): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, version: CURRENT_VERSION }));
    } catch (err) {
      console.error('Không thể lưu dữ liệu vào localStorage:', err);
    }
  },

  setTheme(data: AppStorageData, theme: ThemeMode): AppStorageData {
    const next: AppStorageData = { ...data, theme };
    this.save(next);
    return next;
  },

  toggleBookmark(data: AppStorageData, lessonId: string): AppStorageData {
    const exists = data.bookmarkedLessonIds.includes(lessonId);
    const bookmarkedLessonIds = exists
      ? data.bookmarkedLessonIds.filter((id) => id !== lessonId)
      : [...data.bookmarkedLessonIds, lessonId];
    const next: AppStorageData = { ...data, bookmarkedLessonIds };
    this.save(next);
    return next;
  },

  toggleCompletedLesson(data: AppStorageData, lessonId: string): AppStorageData {
    const exists = data.completedLessonIds.includes(lessonId);
    const completedLessonIds = exists
      ? data.completedLessonIds.filter((id) => id !== lessonId)
      : [...data.completedLessonIds, lessonId];
    const next: AppStorageData = { ...data, completedLessonIds };
    this.save(next);
    return next;
  },

  saveCustomExam(data: AppStorageData, exam: Exam): AppStorageData {
    const now = new Date().toISOString();
    const stamped: Exam = {
      ...exam,
      isCustom: true,
      createdAt: exam.createdAt || now,
      updatedAt: now,
    };
    const exists = data.customExams.some((e) => e.id === stamped.id);
    const customExams = exists
      ? data.customExams.map((e) => (e.id === stamped.id ? stamped : e))
      : [stamped, ...data.customExams];
    const next: AppStorageData = { ...data, customExams };
    this.save(next);
    return next;
  },

  deleteCustomExam(data: AppStorageData, examId: string): AppStorageData {
    const customExams = data.customExams.filter((e) => e.id !== examId);
    const next: AppStorageData = { ...data, customExams };
    this.save(next);
    return next;
  },

  recordAttempt(
    data: AppStorageData,
    attempt: ExamAttempt,
    wrongQuestions: Question[],
    correctQuestionIds: string[],
  ): AppStorageData {
    const attempts = [attempt, ...data.attempts].slice(0, 100);
    const now = attempt.finishedAt;
    const wrongMap = new Map<string, WrongQuestionEntry>();
    for (const item of data.wrongBook) {
      wrongMap.set(item.question.id, item);
    }

    // Add or increment newly missed questions
    for (const q of wrongQuestions) {
      const existing = wrongMap.get(q.id);
      if (existing) {
        wrongMap.set(q.id, {
          ...existing,
          question: q,
          wrongCount: existing.wrongCount + 1,
          lastWrongAt: now,
          mastered: false,
        });
      } else {
        wrongMap.set(q.id, {
          question: q,
          examId: attempt.examId,
          examTitle: attempt.examTitle,
          wrongCount: 1,
          lastWrongAt: now,
          mastered: false,
        });
      }
    }

    // If user re-attempted wrong-book review and got them right, mark mastered
    if (attempt.examId === 'wrong-book-review') {
      for (const qid of correctQuestionIds) {
        const existing = wrongMap.get(qid);
        if (existing) {
          wrongMap.set(qid, { ...existing, mastered: true });
        }
      }
    }

    const wrongBook = Array.from(wrongMap.values()).sort(
      (a, b) => new Date(b.lastWrongAt).getTime() - new Date(a.lastWrongAt).getTime(),
    );

    const next: AppStorageData = { ...data, attempts, wrongBook };
    this.save(next);
    return next;
  },

  toggleWrongMastered(data: AppStorageData, questionId: string): AppStorageData {
    const wrongBook = data.wrongBook.map((item) =>
      item.question.id === questionId ? { ...item, mastered: !item.mastered } : item,
    );
    const next: AppStorageData = { ...data, wrongBook };
    this.save(next);
    return next;
  },

  removeWrongQuestion(data: AppStorageData, questionId: string): AppStorageData {
    const wrongBook = data.wrongBook.filter((item) => item.question.id !== questionId);
    const next: AppStorageData = { ...data, wrongBook };
    this.save(next);
    return next;
  },

  exportBackupJson(data: AppStorageData): string {
    return JSON.stringify(
      {
        app: 'Vat-Li-THPT',
        exportedAt: new Date().toISOString(),
        data: { ...data, version: CURRENT_VERSION },
      },
      null,
      2,
    );
  },

  importBackupJson(jsonText: string): { ok: true; data: AppStorageData } | { ok: false; error: string } {
    try {
      const parsed = JSON.parse(jsonText);
      const candidate = parsed && typeof parsed === 'object' && 'data' in parsed ? parsed.data : parsed;
      if (!candidate || typeof candidate !== 'object') {
        return { ok: false, error: 'Định dạng tệp sao lưu không hợp lệ.' };
      }
      const normalized = normalizeStorageData(candidate);
      this.save(normalized);
      return { ok: true, data: normalized };
    } catch {
      return { ok: false, error: 'Không thể đọc file JSON. Vui lòng kiểm tra lại tệp sao lưu.' };
    }
  },

  resetAll(): AppStorageData {
    const fresh = createDefaultStorageData();
    this.save(fresh);
    return fresh;
  },
};
