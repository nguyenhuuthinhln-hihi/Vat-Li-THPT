import { deleteApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  onSnapshot,
  setDoc,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from 'firebase/firestore';
import type {
  DuelRoomState,
  Exam,
  ExamAttempt,
  ExamContestConfig,
  ExamDraft,
  ExamSecurityConfig,
  FirebaseConfig,
  Question,
  SharedAppData,
  UserAccount,
} from '../types';
import { isLegacyMockAccount, isLegacyMockAttempt } from './storage';

const FIREBASE_CONFIG_KEY = 'vatli_thpt_firebase_config_v1';
const FIREBASE_DISABLED_KEY = 'vatli_thpt_firebase_disabled_v1';
const USERS_COLLECTION = 'users';
const SUBMISSIONS_COLLECTION = 'submissions';
const DRAFTS_COLLECTION = 'exam_drafts';
const EXAMS_COLLECTION = 'vatli_thpt_shared';
const EXAMS_DOC_ID = 'exams_config';

/**
 * Cấu hình Firebase Firestore mặc định của hệ thống Vật lí THPT.
 * Mọi máy tính và điện thoại đều tự động kết nối & đồng bộ tài khoản, đề thi, kết quả ngay khi mở web.
 */
export const DEFAULT_FIREBASE_CONFIG: FirebaseConfig = {
  apiKey: 'AIzaSyA-2pV2rsCblloD5Dhr5iqf2lY0Xwpt84s',
  authDomain: 'vat-li-thpt.firebaseapp.com',
  projectId: 'vat-li-thpt',
  storageBucket: 'vat-li-thpt.firebasestorage.app',
  messagingSenderId: '277735643711',
  appId: '1:277735643711:web:3e817ce837436bf6edb68a',
};

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let activeUnsubs: Unsubscribe[] = [];

function sanitizeForFirestore<T>(data: T): T {
  return JSON.parse(JSON.stringify(data)) as T;
}

/**
 * Hỗ trợ dán cả JSON thuần lẫn đoạn JS copy trực tiếp từ Firebase Console:
 * const firebaseConfig = { apiKey: "...", projectId: "...", ... };
 */
export function parseFirebaseConfigInput(
  rawText: string,
): { ok: true; config: FirebaseConfig } | { ok: false; error: string } {
  const trimmed = rawText.trim();
  if (!trimmed) {
    return { ok: false, error: 'Vui lòng dán nội dung Firebase Config JSON.' };
  }

  let jsonCandidate = trimmed;
  const braceStart = trimmed.indexOf('{');
  const braceEnd = trimmed.lastIndexOf('}');
  if (braceStart !== -1 && braceEnd > braceStart) {
    jsonCandidate = trimmed.slice(braceStart, braceEnd + 1);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonCandidate);
  } catch {
    try {
      const relaxed = jsonCandidate
        .replace(/\/\/[^\n]*/g, '')
        .replace(/\/\*[\s\S]*?\*\//g, '')
        .replace(/,\s*([}\]])/g, '$1')
        .replace(/([{,]\s*)([A-Za-z_][A-Za-z0-9_]*)\s*:/g, '$1"$2":')
        .replace(/'([^']*)'/g, '"$1"');
      parsed = JSON.parse(relaxed);
    } catch {
      return {
        ok: false,
        error:
          'Cú pháp Firebase Config không hợp lệ. Hãy sao chép đúng đối tượng { apiKey, authDomain, projectId, appId } từ Firebase Console.',
      };
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Cấu hình phải là một đối tượng JSON.' };
  }

  const obj = parsed as Record<string, unknown>;
  const apiKey = typeof obj.apiKey === 'string' ? obj.apiKey.trim() : '';
  const authDomain = typeof obj.authDomain === 'string' ? obj.authDomain.trim() : '';
  const projectId = typeof obj.projectId === 'string' ? obj.projectId.trim() : '';
  const appId = typeof obj.appId === 'string' ? obj.appId.trim() : '';

  if (!apiKey || !projectId || !appId) {
    return {
      ok: false,
      error:
        'Thiếu trường bắt buộc trong Firebase Config (cần có ít nhất: apiKey, projectId, appId).',
    };
  }

  return {
    ok: true,
    config: {
      apiKey,
      authDomain: authDomain || `${projectId}.firebaseapp.com`,
      projectId,
      storageBucket: typeof obj.storageBucket === 'string' ? obj.storageBucket.trim() : undefined,
      messagingSenderId:
        typeof obj.messagingSenderId === 'string' ? obj.messagingSenderId.trim() : undefined,
      appId,
    },
  };
}

export const firebaseSyncService = {
  loadSavedConfig(): FirebaseConfig | null {
    try {
      if (localStorage.getItem(FIREBASE_DISABLED_KEY) === '1') {
        return null;
      }
      const raw = localStorage.getItem(FIREBASE_CONFIG_KEY);
      if (!raw) return DEFAULT_FIREBASE_CONFIG;
      const parsed = JSON.parse(raw) as FirebaseConfig;
      if (parsed && parsed.apiKey && parsed.projectId && parsed.appId) {
        return parsed;
      }
      return DEFAULT_FIREBASE_CONFIG;
    } catch {
      return DEFAULT_FIREBASE_CONFIG;
    }
  },

  isUsingDefaultConfig(config: FirebaseConfig | null): boolean {
    if (!config) return false;
    return (
      config.projectId === DEFAULT_FIREBASE_CONFIG.projectId &&
      config.appId === DEFAULT_FIREBASE_CONFIG.appId
    );
  },

  saveConfig(config: FirebaseConfig): void {
    try {
      localStorage.removeItem(FIREBASE_DISABLED_KEY);
      localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage quota errors
    }
  },

  clearConfig(): void {
    try {
      localStorage.removeItem(FIREBASE_CONFIG_KEY);
      localStorage.setItem(FIREBASE_DISABLED_KEY, '1');
    } catch {
      // Ignore
    }
  },

  restoreDefaultConfig(): FirebaseConfig {
    try {
      localStorage.removeItem(FIREBASE_DISABLED_KEY);
      localStorage.removeItem(FIREBASE_CONFIG_KEY);
    } catch {
      // Ignore
    }
    return DEFAULT_FIREBASE_CONFIG;
  },

  async disconnect(): Promise<void> {
    activeUnsubs.forEach((unsub) => unsub());
    activeUnsubs = [];
    if (appInstance) {
      try {
        await deleteApp(appInstance);
      } catch {
        // Ignore cleanup errors
      }
      appInstance = null;
      dbInstance = null;
    }
  },

  async connect(
    config: FirebaseConfig,
    callbacks: {
      onRemoteUpdate: (shared: Partial<SharedAppData>) => void;
      onError: (message: string) => void;
    },
  ): Promise<{ ok: true; hasRemoteData: boolean } | { ok: false; error: string }> {
    try {
      await this.disconnect();
      const existing = getApps().find((a) => a.name === 'vatli-sync');
      if (existing) {
        await deleteApp(existing);
      }

      appInstance = initializeApp(config, 'vatli-sync');
      dbInstance = getFirestore(appInstance);

      const usersCol = collection(dbInstance, USERS_COLLECTION);
      const submissionsCol = collection(dbInstance, SUBMISSIONS_COLLECTION);
      const examsDocRef = doc(dbInstance, EXAMS_COLLECTION, EXAMS_DOC_ID);

      // Initial check
      const [usersSnap, examsSnap, subsSnap] = await Promise.all([
        getDocs(usersCol),
        getDoc(examsDocRef),
        getDocs(submissionsCol),
      ]);

      const hasRemoteData = !usersSnap.empty || examsSnap.exists() || !subsSnap.empty;

      if (hasRemoteData) {
        const accounts = usersSnap.docs
          .map((d) => d.data() as UserAccount)
          .filter((u) => u && u.id && !isLegacyMockAccount(u));
        const attempts = subsSnap.docs
          .map((d) => d.data() as ExamAttempt)
          .filter((a) => a && a.id && !isLegacyMockAttempt(a))
          .sort((a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime());
        const examsData = examsSnap.exists()
          ? (examsSnap.data() as {
              customExams?: Exam[];
              questionBank?: Question[];
              examClassAssignments?: Record<string, string[]>;
              examSecurityOverrides?: Record<string, ExamSecurityConfig>;
              examContestOverrides?: Record<string, ExamContestConfig>;
            })
          : {};

        callbacks.onRemoteUpdate({
          accounts: accounts.length > 0 ? accounts : undefined,
          customExams: Array.isArray(examsData.customExams) ? examsData.customExams : undefined,
          questionBank: Array.isArray(examsData.questionBank) ? examsData.questionBank : undefined,
          examClassAssignments: examsData.examClassAssignments,
          examSecurityOverrides: examsData.examSecurityOverrides,
          examContestOverrides: examsData.examContestOverrides,
          attempts,
          updatedAt: new Date().toISOString(),
        });
      }

      // Real-time listener 1: collection `users`
      const unsubUsers = onSnapshot(
        usersCol,
        (snap) => {
          const accounts = snap.docs
            .map((d) => d.data() as UserAccount)
            .filter((u) => u && u.id && !isLegacyMockAccount(u));
          if (accounts.length > 0) {
            callbacks.onRemoteUpdate({
              accounts,
              updatedAt: new Date().toISOString(),
            });
          }
        },
        (err) => callbacks.onError(err.message || 'Lỗi đồng bộ danh sách tài khoản (users).'),
      );

      // Real-time listener 2: exams config
      const unsubExams = onSnapshot(
        examsDocRef,
        (snap) => {
          if (snap.exists()) {
            const d = snap.data() as {
              customExams?: Exam[];
              questionBank?: Question[];
              examClassAssignments?: Record<string, string[]>;
              examSecurityOverrides?: Record<string, ExamSecurityConfig>;
              examContestOverrides?: Record<string, ExamContestConfig>;
              updatedAt?: string;
            };
            callbacks.onRemoteUpdate({
              customExams: Array.isArray(d.customExams) ? d.customExams : [],
              questionBank: Array.isArray(d.questionBank) ? d.questionBank : undefined,
              examClassAssignments: d.examClassAssignments || {},
              examSecurityOverrides: d.examSecurityOverrides || {},
              examContestOverrides: d.examContestOverrides || {},
              updatedAt: d.updatedAt || new Date().toISOString(),
            });
          }
        },
        (err) => callbacks.onError(err.message || 'Lỗi đồng bộ bộ đề thi.'),
      );

      // Real-time listener 3: collection `submissions`
      const unsubSubs = onSnapshot(
        submissionsCol,
        (snap) => {
          const attempts = snap.docs
            .map((d) => d.data() as ExamAttempt)
            .filter((a) => a && a.id && !isLegacyMockAttempt(a))
            .sort((a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime());
          callbacks.onRemoteUpdate({
            attempts,
            updatedAt: new Date().toISOString(),
          });
        },
        (err) => callbacks.onError(err.message || 'Lỗi đồng bộ bài nộp (submissions).'),
      );

      activeUnsubs = [unsubUsers, unsubExams, unsubSubs];
      return { ok: true, hasRemoteData };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể kết nối tới Firebase Firestore.';
      return { ok: false, error: msg };
    }
  },

  /**
   * Đồng bộ một tài khoản cụ thể lên collection `users/{userId}` (chỉ Giáo viên hoặc đổi mật khẩu cá nhân)
   */
  async upsertUser(account: UserAccount): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) return { ok: false, error: 'Chưa kết nối Firebase.' };
    try {
      await setDoc(doc(dbInstance, USERS_COLLECTION, account.id), sanitizeForFirestore(account));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Không thể đồng bộ tài khoản.' };
    }
  },

  async upsertUsersBulk(accounts: UserAccount[]): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) return { ok: false, error: 'Chưa kết nối Firebase.' };
    try {
      const batch = writeBatch(dbInstance);
      accounts
        .filter((a) => !isLegacyMockAccount(a))
        .forEach((acc) => {
          batch.set(doc(dbInstance!, USERS_COLLECTION, acc.id), sanitizeForFirestore(acc));
        });
      await batch.commit();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Không thể đồng bộ danh sách tài khoản.' };
    }
  },

  async deleteUser(
    userId: string,
    removedAttemptIds: string[] = [],
  ): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) return { ok: false, error: 'Chưa kết nối Firebase.' };
    try {
      const batch = writeBatch(dbInstance);
      batch.delete(doc(dbInstance, USERS_COLLECTION, userId));
      removedAttemptIds.forEach((attId) => {
        batch.delete(doc(dbInstance!, SUBMISSIONS_COLLECTION, attId));
      });
      await batch.commit();
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Không thể xóa tài khoản trên Firestore.' };
    }
  },

  /**
   * Lưu 1 bài nộp vào collection riêng `submissions/{attemptId}` (Học sinh nộp bài hoặc Giáo viên chấm bài)
   */
  async upsertSubmission(attempt: ExamAttempt): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) return { ok: false, error: 'Chưa kết nối Firebase.' };
    try {
      await setDoc(
        doc(dbInstance, SUBMISSIONS_COLLECTION, attempt.id),
        sanitizeForFirestore(attempt),
      );
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Không thể lưu bài nộp lên Firestore.' };
    }
  },

  async pushExamsConfig(
    customExams: Exam[],
    examClassAssignments: Record<string, string[]>,
    examSecurityOverrides: Record<string, ExamSecurityConfig>,
    examContestOverrides: Record<string, ExamContestConfig>,
    questionBank?: Question[],
  ): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) return { ok: false, error: 'Chưa kết nối Firebase.' };
    try {
      await setDoc(
        doc(dbInstance, EXAMS_COLLECTION, EXAMS_DOC_ID),
        sanitizeForFirestore({
          customExams,
          ...(questionBank ? { questionBank } : {}),
          examClassAssignments,
          examSecurityOverrides,
          examContestOverrides,
          updatedAt: new Date().toISOString(),
        }),
      );
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Không thể đồng bộ bộ đề thi.' };
    }
  },

  async upsertExamDraft(draft: ExamDraft): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) return { ok: false, error: 'Chưa kết nối Firebase.' };
    try {
      await setDoc(doc(dbInstance, DRAFTS_COLLECTION, draft.draftKey), sanitizeForFirestore(draft));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Không thể lưu nháp lên Firestore.' };
    }
  },

  async fetchExamDraft(draftKey: string): Promise<ExamDraft | null> {
    if (!dbInstance) return null;
    try {
      const snap = await getDoc(doc(dbInstance, DRAFTS_COLLECTION, draftKey));
      return snap.exists() ? (snap.data() as ExamDraft) : null;
    } catch {
      return null;
    }
  },

  async deleteExamDraft(draftKey: string): Promise<void> {
    if (!dbInstance) return;
    try {
      await deleteDoc(doc(dbInstance, DRAFTS_COLLECTION, draftKey));
    } catch {
      // Ignore
    }
  },

  /**
   * Tải nhanh danh sách tài khoản mới nhất từ collection `users` (dùng khi xác thực đăng nhập đa thiết bị)
   */
  async fetchLatestUsers(): Promise<
    { ok: true; accounts: UserAccount[] } | { ok: false; error: string }
  > {
    if (!dbInstance) {
      return { ok: false, error: 'Chưa kết nối Firebase Firestore.' };
    }
    try {
      const usersSnap = await getDocs(collection(dbInstance, USERS_COLLECTION));
      const accounts = usersSnap.docs
        .map((d) => d.data() as UserAccount)
        .filter((u) => u && u.id && !isLegacyMockAccount(u));
      return { ok: true, accounts };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Không thể tải danh sách tài khoản từ Firestore.',
      };
    }
  },

  /**
   * Giáo viên đẩy toàn bộ dữ liệu sạch (không mock) lên các collection chuẩn của Firestore
   */
  async pushSharedData(shared: SharedAppData): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) {
      return { ok: false, error: 'Chưa kết nối Firebase Firestore.' };
    }
    try {
      const ops: Array<{ ref: ReturnType<typeof doc>; payload: unknown }> = [];

      // Push users
      shared.accounts
        .filter((a) => !isLegacyMockAccount(a))
        .forEach((acc) => {
          ops.push({
            ref: doc(dbInstance!, USERS_COLLECTION, acc.id),
            payload: sanitizeForFirestore(acc),
          });
        });

      // Push exams config
      ops.push({
        ref: doc(dbInstance, EXAMS_COLLECTION, EXAMS_DOC_ID),
        payload: sanitizeForFirestore({
          customExams: shared.customExams,
          questionBank: shared.questionBank || [],
          examClassAssignments: shared.examClassAssignments,
          examSecurityOverrides: shared.examSecurityOverrides || {},
          examContestOverrides: shared.examContestOverrides || {},
          updatedAt: new Date().toISOString(),
        }),
      });

      // Push submissions
      shared.attempts
        .filter((a) => !isLegacyMockAttempt(a))
        .forEach((att) => {
          ops.push({
            ref: doc(dbInstance!, SUBMISSIONS_COLLECTION, att.id),
            payload: sanitizeForFirestore(att),
          });
        });

      // Commit theo lô 400 bản ghi để không bao giờ vượt giới hạn 500 ops/batch của Firestore
      const CHUNK_SIZE = 400;
      for (let i = 0; i < ops.length; i += CHUNK_SIZE) {
        const batch = writeBatch(dbInstance);
        const slice = ops.slice(i, i + CHUNK_SIZE);
        slice.forEach((item) => batch.set(item.ref, item.payload));
        await batch.commit();
      }

      // Dọn luôn các bản ghi mẫu cũ nếu lỡ tồn tại trên Firestore từ phiên bản trước
      await Promise.allSettled([
        deleteDoc(doc(dbInstance, USERS_COLLECTION, 'usr_student_10a1')),
        deleteDoc(doc(dbInstance, USERS_COLLECTION, 'usr_student_12a1')),
        deleteDoc(doc(dbInstance, SUBMISSIONS_COLLECTION, 'att_seed_pending_12a1')),
        deleteDoc(doc(dbInstance, SUBMISSIONS_COLLECTION, 'att_seed_graded_10a1')),
      ]);

      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể đẩy dữ liệu lên Firestore.';
      return { ok: false, error: msg };
    }
  },

  async pullSharedData(): Promise<
    { ok: true; data: Partial<SharedAppData> | null } | { ok: false; error: string }
  > {
    if (!dbInstance) {
      return { ok: false, error: 'Chưa kết nối Firebase Firestore.' };
    }
    try {
      const [usersSnap, examsSnap, subsSnap] = await Promise.all([
        getDocs(collection(dbInstance, USERS_COLLECTION)),
        getDoc(doc(dbInstance, EXAMS_COLLECTION, EXAMS_DOC_ID)),
        getDocs(collection(dbInstance, SUBMISSIONS_COLLECTION)),
      ]);

      if (usersSnap.empty && !examsSnap.exists() && subsSnap.empty) {
        return { ok: true, data: null };
      }

      const accounts = usersSnap.docs
        .map((d) => d.data() as UserAccount)
        .filter((u) => u && u.id && !isLegacyMockAccount(u));
      const attempts = subsSnap.docs
        .map((d) => d.data() as ExamAttempt)
        .filter((a) => a && a.id && !isLegacyMockAttempt(a))
        .sort((a, b) => new Date(b.finishedAt).getTime() - new Date(a.finishedAt).getTime());
      const examsData = examsSnap.exists()
        ? (examsSnap.data() as {
            customExams?: Exam[];
            questionBank?: Question[];
            examClassAssignments?: Record<string, string[]>;
            examSecurityOverrides?: Record<string, ExamSecurityConfig>;
            examContestOverrides?: Record<string, ExamContestConfig>;
          })
        : {};

      return {
        ok: true,
        data: {
          accounts: accounts.length > 0 ? accounts : undefined,
          customExams: Array.isArray(examsData.customExams) ? examsData.customExams : undefined,
          questionBank: Array.isArray(examsData.questionBank) ? examsData.questionBank : undefined,
          examClassAssignments: examsData.examClassAssignments,
          examSecurityOverrides: examsData.examSecurityOverrides,
          examContestOverrides: examsData.examContestOverrides,
          attempts,
          updatedAt: new Date().toISOString(),
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Không thể tải dữ liệu từ Firestore.';
      return { ok: false, error: msg };
    }
  },

  isConnected(): boolean {
    return dbInstance !== null;
  },

  async upsertDuelRoom(room: DuelRoomState): Promise<{ ok: true } | { ok: false; error: string }> {
    if (!dbInstance) return { ok: false, error: 'Chưa kết nối Firebase.' };
    try {
      await setDoc(doc(dbInstance, 'duel_rooms', room.roomCode), sanitizeForFirestore(room));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Lỗi đồng bộ phòng đấu.' };
    }
  },

  async fetchDuelRoom(roomCode: string): Promise<DuelRoomState | null> {
    if (!dbInstance) return null;
    try {
      const snap = await getDoc(doc(dbInstance, 'duel_rooms', roomCode.toUpperCase()));
      return snap.exists() ? (snap.data() as DuelRoomState) : null;
    } catch {
      return null;
    }
  },

  subscribeDuelRoom(
    roomCode: string,
    onUpdate: (room: DuelRoomState) => void,
  ): (() => void) | null {
    if (!dbInstance) return null;
    return onSnapshot(doc(dbInstance, 'duel_rooms', roomCode.toUpperCase()), (snap) => {
      if (snap.exists()) {
        onUpdate(snap.data() as DuelRoomState);
      }
    });
  },
};
