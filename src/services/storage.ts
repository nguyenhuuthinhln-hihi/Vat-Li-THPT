import type {
  AppStorageData,
  Exam,
  ExamAttempt,
  Question,
  SharedAppData,
  ThemeMode,
  UserAccount,
  UserPersonalData,
  WrongQuestionEntry,
} from '../types';

const STORAGE_KEY = 'vatli_thpt_data_v2';
const LEGACY_STORAGE_KEY = 'vatli_thpt_data_v1';
const CURRENT_VERSION = 2;

function detectDefaultTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function createDefaultAccounts(): UserAccount[] {
  const now = '2026-01-01T00:00:00.000Z';
  return [
    {
      id: 'usr_teacher_default',
      username: 'giaovien',
      password: '123456',
      fullName: 'Giáo viên Vật lí',
      role: 'teacher',
      className: 'Giáo viên',
      locked: false,
      createdAt: now,
    },
    {
      id: 'usr_student_10a1',
      username: 'hs10a1',
      password: '123456',
      fullName: 'Nguyễn Minh Khôi',
      role: 'student',
      className: '10A1',
      locked: false,
      createdAt: now,
    },
    {
      id: 'usr_student_12a1',
      username: 'hs12a1',
      password: '123456',
      fullName: 'Trần Thảo Vy',
      role: 'student',
      className: '12A1',
      locked: false,
      createdAt: now,
    },
  ];
}

function createSampleSeedAttempts(): ExamAttempt[] {
  return [
    {
      id: 'att_seed_pending_12a1',
      examId: 'exam-12-giua-ki-tu-luan',
      examTitle: 'Đề kiểm tra giữa kì Vật lí 12 — Trắc nghiệm & Tự luận',
      grade: 12,
      mode: 'exam',
      studentId: 'usr_student_12a1',
      studentName: 'Trần Thảo Vy',
      studentUsername: 'hs12a1',
      studentClass: '12A1',
      startedAt: '2026-02-10T08:00:00.000Z',
      finishedAt: '2026-02-10T08:31:15.000Z',
      durationSeconds: 1875,
      hasEssay: true,
      status: 'pending_grading',
      objectiveScore: 4.55,
      essayMaxScore: 5.46,
      essayScore: 0,
      score10: 4.55,
      manualScoreOverride: null,
      teacherComment: '',
      totalQuestions: 8,
      fullyCorrectCount: 6,
      partialCount: 0,
      wrongCount: 0,
      results: [
        { questionId: 'e12tl-q1', questionType: 'single_choice', maxPoints: 0.45, earnedPoints: 0.45, isFullyCorrect: true, isPartiallyCorrect: false, isAnswered: true, userAnswer: 1 },
        { questionId: 'e12tl-q2', questionType: 'single_choice', maxPoints: 0.45, earnedPoints: 0.45, isFullyCorrect: true, isPartiallyCorrect: false, isAnswered: true, userAnswer: 0 },
        { questionId: 'e12tl-q3', questionType: 'single_choice', maxPoints: 0.45, earnedPoints: 0.45, isFullyCorrect: true, isPartiallyCorrect: false, isAnswered: true, userAnswer: 1 },
        { questionId: 'e12tl-q4', questionType: 'single_choice', maxPoints: 0.45, earnedPoints: 0.45, isFullyCorrect: true, isPartiallyCorrect: false, isAnswered: true, userAnswer: 2 },
        { questionId: 'e12tl-q5', questionType: 'true_false', maxPoints: 1.82, earnedPoints: 1.82, isFullyCorrect: true, isPartiallyCorrect: false, isAnswered: true, userAnswer: { a: true, b: false, c: true, d: true }, correctSubCount: 4 },
        { questionId: 'e12tl-q6', questionType: 'short_answer', maxPoints: 0.91, earnedPoints: 0.91, isFullyCorrect: true, isPartiallyCorrect: false, isAnswered: true, userAnswer: '6' },
        {
          questionId: 'e12tl-q7',
          questionType: 'essay',
          maxPoints: 2.73,
          earnedPoints: 0,
          isFullyCorrect: false,
          isPartiallyCorrect: false,
          isAnswered: true,
          userAnswer:
            'Vì khí nhận nhiệt nên $Q = +500\\text{ J}$. Ngoại lực nén khí nên khí nhận công $A = +200\\text{ J}$.\nTheo Định luật I NĐLH: $\\Delta U = A + Q = 200 + 500 = +700\\text{ J}$.\nNội năng tăng nên nhiệt độ của khối khí tăng lên.',
        },
        {
          questionId: 'e12tl-q8',
          questionType: 'essay',
          maxPoints: 2.73,
          earnedPoints: 0,
          isFullyCorrect: false,
          isPartiallyCorrect: false,
          isAnswered: true,
          userAnswer:
            'Đổi $S = 25\\text{ cm}^2 = 2,5\\times 10^{-3}\\text{ m}^2$.\n$|e_c| = N S \\frac{|\\Delta B|}{\\Delta t} = 200 \\cdot 2,5\\times 10^{-3} \\cdot \\frac{0,6}{0,05} = 6\\text{ V}$.\nDòng điện cảm ứng $I_c = 6 / 3 = 2\\text{ A}$.',
        },
      ],
    },
    {
      id: 'att_seed_graded_10a1',
      examId: 'exam-10-tong-hop',
      examTitle: 'Đề kiểm tra Vật lí 10 — Động học, Động lực học & Năng lượng',
      grade: 10,
      mode: 'exam',
      studentId: 'usr_student_10a1',
      studentName: 'Nguyễn Minh Khôi',
      studentUsername: 'hs10a1',
      studentClass: '10A1',
      startedAt: '2026-02-09T14:00:00.000Z',
      finishedAt: '2026-02-09T14:22:40.000Z',
      durationSeconds: 1360,
      hasEssay: false,
      status: 'graded',
      objectiveScore: 8.5,
      essayMaxScore: 0,
      essayScore: 0,
      score10: 8.5,
      manualScoreOverride: null,
      teacherComment: 'Em làm bài rất chắc tay phần Động lực học. Lưu ý ôn lại công thức Định lí động năng ở câu 12 nhé!',
      gradedBy: 'Giáo viên Vật lí',
      gradedAt: '2026-02-09T15:10:00.000Z',
      totalQuestions: 12,
      fullyCorrectCount: 10,
      partialCount: 1,
      wrongCount: 1,
      results: [],
    },
  ];
}

export function createEmptyPersonalData(): UserPersonalData {
  return {
    bookmarkedLessonIds: [],
    completedLessonIds: [],
    wrongBook: [],
  };
}

export function createDefaultStorageData(): AppStorageData {
  return {
    version: CURRENT_VERSION,
    theme: detectDefaultTheme(),
    currentUserId: null,
    accounts: createDefaultAccounts(),
    customExams: [],
    examClassAssignments: {},
    attempts: createSampleSeedAttempts(),
    personalByUser: {},
  };
}

function ensureDefaultTeacherExists(accounts: UserAccount[]): UserAccount[] {
  const hasTeacher = accounts.some((a) => a.role === 'teacher' && !a.locked);
  if (hasTeacher) return accounts;
  const fallback = createDefaultAccounts()[0];
  const existsByUsername = accounts.some((a) => a.username.toLowerCase() === fallback.username);
  if (existsByUsername) {
    return accounts.map((a) =>
      a.username.toLowerCase() === fallback.username ? { ...a, role: 'teacher', locked: false } : a,
    );
  }
  return [fallback, ...accounts];
}

function normalizeStorageData(raw: unknown): AppStorageData {
  const defaults = createDefaultStorageData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Partial<AppStorageData>;
  const accounts =
    Array.isArray(obj.accounts) && obj.accounts.length > 0
      ? ensureDefaultTeacherExists(obj.accounts as UserAccount[])
      : defaults.accounts;

  const currentUserId =
    typeof obj.currentUserId === 'string' && accounts.some((a) => a.id === obj.currentUserId && !a.locked)
      ? obj.currentUserId
      : null;

  return {
    version: CURRENT_VERSION,
    theme: obj.theme === 'dark' || obj.theme === 'light' ? obj.theme : defaults.theme,
    currentUserId,
    accounts,
    customExams: Array.isArray(obj.customExams) ? (obj.customExams as Exam[]) : [],
    examClassAssignments:
      obj.examClassAssignments && typeof obj.examClassAssignments === 'object'
        ? (obj.examClassAssignments as Record<string, string[]>)
        : {},
    attempts: Array.isArray(obj.attempts) ? (obj.attempts as ExamAttempt[]) : defaults.attempts,
    personalByUser:
      obj.personalByUser && typeof obj.personalByUser === 'object'
        ? (obj.personalByUser as Record<string, UserPersonalData>)
        : {},
  };
}

export function normalizeUsername(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9._-]/g, '');
}

export function generateRandomPassword(length = 6): string {
  const chars = 'abcdefghjkmnpqrstuvwxyz23456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

export const storageService = {
  load(): AppStorageData {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return normalizeStorageData(JSON.parse(raw));
      }
      // Migrate theme/customExams from v1 if present
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        const fresh = createDefaultStorageData();
        if (legacy?.theme === 'dark' || legacy?.theme === 'light') {
          fresh.theme = legacy.theme;
        }
        if (Array.isArray(legacy?.customExams)) {
          fresh.customExams = legacy.customExams;
        }
        this.save(fresh);
        return fresh;
      }
      const fresh = createDefaultStorageData();
      this.save(fresh);
      return fresh;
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

  extractSharedData(data: AppStorageData): SharedAppData {
    return {
      accounts: data.accounts,
      customExams: data.customExams,
      examClassAssignments: data.examClassAssignments,
      attempts: data.attempts,
      updatedAt: new Date().toISOString(),
    };
  },

  mergeSharedData(data: AppStorageData, shared: SharedAppData): AppStorageData {
    const accounts =
      Array.isArray(shared.accounts) && shared.accounts.length > 0
        ? ensureDefaultTeacherExists(shared.accounts)
        : data.accounts;
    const currentUserStillValid =
      data.currentUserId && accounts.some((a) => a.id === data.currentUserId && !a.locked);

    const next: AppStorageData = {
      ...data,
      accounts,
      customExams: Array.isArray(shared.customExams) ? shared.customExams : data.customExams,
      examClassAssignments:
        shared.examClassAssignments && typeof shared.examClassAssignments === 'object'
          ? shared.examClassAssignments
          : data.examClassAssignments,
      attempts: Array.isArray(shared.attempts) ? shared.attempts : data.attempts,
      currentUserId: currentUserStillValid ? data.currentUserId : null,
    };
    this.save(next);
    return next;
  },

  getPersonalData(data: AppStorageData, userId: string): UserPersonalData {
    const existing = data.personalByUser[userId];
    if (!existing) return createEmptyPersonalData();
    return {
      bookmarkedLessonIds: Array.isArray(existing.bookmarkedLessonIds)
        ? existing.bookmarkedLessonIds
        : [],
      completedLessonIds: Array.isArray(existing.completedLessonIds)
        ? existing.completedLessonIds
        : [],
      wrongBook: Array.isArray(existing.wrongBook) ? existing.wrongBook : [],
    };
  },

  setTheme(data: AppStorageData, theme: ThemeMode): AppStorageData {
    const next: AppStorageData = { ...data, theme };
    this.save(next);
    return next;
  },

  login(
    data: AppStorageData,
    username: string,
    password: string,
  ): { ok: true; data: AppStorageData; user: UserAccount } | { ok: false; error: string } {
    const uname = username.trim().toLowerCase();
    const found = data.accounts.find((a) => a.username.toLowerCase() === uname);
    if (!found) {
      return { ok: false, error: 'Tên đăng nhập không tồn tại. Vui lòng liên hệ giáo viên để được cấp tài khoản.' };
    }
    if (found.locked) {
      return { ok: false, error: 'Tài khoản này đang bị tạm khóa. Vui lòng liên hệ giáo viên.' };
    }
    if (found.password !== password) {
      return { ok: false, error: 'Mật khẩu không chính xác. Vui lòng thử lại.' };
    }
    const next: AppStorageData = { ...data, currentUserId: found.id };
    this.save(next);
    return { ok: true, data: next, user: found };
  },

  logout(data: AppStorageData): AppStorageData {
    const next: AppStorageData = { ...data, currentUserId: null };
    this.save(next);
    return next;
  },

  changePassword(
    data: AppStorageData,
    userId: string,
    oldPassword: string,
    newPassword: string,
  ): { ok: true; data: AppStorageData } | { ok: false; error: string } {
    const user = data.accounts.find((a) => a.id === userId);
    if (!user) return { ok: false, error: 'Không tìm thấy tài khoản.' };
    if (user.password !== oldPassword) {
      return { ok: false, error: 'Mật khẩu hiện tại không đúng.' };
    }
    if (newPassword.trim().length < 4) {
      return { ok: false, error: 'Mật khẩu mới cần ít nhất 4 ký tự.' };
    }
    const now = new Date().toISOString();
    const accounts = data.accounts.map((a) =>
      a.id === userId ? { ...a, password: newPassword.trim(), updatedAt: now } : a,
    );
    const next: AppStorageData = { ...data, accounts };
    this.save(next);
    return { ok: true, data: next };
  },

  createStudentAccount(
    data: AppStorageData,
    input: { fullName: string; className: string; username: string; password: string },
  ): { ok: true; data: AppStorageData; account: UserAccount } | { ok: false; error: string } {
    const fullName = input.fullName.trim();
    const className = input.className.trim().toUpperCase() || '12A1';
    const username = normalizeUsername(input.username);
    const password = input.password.trim() || generateRandomPassword(6);

    if (!fullName) return { ok: false, error: 'Vui lòng nhập họ tên học sinh.' };
    if (username.length < 3) return { ok: false, error: 'Tên đăng nhập cần tối thiểu 3 ký tự (chữ không dấu, số).' };
    if (password.length < 4) return { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' };
    if (data.accounts.some((a) => a.username.toLowerCase() === username)) {
      return { ok: false, error: `Tên đăng nhập "${username}" đã tồn tại.` };
    }

    const account: UserAccount = {
      id: `usr_st_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      username,
      password,
      fullName,
      role: 'student',
      className,
      locked: false,
      createdAt: new Date().toISOString(),
    };

    const next: AppStorageData = { ...data, accounts: [account, ...data.accounts] };
    this.save(next);
    return { ok: true, data: next, account };
  },

  bulkCreateStudents(
    data: AppStorageData,
    rows: Array<{ fullName: string; className: string; username?: string; password?: string }>,
  ): { data: AppStorageData; created: UserAccount[]; skipped: string[] } {
    const existingUsernames = new Set(data.accounts.map((a) => a.username.toLowerCase()));
    const created: UserAccount[] = [];
    const skipped: string[] = [];
    const now = new Date().toISOString();

    rows.forEach((row, idx) => {
      const fullName = row.fullName.trim();
      const className = row.className.trim().toUpperCase() || '12A1';
      if (!fullName) return;

      let baseUname = row.username ? normalizeUsername(row.username) : '';
      if (!baseUname) {
        const parts = normalizeUsername(fullName.replace(/\s+/g, ' '))
          .split(/[^a-z0-9]+/)
          .filter(Boolean);
        // Generate compact username: last word + initials + class
        const rawWords = fullName
          .trim()
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/đ/g, 'd')
          .split(/\s+/)
          .filter(Boolean);
        const given = rawWords[rawWords.length - 1] || 'hs';
        const initials = rawWords
          .slice(0, -1)
          .map((w) => w[0])
          .join('');
        baseUname = normalizeUsername(`${given}${initials}_${className}`) || parts.join('') || `hs${idx + 1}`;
      }

      let candidate = baseUname;
      let suffix = 1;
      while (existingUsernames.has(candidate)) {
        candidate = `${baseUname}${suffix}`;
        suffix += 1;
      }

      if (candidate.length < 3) {
        skipped.push(`${fullName} (tên đăng nhập quá ngắn)`);
        return;
      }

      existingUsernames.add(candidate);
      const password = row.password?.trim() || generateRandomPassword(6);

      created.push({
        id: `usr_st_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
        username: candidate,
        password,
        fullName,
        role: 'student',
        className,
        locked: false,
        createdAt: now,
      });
    });

    const next: AppStorageData = {
      ...data,
      accounts: [...created, ...data.accounts],
    };
    this.save(next);
    return { data: next, created, skipped };
  },

  toggleLockStudent(data: AppStorageData, userId: string): AppStorageData {
    const accounts = data.accounts.map((a) =>
      a.id === userId && a.role === 'student'
        ? { ...a, locked: !a.locked, updatedAt: new Date().toISOString() }
        : a,
    );
    const next: AppStorageData = { ...data, accounts };
    this.save(next);
    return next;
  },

  resetStudentPassword(data: AppStorageData, userId: string, newPassword: string): AppStorageData {
    const accounts = data.accounts.map((a) =>
      a.id === userId && a.role === 'student'
        ? { ...a, password: newPassword.trim(), updatedAt: new Date().toISOString() }
        : a,
    );
    const next: AppStorageData = { ...data, accounts };
    this.save(next);
    return next;
  },

  deleteStudentAccount(data: AppStorageData, userId: string): AppStorageData {
    const accounts = data.accounts.filter((a) => !(a.id === userId && a.role === 'student'));
    const next: AppStorageData = { ...data, accounts };
    this.save(next);
    return next;
  },

  toggleBookmark(data: AppStorageData, userId: string, lessonId: string): AppStorageData {
    const personal = this.getPersonalData(data, userId);
    const exists = personal.bookmarkedLessonIds.includes(lessonId);
    const bookmarkedLessonIds = exists
      ? personal.bookmarkedLessonIds.filter((id) => id !== lessonId)
      : [...personal.bookmarkedLessonIds, lessonId];
    const next: AppStorageData = {
      ...data,
      personalByUser: {
        ...data.personalByUser,
        [userId]: { ...personal, bookmarkedLessonIds },
      },
    };
    this.save(next);
    return next;
  },

  toggleCompletedLesson(data: AppStorageData, userId: string, lessonId: string): AppStorageData {
    const personal = this.getPersonalData(data, userId);
    const exists = personal.completedLessonIds.includes(lessonId);
    const completedLessonIds = exists
      ? personal.completedLessonIds.filter((id) => id !== lessonId)
      : [...personal.completedLessonIds, lessonId];
    const next: AppStorageData = {
      ...data,
      personalByUser: {
        ...data.personalByUser,
        [userId]: { ...personal, completedLessonIds },
      },
    };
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
    const examClassAssignments = {
      ...data.examClassAssignments,
      [stamped.id]: stamped.assignedClasses ?? [],
    };
    const next: AppStorageData = { ...data, customExams, examClassAssignments };
    this.save(next);
    return next;
  },

  setExamAssignedClasses(data: AppStorageData, examId: string, classes: string[]): AppStorageData {
    const clean = Array.from(new Set(classes.map((c) => c.trim().toUpperCase()).filter(Boolean)));
    const customExams = data.customExams.map((e) =>
      e.id === examId ? { ...e, assignedClasses: clean, updatedAt: new Date().toISOString() } : e,
    );
    const examClassAssignments = {
      ...data.examClassAssignments,
      [examId]: clean,
    };
    const next: AppStorageData = { ...data, customExams, examClassAssignments };
    this.save(next);
    return next;
  },

  deleteCustomExam(data: AppStorageData, examId: string): AppStorageData {
    const customExams = data.customExams.filter((e) => e.id !== examId);
    const { [examId]: _removed, ...restAssignments } = data.examClassAssignments;
    void _removed;
    const next: AppStorageData = {
      ...data,
      customExams,
      examClassAssignments: restAssignments,
    };
    this.save(next);
    return next;
  },

  recordAttempt(
    data: AppStorageData,
    userId: string,
    attempt: ExamAttempt,
    wrongQuestions: Question[],
    correctQuestionIds: string[],
  ): AppStorageData {
    const attempts = [attempt, ...data.attempts].slice(0, 500);
    const personal = this.getPersonalData(data, userId);
    const now = attempt.finishedAt;
    const wrongMap = new Map<string, WrongQuestionEntry>();
    for (const item of personal.wrongBook) {
      wrongMap.set(item.question.id, item);
    }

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

    const next: AppStorageData = {
      ...data,
      attempts,
      personalByUser: {
        ...data.personalByUser,
        [userId]: { ...personal, wrongBook },
      },
    };
    this.save(next);
    return next;
  },

  updateAttempt(data: AppStorageData, updatedAttempt: ExamAttempt): AppStorageData {
    const attempts = data.attempts.map((a) => (a.id === updatedAttempt.id ? updatedAttempt : a));
    const next: AppStorageData = { ...data, attempts };
    this.save(next);
    return next;
  },

  toggleWrongMastered(data: AppStorageData, userId: string, questionId: string): AppStorageData {
    const personal = this.getPersonalData(data, userId);
    const wrongBook = personal.wrongBook.map((item) =>
      item.question.id === questionId ? { ...item, mastered: !item.mastered } : item,
    );
    const next: AppStorageData = {
      ...data,
      personalByUser: {
        ...data.personalByUser,
        [userId]: { ...personal, wrongBook },
      },
    };
    this.save(next);
    return next;
  },

  removeWrongQuestion(data: AppStorageData, userId: string, questionId: string): AppStorageData {
    const personal = this.getPersonalData(data, userId);
    const wrongBook = personal.wrongBook.filter((item) => item.question.id !== questionId);
    const next: AppStorageData = {
      ...data,
      personalByUser: {
        ...data.personalByUser,
        [userId]: { ...personal, wrongBook },
      },
    };
    this.save(next);
    return next;
  },

  exportBackupJson(data: AppStorageData): string {
    return JSON.stringify(
      {
        app: 'Vat-Li-THPT',
        version: CURRENT_VERSION,
        exportedAt: new Date().toISOString(),
        data,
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
