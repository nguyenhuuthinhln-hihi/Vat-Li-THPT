import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AiSettingsModal } from './components/AiSettingsModal';
import { AiTutorWidget } from './components/AiTutorWidget';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { Navbar } from './components/Navbar';
import { ENCYCLOPEDIA_LESSONS } from './data/encyclopediaLessons';
import { SAMPLE_EXAMS } from './data/exams';
import { SAMPLE_LESSONS } from './data/lessons';
import { PHYSICS_PROBLEMS } from './data/problemset';

// Code-split các trang chính bằng React.lazy để tăng tốc tải ban đầu trên GitHub Pages
const DashboardView = lazy(() =>
  import('./components/DashboardView').then((m) => ({ default: m.DashboardView })),
);
const KnowledgeView = lazy(() =>
  import('./components/KnowledgeView').then((m) => ({ default: m.KnowledgeView })),
);
const VirtualLabView = lazy(() =>
  import('./components/VirtualLabView').then((m) => ({ default: m.VirtualLabView })),
);
const ProblemsetView = lazy(() =>
  import('./components/ProblemsetView').then((m) => ({ default: m.ProblemsetView })),
);
const ArenaView = lazy(() =>
  import('./components/ArenaView').then((m) => ({ default: m.ArenaView })),
);
const StatusView = lazy(() =>
  import('./components/StatusView').then((m) => ({ default: m.StatusView })),
);
const ExamHubView = lazy(() =>
  import('./components/ExamHubView').then((m) => ({ default: m.ExamHubView })),
);
const ExamRunnerView = lazy(() =>
  import('./components/ExamRunnerView').then((m) => ({ default: m.ExamRunnerView })),
);
const ExamResultView = lazy(() =>
  import('./components/ExamResultView').then((m) => ({ default: m.ExamResultView })),
);
const LeaderboardView = lazy(() =>
  import('./components/LeaderboardView').then((m) => ({ default: m.LeaderboardView })),
);
const WrongBookView = lazy(() =>
  import('./components/WrongBookView').then((m) => ({ default: m.WrongBookView })),
);
const ExamBuilderView = lazy(() =>
  import('./components/ExamBuilderView').then((m) => ({ default: m.ExamBuilderView })),
);
const GradingView = lazy(() =>
  import('./components/GradingView').then((m) => ({ default: m.GradingView })),
);
const StudentManagerView = lazy(() =>
  import('./components/StudentManagerView').then((m) => ({ default: m.StudentManagerView })),
);
const SyncSettingsView = lazy(() =>
  import('./components/SyncSettingsView').then((m) => ({ default: m.SyncSettingsView })),
);

const ALL_LESSONS = [...SAMPLE_LESSONS, ...ENCYCLOPEDIA_LESSONS];
import { firebaseSyncService } from './services/firebaseSync';
import { geminiAiService, geminiConfigStorage } from './services/geminiAi';
import { examDraftStorage, storageService } from './services/storage';
import type {
  AiExplainRequest,
  AnswerMap,
  AppStorageData,
  AppTab,
  AutoSubmitReason,
  Exam,
  ExamAttempt,
  ExamContestConfig,
  ExamDraft,
  ExamMode,
  ExamSecurityConfig,
  FirebaseConfig,
  GeminiConfig,
  ProblemOverride,
  ProblemReport,
  ProblemSubmission,
  Question,
  SyncConnectionState,
  UserRole,
  ViolationEvent,
  VirtualLabId,
} from './types';
import { getContestPhaseInfo, resolveExamContest } from './utils/contest';
import { resolveExamSecurity } from './utils/examRandomizer';
import {
  rejudgeProblemSubmissions,
  resolveEffectiveProblem,
} from './utils/physicsJudgeEngine';
import { applyAiEssayJudging, gradeExam } from './utils/scoring';

const TEACHER_TABS: AppTab[] = [
  'dashboard',
  'knowledge',
  'lab',
  'problemset',
  'arena',
  'status',
  'exams',
  'leaderboard',
  'builder',
  'grading',
  'students',
  'sync',
];

const STUDENT_TABS: AppTab[] = [
  'dashboard',
  'knowledge',
  'lab',
  'problemset',
  'arena',
  'status',
  'exams',
  'leaderboard',
  'wrongbook',
];

function parseJoinCodeFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/?join=([A-Za-z0-9]{4,8})$/i);
  return match ? match[1].toUpperCase() : null;
}

function getAllowedTabs(role: UserRole): AppTab[] {
  return role === 'teacher' ? TEACHER_TABS : STUDENT_TABS;
}

function readTabFromHash(role: UserRole): AppTab {
  if (typeof window === 'undefined') return 'dashboard';
  const raw = window.location.hash.replace(/^#\/?/, '').trim() as AppTab;
  const allowed = getAllowedTabs(role);
  return allowed.includes(raw) ? raw : 'dashboard';
}

export const App: React.FC = () => {
  const [storage, setStorage] = useState<AppStorageData>(() => storageService.load());
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [editingExam, setEditingExam] = useState<Exam | null>(null);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [leaderboardExamId, setLeaderboardExamId] = useState<string | null>(null);
  const [openProblemId, setOpenProblemId] = useState<string | null>(null);
  const [openLabId, setOpenLabId] = useState<VirtualLabId | null>(null);
  const [pendingJoinRoomCode, setPendingJoinRoomCode] = useState<string | null>(() =>
    parseJoinCodeFromHash(),
  );

  // Gemini AI Config & Tutor State
  const [geminiConfig, setGeminiConfig] = useState<GeminiConfig>(() =>
    geminiConfigStorage.load(),
  );
  const [showAiSettings, setShowAiSettings] = useState(false);
  const [pendingExplain, setPendingExplain] = useState<AiExplainRequest | null>(null);

  // Firebase Cloud Sync State (mặc định tự động kết nối dự án vat-li-thpt trên mọi thiết bị)
  const [savedFirebaseConfig, setSavedFirebaseConfig] = useState<FirebaseConfig | null>(() =>
    firebaseSyncService.loadSavedConfig(),
  );
  const [syncState, setSyncState] = useState<SyncConnectionState>(() =>
    firebaseSyncService.loadSavedConfig() ? 'connecting' : 'local',
  );
  const [syncError, setSyncError] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const isApplyingRemoteRef = useRef(false);
  const storageRef = useRef<AppStorageData>(storage);
  storageRef.current = storage;
  // Ảnh chụp dữ liệu cục bộ trước khi kéo Cloud lần đầu (để gộp an toàn dữ liệu cũ của máy Giáo viên lên Firestore)
  const preSyncLocalSnapshotRef = useRef<AppStorageData>(storage);
  const initialSyncPromiseRef = useRef<Promise<{ ok: boolean; error?: string }> | null>(null);
  const teacherCloudMergedRef = useRef<boolean>(false);

  // Active Exam Runner or Result Session
  const [activeSession, setActiveSession] = useState<{
    exam: Exam;
    mode: ExamMode;
    initialDraft: ExamDraft | null;
  } | null>(null);

  const [lastResult, setLastResult] = useState<{
    exam: Exam;
    attempt: ExamAttempt;
  } | null>(null);
  const [isAiJudging, setIsAiJudging] = useState(false);
  const [aiJudgeError, setAiJudgeError] = useState('');
  const restoredSessionRef = useRef(false);

  const currentUser = useMemo(() => {
    if (!storage.currentUserId) return null;
    return storage.accounts.find((a) => a.id === storage.currentUserId && !a.locked) || null;
  }, [storage.accounts, storage.currentUserId]);

  const personal = useMemo(() => {
    if (!currentUser) return storageService.getPersonalData(storage, '_guest');
    return storageService.getPersonalData(storage, currentUser.id);
  }, [storage, currentUser]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (storage.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [storage.theme]);

  // Auto-connect Firebase on startup (mặc định kết nối vat-li-thpt)
  const connectToFirebase = useCallback(
    async (config: FirebaseConfig, currentStorageSnapshot?: AppStorageData) => {
      setSyncState('connecting');
      setSyncError('');
      const res = await firebaseSyncService.connect(config, {
        onRemoteUpdate: (remoteShared) => {
          isApplyingRemoteRef.current = true;
          setStorage((prev) => {
            const merged = storageService.mergeSharedData(prev, remoteShared);
            storageRef.current = merged;
            return merged;
          });
          setLastSyncedAt(remoteShared.updatedAt || new Date().toISOString());
          window.setTimeout(() => {
            isApplyingRemoteRef.current = false;
          }, 150);
        },
        onError: (msg) => {
          setSyncState('error');
          setSyncError(msg);
        },
      });

      if (!res.ok) {
        setSyncState('error');
        setSyncError(res.error);
        return { ok: false, error: res.error };
      }

      firebaseSyncService.saveConfig(config);
      setSavedFirebaseConfig(config);
      setSyncState('connected');
      setLastSyncedAt(new Date().toISOString());

      // Seed cloud document on first connection if Firestore is completely empty
      if (!res.hasRemoteData) {
        const base = currentStorageSnapshot ?? storageRef.current ?? storageService.load();
        await firebaseSyncService.pushSharedData(storageService.extractSharedData(base));
      }

      return { ok: true };
    },
    [],
  );

  // Tự động gộp các tài khoản/đề thi cục bộ cũ trên máy Giáo viên lên Firestore ở lần đăng nhập đầu tiên
  const migrateTeacherLocalDataToCloudIfNeeded = useCallback(async (baseStorage: AppStorageData) => {
    const TEACHER_MERGED_KEY = 'vatli_thpt_teacher_cloud_merged_v1';
    if (teacherCloudMergedRef.current) return;
    try {
      if (localStorage.getItem(TEACHER_MERGED_KEY)) {
        teacherCloudMergedRef.current = true;
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    if (!firebaseSyncService.isConnected()) return;
    teacherCloudMergedRef.current = true;

    const { merged, addedCount } = storageService.mergeLocalSnapshotIntoCloud(
      baseStorage,
      preSyncLocalSnapshotRef.current,
    );

    if (addedCount > 0) {
      storageRef.current = merged;
      setStorage(merged);
    }

    const pushRes = await firebaseSyncService.pushSharedData(
      storageService.extractSharedData(merged),
    );
    if (pushRes.ok) {
      setLastSyncedAt(new Date().toISOString());
      try {
        localStorage.setItem(TEACHER_MERGED_KEY, new Date().toISOString());
      } catch {
        // Ignore
      }
    } else {
      teacherCloudMergedRef.current = false;
    }
  }, []);

  useEffect(() => {
    const cfg = firebaseSyncService.loadSavedConfig();
    if (cfg) {
      const p = connectToFirebase(cfg);
      initialSyncPromiseRef.current = p;
      void p.finally(() => {
        if (initialSyncPromiseRef.current === p) {
          initialSyncPromiseRef.current = null;
        }
      });
    }
    // Tự động đồng bộ lại bài làm lên Firestore khi thiết bị PWA có mạng trở lại
    const handleBackOnline = () => {
      const saved = firebaseSyncService.loadSavedConfig();
      if (saved && firebaseSyncService.isConnected()) {
        const latest = storageService.load();
        void firebaseSyncService.pushSharedData(storageService.extractSharedData(latest));
      } else if (saved) {
        void connectToFirebase(saved);
      }
    };
    window.addEventListener('online', handleBackOnline);
    return () => {
      window.removeEventListener('online', handleBackOnline);
      void firebaseSyncService.disconnect();
    };
  }, [connectToFirebase]);

  // Nếu Giáo viên đã đăng nhập sẵn trong phiên cũ trước khi bật Cloud mặc định → gộp dữ liệu cục bộ ngay khi Cloud kết nối xong
  useEffect(() => {
    if (currentUser?.role === 'teacher' && syncState === 'connected') {
      void migrateTeacherLocalDataToCloudIfNeeded(storageRef.current);
    }
  }, [currentUser?.role, syncState, migrateTeacherLocalDataToCloudIfNeeded]);

  // Strict RBAC hash sync (giữ nguyên #join=CODE nếu đang vào phòng thi qua link)
  useEffect(() => {
    if (!currentUser) return;
    const joinCode = parseJoinCodeFromHash();
    if (joinCode) {
      setPendingJoinRoomCode(joinCode);
    } else {
      const enforced = readTabFromHash(currentUser.role);
      setActiveTab(enforced);
      if (window.location.hash !== `#${enforced}`) {
        window.location.hash = `#${enforced}`;
      }
    }

    const onHashChange = () => {
      const jc = parseJoinCodeFromHash();
      if (jc) {
        setPendingJoinRoomCode(jc);
        return;
      }
      const next = readTabFromHash(currentUser.role);
      setActiveTab(next);
      if (window.location.hash !== `#${next}`) {
        window.location.hash = `#${next}`;
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [currentUser]);

  const handleNavigate = (tab: AppTab) => {
    if (!currentUser) return;
    const allowed = getAllowedTabs(currentUser.role);
    const safeTab: AppTab = allowed.includes(tab) ? tab : 'dashboard';
    setActiveSession(null);
    setLastResult(null);
    setActiveTab(safeTab);
    if (window.location.hash !== `#${safeTab}`) {
      window.location.hash = `#${safeTab}`;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const allExamsCombined = useMemo(
    () => [...storage.customExams, ...SAMPLE_EXAMS],
    [storage.customExams],
  );

  // Tự động khôi phục phòng thi nếu học sinh nhấn F5 / tải lại trang giữa giờ thi
  useEffect(() => {
    if (!currentUser || restoredSessionRef.current || activeSession) return;
    restoredSessionRef.current = true;
    const savedSess = examDraftStorage.getActiveSession();
    if (!savedSess || savedSess.studentId !== currentUser.id) return;
    const foundExam = allExamsCombined.find((e) => e.id === savedSess.examId);
    const draft = examDraftStorage.loadDraft(currentUser.id, savedSess.examId);
    if (foundExam && draft) {
      setActiveSession({
        exam: foundExam,
        mode: draft.mode,
        initialDraft: draft,
      });
    } else {
      examDraftStorage.clearActiveSession();
    }
  }, [currentUser, allExamsCombined, activeSession]);

  const studentDrafts = useMemo(() => {
    if (!currentUser) return [];
    return examDraftStorage.listDraftsForStudent(currentUser.id);
    // Re-evaluate when returning from an active session or submitting
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, activeSession, lastResult]);

  const availableClasses = useMemo(() => {
    const set = new Set<string>(['10A1', '11A1', '12A1']);
    storage.accounts
      .filter((a) => a.role === 'student' && a.className)
      .forEach((a) => set.add(a.className));
    return Array.from(set).sort();
  }, [storage.accounts]);

  const attemptCountByStudent = useMemo(() => {
    const map: Record<string, number> = {};
    storage.attempts.forEach((att) => {
      map[att.studentId] = (map[att.studentId] || 0) + 1;
    });
    return map;
  }, [storage.attempts]);

  const pendingWrongCount = useMemo(
    () => personal.wrongBook.filter((w) => !w.mastered).length,
    [personal.wrongBook],
  );

  const pendingGradingCount = useMemo(
    () => storage.attempts.filter((a) => a.status === 'pending_grading').length,
    [storage.attempts],
  );

  // Auth Handlers (chờ đồng bộ danh sách tài khoản mới nhất từ Firestore trước khi xác thực)
  const handleLogin = async (username: string, password: string) => {
    // 1. Nếu đang kéo dữ liệu lần đầu từ Firestore, chờ hoàn tất trước khi kiểm tra tài khoản
    if (initialSyncPromiseRef.current) {
      try {
        await initialSyncPromiseRef.current;
      } catch {
        // Fallback sang dữ liệu cục bộ nếu rớt mạng
      }
    }

    let latestStorage = storageRef.current;
    let res = storageService.login(latestStorage, username, password);

    // 2. Nếu chưa khớp cục bộ và đang kết nối Cloud -> kéo trực tiếp bảng `users` mới nhất từ Firestore rồi kiểm tra lại
    if (!res.ok && firebaseSyncService.isConnected()) {
      const remoteUsers = await firebaseSyncService.fetchLatestUsers();
      if (remoteUsers.ok && remoteUsers.accounts.length > 0) {
        latestStorage = storageService.mergeSharedData(latestStorage, {
          accounts: remoteUsers.accounts,
          updatedAt: new Date().toISOString(),
        });
        storageRef.current = latestStorage;
        setStorage(latestStorage);
        setLastSyncedAt(new Date().toISOString());
        res = storageService.login(latestStorage, username, password);
      }
    }

    if (!res.ok) return { ok: false, error: res.error };

    storageRef.current = res.data;
    setStorage(res.data);
    setActiveSession(null);
    setLastResult(null);
    setActiveTab('dashboard');
    window.location.hash = '#dashboard';

    // 3. Nếu là Giáo viên đăng nhập lần đầu sau khi bật Cloud -> tự động gộp và đẩy dữ liệu cục bộ cũ lên Firestore
    if (res.user.role === 'teacher' && firebaseSyncService.isConnected()) {
      void migrateTeacherLocalDataToCloudIfNeeded(res.data);
    }

    return { ok: true };
  };

  const handleLogout = () => {
    setStorage((prev) => storageService.logout(prev));
    setActiveSession(null);
    setLastResult(null);
    setEditingExam(null);
  };

  const handleChangePassword = (oldPwd: string, newPwd: string) => {
    if (!currentUser) return { ok: false, error: 'Chưa đăng nhập.' };
    const res = storageService.changePassword(storage, currentUser.id, oldPwd, newPwd);
    if (!res.ok) return { ok: false, error: res.error };
    setStorage(res.data);
    if (firebaseSyncService.isConnected()) {
      void firebaseSyncService.upsertUser(res.account).then((r) => {
        if (r.ok) setLastSyncedAt(new Date().toISOString());
      });
    }
    return { ok: true };
  };

  const handleToggleTheme = () => {
    setStorage((prev) => storageService.setTheme(prev, prev.theme === 'dark' ? 'light' : 'dark'));
  };

  // Exam & Attempt Handlers
  const handleStartExam = (exam: Exam, mode: ExamMode) => {
    if (!currentUser) return;
    setLastResult(null);
    const existingDraft = examDraftStorage.loadDraft(currentUser.id, exam.id);
    // Nếu đang có nháp thi thử cùng mode thì khôi phục nguyên vẹn (không reset thời gian)
    const draftToUse = existingDraft && existingDraft.mode === mode ? existingDraft : null;
    setActiveSession({ exam, mode, initialDraft: draftToUse });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Tự động mở phòng thi khi học sinh truy cập qua link trực tiếp `#join=ROOMCODE`
  useEffect(() => {
    if (!currentUser || !pendingJoinRoomCode) return;
    const code = pendingJoinRoomCode.trim().toUpperCase();
    const matched = allExamsCombined.find(
      (ex) => resolveExamContest(ex, storage.examContestOverrides).roomCode.toUpperCase() === code,
    );
    setPendingJoinRoomCode(null);
    if (!matched) {
      handleNavigate('exams');
      return;
    }
    const assigned = storage.examClassAssignments[matched.id] ?? matched.assignedClasses ?? [];
    const allowedClass =
      currentUser.role === 'teacher' ||
      assigned.length === 0 ||
      assigned.some((c) => c.toUpperCase() === currentUser.className.toUpperCase());
    if (!allowedClass) {
      handleNavigate('exams');
      return;
    }
    const contestCfg = resolveExamContest(matched, storage.examContestOverrides);
    const phaseInfo = getContestPhaseInfo(contestCfg);
    if (currentUser.role !== 'teacher' && !phaseInfo.canEnter) {
      setLeaderboardExamId(matched.id);
      handleNavigate('leaderboard');
      return;
    }
    window.location.hash = '#exams';
    handleStartExam(matched, 'exam');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser, pendingJoinRoomCode, allExamsCombined]);

  const runAiEssayJudge = useCallback(
    async (exam: Exam, attempt: ExamAttempt) => {
      const hasAnsweredEssay = attempt.results.some(
        (r) => r.questionType === 'essay' && r.isAnswered,
      );
      if (!hasAnsweredEssay) return;
      if (!geminiConfig.apiKey.trim()) {
        setShowAiSettings(true);
        return;
      }

      setIsAiJudging(true);
      setAiJudgeError('');
      try {
        const judged = await geminiAiService.autoJudgeEssays(geminiConfig, { attempt, exam });
        const updated = applyAiEssayJudging(attempt, judged);
        setStorage((prev) => storageService.updateAttempt(prev, updated));
        setLastResult((prev) =>
          prev && prev.attempt.id === updated.id ? { ...prev, attempt: updated } : prev,
        );
        if (firebaseSyncService.isConnected() && !isApplyingRemoteRef.current) {
          void firebaseSyncService.upsertSubmission(updated).then((r) => {
            if (r.ok) setLastSyncedAt(new Date().toISOString());
          });
        }
      } catch (err) {
        setAiJudgeError(
          err instanceof Error ? err.message : 'Lỗi không xác định khi chấm Tự luận bằng AI.',
        );
      } finally {
        setIsAiJudging(false);
      }
    },
    [geminiConfig],
  );

  const handleFinishExam = (params: {
    answers: AnswerMap;
    startedAt: string;
    durationSeconds: number;
    violationCount: number;
    violationLogs: ViolationEvent[];
    autoSubmittedReason: AutoSubmitReason;
  }) => {
    if (!activeSession || !currentUser) return;
    const finishedExam = activeSession.exam;
    const { attempt, wrongQuestions, correctQuestionIds } = gradeExam({
      exam: finishedExam,
      answers: params.answers,
      mode: activeSession.mode,
      startedAt: params.startedAt,
      durationSeconds: params.durationSeconds,
      student: currentUser,
      violationCount: params.violationCount,
      violationLogs: params.violationLogs,
      autoSubmittedReason: params.autoSubmittedReason,
    });
    setStorage((prev) =>
      storageService.recordAttempt(prev, currentUser.id, attempt, wrongQuestions, correctQuestionIds),
    );
    // Học sinh nộp bài chỉ ghi vào collection `submissions`, không ghi đè collection `users`
    if (firebaseSyncService.isConnected() && !isApplyingRemoteRef.current) {
      void firebaseSyncService.upsertSubmission(attempt).then((r) => {
        if (r.ok) setLastSyncedAt(new Date().toISOString());
      });
    }
    setAiJudgeError('');
    setLastResult({ exam: finishedExam, attempt });
    setActiveSession(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Nếu đề có câu Tự luận đã trả lời và đã cấu hình Gemini API Key → tự động gọi AI Judge chấm từng bước
    const hasAnsweredEssay = attempt.results.some(
      (r) => r.questionType === 'essay' && r.isAnswered,
    );
    if (hasAnsweredEssay && geminiConfig.apiKey.trim()) {
      void runAiEssayJudge(finishedExam, attempt);
    }
  };

  const handleViewAttemptDetail = (attempt: ExamAttempt) => {
    const foundExam = allExamsCombined.find((e) => e.id === attempt.examId);
    const fallbackExam: Exam = foundExam || {
      id: attempt.examId,
      title: attempt.examTitle,
      description: '',
      grade: attempt.grade,
      durationMinutes: 30,
      questions: [],
      createdAt: attempt.startedAt,
    };
    setActiveSession(null);
    setLastResult({ exam: fallbackExam, attempt });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePracticeWrongQuestions = (questions: Question[]) => {
    if (questions.length === 0) return;
    const reviewExam: Exam = {
      id: 'wrong-book-review',
      title: `Ôn lại ${questions.length} câu làm sai`,
      description: 'Phiên luyện tập đặc biệt tự tổng hợp từ Sổ tay câu sai.',
      grade: 'all',
      durationMinutes: Math.max(10, questions.length * 2),
      questions,
      createdAt: new Date().toISOString(),
    };
    handleStartExam(reviewExam, 'practice');
  };

  // Teacher-Only Handlers
  const syncExamsOnly = (next: AppStorageData) => {
    if (firebaseSyncService.isConnected() && !isApplyingRemoteRef.current) {
      void firebaseSyncService
        .pushExamsConfig(
          next.customExams,
          next.examClassAssignments,
          next.examSecurityOverrides,
          next.examContestOverrides,
          next.questionBank,
        )
        .then((r) => {
          if (r.ok) setLastSyncedAt(new Date().toISOString());
        });
    }
  };

  const handleSaveQuestionsToBank = (incoming: Question[]) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.saveBankQuestions(prev, incoming);
      syncExamsOnly(next);
      return next;
    });
  };

  const handleDeleteBankQuestion = (questionId: string) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.deleteBankQuestion(prev, questionId);
      syncExamsOnly(next);
      return next;
    });
  };

  const handleSaveCustomExam = (exam: Exam) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.saveCustomExam(prev, { ...exam, createdBy: currentUser.username });
      syncExamsOnly(next);
      return next;
    });
    setEditingExam(null);
  };

  const handleSaveAndStartExam = (exam: Exam) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.saveCustomExam(prev, { ...exam, createdBy: currentUser.username });
      syncExamsOnly(next);
      return next;
    });
    setEditingExam(null);
    setActiveTab('exams');
    handleStartExam(exam, 'practice');
  };

  const handleDeleteCustomExam = (examId: string) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.deleteCustomExam(prev, examId);
      syncExamsOnly(next);
      return next;
    });
  };

  const handleEditCustomExam = (exam: Exam) => {
    if (currentUser?.role !== 'teacher') return;
    setEditingExam(exam);
    handleNavigate('builder');
  };

  const handleUpdateExamClasses = (examId: string, classes: string[]) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.setExamAssignedClasses(prev, examId, classes);
      syncExamsOnly(next);
      return next;
    });
  };

  const handleUpdateExamSecurity = (examId: string, security: ExamSecurityConfig) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.setExamSecurityConfig(prev, examId, security);
      syncExamsOnly(next);
      return next;
    });
  };

  const handleUpdateExamContest = (examId: string, contest: ExamContestConfig) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => {
      const next = storageService.setExamContestConfig(prev, examId, contest);
      syncExamsOnly(next);
      return next;
    });
  };

  const handleOpenLeaderboard = (examId: string) => {
    setLeaderboardExamId(examId);
    handleNavigate('leaderboard');
  };

  const handleCreateStudent = (input: {
    fullName: string;
    className: string;
    username: string;
    password: string;
  }) => {
    if (currentUser?.role !== 'teacher') return { ok: false, error: 'Không có quyền thực hiện.' };
    const res = storageService.createStudentAccount(storage, input);
    if (!res.ok) return { ok: false, error: res.error };
    setStorage(res.data);
    if (firebaseSyncService.isConnected()) {
      void firebaseSyncService.upsertUser(res.account).then((r) => {
        if (r.ok) setLastSyncedAt(new Date().toISOString());
      });
    }
    return { ok: true, account: res.account };
  };

  const handleUpdateStudent = (
    userId: string,
    input: { fullName: string; className: string; username: string },
  ) => {
    if (currentUser?.role !== 'teacher') return { ok: false, error: 'Không có quyền thực hiện.' };
    const res = storageService.updateStudentAccount(storage, userId, input);
    if (!res.ok) return { ok: false, error: res.error };
    setStorage(res.data);
    if (firebaseSyncService.isConnected()) {
      void firebaseSyncService.upsertUser(res.account).then((r) => {
        if (r.ok) setLastSyncedAt(new Date().toISOString());
      });
    }
    return { ok: true, account: res.account };
  };

  const handleBulkCreateStudents = (
    rows: Array<{ fullName: string; className: string; username?: string; password?: string }>,
    defaultPassword?: string,
  ) => {
    if (currentUser?.role !== 'teacher') return { created: [], skipped: [] };
    const res = storageService.bulkCreateStudents(storage, rows, defaultPassword);
    setStorage(res.data);
    if (firebaseSyncService.isConnected() && res.created.length > 0) {
      void firebaseSyncService.upsertUsersBulk(res.created).then((r) => {
        if (r.ok) setLastSyncedAt(new Date().toISOString());
      });
    }
    return { created: res.created, skipped: res.skipped };
  };

  const handleSaveGradedAttempt = (updated: ExamAttempt) => {
    if (currentUser?.role !== 'teacher') return;
    setStorage((prev) => storageService.updateAttempt(prev, updated));
    if (firebaseSyncService.isConnected() && !isApplyingRemoteRef.current) {
      void firebaseSyncService.upsertSubmission(updated).then((r) => {
        if (r.ok) setLastSyncedAt(new Date().toISOString());
      });
    }
  };

  const handleExportBackup = () => {
    const json = storageService.exportBackupJson(storage);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vat-li-thpt-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (jsonText: string) => {
    const res = storageService.importBackupJson(jsonText);
    if (res.ok) {
      setStorage(res.data);
      if (firebaseSyncService.isConnected()) {
        void firebaseSyncService.pushSharedData(storageService.extractSharedData(res.data));
      }
      return { ok: true };
    }
    return { ok: false, error: res.error };
  };

  const handleResetAll = () => {
    const fresh = storageService.resetAll();
    // Keep teacher signed in smoothly
    const teacher = fresh.accounts.find((a) => a.role === 'teacher');
    const kept = teacher ? { ...fresh, currentUserId: teacher.id } : fresh;
    storageService.save(kept);
    setStorage(kept);
    if (firebaseSyncService.isConnected()) {
      void firebaseSyncService.pushSharedData(storageService.extractSharedData(kept));
    }
  };

  // ===================== ONLINE JUDGE PROBLEMSET HANDLERS =====================
  const pushSharedSnapshot = (nextData: AppStorageData) => {
    if (firebaseSyncService.isConnected()) {
      void firebaseSyncService.pushSharedData(storageService.extractSharedData(nextData));
    }
  };

  const handleSubmitProblem = (submission: ProblemSubmission) => {
    setStorage((prev) => {
      const next = storageService.addProblemSubmission(prev, submission);
      pushSharedSnapshot(next);
      return next;
    });
  };

  const handleSaveOverrideAndRejudge = (
    problemId: string,
    override: ProblemOverride,
  ): { totalRejudged: number; changedCount: number } => {
    const baseProb = PHYSICS_PROBLEMS.find((p) => p.id === problemId);
    if (!baseProb || !currentUser) return { totalRejudged: 0, changedCount: 0 };
    const effective = resolveEffectiveProblem(baseProb, override);
    const rejudgeRes = rejudgeProblemSubmissions({
      problem: effective,
      submissions: storage.problemSubmissions,
      rejudgedBy: currentUser.fullName,
    });

    setStorage((prev) => {
      const withOverride = storageService.setProblemOverride(prev, problemId, override);
      const next = storageService.replaceProblemSubmissions(
        withOverride,
        rejudgeRes.updatedById,
      );
      pushSharedSnapshot(next);
      return next;
    });

    return {
      totalRejudged: rejudgeRes.totalRejudged,
      changedCount: rejudgeRes.changedCount,
    };
  };

  const handleRejudgeProblemOnly = (
    problemId: string,
  ): { totalRejudged: number; changedCount: number } => {
    const baseProb = PHYSICS_PROBLEMS.find((p) => p.id === problemId);
    if (!baseProb || !currentUser) return { totalRejudged: 0, changedCount: 0 };
    const effective = resolveEffectiveProblem(baseProb, storage.problemOverrides[problemId]);
    const rejudgeRes = rejudgeProblemSubmissions({
      problem: effective,
      submissions: storage.problemSubmissions,
      rejudgedBy: currentUser.fullName,
    });

    setStorage((prev) => {
      const next = storageService.replaceProblemSubmissions(prev, rejudgeRes.updatedById);
      pushSharedSnapshot(next);
      return next;
    });

    return {
      totalRejudged: rejudgeRes.totalRejudged,
      changedCount: rejudgeRes.changedCount,
    };
  };

  const handleCreateProblemReport = (report: ProblemReport) => {
    setStorage((prev) => {
      const next = storageService.addProblemReport(prev, report);
      pushSharedSnapshot(next);
      return next;
    });
  };

  const handleResolveProblemReport = (reportId: string, teacherNote: string) => {
    setStorage((prev) => {
      const next = storageService.resolveProblemReport(prev, reportId, teacherNote);
      pushSharedSnapshot(next);
      return next;
    });
  };

  const openReportsCount = useMemo(
    () => storage.problemReports.filter((r) => r.status === 'open').length,
    [storage.problemReports],
  );

  // Unauthenticated -> Show Login Gate
  if (!currentUser) {
    return (
      <LoginView
        onLogin={handleLogin}
        theme={storage.theme}
        onToggleTheme={handleToggleTheme}
        syncState={syncState}
        pendingRoomCode={pendingJoinRoomCode}
      />
    );
  }

  const isTeacher = currentUser.role === 'teacher';

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      <Navbar
        currentUser={currentUser}
        activeTab={activeTab}
        onTabChange={handleNavigate}
        theme={storage.theme}
        onToggleTheme={handleToggleTheme}
        wrongCount={pendingWrongCount}
        pendingGradingCount={pendingGradingCount}
        openReportsCount={openReportsCount}
        syncState={syncState}
        onOpenChangePassword={() => setShowChangePassword(true)}
        onLogout={handleLogout}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-24 md:pb-12">
        <Suspense
          fallback={
            <div className="flex items-center justify-center py-20 text-sm font-bold text-slate-500 dark:text-slate-400">
              Đang tải phân hệ Vật lí...
            </div>
          }
        >
        {activeSession ? (
          <ErrorBoundary
            scopeLabel="Phòng thi trực tuyến"
            resetKey={`${activeSession.exam.id}_${activeSession.mode}`}
            draftContext={{ studentId: currentUser.id, examId: activeSession.exam.id }}
            onBackToExams={() => {
              setActiveSession(null);
              handleNavigate('exams');
            }}
          >
            <ExamRunnerView
              exam={activeSession.exam}
              mode={activeSession.mode}
              currentUser={currentUser}
              security={resolveExamSecurity(activeSession.exam, storage.examSecurityOverrides)}
              initialDraft={activeSession.initialDraft}
              onFinish={handleFinishExam}
              onCancel={() => setActiveSession(null)}
            />
          </ErrorBoundary>
        ) : lastResult ? (
          <ExamResultView
            exam={lastResult.exam}
            attempt={lastResult.attempt}
            viewerRole={currentUser.role}
            security={resolveExamSecurity(lastResult.exam, storage.examSecurityOverrides)}
            isAiJudging={isAiJudging}
            aiJudgeError={aiJudgeError}
            onTriggerAiEssayJudge={() => void runAiEssayJudge(lastResult.exam, lastResult.attempt)}
            onOpenLeaderboard={() => handleOpenLeaderboard(lastResult.exam.id)}
            onRetry={() => handleStartExam(lastResult.exam, lastResult.attempt.mode)}
            onReviewWrong={handlePracticeWrongQuestions}
            onAskAiExplain={(req) => setPendingExplain(req)}
            onBackToHub={() => handleNavigate('exams')}
          />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <DashboardView
                currentUser={currentUser}
                storage={storage}
                personal={personal}
                lessons={ALL_LESSONS}
                syncState={syncState}
                onNavigate={handleNavigate}
                onViewAttemptDetail={handleViewAttemptDetail}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
                onResetAll={handleResetAll}
              />
            )}

            {activeTab === 'knowledge' && (
              <KnowledgeView
                lessons={ALL_LESSONS}
                bookmarkedIds={personal.bookmarkedLessonIds}
                completedIds={personal.completedLessonIds}
                geminiConfig={geminiConfig}
                onOpenAiSettings={() => setShowAiSettings(true)}
                onToggleBookmark={(lid) =>
                  setStorage((prev) => storageService.toggleBookmark(prev, currentUser.id, lid))
                }
                onToggleCompleted={(lid) =>
                  setStorage((prev) =>
                    storageService.toggleCompletedLesson(prev, currentUser.id, lid),
                  )
                }
                onGoToExams={() => handleNavigate('problemset')}
                onOpenLab={(labId) => {
                  setOpenLabId(labId);
                  handleNavigate('lab');
                }}
                problems={PHYSICS_PROBLEMS}
                problemSubmissions={storage.problemSubmissions}
                wrongBook={personal.wrongBook}
                currentUserId={currentUser.id}
              />
            )}

            {activeTab === 'lab' && (
              <VirtualLabView
                initialLabId={openLabId}
                onClearInitialLab={() => setOpenLabId(null)}
              />
            )}

            {activeTab === 'problemset' && (
              <ProblemsetView
                currentUser={currentUser}
                problems={PHYSICS_PROBLEMS}
                submissions={storage.problemSubmissions}
                problemOverrides={storage.problemOverrides}
                problemReports={storage.problemReports}
                initialProblemId={openProblemId}
                onClearInitialProblem={() => setOpenProblemId(null)}
                onSubmitProblem={handleSubmitProblem}
                onSaveOverrideAndRejudge={handleSaveOverrideAndRejudge}
                onRejudgeProblemOnly={handleRejudgeProblemOnly}
                onCreateReport={handleCreateProblemReport}
                onGoToStatus={() => handleNavigate('status')}
              />
            )}

            {activeTab === 'arena' && (
              <ArenaView
                currentUser={currentUser}
                problems={PHYSICS_PROBLEMS.map((p) =>
                  resolveEffectiveProblem(p, storage.problemOverrides[p.id]),
                )}
                submissions={storage.problemSubmissions}
                syncState={syncState}
              />
            )}

            {activeTab === 'status' && (
              <StatusView
                currentUser={currentUser}
                problems={PHYSICS_PROBLEMS.map((p) =>
                  resolveEffectiveProblem(p, storage.problemOverrides[p.id]),
                )}
                submissions={storage.problemSubmissions}
                reports={storage.problemReports}
                onOpenProblem={(pid) => {
                  setOpenProblemId(pid);
                  handleNavigate('problemset');
                }}
                onRejudgeProblem={handleRejudgeProblemOnly}
                onResolveReport={handleResolveProblemReport}
              />
            )}

            {activeTab === 'exams' && (
              <ExamHubView
                currentUser={currentUser}
                sampleExams={SAMPLE_EXAMS}
                customExams={storage.customExams}
                examClassAssignments={storage.examClassAssignments}
                examSecurityOverrides={storage.examSecurityOverrides}
                examContestOverrides={storage.examContestOverrides}
                studentDrafts={studentDrafts}
                availableClasses={availableClasses}
                attempts={storage.attempts}
                onStartExam={handleStartExam}
                onOpenLeaderboard={handleOpenLeaderboard}
                onEditCustomExam={handleEditCustomExam}
                onDeleteCustomExam={handleDeleteCustomExam}
                onUpdateExamClasses={handleUpdateExamClasses}
                onUpdateExamSecurity={handleUpdateExamSecurity}
                onUpdateExamContest={handleUpdateExamContest}
                onGoToBuilder={() => {
                  setEditingExam(null);
                  handleNavigate('builder');
                }}
              />
            )}

            {activeTab === 'leaderboard' && (
              <LeaderboardView
                currentUser={currentUser}
                allExams={allExamsCombined}
                examClassAssignments={storage.examClassAssignments}
                examContestOverrides={storage.examContestOverrides}
                attempts={storage.attempts}
                problemSubmissions={storage.problemSubmissions}
                initialExamId={leaderboardExamId}
                syncState={syncState}
              />
            )}

            {/* Student-only WrongBook */}
            {!isTeacher && activeTab === 'wrongbook' && (
              <WrongBookView
                entries={personal.wrongBook}
                onPracticeWrong={handlePracticeWrongQuestions}
                onAskAiExplain={(req) => setPendingExplain(req)}
                onToggleMastered={(qid) =>
                  setStorage((prev) =>
                    storageService.toggleWrongMastered(prev, currentUser.id, qid),
                  )
                }
                onRemoveEntry={(qid) =>
                  setStorage((prev) =>
                    storageService.removeWrongQuestion(prev, currentUser.id, qid),
                  )
                }
              />
            )}

            {/* Teacher-only Views (Strictly blocked for Students) */}
            {isTeacher && activeTab === 'builder' && (
              <ExamBuilderView
                editingExam={editingExam}
                allExams={allExamsCombined}
                teacherQuestionBank={storage.questionBank}
                availableClasses={availableClasses}
                geminiConfig={geminiConfig}
                onOpenAiSettings={() => setShowAiSettings(true)}
                onSaveExam={handleSaveCustomExam}
                onSaveAndStart={handleSaveAndStartExam}
                onClearEditing={() => setEditingExam(null)}
                onSaveQuestionsToBank={handleSaveQuestionsToBank}
                onDeleteBankQuestion={handleDeleteBankQuestion}
              />
            )}

            {isTeacher && activeTab === 'grading' && (
              <GradingView
                attempts={storage.attempts}
                allExams={allExamsCombined}
                problemSubmissions={storage.problemSubmissions}
                currentTeacher={currentUser}
                geminiConfig={geminiConfig}
                onOpenAiSettings={() => setShowAiSettings(true)}
                onSaveGradedAttempt={handleSaveGradedAttempt}
              />
            )}

            {isTeacher && activeTab === 'students' && (
              <StudentManagerView
                accounts={storage.accounts}
                attemptCountByStudent={attemptCountByStudent}
                problems={PHYSICS_PROBLEMS}
                problemSubmissions={storage.problemSubmissions}
                onCreateStudent={handleCreateStudent}
                onUpdateStudent={handleUpdateStudent}
                onBulkCreateStudents={handleBulkCreateStudents}
                onToggleLock={(uid) => {
                  const res = storageService.toggleLockStudent(storage, uid);
                  setStorage(res.data);
                  if (res.account && firebaseSyncService.isConnected()) {
                    void firebaseSyncService.upsertUser(res.account).then((r) => {
                      if (r.ok) setLastSyncedAt(new Date().toISOString());
                    });
                  }
                }}
                onResetPassword={(uid, pwd) => {
                  const res = storageService.resetStudentPassword(storage, uid, pwd);
                  setStorage(res.data);
                  if (res.account && firebaseSyncService.isConnected()) {
                    void firebaseSyncService.upsertUser(res.account).then((r) => {
                      if (r.ok) setLastSyncedAt(new Date().toISOString());
                    });
                  }
                }}
                onDeleteStudent={(uid, deleteRelated) => {
                  const res = storageService.deleteStudentAccount(storage, uid, deleteRelated);
                  setStorage(res.data);
                  if (firebaseSyncService.isConnected()) {
                    void firebaseSyncService.deleteUser(uid, res.removedAttemptIds).then((r) => {
                      if (r.ok) setLastSyncedAt(new Date().toISOString());
                    });
                  }
                }}
              />
            )}

            {isTeacher && activeTab === 'sync' && (
              <SyncSettingsView
                geminiConfig={geminiConfig}
                onSaveGeminiConfig={(cfg) => setGeminiConfig(geminiConfigStorage.save(cfg))}
                onClearGeminiConfig={() => setGeminiConfig(geminiConfigStorage.clear())}
                syncState={syncState}
                syncError={syncError}
                savedConfig={savedFirebaseConfig}
                lastSyncedAt={lastSyncedAt}
                onConnectFirebase={(cfg) => connectToFirebase(cfg, storage)}
                onRestoreDefaultFirebase={() => {
                  const defCfg = firebaseSyncService.restoreDefaultConfig();
                  return connectToFirebase(defCfg, storage);
                }}
                onPushToCloud={async () => {
                  const res = await firebaseSyncService.pushSharedData(
                    storageService.extractSharedData(storage),
                  );
                  if (res.ok) setLastSyncedAt(new Date().toISOString());
                  return res;
                }}
                onPullFromCloud={async () => {
                  const res = await firebaseSyncService.pullSharedData();
                  if (!res.ok) return { ok: false, error: res.error };
                  if (res.data) {
                    setStorage((prev) => storageService.mergeSharedData(prev, res.data!));
                    setLastSyncedAt(res.data.updatedAt || new Date().toISOString());
                  }
                  return { ok: true };
                }}
                onDisconnectFirebase={async () => {
                  await firebaseSyncService.disconnect();
                  firebaseSyncService.clearConfig();
                  setSavedFirebaseConfig(null);
                  setSyncState('local');
                  setSyncError('');
                }}
              />
            )}
          </>
        )}
        </Suspense>
      </main>

      <footer className="hidden md:block border-t border-slate-200/80 dark:border-slate-800/80 py-5 text-center text-xs text-slate-500 dark:text-slate-400">
        Vật lí THPT · Hệ thống Giáo viên – Học sinh chuẩn GDPT mới · Hiển thị công thức bằng KaTeX &amp; Trợ lý AI Gemini
      </footer>

      {/* Ẩn Gia sư AI trong lúc đang thi để chống gian lận */}
      {activeSession?.mode !== 'exam' && (
        <AiTutorWidget
          currentUser={currentUser}
          geminiConfig={geminiConfig}
          pendingExplain={pendingExplain}
          onConsumeExplain={() => setPendingExplain(null)}
          onOpenAiSettings={() => setShowAiSettings(true)}
        />
      )}

      {showAiSettings && (
        <AiSettingsModal
          config={geminiConfig}
          onSave={(cfg) => setGeminiConfig(geminiConfigStorage.save(cfg))}
          onClear={() => setGeminiConfig(geminiConfigStorage.clear())}
          onClose={() => setShowAiSettings(false)}
        />
      )}

      {showChangePassword && (
        <ChangePasswordModal
          username={currentUser.username}
          onClose={() => setShowChangePassword(false)}
          onChangePassword={handleChangePassword}
        />
      )}
    </div>
  );
};

export default App;
