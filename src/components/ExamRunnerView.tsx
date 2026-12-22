import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Cloud,
  Eye,
  Flag,
  ImagePlus,
  Loader2,
  Maximize2,
  PenLine,
  Save,
  Send,
  ShieldAlert,
  ShieldCheck,
  Shuffle,
  Trash2,
  UserCheck,
  XCircle,
} from 'lucide-react';
import type {
  AnswerMap,
  AutoSubmitReason,
  Exam,
  ExamDraft,
  ExamMode,
  ExamSecurityConfig,
  Question,
  TrueFalseAnswer,
  UserAccount,
  UserAnswer,
  ViolationEvent,
  ViolationType,
} from '../types';
import { firebaseSyncService } from '../services/firebaseSync';
import { examDraftStorage, makeDraftKey, sanitizeExamDraft } from '../services/storage';
import {
  buildRandomizedExamQuestions,
  type RandomizedQuestionEntry,
} from '../utils/examRandomizer';
import {
  evaluateQuestion,
  formatDuration,
  getQuestionRawWeight,
  isQuestionAnswered,
} from '../utils/scoring';
import {
  compressImageUnder500KB,
  parseEssayAnswerPayload,
  serializeEssayAnswerPayload,
} from '../utils/visionUtils';
import { MathRenderer } from './MathRenderer';
import { InExamWorkspaceTools } from './InExamWorkspaceTools';
import {
  insertPhysicsSnippetIntoText,
  PhysicsMathToolbar,
  type PhysicsSymbolItem,
} from './PhysicsMathToolbar';
import { QuestionTagsBadge } from './QuestionTagsBadge';

interface ExamRunnerViewProps {
  exam: Exam;
  mode: ExamMode;
  currentUser: UserAccount;
  security: ExamSecurityConfig;
  initialDraft: ExamDraft | null;
  onFinish: (params: {
    answers: AnswerMap;
    startedAt: string;
    durationSeconds: number;
    violationCount: number;
    violationLogs: ViolationEvent[];
    autoSubmittedReason: AutoSubmitReason;
  }) => void;
  onCancel: () => void;
}

const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  single_choice: 'Phần I · Trắc nghiệm 4 lựa chọn',
  true_false: 'Phần II · Trắc nghiệm Đúng/Sai',
  short_answer: 'Phần III · Trả lời ngắn',
  essay: 'Phần IV · Tự luận (Giáo viên chấm)',
};

interface ActiveExamSessionProps extends ExamRunnerViewProps {
  isStrictExam: boolean;
  maxViolations: number;
  safeStudentId: string;
  safeStudentSeed: string;
  safeDurationMinutes: number;
  draftKey: string;
  safeInitialDraft: ExamDraft | null;
  randomizedEntries: RandomizedQuestionEntry[];
  initialGraceUntil: number;
}

/**
 * Component chính của Phòng thi đang hoạt động — chỉ mount khi thí sinh đã vượt qua màn hình chờ
 * Toàn màn hình (hoặc ngay lập tức nếu là chế độ Luyện tập / Thi không nghiêm ngặt).
 * 100% React Hooks được khai báo cố định trên cùng thân component, trước mọi câu lệnh return.
 */
const ActiveExamSession: React.FC<ActiveExamSessionProps> = ({
  exam,
  mode,
  currentUser,
  security,
  onFinish,
  onCancel,
  isStrictExam,
  maxViolations,
  safeStudentId,
  safeStudentSeed,
  safeDurationMinutes,
  draftKey,
  safeInitialDraft,
  randomizedEntries,
  initialGraceUntil,
}) => {
  // Wall-clock deadline restored from draft (NEVER resets on F5!)
  const startedAtRef = useRef<string>(
    safeInitialDraft?.startedAt || new Date().toISOString(),
  );
  const deadlineMsRef = useRef<number>(
    (() => {
      if (safeInitialDraft?.deadlineAt) {
        const parsed = new Date(safeInitialDraft.deadlineAt).getTime();
        if (Number.isFinite(parsed)) return parsed;
      }
      const startMs = new Date(startedAtRef.current).getTime();
      return (Number.isFinite(startMs) ? startMs : Date.now()) + safeDurationMinutes * 60 * 1000;
    })(),
  );

  const [currentIndex, setCurrentIndex] = useState<number>(() => {
    const idx = safeInitialDraft?.currentIndex ?? 0;
    return Math.max(0, Math.min(idx, Math.max(0, randomizedEntries.length - 1)));
  });
  const [answers, setAnswers] = useState<AnswerMap>(() => safeInitialDraft?.answers || {});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>(
    () => safeInitialDraft?.flaggedIds || {},
  );
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [violationCount, setViolationCount] = useState<number>(
    () => safeInitialDraft?.violationCount ?? 0,
  );
  const [violationLogs, setViolationLogs] = useState<ViolationEvent[]>(
    () => safeInitialDraft?.violationLogs || [],
  );
  const [lastViolationBanner, setLastViolationBanner] = useState<string>('');
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [showSubmitModal, setShowSubmitModal] = useState<boolean>(false);
  const [lastSavedTime, setLastSavedTime] = useState<string>(() => {
    if (!safeInitialDraft?.updatedAt) return '';
    const d = new Date(safeInitialDraft.updatedAt);
    return Number.isFinite(d.getTime()) ? d.toLocaleTimeString('vi-VN') : '';
  });
  const [cloudDraftSynced, setCloudDraftSynced] = useState<boolean>(false);

  // Essay editor hooks (luôn nằm trên cùng thân ActiveExamSession)
  const essayTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const [essayImageBusy, setEssayImageBusy] = useState(false);
  const [essayImageMeta, setEssayImageMeta] = useState<Record<string, number>>({});

  // Lifecycle & fullscreen transition grace refs
  const mountedRef = useRef<boolean>(true);
  const fullscreenGraceUntilRef = useRef<number>(initialGraceUntil);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const [isFullscreen, setIsFullscreen] = useState<boolean>(() =>
    typeof document !== 'undefined' ? Boolean(document.fullscreenElement) : false,
  );

  const computeRemaining = useCallback(() => {
    return Math.max(0, Math.floor((deadlineMsRef.current - Date.now()) / 1000));
  }, []);

  const computeElapsed = useCallback(() => {
    return Math.max(1, Math.floor((Date.now() - new Date(startedAtRef.current).getTime()) / 1000));
  }, []);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => computeRemaining());
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(() => computeElapsed());

  // Refs to always access latest state inside timers/event listeners without stale closures
  const finishedRef = useRef<boolean>(false);
  const answersRef = useRef<AnswerMap>(answers);
  answersRef.current = answers;
  const flaggedRef = useRef<Record<string, boolean>>(flaggedIds);
  flaggedRef.current = flaggedIds;
  const indexRef = useRef<number>(currentIndex);
  indexRef.current = currentIndex;
  const violationCountRef = useRef<number>(violationCount);
  violationCountRef.current = violationCount;
  const violationLogsRef = useRef<ViolationEvent[]>(violationLogs);
  violationLogsRef.current = violationLogs;
  const lastViolationEpochRef = useRef<number>(0);
  const cloudSyncTimeoutRef = useRef<number | null>(null);

  const buildCurrentDraft = useCallback((): ExamDraft => {
    return {
      draftKey,
      examId: exam.id,
      studentId: safeStudentId,
      studentUsername: safeStudentSeed,
      mode,
      startedAt: startedAtRef.current,
      deadlineAt: new Date(deadlineMsRef.current).toISOString(),
      answers: answersRef.current,
      flaggedIds: flaggedRef.current,
      currentIndex: indexRef.current,
      violationCount: violationCountRef.current,
      violationLogs: violationLogsRef.current,
      updatedAt: new Date().toISOString(),
    };
  }, [draftKey, exam.id, safeStudentId, safeStudentSeed, mode]);

  const persistDraftNow = useCallback(
    (immediateCloud = false) => {
      if (finishedRef.current) return;
      try {
        const draft = buildCurrentDraft();
        examDraftStorage.saveDraft(draft);
        if (mountedRef.current) {
          setLastSavedTime(new Date(draft.updatedAt).toLocaleTimeString('vi-VN'));
        }

        if (firebaseSyncService.isConnected()) {
          if (cloudSyncTimeoutRef.current) {
            window.clearTimeout(cloudSyncTimeoutRef.current);
          }
          const pushFn = () => {
            void firebaseSyncService
              .upsertExamDraft(draft)
              .then((r) => {
                if (r.ok && mountedRef.current) setCloudDraftSynced(true);
              })
              .catch(() => {});
          };
          if (immediateCloud) {
            pushFn();
          } else {
            cloudSyncTimeoutRef.current = window.setTimeout(pushFn, 1200);
          }
        }
      } catch (err) {
        console.warn('Bỏ qua lỗi lưu nháp tạm:', err);
      }
    },
    [buildCurrentDraft],
  );

  // Sync draft immediately on first mount so F5 right away preserves deadlineAt
  useEffect(() => {
    try {
      examDraftStorage.setActiveSession({
        studentId: safeStudentId,
        examId: exam.id,
        mode,
      });
      persistDraftNow(true);
    } catch {
      // Ignore storage failures
    }
    return () => {
      if (cloudSyncTimeoutRef.current) {
        window.clearTimeout(cloudSyncTimeoutRef.current);
      }
    };
  }, [safeStudentId, exam.id, mode, persistDraftNow]);

  // Also pull newer cloud draft on mount (handles switching device / reconnecting after offline)
  useEffect(() => {
    if (!firebaseSyncService.isConnected()) return;
    let cancelled = false;
    void firebaseSyncService
      .fetchExamDraft(draftKey)
      .then((rawRemote) => {
        if (cancelled || !rawRemote || finishedRef.current || !mountedRef.current) return;
        try {
          const remote = sanitizeExamDraft(rawRemote);
          if (!remote) return;
          const localUpdated = safeInitialDraft?.updatedAt
            ? new Date(safeInitialDraft.updatedAt).getTime()
            : 0;
          const remoteUpdated = new Date(remote.updatedAt).getTime();
          if (Number.isFinite(remoteUpdated) && remoteUpdated > localUpdated) {
            setAnswers(remote.answers || {});
            setFlaggedIds(remote.flaggedIds || {});
            setViolationCount((prev) => Math.max(prev, remote.violationCount || 0));
            if (Array.isArray(remote.violationLogs) && remote.violationLogs.length > 0) {
              setViolationLogs(remote.violationLogs);
            }
            // Keep earliest deadline so clock cannot be extended
            const remoteDeadline = new Date(remote.deadlineAt).getTime();
            if (Number.isFinite(remoteDeadline) && remoteDeadline < deadlineMsRef.current) {
              deadlineMsRef.current = remoteDeadline;
              startedAtRef.current = remote.startedAt;
            }
          }
        } catch (err) {
          console.warn('Bỏ qua bản nháp Cloud không hợp lệ:', err);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [draftKey, safeInitialDraft?.updatedAt]);

  const executeSubmit = useCallback(
    (reason: AutoSubmitReason) => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      setIsLocked(true);
      setShowSubmitModal(false);

      // Exit fullscreen gracefully if active
      try {
        if (typeof document !== 'undefined' && document.fullscreenElement) {
          void document.exitFullscreen().catch(() => {});
        }
      } catch {
        // Ignore
      }

      examDraftStorage.clearDraft(safeStudentId, exam.id);
      examDraftStorage.clearActiveSession();
      if (firebaseSyncService.isConnected()) {
        void firebaseSyncService.deleteExamDraft(draftKey).catch(() => {});
      }

      const durationSeconds =
        reason === 'time_up'
          ? Math.max(1, safeDurationMinutes * 60)
          : computeElapsed();

      onFinish({
        answers: answersRef.current,
        startedAt: startedAtRef.current,
        durationSeconds,
        violationCount: violationCountRef.current,
        violationLogs: violationLogsRef.current,
        autoSubmittedReason: reason,
      });
    },
    [safeStudentId, exam.id, safeDurationMinutes, draftKey, computeElapsed, onFinish],
  );

  // Wall-clock 1-second timer + Auto-Submit at 00:00
  useEffect(() => {
    const tick = () => {
      if (finishedRef.current) return;
      if (mode === 'exam') {
        const rem = computeRemaining();
        setRemainingSeconds(rem);
        if (rem <= 0) {
          executeSubmit('time_up');
        }
      } else {
        setElapsedSeconds(computeElapsed());
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [mode, computeRemaining, computeElapsed, executeSubmit]);

  // Violation recorder with 1.5s debounce + 2s grace period right after entering Fullscreen
  const recordViolation = useCallback(
    (type: ViolationType, message: string) => {
      if (finishedRef.current || mode !== 'exam') return;
      const now = Date.now();
      if (
        (type === 'window_blur' || type === 'exit_fullscreen' || type === 'tab_switch') &&
        now < fullscreenGraceUntilRef.current
      ) {
        return;
      }
      if (now - lastViolationEpochRef.current < 1500) return;
      lastViolationEpochRef.current = now;

      const event: ViolationEvent = {
        id: `vio_${now}_${Math.random().toString(36).slice(2, 5)}`,
        type,
        message,
        timestamp: new Date(now).toISOString(),
      };

      const nextCount = violationCountRef.current + 1;
      const nextLogs = [...violationLogsRef.current, event];
      violationCountRef.current = nextCount;
      violationLogsRef.current = nextLogs;
      setViolationCount(nextCount);
      setViolationLogs(nextLogs);
      setLastViolationBanner(
        `CẢNH BÁO VI PHẠM (${nextCount}/${maxViolations}): ${message}!`,
      );

      persistDraftNow(true);

      if (isStrictExam && nextCount >= maxViolations) {
        setIsLocked(true);
        window.setTimeout(() => {
          executeSubmit('max_violations');
        }, 900);
      }
    },
    [mode, maxViolations, isStrictExam, persistDraftNow, executeSubmit],
  );

  // Anti-Cheating Event Listeners (active in Exam mode)
  useEffect(() => {
    if (mode !== 'exam') return;

    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordViolation('tab_switch', 'Chuyển sang tab khác hoặc thu nhỏ trình duyệt');
      }
    };

    const handleWindowBlur = () => {
      recordViolation('window_blur', 'Rời khỏi cửa sổ phòng thi (mất tiêu điểm)');
    };

    const handleFullscreenChange = () => {
      const fs = Boolean(document.fullscreenElement);
      setIsFullscreen(fs);
      if (isStrictExam && !fs && !finishedRef.current) {
        recordViolation('exit_fullscreen', 'Thoát chế độ Toàn màn hình khi đang thi');
      }
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      recordViolation('context_menu', 'Bấm chuột phải trong phòng thi');
    };

    const handleCopyCutPaste = (e: ClipboardEvent) => {
      e.preventDefault();
      const label =
        e.type === 'paste'
          ? 'Thao tác dán (Paste) không được phép trong phòng thi'
          : 'Thao tác sao chép (Copy/Cut) đề thi không được phép';
      recordViolation('copy_paste', label);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Block Ctrl+C, Ctrl+V, Ctrl+X, Ctrl+U, Ctrl+P, Ctrl+S shortcuts
      if (
        (e.ctrlKey || e.metaKey) &&
        ['c', 'v', 'x', 'u', 'p', 's'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        recordViolation('copy_paste', `Sử dụng phím tắt bị cấm (Ctrl+${e.key.toUpperCase()})`);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('copy', handleCopyCutPaste);
    document.addEventListener('cut', handleCopyCutPaste);
    document.addEventListener('paste', handleCopyCutPaste);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('copy', handleCopyCutPaste);
      document.removeEventListener('cut', handleCopyCutPaste);
      document.removeEventListener('paste', handleCopyCutPaste);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mode, isStrictExam, recordViolation]);

  const answeredCount = useMemo(
    () =>
      randomizedEntries.filter((entry) =>
        isQuestionAnswered(entry.question, answers[entry.question.id]),
      ).length,
    [randomizedEntries, answers],
  );

  const flaggedCount = useMemo(
    () => Object.values(flaggedIds).filter(Boolean).length,
    [flaggedIds],
  );

  const totalRawWeight = useMemo(
    () =>
      (Array.isArray(exam?.questions) ? exam.questions : []).reduce(
        (acc, q) => acc + getQuestionRawWeight(q),
        0,
      ),
    [exam?.questions],
  );

  const enterFullscreenAndStart = () => {
    fullscreenGraceUntilRef.current = Date.now() + 2000;
    try {
      const rootEl = typeof document !== 'undefined' ? document.documentElement : null;
      if (
        mountedRef.current &&
        rootEl &&
        !document.fullscreenElement &&
        typeof rootEl.requestFullscreen === 'function'
      ) {
        const maybePromise = rootEl.requestFullscreen();
        if (maybePromise && typeof maybePromise.then === 'function') {
          void maybePromise
            .then(() => {
              if (mountedRef.current) {
                fullscreenGraceUntilRef.current = Date.now() + 2000;
                setIsFullscreen(true);
              }
            })
            .catch(() => {});
        }
      }
    } catch {
      // Ignore fullscreen API errors
    }
  };

  const currentEntry = randomizedEntries[currentIndex] || randomizedEntries[0];
  const currentQuestion = currentEntry.question;

  const setAnswer = (questionId: string, value: UserAnswer) => {
    if (isLocked) return;
    setAnswers((prev) => {
      const next = { ...prev, [questionId]: value };
      answersRef.current = next;
      return next;
    });
    // Auto-save ngay sau mỗi lần chọn / nhập
    window.setTimeout(() => persistDraftNow(false), 0);
  };

  const toggleFlag = (questionId: string) => {
    if (isLocked) return;
    setFlaggedIds((prev) => {
      const next = { ...prev, [questionId]: !prev[questionId] };
      flaggedRef.current = next;
      return next;
    });
    window.setTimeout(() => persistDraftNow(false), 0);
  };

  const goToIndex = (nextIdx: number) => {
    const safe = Math.max(0, Math.min(randomizedEntries.length - 1, nextIdx));
    setCurrentIndex(safe);
    indexRef.current = safe;
    window.setTimeout(() => persistDraftNow(false), 0);
  };

  const handleExitExam = () => {
    if (
      window.confirm(
        'Bạn muốn tạm thoát khỏi phòng thi? Đáp án nháp và thời gian đếm ngược vẫn tiếp tục lưu để bạn quay lại làm tiếp.',
      )
    ) {
      persistDraftNow(true);
      examDraftStorage.clearActiveSession();
      if (typeof document !== 'undefined' && document.fullscreenElement) {
        void document.exitFullscreen().catch(() => {});
      }
      onCancel();
    }
  };

  const isRevealed = mode === 'practice' && Boolean(revealedIds[currentQuestion.id]);
  const liveEval = isRevealed
    ? evaluateQuestion(
        currentQuestion,
        answers[currentQuestion.id],
        totalRawWeight > 0 ? (getQuestionRawWeight(currentQuestion) * 10) / totalRawWeight : 1,
      )
    : null;

  // Red warning when under 5 minutes (< 300s)
  const isUnderFiveMinutes = mode === 'exam' && remainingSeconds < 300;
  const parsedCurrentEssay =
    currentQuestion.type === 'essay'
      ? parseEssayAnswerPayload(answers[currentQuestion.id])
      : { text: '' };
  const currentEssayValue = parsedCurrentEssay.text;
  const currentEssayImage = parsedCurrentEssay.imageDataUrl;

  const setEssayAnswerParts = (nextText: string, nextImage?: string) => {
    setAnswer(currentQuestion.id, serializeEssayAnswerPayload(nextText, nextImage));
  };

  const handleUploadEssayPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setEssayImageBusy(true);
    try {
      const compressed = await compressImageUnder500KB(file, 480 * 1024, 1400);
      setEssayAnswerParts(currentEssayValue, compressed.dataUrl);
      setEssayImageMeta((prev) => ({ ...prev, [currentQuestion.id]: compressed.sizeKB }));
    } catch {
      // ignore invalid image
    } finally {
      setEssayImageBusy(false);
    }
  };

  const handleInsertEssaySymbol = (item: PhysicsSymbolItem) => {
    const el = essayTextareaRef.current;
    const { nextValue, nextCursorPos } = insertPhysicsSnippetIntoText(
      currentEssayValue,
      item,
      el?.selectionStart,
      el?.selectionEnd,
    );
    setEssayAnswerParts(nextValue, currentEssayImage);
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(nextCursorPos, nextCursorPos);
      }
    });
  };

  return (
    <div className={`space-y-4 ${mode === 'exam' ? 'select-none' : ''}`}>
      {/* STICKY ONLINE JUDGE HEADER */}
      <div className="sticky top-16 md:top-16 z-30 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-3.5 sm:p-4 shadow-md space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Exam Title + Candidate Info */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={handleExitExam}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer shrink-0"
              title="Tạm thoát phòng thi"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    mode === 'exam'
                      ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                      : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                  }`}
                >
                  {mode === 'exam'
                    ? isStrictExam
                      ? 'Phòng thi nghiêm ngặt'
                      : 'Phòng thi bấm giờ'
                    : 'Chế độ Luyện tập'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
                  <UserCheck className="w-3 h-3" />
                  Thí sinh: <strong className="font-mono">@{currentUser.username}</strong>
                </span>
                {mode === 'exam' && (security.shuffleQuestions || security.shuffleOptions) && (
                  <span
                    className="hidden sm:inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                    title="Thứ tự câu hỏi / phương án được xáo trộn theo mã thí sinh"
                  >
                    <Shuffle className="w-3 h-3" /> Đề mã hóa riêng
                  </span>
                )}
              </div>
              <h1 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white truncate mt-0.5">
                {exam.title}
              </h1>
            </div>
          </div>

          {/* Timer + Violations + Auto-save + Submit */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Violation Counter (Exam Mode) */}
            {mode === 'exam' && (
              <div
                className={`inline-flex items-center gap-1.5 px-2.5 py-2 rounded-xl text-xs font-bold border ${
                  violationCount > 0
                    ? 'bg-rose-50 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-500/40'
                    : 'bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                }`}
                title="Số lần vi phạm quy chế phòng thi"
              >
                {violationCount > 0 ? (
                  <ShieldAlert className="w-4 h-4" />
                ) : (
                  <ShieldCheck className="w-4 h-4" />
                )}
                <span>
                  Vi phạm: {violationCount}/{maxViolations}
                </span>
              </div>
            )}

            {/* Countdown Clock (Red pulsing when < 5 minutes) */}
            <div
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-sm sm:text-base font-extrabold border ${
                isUnderFiveMinutes
                  ? 'bg-rose-600 text-white border-rose-700 shadow-md shadow-rose-500/30 animate-pulse'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border-slate-200 dark:border-slate-700'
              }`}
              title={mode === 'exam' ? 'Thời gian còn lại' : 'Thời gian đã làm'}
            >
              <Clock className="w-4 h-4" />
              {mode === 'exam' ? formatDuration(remainingSeconds) : formatDuration(elapsedSeconds)}
            </div>

            <button
              type="button"
              disabled={isLocked}
              onClick={() => setShowSubmitModal(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Nộp bài
            </button>
          </div>
        </div>

        {/* Sub-row: Progress + Auto-save indicator + Re-enter fullscreen prompt */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              Tiến độ: <strong className="text-slate-800 dark:text-slate-200">{answeredCount}/{randomizedEntries.length}</strong> câu
            </span>
            {lastSavedTime && (
              <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-semibold">
                <Save className="w-3 h-3" />
                Lưu nháp lúc {lastSavedTime}
                {cloudDraftSynced && (
                  <Cloud className="w-3 h-3 ml-0.5" aria-label="Đã đồng bộ nháp lên Cloud" />
                )}
              </span>
            )}
          </div>

          {isStrictExam && !isFullscreen && !isLocked && (
            <button
              type="button"
              onClick={() => void enterFullscreenAndStart()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-bold cursor-pointer"
            >
              <Maximize2 className="w-3 h-3" />
              Quay lại Toàn màn hình ngay
            </button>
          )}
        </div>
      </div>

      {/* Prominent Red Anti-Cheating Warning Banner */}
      {lastViolationBanner && (
        <div className="rounded-2xl border-2 border-rose-500 bg-rose-50 dark:bg-rose-500/15 p-4 flex flex-wrap items-center justify-between gap-3 text-rose-800 dark:text-rose-200 shadow-sm">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm font-bold leading-relaxed">
              <div>{lastViolationBanner}</div>
              <div className="text-xs font-medium opacity-90 mt-0.5">
                {violationCount >= maxViolations
                  ? 'Bạn đã vượt quá số lần vi phạm cho phép — Hệ thống đang khóa bài và tự động nộp!'
                  : `Còn ${maxViolations - violationCount} lần cảnh báo trước khi hệ thống tự động thu bài. Mọi vi phạm đã được ghi nhật ký gửi Giáo viên.`}
              </div>
            </div>
          </div>
          {!isLocked && (
            <button
              type="button"
              onClick={() => setLastViolationBanner('')}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Đã hiểu
            </button>
          )}
        </div>
      )}

      {/* Locked Auto-Submitting Overlay Banner */}
      {isLocked && (
        <div className="rounded-2xl border-2 border-indigo-500 bg-indigo-50 dark:bg-indigo-500/20 p-4 text-center text-sm font-extrabold text-indigo-800 dark:text-indigo-200">
          Đã khóa toàn bộ ô nhập liệu — Hệ thống đang tự động nộp bài và chấm điểm...
        </div>
      )}

      {/* Main Content + Question Navigator Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                Câu {currentIndex + 1}/{randomizedEntries.length}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {QUESTION_TYPE_LABELS[currentQuestion.type]}
              </span>
              <QuestionTagsBadge
                grade={currentQuestion.grade}
                topic={currentQuestion.topic}
                cognitiveLevel={currentQuestion.cognitiveLevel}
                compact
                hideLevel={mode === 'exam'}
              />
            </div>

            <button
              type="button"
              disabled={isLocked}
              onClick={() => toggleFlag(currentQuestion.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors disabled:opacity-40 cursor-pointer ${
                flaggedIds[currentQuestion.id]
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {flaggedIds[currentQuestion.id] ? 'Đang đánh dấu xem lại' : 'Đánh dấu xem lại'}
            </button>
          </div>

          {/* Prompt + Embedded Diagrams / MathType Images */}
          <div className="space-y-3">
            <div className="text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100">
              <MathRenderer text={currentQuestion.prompt} />
            </div>
            {currentQuestion.images && currentQuestion.images.length > 0 && (
              <div className="flex flex-wrap gap-3">
                {currentQuestion.images.map((src, idx) => (
                  <img
                    key={idx}
                    src={src}
                    alt={`Hình minh họa ${idx + 1}`}
                    className="max-h-64 max-w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white p-1.5 object-contain shadow-2xs"
                  />
                ))}
              </div>
            )}
          </div>

          {/* Single Choice (with deterministic optionOrder mapping back to original index) */}
          {currentQuestion.type === 'single_choice' && Array.isArray(currentQuestion.options) && (
            <div className="space-y-2.5">
              {(Array.isArray(currentEntry.optionOrder) && currentEntry.optionOrder.length > 0
                ? currentEntry.optionOrder
                : currentQuestion.options.map((_, i) => i)
              )
                .filter(
                  (origIdx) =>
                    typeof origIdx === 'number' &&
                    origIdx >= 0 &&
                    origIdx < currentQuestion.options.length,
                )
                .map((origIdx, displayIdx) => {
                  const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
                  const opt = currentQuestion.options[origIdx] ?? '';
                  const selected = answers[currentQuestion.id] === origIdx;
                  const isCorrectOpt = origIdx === currentQuestion.correctIndex;

                  let stateClasses =
                    'border-slate-200 dark:border-slate-800 hover:border-indigo-400 bg-white dark:bg-slate-900';
                  if (isRevealed) {
                    if (isCorrectOpt) {
                      stateClasses =
                        'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-500/15 ring-1 ring-emerald-500/30';
                    } else if (selected && !isCorrectOpt) {
                      stateClasses =
                        'border-rose-500 bg-rose-50/80 dark:bg-rose-500/15 ring-1 ring-rose-500/30';
                    }
                  } else if (selected) {
                    stateClasses =
                      'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30';
                  }

                  return (
                    <button
                      key={origIdx}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setAnswer(currentQuestion.id, origIdx)}
                      className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all disabled:opacity-60 cursor-pointer ${stateClasses}`}
                    >
                      <span
                        className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                          isRevealed && isCorrectOpt
                            ? 'bg-emerald-600 text-white'
                            : isRevealed && selected && !isCorrectOpt
                              ? 'bg-rose-600 text-white'
                              : selected
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {letters[displayIdx] || String(displayIdx + 1)}
                      </span>
                      <span className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 pt-0.5 leading-relaxed">
                        <MathRenderer text={opt} />
                      </span>
                    </button>
                  );
                })}
            </div>
          )}

          {/* True/False */}
          {currentQuestion.type === 'true_false' && Array.isArray(currentQuestion.statements) && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chọn <strong>Đúng</strong> hoặc <strong>Sai</strong> cho từng ý a, b, c, d.
              </p>
              {currentQuestion.statements.map((stmt) => {
                const rawAns = answers[currentQuestion.id];
                const tfAns: TrueFalseAnswer =
                  rawAns && typeof rawAns === 'object' && !Array.isArray(rawAns)
                    ? (rawAns as TrueFalseAnswer)
                    : {};
                const chosen = tfAns[stmt.id];
                const setChoice = (val: boolean) => {
                  setAnswer(currentQuestion.id, { ...tfAns, [stmt.id]: val });
                };

                return (
                  <div
                    key={stmt.id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      isRevealed
                        ? chosen === stmt.isTrue
                          ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-500/10'
                          : 'border-rose-400 bg-rose-50/50 dark:bg-rose-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400 mr-2">
                          {stmt.id})
                        </span>
                        <MathRenderer text={stmt.text} />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => setChoice(true)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all disabled:opacity-50 cursor-pointer ${
                            chosen === true
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          Đúng
                        </button>
                        <button
                          type="button"
                          disabled={isLocked}
                          onClick={() => setChoice(false)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all disabled:opacity-50 cursor-pointer ${
                            chosen === false
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                          }`}
                        >
                          Sai
                        </button>
                      </div>
                    </div>
                    {isRevealed && (
                      <div className="mt-2 text-xs font-semibold">
                        Đáp án chuẩn:{' '}
                        <span
                          className={
                            stmt.isTrue
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }
                        >
                          {stmt.isTrue ? 'Đúng' : 'Sai'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Short Answer */}
          {currentQuestion.type === 'short_answer' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Nhập đáp số bằng chữ số (chấp nhận cả dấu chấm <code>.</code> và dấu phẩy <code>,</code> thập phân):
              </label>
              <div className="flex items-center gap-3 max-w-sm">
                <input
                  type="text"
                  inputMode="decimal"
                  disabled={isLocked}
                  value={
                    typeof answers[currentQuestion.id] === 'string'
                      ? (answers[currentQuestion.id] as string)
                      : ''
                  }
                  onChange={(e) => setAnswer(currentQuestion.id, e.target.value)}
                  placeholder="Ví dụ: 2,5 hoặc 2.5"
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base font-bold text-slate-900 dark:text-white select-text focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 disabled:opacity-50"
                />
                {currentQuestion.unit && (
                  <span className="px-3 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {currentQuestion.unit}
                  </span>
                )}
              </div>
              {isRevealed && (
                <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Đáp số chuẩn: <span className="font-mono">{currentQuestion.correctValue}</span>
                  {currentQuestion.unit ? ` ${currentQuestion.unit}` : ''}{' '}
                  {currentQuestion.tolerance > 0 && (
                    <span className="text-xs text-slate-500 font-normal">
                      (dung sai ±{currentQuestion.tolerance})
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Essay */}
          {currentQuestion.type === 'essay' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-indigo-300">
                  <PenLine className="w-3.5 h-3.5" />
                  Trình bày lời giải chi tiết (hỗ trợ công thức LaTeX trong <code>$...$</code>):
                </span>
                <span className="text-slate-500 font-mono">
                  Trọng số: {currentQuestion.maxPoints}đ
                </span>
              </div>

              <PhysicsMathToolbar
                onInsert={handleInsertEssaySymbol}
                disabled={isLocked}
                label="Chèn nhanh ký hiệu Vật lí:"
              />

              <textarea
                ref={essayTextareaRef}
                rows={6}
                disabled={isLocked}
                value={currentEssayValue}
                onChange={(e) => setEssayAnswerParts(e.target.value, currentEssayImage)}
                placeholder="Trình bày tóm tắt đề bài, đổi đơn vị, công thức áp dụng (dùng $...$ hoặc $$...$$) và kết quả cuối cùng, hoặc chụp ảnh vở viết tay bên dưới..."
                className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm leading-relaxed select-text focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 disabled:opacity-50"
              />

              {/* Handwritten Notebook Photo Upload / Capture (< 500 KB) */}
              <div className="rounded-xl border border-dashed border-indigo-300 dark:border-indigo-500/40 bg-indigo-50/30 dark:bg-indigo-950/20 p-3.5 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-indigo-800 dark:text-indigo-200 flex items-center gap-1.5">
                    <Camera className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                    Nộp bài viết tay bằng Ảnh chụp vở (tự nén nhẹ &lt; 500 KB · AI Vision chấm từng bước)
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer">
                      {essayImageBusy ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" />
                      )}
                      {currentEssayImage ? 'Đổi ảnh vở viết tay' : 'Chụp / Tải ảnh vở'}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        disabled={isLocked || essayImageBusy}
                        onChange={(e) => void handleUploadEssayPhoto(e)}
                        className="hidden"
                      />
                    </label>
                    {currentEssayImage && (
                      <button
                        type="button"
                        disabled={isLocked}
                        onClick={() => setEssayAnswerParts(currentEssayValue, undefined)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Xóa ảnh
                      </button>
                    )}
                  </div>
                </div>

                {currentEssayImage && (
                  <div className="space-y-1.5">
                    <img
                      src={currentEssayImage}
                      alt="Ảnh bài giải viết tay của học sinh"
                      className="max-h-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white object-contain"
                    />
                    <div className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                      ✓ Đã đính kèm ảnh bài làm viết tay
                      {essayImageMeta[currentQuestion.id]
                        ? ` (${essayImageMeta[currentQuestion.id]} KB)`
                        : ' (đã nén < 500 KB)'}
                    </div>
                  </div>
                )}
              </div>

              {currentEssayValue.includes('$') && (
                <div className="rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 p-3.5 text-sm">
                  <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                    Xem trước công thức bài làm của bạn:
                  </div>
                  <div className="whitespace-pre-wrap leading-relaxed">
                    <MathRenderer text={currentEssayValue} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ONLY in Practice mode: Instant Check & Explanation (Strictly locked in Exam mode!) */}
          {mode === 'practice' && (
            <div className="pt-2">
              {!isRevealed ? (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((prev) => ({ ...prev, [currentQuestion.id]: true }))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  {currentQuestion.type === 'essay'
                    ? 'Xem gợi ý & đáp án mẫu'
                    : 'Kiểm tra đáp án & Xem lời giải'}
                </button>
              ) : (
                <div
                  className={`rounded-2xl p-4 border ${
                    currentQuestion.type === 'essay'
                      ? 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30'
                      : liveEval?.isFullyCorrect
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                        : 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30'
                  }`}
                >
                  {currentQuestion.type === 'essay' ? (
                    <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 mb-2">
                      Gợi ý lời giải &amp; Biểu điểm tham khảo:
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 font-bold text-sm mb-2">
                      {liveEval?.isFullyCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-300">
                            Chính xác hoàn toàn!
                          </span>
                        </>
                      ) : liveEval?.isPartiallyCorrect ? (
                        <>
                          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          <span className="text-amber-800 dark:text-amber-300">
                            Đúng {liveEval.correctSubCount}/4 ý — Xem lại các ý chưa đúng bên dưới.
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          <span className="text-rose-700 dark:text-rose-300">
                            Chưa chính xác — Hãy xem lời giải chi tiết:
                          </span>
                        </>
                      )}
                    </div>
                  )}
                  <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    <MathRenderer text={currentQuestion.explanation} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Prev / Next */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={currentIndex === 0 || isLocked}
              onClick={() => goToIndex(currentIndex - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Câu trước
            </button>

            {currentIndex < randomizedEntries.length - 1 ? (
              <button
                type="button"
                disabled={isLocked}
                onClick={() => goToIndex(currentIndex + 1)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 disabled:opacity-40 cursor-pointer"
              >
                Câu tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isLocked}
                onClick={() => setShowSubmitModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold disabled:opacity-40 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Nộp bài ngay
              </button>
            )}
          </div>
        </div>

        {/* Question Palette Sidebar (Grid 1..N) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-44 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Bảng trạng thái câu hỏi (1..{randomizedEntries.length})
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {answeredCount}/{randomizedEntries.length}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2">
            {randomizedEntries.map((entry, idx) => {
              const q = entry.question;
              const answered = isQuestionAnswered(q, answers[q.id]);
              const flagged = Boolean(flaggedIds[q.id]);
              const isCurrent = idx === currentIndex;
              const revealed = mode === 'practice' && Boolean(revealedIds[q.id]);

              let btnClass =
                'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent';
              if (revealed && q.type !== 'essay') {
                const ev = evaluateQuestion(q, answers[q.id], 1);
                btnClass = ev.isFullyCorrect
                  ? 'bg-emerald-500 text-white border-emerald-600'
                  : 'bg-rose-500 text-white border-rose-600';
              } else if (flagged) {
                btnClass = 'bg-amber-500 text-white border-amber-600';
              } else if (answered) {
                btnClass = 'bg-indigo-600 text-white border-indigo-600';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  disabled={isLocked}
                  onClick={() => goToIndex(idx)}
                  className={`relative h-10 rounded-xl border text-xs font-bold transition-all disabled:opacity-60 cursor-pointer ${btnClass} ${
                    isCurrent
                      ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900'
                      : ''
                  }`}
                >
                  {idx + 1}
                  {q.type === 'essay' && (
                    <span
                      title="Tự luận"
                      className="absolute bottom-0.5 right-1 text-[8px] font-extrabold opacity-85"
                    >
                      TL
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Color Legend */}
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 gap-1.5 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-indigo-600 inline-block" /> Đã làm
              </span>
              <span className="font-mono font-bold">{answeredCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700 inline-block" /> Chưa làm
              </span>
              <span className="font-mono font-bold">{randomizedEntries.length - answeredCount}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-amber-500 inline-block" /> Đang đánh dấu xem lại
              </span>
              <span className="font-mono font-bold">{flaggedCount}</span>
            </div>
          </div>

          {mode === 'exam' && violationLogs.length > 0 && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
              <div className="text-[11px] font-bold text-rose-600 dark:text-rose-400">
                Nhật ký cảnh báo ({violationLogs.length}):
              </div>
              <div className="max-h-28 overflow-y-auto space-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                {violationLogs.map((v) => (
                  <div key={v.id} className="leading-snug">
                    <span className="font-mono text-rose-500 mr-1">
                      [{new Date(v.timestamp).toLocaleTimeString('vi-VN')}]
                    </span>
                    {v.message}
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && !isLocked && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Xác nhận nộp bài?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Bạn đã trả lời <strong>{answeredCount}/{randomizedEntries.length}</strong> câu hỏi
              {flaggedCount > 0 ? ` và còn ${flaggedCount} câu đang đánh dấu xem lại` : ''}.
            </p>
            {answeredCount < randomizedEntries.length && (
              <div className="mt-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300">
                Còn {randomizedEntries.length - answeredCount} câu chưa trả lời. Bạn vẫn muốn nộp bài ngay?
              </div>
            )}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={() => executeSubmit('manual')}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                Nộp bài &amp; Chấm điểm
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Công cụ làm bài nổi kéo thả (Máy tính, Đồ thị, Bảng nháp, Thứ nguyên) — không kích hoạt cảnh báo chống gian lận */}
      {!isLocked && <InExamWorkspaceTools contextKey={`exam_${exam.id}_${currentQuestion.id}`} />}
    </div>
  );
};

/**
 * Wrapper Phòng thi: quản lý màn hình chờ Toàn màn hình và chỉ mount `ActiveExamSession`
 * sau khi thí sinh bấm "Vào Toàn màn hình & Bắt đầu thi", loại bỏ triệt để nguy cơ React #310.
 */
export const ExamRunnerView: React.FC<ExamRunnerViewProps> = ({
  exam,
  mode,
  currentUser,
  security,
  initialDraft,
  onFinish,
  onCancel,
}) => {
  const isStrictExam = mode === 'exam' && Boolean(security?.strictMode);
  const maxViolations = Math.max(1, security?.maxViolations || 3);
  const safeStudentId = currentUser?.id || currentUser?.username || 'guest';
  const safeStudentSeed = currentUser?.username || currentUser?.id || 'guest';
  const safeDurationMinutes =
    Number.isFinite(exam?.durationMinutes) && exam.durationMinutes > 0
      ? exam.durationMinutes
      : 30;
  const draftKey = makeDraftKey(safeStudentId, exam?.id || 'exam');

  // 100% Hooks của ExamRunnerView đặt ở trên cùng, TRƯỚC mọi câu lệnh return
  const safeInitialDraft = useMemo(() => sanitizeExamDraft(initialDraft), [initialDraft]);

  const randomizedEntries = useMemo(
    () =>
      buildRandomizedExamQuestions({
        exam,
        studentSeed: safeStudentSeed,
        shuffleQuestions: mode === 'exam' && Boolean(security?.shuffleQuestions),
        shuffleOptions: mode === 'exam' && Boolean(security?.shuffleOptions),
      }),
    [exam, safeStudentSeed, mode, security?.shuffleQuestions, security?.shuffleOptions],
  );

  const [proctorStarted, setProctorStarted] = useState<boolean>(() => !isStrictExam);
  const [graceUntil, setGraceUntil] = useState<number>(0);

  const draftAnsweredCount = useMemo(() => {
    if (!safeInitialDraft) return 0;
    return randomizedEntries.filter((entry) =>
      isQuestionAnswered(entry.question, safeInitialDraft.answers[entry.question.id]),
    ).length;
  }, [randomizedEntries, safeInitialDraft]);

  const draftRemainingSeconds = useMemo(() => {
    if (!safeInitialDraft?.deadlineAt) return safeDurationMinutes * 60;
    const deadlineMs = new Date(safeInitialDraft.deadlineAt).getTime();
    if (!Number.isFinite(deadlineMs)) return safeDurationMinutes * 60;
    return Math.max(0, Math.floor((deadlineMs - Date.now()) / 1000));
  }, [safeInitialDraft, safeDurationMinutes]);

  if (randomizedEntries.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">Đề thi chưa có câu hỏi nào.</p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
        >
          Quay lại
        </button>
      </div>
    );
  }

  const handleGateStartFullscreen = () => {
    const grace = Date.now() + 2000;
    setGraceUntil(grace);
    try {
      const rootEl = typeof document !== 'undefined' ? document.documentElement : null;
      if (rootEl && !document.fullscreenElement && typeof rootEl.requestFullscreen === 'function') {
        const maybePromise = rootEl.requestFullscreen();
        if (maybePromise && typeof maybePromise.catch === 'function') {
          void maybePromise.catch(() => {});
        }
      }
    } catch {
      // Some embedded/iOS browsers restrict requestFullscreen — still allow starting with listeners active
    }
    setProctorStarted(true);
  };

  if (isStrictExam && !proctorStarted) {
    return (
      <div className="max-w-2xl mx-auto rounded-3xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-xl space-y-6">
        <div className="flex items-start gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-rose-600 text-white flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Phòng thi Online Judge · Chế độ nghiêm ngặt
            </span>
            <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              {exam.title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500">
              Thí sinh: <strong>{currentUser?.fullName || safeStudentSeed}</strong> (<code>@{safeStudentSeed}</code>
              {currentUser?.className ? ` · Lớp ${currentUser.className}` : ''})
            </p>
          </div>
        </div>

        {safeInitialDraft && (
          <div className="rounded-2xl bg-amber-50 dark:bg-amber-500/10 border border-amber-300 dark:border-amber-500/40 p-4 text-xs sm:text-sm text-amber-900 dark:text-amber-200 font-semibold">
            Đã khôi phục bài làm dở trước đó ({draftAnsweredCount}/{randomizedEntries.length} câu đã trả lời · còn{' '}
            <span className="font-mono">{formatDuration(draftRemainingSeconds)}</span> · vi phạm hiện tại:{' '}
            {safeInitialDraft.violationCount}/{maxViolations}).
          </div>
        )}

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 p-4 space-y-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <div className="font-bold text-slate-900 dark:text-white">Quy chế phòng thi bắt buộc:</div>
          <ul className="list-disc list-inside space-y-1.5 leading-relaxed">
            <li>
              <strong>Toàn màn hình (Fullscreen):</strong> Hệ thống yêu cầu làm bài ở chế độ Toàn màn hình.
            </li>
            <li>
              <strong>Giám sát chống gian lận:</strong> Không chuyển tab, không rời cửa sổ, không thoát toàn màn hình, không bấm chuột phải hoặc sao chép/dán đề bài.
            </li>
            <li>
              <strong>Tự động thu bài:</strong> Vi phạm đủ <strong>{maxViolations} lần</strong> hoặc hết giờ (<code>00:00</code>) hệ thống sẽ lập tức khóa bài và tự động nộp.
            </li>
            <li>
              <strong>Tự động lưu nháp:</strong> Mọi đáp án được lưu tức thì; nếu rớt mạng hoặc nhấn <code>F5</code>, bài làm và thời gian còn lại được giữ nguyên.
            </li>
            {(security?.shuffleQuestions || security?.shuffleOptions) && (
              <li>
                <strong>Đề thi mã hóa riêng:</strong> Thứ tự câu hỏi và các phương án A, B, C, D đã được xáo trộn độc lập theo mã thí sinh <code>@{safeStudentSeed}</code>.
              </li>
            )}
          </ul>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
          >
            Quay lại
          </button>

          <button
            type="button"
            onClick={handleGateStartFullscreen}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold shadow-lg shadow-indigo-500/25 cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
            {safeInitialDraft ? 'Vào Toàn màn hình & Tiếp tục thi' : 'Vào Toàn màn hình & Bắt đầu thi'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <ActiveExamSession
      exam={exam}
      mode={mode}
      currentUser={currentUser}
      security={security}
      initialDraft={safeInitialDraft}
      onFinish={onFinish}
      onCancel={onCancel}
      isStrictExam={isStrictExam}
      maxViolations={maxViolations}
      safeStudentId={safeStudentId}
      safeStudentSeed={safeStudentSeed}
      safeDurationMinutes={safeDurationMinutes}
      draftKey={draftKey}
      safeInitialDraft={safeInitialDraft}
      randomizedEntries={randomizedEntries}
      initialGraceUntil={graceUntil}
    />
  );
};
