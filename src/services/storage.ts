import type {
  AppStorageData,
  Exam,
  ExamAttempt,
  ExamContestConfig,
  ExamDraft,
  ExamMode,
  ExamSecurityConfig,
  ProblemOverride,
  ProblemReport,
  ProblemSubmission,
  Question,
  SharedAppData,
  ThemeMode,
  UserAccount,
  UserPersonalData,
  WrongQuestionEntry,
} from '../types';

const STORAGE_KEY = 'vatli_thpt_data_v3';
const DRAFTS_STORAGE_KEY = 'vatli_thpt_exam_drafts_v1';
const ACTIVE_SESSION_KEY = 'vatli_thpt_active_exam_session_v1';
const LEGACY_KEYS = ['vatli_thpt_data_v2', 'vatli_thpt_data_v1'];
const CURRENT_VERSION = 3;

// Các ID & username mẫu cũ cần tự động dọn sạch khỏi localStorage / cloud
const LEGACY_MOCK_ACCOUNT_IDS = new Set(['usr_student_10a1', 'usr_student_12a1']);
const LEGACY_MOCK_USERNAMES = new Set(['hs10a1', 'hs12a1']);
const LEGACY_MOCK_ATTEMPT_IDS = new Set([
  'att_seed_pending_12a1',
  'att_seed_graded_10a1',
]);

function detectDefaultTheme(): ThemeMode {
  if (typeof window !== 'undefined' && window.matchMedia) {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

/**
 * Chỉ khởi tạo duy nhất 1 tài khoản quản trị Giáo viên mặc định.
 * Tuyệt đối KHÔNG tự sinh tài khoản học sinh dùng thử hay dữ liệu bài nộp mẫu.
 */
export function createDefaultAccounts(): UserAccount[] {
  return [
    {
      id: 'usr_teacher_default',
      username: 'giaovien',
      password: '123456',
      fullName: 'Giáo viên Vật lí',
      role: 'teacher',
      className: 'Giáo viên',
      locked: false,
      createdAt: '2026-01-01T00:00:00.000Z',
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
    questionBank: [],
    examClassAssignments: {},
    examSecurityOverrides: {},
    examContestOverrides: {},
    attempts: [],
    problemSubmissions: [],
    problemOverrides: {},
    problemReports: [],
    personalByUser: {},
  };
}

export function isLegacyMockAccount(account: UserAccount): boolean {
  if (account.role !== 'student') return false;
  return (
    LEGACY_MOCK_ACCOUNT_IDS.has(account.id) ||
    LEGACY_MOCK_USERNAMES.has(account.username.trim().toLowerCase())
  );
}

export function isLegacyMockAttempt(attempt: ExamAttempt): boolean {
  return (
    LEGACY_MOCK_ATTEMPT_IDS.has(attempt.id) ||
    LEGACY_MOCK_ACCOUNT_IDS.has(attempt.studentId) ||
    LEGACY_MOCK_USERNAMES.has((attempt.studentUsername || '').trim().toLowerCase())
  );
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

function cleanupAndNormalizeStorage(raw: unknown): AppStorageData {
  const defaults = createDefaultStorageData();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }
  const obj = raw as Partial<AppStorageData>;

  // Lọc sạch toàn bộ tài khoản học sinh mẫu cũ
  const rawAccounts = Array.isArray(obj.accounts) ? (obj.accounts as UserAccount[]) : [];
  const cleanedAccounts = ensureDefaultTeacherExists(
    rawAccounts.filter((acc) => acc && typeof acc === 'object' && !isLegacyMockAccount(acc)),
  );

  // Lọc sạch toàn bộ bài nộp mẫu cũ
  const rawAttempts = Array.isArray(obj.attempts) ? (obj.attempts as ExamAttempt[]) : [];
  const cleanedAttempts = rawAttempts.filter(
    (att) => att && typeof att === 'object' && !isLegacyMockAttempt(att),
  );

  // Dọn dữ liệu cá nhân gắn với ID mẫu cũ
  const cleanedPersonal: Record<string, UserPersonalData> = {};
  if (obj.personalByUser && typeof obj.personalByUser === 'object') {
    Object.entries(obj.personalByUser).forEach(([uid, val]) => {
      if (!LEGACY_MOCK_ACCOUNT_IDS.has(uid) && val && typeof val === 'object') {
        cleanedPersonal[uid] = val as UserPersonalData;
      }
    });
  }

  const currentUserId =
    typeof obj.currentUserId === 'string' &&
    cleanedAccounts.some((a) => a.id === obj.currentUserId && !a.locked)
      ? obj.currentUserId
      : null;

  return {
    version: CURRENT_VERSION,
    theme: obj.theme === 'dark' || obj.theme === 'light' ? obj.theme : defaults.theme,
    currentUserId,
    accounts: cleanedAccounts,
    customExams: Array.isArray(obj.customExams) ? (obj.customExams as Exam[]) : [],
    questionBank: Array.isArray(obj.questionBank) ? (obj.questionBank as Question[]) : [],
    examClassAssignments:
      obj.examClassAssignments && typeof obj.examClassAssignments === 'object'
        ? (obj.examClassAssignments as Record<string, string[]>)
        : {},
    examSecurityOverrides:
      obj.examSecurityOverrides && typeof obj.examSecurityOverrides === 'object'
        ? (obj.examSecurityOverrides as Record<string, ExamSecurityConfig>)
        : {},
    examContestOverrides:
      obj.examContestOverrides && typeof obj.examContestOverrides === 'object'
        ? (obj.examContestOverrides as Record<string, ExamContestConfig>)
        : {},
    attempts: cleanedAttempts,
    problemSubmissions: Array.isArray(obj.problemSubmissions)
      ? (obj.problemSubmissions as ProblemSubmission[])
      : [],
    problemOverrides:
      obj.problemOverrides && typeof obj.problemOverrides === 'object'
        ? (obj.problemOverrides as Record<string, ProblemOverride>)
        : {},
    problemReports: Array.isArray(obj.problemReports)
      ? (obj.problemReports as ProblemReport[])
      : [],
    personalByUser: cleanedPersonal,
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
      const rawV3 = localStorage.getItem(STORAGE_KEY);
      if (rawV3) {
        const cleaned = cleanupAndNormalizeStorage(JSON.parse(rawV3));
        this.save(cleaned);
        return cleaned;
      }

      // Migration & cleanup tự động từ dữ liệu cũ (v2 / v1)
      for (const oldKey of LEGACY_KEYS) {
        const legacyRaw = localStorage.getItem(oldKey);
        if (legacyRaw) {
          const parsed = JSON.parse(legacyRaw);
          const migrated = cleanupAndNormalizeStorage(parsed);
          this.save(migrated);
          // Dọn sạch bản ghi cũ để không tái phát dữ liệu mẫu
          LEGACY_KEYS.forEach((k) => localStorage.removeItem(k));
          return migrated;
        }
      }

      const fresh = createDefaultStorageData();
      this.save(fresh);
      return fresh;
    } catch {
      const fresh = createDefaultStorageData();
      this.save(fresh);
      return fresh;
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
      accounts: data.accounts.filter((a) => !isLegacyMockAccount(a)),
      customExams: data.customExams,
      questionBank: data.questionBank,
      examClassAssignments: data.examClassAssignments,
      examSecurityOverrides: data.examSecurityOverrides,
      examContestOverrides: data.examContestOverrides,
      attempts: data.attempts.filter((a) => !isLegacyMockAttempt(a)),
      problemSubmissions: data.problemSubmissions,
      problemOverrides: data.problemOverrides,
      problemReports: data.problemReports,
      updatedAt: new Date().toISOString(),
    };
  },

  mergeSharedData(data: AppStorageData, shared: Partial<SharedAppData>): AppStorageData {
    const incomingAccounts = Array.isArray(shared.accounts)
      ? shared.accounts.filter((a) => !isLegacyMockAccount(a))
      : data.accounts;
    const accounts = ensureDefaultTeacherExists(incomingAccounts);

    const incomingAttempts = Array.isArray(shared.attempts)
      ? shared.attempts.filter((a) => !isLegacyMockAttempt(a))
      : data.attempts;

    const currentUserStillValid =
      data.currentUserId && accounts.some((a) => a.id === data.currentUserId && !a.locked);

    const next: AppStorageData = {
      ...data,
      accounts,
      customExams: Array.isArray(shared.customExams) ? shared.customExams : data.customExams,
      questionBank: Array.isArray(shared.questionBank) ? shared.questionBank : data.questionBank,
      examClassAssignments:
        shared.examClassAssignments && typeof shared.examClassAssignments === 'object'
          ? shared.examClassAssignments
          : data.examClassAssignments,
      examSecurityOverrides:
        shared.examSecurityOverrides && typeof shared.examSecurityOverrides === 'object'
          ? shared.examSecurityOverrides
          : data.examSecurityOverrides,
      examContestOverrides:
        shared.examContestOverrides && typeof shared.examContestOverrides === 'object'
          ? shared.examContestOverrides
          : data.examContestOverrides,
      attempts: incomingAttempts,
      problemSubmissions: Array.isArray(shared.problemSubmissions)
        ? shared.problemSubmissions
        : data.problemSubmissions,
      problemOverrides:
        shared.problemOverrides && typeof shared.problemOverrides === 'object'
          ? shared.problemOverrides
          : data.problemOverrides,
      problemReports: Array.isArray(shared.problemReports)
        ? shared.problemReports
        : data.problemReports,
      currentUserId: currentUserStillValid ? data.currentUserId : null,
    };
    this.save(next);
    return next;
  },

  /**
   * Gộp không mất dữ liệu (union merge) các tài khoản học sinh, đề thi tự tạo, ngân hàng câu hỏi
   * và bài nộp đang có sẵn trong localStorage của máy Giáo viên vào dữ liệu Cloud ở lần đăng nhập đầu tiên.
   */
  mergeLocalSnapshotIntoCloud(
    current: AppStorageData,
    localSnapshot: AppStorageData,
  ): { merged: AppStorageData; addedCount: number } {
    let addedCount = 0;

    // 1. Gộp tài khoản (giữ bản trên Cloud nếu trùng id hoặc username; bổ sung tài khoản cục bộ chưa có trên Cloud)
    const accountIds = new Set(current.accounts.map((a) => a.id));
    const accountUsernames = new Set(current.accounts.map((a) => a.username.toLowerCase()));
    const extraAccounts = localSnapshot.accounts.filter((a) => {
      if (isLegacyMockAccount(a)) return false;
      if (accountIds.has(a.id) || accountUsernames.has(a.username.toLowerCase())) return false;
      return true;
    });
    addedCount += extraAccounts.length;
    const mergedAccounts = ensureDefaultTeacherExists([...current.accounts, ...extraAccounts]);

    // 2. Gộp đề thi tự tạo theo id
    const examIds = new Set(current.customExams.map((e) => e.id));
    const extraExams = localSnapshot.customExams.filter((e) => e && e.id && !examIds.has(e.id));
    addedCount += extraExams.length;
    const mergedExams = [...current.customExams, ...extraExams];

    // 3. Gộp ngân hàng câu hỏi theo id
    const bankIds = new Set(current.questionBank.map((q) => q.id));
    const extraBank = localSnapshot.questionBank.filter((q) => q && q.id && !bankIds.has(q.id));
    addedCount += extraBank.length;
    const mergedBank = [...current.questionBank, ...extraBank];

    // 4. Gộp bài nộp theo id
    const attemptIds = new Set(current.attempts.map((a) => a.id));
    const extraAttempts = localSnapshot.attempts.filter(
      (a) => a && a.id && !isLegacyMockAttempt(a) && !attemptIds.has(a.id),
    );
    addedCount += extraAttempts.length;
    const mergedAttempts = [...current.attempts, ...extraAttempts].sort(
      (a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime(),
    );

    // 5. Gộp Problemset submissions theo id
    const subIds = new Set(current.problemSubmissions.map((s) => s.id));
    const extraSubs = localSnapshot.problemSubmissions.filter((s) => s && s.id && !subIds.has(s.id));
    const mergedSubs = [...current.problemSubmissions, ...extraSubs];

    const merged: AppStorageData = {
      ...current,
      accounts: mergedAccounts,
      customExams: mergedExams,
      questionBank: mergedBank,
      examClassAssignments: {
        ...localSnapshot.examClassAssignments,
        ...current.examClassAssignments,
      },
      examSecurityOverrides: {
        ...localSnapshot.examSecurityOverrides,
        ...current.examSecurityOverrides,
      },
      examContestOverrides: {
        ...localSnapshot.examContestOverrides,
        ...current.examContestOverrides,
      },
      attempts: mergedAttempts,
      problemSubmissions: mergedSubs,
      problemOverrides: {
        ...localSnapshot.problemOverrides,
        ...current.problemOverrides,
      },
    };

    this.save(merged);
    return { merged, addedCount };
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
    if (!found || found.locked) {
      return {
        ok: false,
        error:
          'Tài khoản không tồn tại hoặc chưa được kích hoạt. Vui lòng liên hệ Giáo viên để được cấp tài khoản.',
      };
    }
    if (found.password !== password) {
      return {
        ok: false,
        error:
          'Mật khẩu không chính xác. Vui lòng kiểm tra lại hoặc liên hệ Giáo viên để được đặt lại mật khẩu.',
      };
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
  ): { ok: true; data: AppStorageData; account: UserAccount } | { ok: false; error: string } {
    const user = data.accounts.find((a) => a.id === userId);
    if (!user) return { ok: false, error: 'Không tìm thấy tài khoản.' };
    if (user.password !== oldPassword) {
      return { ok: false, error: 'Mật khẩu hiện tại không đúng.' };
    }
    if (newPassword.trim().length < 4) {
      return { ok: false, error: 'Mật khẩu mới cần ít nhất 4 ký tự.' };
    }
    const updatedUser: UserAccount = {
      ...user,
      password: newPassword.trim(),
      updatedAt: new Date().toISOString(),
    };
    const accounts = data.accounts.map((a) => (a.id === userId ? updatedUser : a));
    const next: AppStorageData = { ...data, accounts };
    this.save(next);
    return { ok: true, data: next, account: updatedUser };
  },

  createStudentAccount(
    data: AppStorageData,
    input: { fullName: string; className: string; username: string; password: string },
  ): { ok: true; data: AppStorageData; account: UserAccount } | { ok: false; error: string } {
    const fullName = input.fullName.trim();
    const className = input.className.trim().toUpperCase() || '12A1';
    const username = normalizeUsername(input.username);
    const password = input.password.trim() || generateRandomPassword(6);

    if (!fullName) return { ok: false, error: 'Vui lòng nhập họ và tên học sinh.' };
    if (username.length < 3) {
      return { ok: false, error: 'Tên đăng nhập cần tối thiểu 3 ký tự (chữ không dấu, số).' };
    }
    if (password.length < 4) return { ok: false, error: 'Mật khẩu cần tối thiểu 4 ký tự.' };
    if (data.accounts.some((a) => a.username.toLowerCase() === username)) {
      return { ok: false, error: `Tên đăng nhập "${username}" đã tồn tại. Vui lòng chọn tên khác.` };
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

  updateStudentAccount(
    data: AppStorageData,
    userId: string,
    input: { fullName: string; className: string; username: string },
  ): { ok: true; data: AppStorageData; account: UserAccount } | { ok: false; error: string } {
    const existing = data.accounts.find((a) => a.id === userId && a.role === 'student');
    if (!existing) return { ok: false, error: 'Không tìm thấy tài khoản học sinh.' };

    const fullName = input.fullName.trim();
    const className = input.className.trim().toUpperCase();
    const username = normalizeUsername(input.username);

    if (!fullName) return { ok: false, error: 'Họ và tên không được để trống.' };
    if (!className) return { ok: false, error: 'Lớp học không được để trống.' };
    if (username.length < 3) {
      return { ok: false, error: 'Tên đăng nhập cần tối thiểu 3 ký tự (chữ không dấu, số).' };
    }
    if (data.accounts.some((a) => a.id !== userId && a.username.toLowerCase() === username)) {
      return { ok: false, error: `Tên đăng nhập "${username}" đã được sử dụng bởi tài khoản khác.` };
    }

    const updatedAccount: UserAccount = {
      ...existing,
      fullName,
      className,
      username,
      updatedAt: new Date().toISOString(),
    };

    const accounts = data.accounts.map((a) => (a.id === userId ? updatedAccount : a));
    // Đồng bộ tên/lớp mới lên các bài nộp của học sinh này
    const attempts = data.attempts.map((att) =>
      att.studentId === userId
        ? {
            ...att,
            studentName: fullName,
            studentClass: className,
            studentUsername: username,
          }
        : att,
    );

    const next: AppStorageData = { ...data, accounts, attempts };
    this.save(next);
    return { ok: true, data: next, account: updatedAccount };
  },

  bulkCreateStudents(
    data: AppStorageData,
    rows: Array<{ fullName: string; className: string; username?: string; password?: string }>,
    defaultPassword?: string,
  ): { data: AppStorageData; created: UserAccount[]; skipped: string[] } {
    const existingUsernames = new Set(data.accounts.map((a) => a.username.toLowerCase()));
    const created: UserAccount[] = [];
    const skipped: string[] = [];
    const now = new Date().toISOString();
    const sharedPwd = defaultPassword && defaultPassword.trim().length >= 4 ? defaultPassword.trim() : '';

    rows.forEach((row, idx) => {
      const fullName = row.fullName.trim();
      const className = row.className.trim().toUpperCase() || '12A1';
      if (!fullName) return;

      let baseUname = row.username ? normalizeUsername(row.username) : '';
      if (!baseUname) {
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
        baseUname = normalizeUsername(`${given}${initials}_${className}`) || `hs${idx + 1}`;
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
      const password = row.password?.trim() || sharedPwd || generateRandomPassword(6);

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

  toggleLockStudent(data: AppStorageData, userId: string): { data: AppStorageData; account?: UserAccount } {
    let updated: UserAccount | undefined;
    const accounts = data.accounts.map((a) => {
      if (a.id === userId && a.role === 'student') {
        updated = { ...a, locked: !a.locked, updatedAt: new Date().toISOString() };
        return updated;
      }
      return a;
    });
    const next: AppStorageData = { ...data, accounts };
    this.save(next);
    return { data: next, account: updated };
  },

  resetStudentPassword(
    data: AppStorageData,
    userId: string,
    newPassword: string,
  ): { data: AppStorageData; account?: UserAccount } {
    let updated: UserAccount | undefined;
    const accounts = data.accounts.map((a) => {
      if (a.id === userId && a.role === 'student') {
        updated = { ...a, password: newPassword.trim(), updatedAt: new Date().toISOString() };
        return updated;
      }
      return a;
    });
    const next: AppStorageData = { ...data, accounts };
    this.save(next);
    return { data: next, account: updated };
  },

  deleteStudentAccount(
    data: AppStorageData,
    userId: string,
    deleteRelatedData: boolean,
  ): { data: AppStorageData; removedAttemptIds: string[] } {
    const accounts = data.accounts.filter((a) => !(a.id === userId && a.role === 'student'));
    let attempts = data.attempts;
    const removedAttemptIds: string[] = [];

    if (deleteRelatedData) {
      data.attempts.forEach((att) => {
        if (att.studentId === userId) removedAttemptIds.push(att.id);
      });
      attempts = data.attempts.filter((att) => att.studentId !== userId);
    }

    const { [userId]: _removedPersonal, ...restPersonal } = data.personalByUser;
    void _removedPersonal;

    const next: AppStorageData = {
      ...data,
      accounts,
      attempts,
      personalByUser: deleteRelatedData ? restPersonal : data.personalByUser,
    };
    this.save(next);
    return { data: next, removedAttemptIds };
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

  saveBankQuestions(data: AppStorageData, incoming: Question[]): AppStorageData {
    if (incoming.length === 0) return data;
    const byId = new Map<string, Question>();
    data.questionBank.forEach((q) => byId.set(q.id, q));
    const existingPrompts = new Set(
      data.questionBank.map((q) => q.prompt.trim().toLowerCase().replace(/\s+/g, ' ')),
    );

    const addedOrUpdated = [...data.questionBank];
    for (const q of incoming) {
      const normalizedPrompt = q.prompt.trim().toLowerCase().replace(/\s+/g, ' ');
      if (byId.has(q.id)) {
        const idx = addedOrUpdated.findIndex((item) => item.id === q.id);
        if (idx >= 0) addedOrUpdated[idx] = q;
      } else if (normalizedPrompt && !existingPrompts.has(normalizedPrompt)) {
        existingPrompts.add(normalizedPrompt);
        addedOrUpdated.unshift(q);
      }
    }

    const next: AppStorageData = { ...data, questionBank: addedOrUpdated };
    this.save(next);
    return next;
  },

  deleteBankQuestion(data: AppStorageData, questionId: string): AppStorageData {
    const next: AppStorageData = {
      ...data,
      questionBank: data.questionBank.filter((q) => q.id !== questionId),
    };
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

  setExamSecurityConfig(
    data: AppStorageData,
    examId: string,
    security: ExamSecurityConfig,
  ): AppStorageData {
    const customExams = data.customExams.map((e) =>
      e.id === examId ? { ...e, security, updatedAt: new Date().toISOString() } : e,
    );
    const examSecurityOverrides = {
      ...data.examSecurityOverrides,
      [examId]: security,
    };
    const next: AppStorageData = { ...data, customExams, examSecurityOverrides };
    this.save(next);
    return next;
  },

  setExamContestConfig(
    data: AppStorageData,
    examId: string,
    contest: ExamContestConfig,
  ): AppStorageData {
    const customExams = data.customExams.map((e) =>
      e.id === examId ? { ...e, contest, updatedAt: new Date().toISOString() } : e,
    );
    const examContestOverrides = {
      ...data.examContestOverrides,
      [examId]: contest,
    };
    const next: AppStorageData = { ...data, customExams, examContestOverrides };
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

  addProblemSubmission(data: AppStorageData, submission: ProblemSubmission): AppStorageData {
    const nextSeq =
      data.problemSubmissions.reduce((m, s) => Math.max(m, s.seqNumber || 1000), 1000) + 1;
    const stamped: ProblemSubmission = {
      ...submission,
      seqNumber: submission.seqNumber > 0 ? submission.seqNumber : nextSeq,
    };
    const next: AppStorageData = {
      ...data,
      problemSubmissions: [stamped, ...data.problemSubmissions],
    };
    this.save(next);
    return next;
  },

  replaceProblemSubmissions(
    data: AppStorageData,
    updatedById: Record<string, ProblemSubmission>,
  ): AppStorageData {
    const next: AppStorageData = {
      ...data,
      problemSubmissions: data.problemSubmissions.map((s) => updatedById[s.id] ?? s),
    };
    this.save(next);
    return next;
  },

  setProblemOverride(
    data: AppStorageData,
    problemId: string,
    override: ProblemOverride,
  ): AppStorageData {
    const next: AppStorageData = {
      ...data,
      problemOverrides: {
        ...data.problemOverrides,
        [problemId]: override,
      },
    };
    this.save(next);
    return next;
  },

  addProblemReport(data: AppStorageData, report: ProblemReport): AppStorageData {
    const next: AppStorageData = {
      ...data,
      problemReports: [report, ...data.problemReports],
    };
    this.save(next);
    return next;
  },

  resolveProblemReport(
    data: AppStorageData,
    reportId: string,
    teacherNote: string,
  ): AppStorageData {
    const next: AppStorageData = {
      ...data,
      problemReports: data.problemReports.map((r) =>
        r.id === reportId
          ? {
              ...r,
              status: 'resolved',
              teacherNote: teacherNote.trim() || 'Đã tiếp nhận và kiểm tra.',
              resolvedAt: new Date().toISOString(),
            }
          : r,
      ),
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
      const normalized = cleanupAndNormalizeStorage(candidate);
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

export function makeDraftKey(studentId: string, examId: string): string {
  return `${studentId || 'guest'}__${examId || 'exam'}`;
}

export function sanitizeExamDraft(raw: unknown): ExamDraft | null {
  try {
    if (!raw || typeof raw !== 'object') return null;
    const d = raw as Partial<ExamDraft>;
    if (typeof d.examId !== 'string' || !d.examId) return null;
    if (typeof d.studentId !== 'string' || !d.studentId) return null;
    const startedMs = typeof d.startedAt === 'string' ? new Date(d.startedAt).getTime() : NaN;
    const deadlineMs = typeof d.deadlineAt === 'string' ? new Date(d.deadlineAt).getTime() : NaN;
    if (!Number.isFinite(startedMs) || !Number.isFinite(deadlineMs)) return null;

    return {
      draftKey: typeof d.draftKey === 'string' && d.draftKey ? d.draftKey : makeDraftKey(d.studentId, d.examId),
      examId: d.examId,
      studentId: d.studentId,
      studentUsername: typeof d.studentUsername === 'string' ? d.studentUsername : '',
      mode: d.mode === 'practice' ? 'practice' : 'exam',
      startedAt: new Date(startedMs).toISOString(),
      deadlineAt: new Date(deadlineMs).toISOString(),
      answers: d.answers && typeof d.answers === 'object' && !Array.isArray(d.answers) ? d.answers : {},
      flaggedIds:
        d.flaggedIds && typeof d.flaggedIds === 'object' && !Array.isArray(d.flaggedIds)
          ? d.flaggedIds
          : {},
      currentIndex: typeof d.currentIndex === 'number' && Number.isFinite(d.currentIndex) ? Math.max(0, Math.floor(d.currentIndex)) : 0,
      violationCount: typeof d.violationCount === 'number' && Number.isFinite(d.violationCount) ? Math.max(0, Math.floor(d.violationCount)) : 0,
      violationLogs: Array.isArray(d.violationLogs) ? d.violationLogs : [],
      updatedAt:
        typeof d.updatedAt === 'string' && Number.isFinite(new Date(d.updatedAt).getTime())
          ? d.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export const examDraftStorage = {
  loadAll(): Record<string, ExamDraft> {
    try {
      const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      const clean: Record<string, ExamDraft> = {};
      for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
        const safe = sanitizeExamDraft(v);
        if (safe) clean[k] = safe;
      }
      return clean;
    } catch {
      return {};
    }
  },

  loadDraft(studentId: string, examId: string): ExamDraft | null {
    try {
      const all = this.loadAll();
      return sanitizeExamDraft(all[makeDraftKey(studentId, examId)]);
    } catch {
      return null;
    }
  },

  saveDraft(draft: ExamDraft): void {
    try {
      const all = this.loadAll();
      all[draft.draftKey] = draft;
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(all));
    } catch (err) {
      console.error('Không thể lưu nháp bài làm:', err);
    }
  },

  clearDraft(studentId: string, examId: string): void {
    try {
      const all = this.loadAll();
      delete all[makeDraftKey(studentId, examId)];
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(all));
    } catch {
      // Ignore
    }
  },

  clearAllDrafts(): void {
    try {
      localStorage.removeItem(DRAFTS_STORAGE_KEY);
    } catch {
      // Ignore
    }
  },

  listDraftsForStudent(studentId: string): ExamDraft[] {
    try {
      return Object.values(this.loadAll()).filter((d) => d.studentId === studentId);
    } catch {
      return [];
    }
  },

  setActiveSession(payload: { studentId: string; examId: string; mode: ExamMode }): void {
    try {
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(payload));
    } catch {
      // Ignore
    }
  },

  getActiveSession(): { studentId: string; examId: string; mode: ExamMode } | null {
    try {
      const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.studentId && parsed.examId && parsed.mode) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  },

  clearActiveSession(): void {
    try {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    } catch {
      // Ignore
    }
  },
};
