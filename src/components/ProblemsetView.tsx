import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowUpDown,
  BookOpen,
  CheckCircle2,
  Clock,
  Code2,
  Eye,
  EyeOff,
  Flag,
  HelpCircle,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Timer,
  Trophy,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import type {
  PhysicsProblem,
  ProblemInputType,
  ProblemLevel,
  ProblemOverride,
  ProblemReport,
  ProblemReportCategory,
  ProblemSubmission,
  ToleranceType,
  TrueFalseAnswer,
  UserAccount,
} from '../types';
import {
  countSignificantFigures,
  getRatingStyle,
  judgeProblemSubmission,
  parseQuantityWithUnit,
  preprocessSymbolicFormula,
  resolveEffectiveProblem,
} from '../utils/physicsJudgeEngine';
import { formatDuration } from '../utils/scoring';
import { MathRenderer } from './MathRenderer';
import { InExamWorkspaceTools } from './InExamWorkspaceTools';
import { PolygonStudioModal } from './PolygonStudioModal';
import { VerdictBadge } from './VerdictBadge';

interface ProblemsetViewProps {
  currentUser: UserAccount;
  problems: PhysicsProblem[];
  submissions: ProblemSubmission[];
  problemOverrides: Record<string, ProblemOverride>;
  problemReports: ProblemReport[];
  initialProblemId?: string | null;
  onClearInitialProblem?: () => void;
  onSubmitProblem: (submission: ProblemSubmission) => void;
  onSaveOverrideAndRejudge: (
    problemId: string,
    override: ProblemOverride,
  ) => { totalRejudged: number; changedCount: number };
  onRejudgeProblemOnly: (
    problemId: string,
  ) => { totalRejudged: number; changedCount: number };
  onCreateReport: (report: ProblemReport) => void;
  onGoToStatus: () => void;
}

type PersonalStatusFilter = 'all' | 'ac' | 'attempted' | 'unattempted';
type SortField = 'code' | 'rating' | 'acRate' | 'acUsers';

const LEVEL_BADGE_CLASS: Record<ProblemLevel, string> = {
  THPT: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  'AP Physics':
    'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  'HSG/IPhO':
    'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  'Đại học':
    'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
};

const INPUT_TYPE_LABEL: Record<ProblemInputType, string> = {
  numeric_unit: 'Số & Đơn vị SI',
  symbolic: 'Biểu thức ký hiệu',
  single_choice: 'Trắc nghiệm',
  true_false: 'Đúng / Sai',
};

const REPORT_CATEGORY_LABELS: Record<ProblemReportCategory, string> = {
  wrong_answer_key: 'Nghi ngờ sai đáp án chuẩn',
  unit_tolerance: 'Đơn vị SI / Biên độ sai số chưa hợp lý',
  typo_statement: 'Lỗi chính tả / công thức đề bài',
  other: 'Góp ý khác',
};

export const ProblemsetView: React.FC<ProblemsetViewProps> = ({
  currentUser,
  problems,
  submissions,
  problemOverrides,
  problemReports,
  initialProblemId,
  onClearInitialProblem,
  onSubmitProblem,
  onSaveOverrideAndRejudge,
  onRejudgeProblemOnly,
  onCreateReport,
  onGoToStatus,
}) => {
  const isTeacher = currentUser.role === 'teacher';

  // Archive filters
  const [searchQuery, setSearchQuery] = useState('');
  const [minRating, setMinRating] = useState<number>(800);
  const [maxRating, setMaxRating] = useState<number>(3500);
  const [levelFilter, setLevelFilter] = useState<'all' | ProblemLevel>('all');
  const [tagFilter, setTagFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | ProblemInputType>('all');
  const [statusFilter, setStatusFilter] = useState<PersonalStatusFilter>('all');
  const [sortField, setSortField] = useState<SortField>('code');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  // Active detail view
  const [selectedProblemId, setSelectedProblemId] = useState<string | null>(
    initialProblemId ?? null,
  );
  const [showPolygonStudio, setShowPolygonStudio] = useState(false);

  // Submission form state
  const [textAnswer, setTextAnswer] = useState('');
  const [choiceAnswer, setChoiceAnswer] = useState<number | null>(null);
  const [tfAnswer, setTfAnswer] = useState<TrueFalseAnswer>({});
  const [enforceTimer, setEnforceTimer] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isJudging, setIsJudging] = useState(false);
  const [judgingStageText, setJudgingStageText] = useState('Judging...');
  const [latestSubmission, setLatestSubmission] = useState<ProblemSubmission | null>(null);
  const [expandedSubId, setExpandedSubId] = useState<string | null>(null);

  // Hint / Solution / Report state
  const [showHint, setShowHint] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportCategory, setReportCategory] = useState<ProblemReportCategory>('wrong_answer_key');
  const [reportMessage, setReportMessage] = useState('');
  const [reportToast, setReportToast] = useState('');

  // Teacher Admin Edit & Rejudge state
  const [showTeacherPanel, setShowTeacherPanel] = useState(false);
  const [editRating, setEditRating] = useState('1200');
  const [editCorrectVal, setEditCorrectVal] = useState('');
  const [editTolerance, setEditTolerance] = useState('');
  const [editTolType, setEditTolType] = useState<ToleranceType>('absolute');
  const [editRequiredUnit, setEditRequiredUnit] = useState('');
  const [editRequireUnitExplicit, setEditRequireUnitExplicit] = useState(true);
  const [editSigFigs, setEditSigFigs] = useState('');
  const [editCanonicalFormula, setEditCanonicalFormula] = useState('');
  const [editSymbolicTol, setEditSymbolicTol] = useState('0.1');
  const [editCorrectIndex, setEditCorrectIndex] = useState(0);
  const [rejudgeNotice, setRejudgeNotice] = useState('');

  useEffect(() => {
    if (initialProblemId) {
      setSelectedProblemId(initialProblemId);
      onClearInitialProblem?.();
    }
  }, [initialProblemId, onClearInitialProblem]);

  // Effective problems merged with Teacher overrides
  const effectiveProblems = useMemo(() => {
    return problems.map((p) => resolveEffectiveProblem(p, problemOverrides[p.id]));
  }, [problems, problemOverrides]);

  const activeProblem = useMemo(() => {
    if (!selectedProblemId) return null;
    return effectiveProblems.find((p) => p.id === selectedProblemId) || null;
  }, [effectiveProblems, selectedProblemId]);

  // Reset form when switching problem
  useEffect(() => {
    setTextAnswer('');
    setChoiceAnswer(null);
    setTfAnswer({});
    setElapsedSeconds(0);
    setLatestSubmission(null);
    setExpandedSubId(null);
    setShowHint(false);
    setShowSolution(false);
    setShowReportModal(false);
    setReportToast('');
    setRejudgeNotice('');

    if (activeProblem) {
      setEditRating(String(activeProblem.rating));
      setEditCorrectVal(
        activeProblem.answerSpec.correctValue !== undefined
          ? String(activeProblem.answerSpec.correctValue)
          : '',
      );
      setEditTolerance(
        activeProblem.answerSpec.tolerance !== undefined
          ? String(activeProblem.answerSpec.tolerance)
          : '0.01',
      );
      setEditTolType(activeProblem.answerSpec.toleranceType ?? 'absolute');
      setEditRequiredUnit(activeProblem.answerSpec.requiredUnit ?? '');
      setEditRequireUnitExplicit(activeProblem.answerSpec.requireUnitExplicit ?? true);
      setEditSigFigs(
        activeProblem.answerSpec.sigFigs !== undefined
          ? String(activeProblem.answerSpec.sigFigs)
          : '',
      );
      setEditCanonicalFormula(activeProblem.answerSpec.canonicalFormula ?? '');
      setEditSymbolicTol(String(activeProblem.answerSpec.symbolicTolerancePercent ?? 0.1));
      setEditCorrectIndex(activeProblem.answerSpec.correctIndex ?? 0);
    }
  }, [activeProblem?.id]);

  // Solve timer inside problem detail
  useEffect(() => {
    if (!activeProblem) return;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeProblem?.id]);

  // Compute live statistics per problem from submissions
  const statsByProblem = useMemo(() => {
    const map: Record<
      string,
      {
        totalSubs: number;
        acSubs: number;
        acRate: number;
        acUsers: number;
        myStatus: 'ac' | 'attempted' | 'unattempted';
        openReports: number;
      }
    > = {};

    for (const p of effectiveProblems) {
      map[p.id] = {
        totalSubs: 0,
        acSubs: 0,
        acRate: 0,
        acUsers: 0,
        myStatus: 'unattempted',
        openReports: 0,
      };
    }

    const acUserSets: Record<string, Set<string>> = {};
    for (const sub of submissions) {
      const st = map[sub.problemId];
      if (!st) continue;
      st.totalSubs += 1;
      if (sub.verdict === 'AC') {
        st.acSubs += 1;
        if (!acUserSets[sub.problemId]) acUserSets[sub.problemId] = new Set();
        acUserSets[sub.problemId].add(sub.studentId);
      }
      if (sub.studentId === currentUser.id) {
        if (sub.verdict === 'AC') {
          st.myStatus = 'ac';
        } else if (st.myStatus !== 'ac') {
          st.myStatus = 'attempted';
        }
      }
    }

    for (const rep of problemReports) {
      if (rep.status === 'open' && map[rep.problemId]) {
        map[rep.problemId].openReports += 1;
      }
    }

    for (const pid of Object.keys(map)) {
      const st = map[pid];
      st.acUsers = acUserSets[pid]?.size ?? 0;
      st.acRate = st.totalSubs > 0 ? Math.round((st.acSubs / st.totalSubs) * 100) : 0;
    }

    return map;
  }, [effectiveProblems, submissions, problemReports, currentUser.id]);

  // All unique tags
  const allTags = useMemo(() => {
    const set = new Set<string>();
    effectiveProblems.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi'));
  }, [effectiveProblems]);

  // Filtered & sorted archive rows
  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = effectiveProblems.filter((p) => {
      if (p.rating < minRating || p.rating > maxRating) return false;
      if (levelFilter !== 'all' && p.level !== levelFilter) return false;
      if (typeFilter !== 'all' && p.inputType !== typeFilter) return false;
      if (tagFilter !== 'all' && !p.tags.includes(tagFilter)) return false;

      const mySt = statsByProblem[p.id]?.myStatus ?? 'unattempted';
      if (statusFilter !== 'all' && mySt !== statusFilter) return false;

      if (!q) return true;
      return `${p.code} ${p.title} ${p.tags.join(' ')} ${p.level}`.toLowerCase().includes(q);
    });

    return [...list].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'code') {
        cmp = a.code.localeCompare(b.code);
      } else if (sortField === 'rating') {
        cmp = a.rating - b.rating;
      } else if (sortField === 'acRate') {
        cmp = (statsByProblem[a.id]?.acRate ?? 0) - (statsByProblem[b.id]?.acRate ?? 0);
      } else {
        cmp = (statsByProblem[a.id]?.acUsers ?? 0) - (statsByProblem[b.id]?.acUsers ?? 0);
      }
      return sortAsc ? cmp : -cmp;
    });
  }, [
    effectiveProblems,
    searchQuery,
    minRating,
    maxRating,
    levelFilter,
    typeFilter,
    tagFilter,
    statusFilter,
    statsByProblem,
    sortField,
    sortAsc,
  ]);

  // Summary metrics for current user
  const mySummary = useMemo(() => {
    let acCount = 0;
    let attemptedCount = 0;
    let highestRating = 0;
    for (const p of effectiveProblems) {
      const st = statsByProblem[p.id]?.myStatus;
      if (st === 'ac') {
        acCount += 1;
        if (p.rating > highestRating) highestRating = p.rating;
      } else if (st === 'attempted') {
        attemptedCount += 1;
      }
    }
    return { acCount, attemptedCount, highestRating };
  }, [effectiveProblems, statsByProblem]);

  // Live preview for numeric_unit / symbolic input
  const liveNumericParse = useMemo(() => {
    if (!activeProblem || activeProblem.inputType !== 'numeric_unit' || !textAnswer.trim()) {
      return null;
    }
    const parsed = parseQuantityWithUnit(textAnswer);
    const sigFigs = countSignificantFigures(parsed.numberRaw);
    return { ...parsed, sigFigs };
  }, [activeProblem, textAnswer]);

  const liveSymbolicPreview = useMemo(() => {
    if (!activeProblem || activeProblem.inputType !== 'symbolic' || !textAnswer.trim()) {
      return '';
    }
    return preprocessSymbolicFormula(textAnswer);
  }, [activeProblem, textAnswer]);

  const problemHistory = useMemo(() => {
    if (!activeProblem) return [];
    return submissions.filter((s) => {
      if (s.problemId !== activeProblem.id) return false;
      return isTeacher || s.studentId === currentUser.id;
    });
  }, [activeProblem, submissions, isTeacher, currentUser.id]);

  const handleSortToggle = (field: SortField) => {
    if (sortField === field) {
      setSortAsc((prev) => !prev);
    } else {
      setSortField(field);
      setSortAsc(field === 'code');
    }
  };

  const handleJudgeSubmit = () => {
    if (!activeProblem || isJudging) return;

    let rawAnswer = '';
    if (activeProblem.inputType === 'numeric_unit' || activeProblem.inputType === 'symbolic') {
      rawAnswer = textAnswer;
    } else if (activeProblem.inputType === 'single_choice') {
      rawAnswer = choiceAnswer !== null ? String(choiceAnswer) : '';
    } else {
      rawAnswer = Object.keys(tfAnswer).length > 0 ? JSON.stringify(tfAnswer) : '';
    }

    setIsJudging(true);
    setJudgingStageText(
      activeProblem.inputType === 'symbolic'
        ? 'Judging... Đang chạy 5 bộ test ngẫu nhiên (Multi-testcase)...'
        : activeProblem.inputType === 'numeric_unit'
          ? 'Judging... Đang kiểm tra giá trị, đơn vị SI & chữ số có nghĩa...'
          : 'Judging... Đang đối chiếu đáp án chuẩn...',
    );

    window.setTimeout(() => {
      const res = judgeProblemSubmission({
        problem: activeProblem,
        rawAnswer,
        solveDurationSeconds: elapsedSeconds,
        enforceTimeLimit: enforceTimer,
      });

      const submission: ProblemSubmission = {
        id: `psub_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        seqNumber: 0, // storageService will assign monotonic #1001, #1002...
        problemId: activeProblem.id,
        problemCode: activeProblem.code,
        problemTitle: activeProblem.title,
        problemRating: activeProblem.rating,
        studentId: currentUser.id,
        studentName: currentUser.fullName,
        studentUsername: currentUser.username,
        studentClass: currentUser.className,
        inputType: activeProblem.inputType,
        rawAnswer,
        displayAnswer: res.displayAnswer,
        verdict: res.verdict,
        score: res.score,
        maxScore: res.maxScore,
        elapsedMs: res.elapsedMs,
        solveDurationSeconds: elapsedSeconds,
        judgeMessage: res.judgeMessage,
        detectedUnit: res.detectedUnit,
        parsedValue: res.parsedValue,
        sigFigsCount: res.sigFigsCount,
        testcaseResults: res.testcaseResults,
        submittedAt: new Date().toISOString(),
      };

      onSubmitProblem(submission);
      setLatestSubmission(submission);
      setIsJudging(false);
    }, 450);
  };

  const handleSaveTeacherOverride = () => {
    if (!activeProblem || !isTeacher) return;
    const ratingNum = Math.max(800, Math.min(3500, Number(editRating) || activeProblem.rating));
    const override: ProblemOverride = {
      problemId: activeProblem.id,
      rating: ratingNum,
      updatedBy: currentUser.fullName,
      updatedAt: new Date().toISOString(),
    };

    if (activeProblem.inputType === 'numeric_unit') {
      const val = Number(editCorrectVal.replace(',', '.'));
      const tol = Number(editTolerance.replace(',', '.'));
      if (Number.isFinite(val)) override.correctValue = val;
      if (Number.isFinite(tol) && tol >= 0) override.tolerance = tol;
      override.toleranceType = editTolType;
      override.requiredUnit = editRequiredUnit.trim();
      override.requireUnitExplicit = editRequireUnitExplicit;
      const sf = Number(editSigFigs);
      override.sigFigs = editSigFigs.trim() === '' ? null : Number.isFinite(sf) && sf > 0 ? sf : null;
    } else if (activeProblem.inputType === 'symbolic') {
      if (editCanonicalFormula.trim()) override.canonicalFormula = editCanonicalFormula.trim();
      const sTol = Number(editSymbolicTol.replace(',', '.'));
      if (Number.isFinite(sTol) && sTol >= 0) override.symbolicTolerancePercent = sTol;
    } else if (activeProblem.inputType === 'single_choice') {
      override.correctIndex = editCorrectIndex;
    }

    const res = onSaveOverrideAndRejudge(activeProblem.id, override);
    setRejudgeNotice(
      `Đã lưu cấu hình mới & Rejudge hàng loạt ${res.totalRejudged} lượt nộp (${res.changedCount} lượt thay đổi kết quả · BXH đã tự động cập nhật).`,
    );
  };

  const handleQuickRejudgeOnly = () => {
    if (!activeProblem || !isTeacher) return;
    const res = onRejudgeProblemOnly(activeProblem.id);
    setRejudgeNotice(
      `Đã chạy Rejudge lại ${res.totalRejudged} lượt nộp của bài ${activeProblem.code} (${res.changedCount} lượt cập nhật Verdict/Điểm).`,
    );
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProblem || !reportMessage.trim()) return;
    onCreateReport({
      id: `rep_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      problemId: activeProblem.id,
      problemCode: activeProblem.code,
      problemTitle: activeProblem.title,
      reporterId: currentUser.id,
      reporterName: currentUser.fullName,
      reporterClass: currentUser.className,
      category: reportCategory,
      message: reportMessage.trim(),
      status: 'open',
      createdAt: new Date().toISOString(),
    });
    setReportMessage('');
    setShowReportModal(false);
    setReportToast('Đã gửi báo lỗi đề cho Giáo viên! Cảm ơn bạn đã góp ý.');
  };

  // ===================== 2-COLUMN PROBLEM DETAIL VIEW =====================
  if (activeProblem) {
    const ratingStyle = getRatingStyle(activeProblem.rating);
    const pStats = statsByProblem[activeProblem.id];
    const canViewSolution = isTeacher || pStats?.myStatus === 'ac';
    const currentIdx = effectiveProblems.findIndex((p) => p.id === activeProblem.id);
    const prevProblem = currentIdx > 0 ? effectiveProblems[currentIdx - 1] : null;
    const nextProblem =
      currentIdx >= 0 && currentIdx < effectiveProblems.length - 1
        ? effectiveProblems[currentIdx + 1]
        : null;
    const isOverTime =
      enforceTimer &&
      Boolean(activeProblem.timeLimitSeconds) &&
      elapsedSeconds > (activeProblem.timeLimitSeconds || 0);

    return (
      <div className="space-y-5">
        {/* Top Bar Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setSelectedProblemId(null)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Danh sách Bài tập (Problemset)
          </button>

          <div className="flex items-center gap-2">
            {prevProblem && (
              <button
                type="button"
                onClick={() => setSelectedProblemId(prevProblem.id)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                ← {prevProblem.code}
              </button>
            )}
            {nextProblem && (
              <button
                type="button"
                onClick={() => setSelectedProblemId(nextProblem.id)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                {nextProblem.code} →
              </button>
            )}
            <button
              type="button"
              onClick={onGoToStatus}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-xs font-bold text-indigo-700 dark:text-indigo-300 cursor-pointer"
            >
              Xem Status toàn hệ thống
            </button>
          </div>
        </div>

        {/* 2-Column Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN (7/12): ĐỀ BÀI + YÊU CẦU + GỢI Ý + BÁO LỖI + QUẢN TRỊ GV */}
          <div className="lg:col-span-7 space-y-5">
            <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
              {/* Header */}
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/20">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-mono text-xs font-extrabold">
                      {activeProblem.code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-xs font-extrabold font-mono ${ratingStyle.badgeClass}`}
                      title={`Cấp độ Rating: ${ratingStyle.rankLabel}`}
                    >
                      Rating {activeProblem.rating}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full border text-xs font-bold ${LEVEL_BADGE_CLASS[activeProblem.level]}`}
                    >
                      {activeProblem.level}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                      {INPUT_TYPE_LABEL[activeProblem.inputType]}
                    </span>
                  </div>

                  {pStats?.myStatus === 'ac' && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-xs font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã AC
                    </span>
                  )}
                </div>

                <h1 className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  {activeProblem.title}
                </h1>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Trophy className="w-3.5 h-3.5 text-amber-500" />
                    Điểm tối đa: {activeProblem.maxScore}
                  </span>
                  {activeProblem.timeLimitSeconds && (
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-sky-500" />
                      Giới hạn gợi ý: {formatDuration(activeProblem.timeLimitSeconds)}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 font-semibold">
                    <Users className="w-3.5 h-3.5 text-emerald-500" />
                    {pStats?.acUsers ?? 0} người AC ({pStats?.acRate ?? 0}%)
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {activeProblem.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-300"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Statement & Judge Requirements */}
              <div className="p-5 sm:p-6 space-y-5">
                <div>
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    Đề bài
                  </h2>
                  <div className="text-sm sm:text-[15px] leading-relaxed text-slate-800 dark:text-slate-100">
                    <MathRenderer text={activeProblem.statement} />
                  </div>
                </div>

                {/* Requirements Box */}
                <div className="rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-500/10 p-4 space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-sky-900 dark:text-sky-300">
                    <ShieldCheck className="w-4 h-4" />
                    Quy chuẩn chấm Judge (Sai số · Đơn vị SI · Chữ số có nghĩa)
                  </div>
                  <p className="text-xs sm:text-sm text-sky-950/90 dark:text-sky-100/90 leading-relaxed">
                    <MathRenderer text={activeProblem.requirementsNote} />
                  </p>

                  {activeProblem.inputType === 'numeric_unit' && (
                    <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-mono">
                      {activeProblem.answerSpec.requiredUnit && (
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-200 font-bold">
                          Đơn vị SI bắt buộc: {activeProblem.answerSpec.requiredUnit}
                        </span>
                      )}
                      {activeProblem.answerSpec.tolerance !== undefined && (
                        <span className="px-2 py-0.5 rounded-md bg-white/80 dark:bg-slate-900/70 border border-sky-200 dark:border-sky-500/30 text-sky-800 dark:text-sky-200 font-bold">
                          Sai số: ±{activeProblem.answerSpec.tolerance}
                          {activeProblem.answerSpec.toleranceType === 'percent' ? '%' : ''}
                        </span>
                      )}
                      {activeProblem.answerSpec.sigFigs && (
                        <span className="px-2 py-0.5 rounded-md bg-amber-100/90 dark:bg-amber-500/20 border border-amber-300 dark:border-amber-500/40 text-amber-900 dark:text-amber-200 font-bold">
                          Chữ số có nghĩa: {activeProblem.answerSpec.sigFigs}
                        </span>
                      )}
                    </div>
                  )}

                  {activeProblem.inputType === 'symbolic' && activeProblem.answerSpec.variables && (
                    <div className="pt-1.5">
                      <div className="text-[11px] font-bold text-sky-900 dark:text-sky-300 mb-1">
                        Các biến được phép sử dụng (chấm 5 multi-testcases ngẫu nhiên):
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {activeProblem.answerSpec.variables.map((v) => (
                          <div
                            key={v.name}
                            className="px-2.5 py-1.5 rounded-lg bg-white/80 dark:bg-slate-900/70 border border-sky-200/80 dark:border-sky-500/25 text-xs flex items-center justify-between gap-2"
                          >
                            <span>
                              <code className="font-mono font-extrabold text-indigo-700 dark:text-indigo-300">
                                {v.name}
                              </code>{' '}
                              <span className="text-slate-600 dark:text-slate-300">
                                {v.meaning}
                              </span>
                            </span>
                            {v.unit && (
                              <span className="font-mono text-[10px] text-slate-500 shrink-0">
                                ({v.unit})
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Hint, Solution & Report Action Row */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2">
                    {activeProblem.hint && (
                      <button
                        type="button"
                        onClick={() => setShowHint((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-bold cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        {showHint ? 'Ẩn gợi ý' : 'Xem gợi ý'}
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={!canViewSolution}
                      onClick={() => setShowSolution((v) => !v)}
                      title={
                        canViewSolution
                          ? 'Xem lời giải chi tiết'
                          : 'Hoàn thành AC bài này để mở khóa lời giải mẫu'
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs font-bold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                    >
                      {showSolution ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {canViewSolution
                        ? showSolution
                          ? 'Ẩn lời giải mẫu'
                          : 'Lời giải mẫu'
                        : 'Lời giải (Mở sau khi AC)'}
                    </button>
                  </div>

                  {/* Student Report Button */}
                  <button
                    type="button"
                    onClick={() => setShowReportModal((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300 hover:bg-rose-100 text-xs font-bold cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Báo lỗi đề (Report)
                  </button>
                </div>

                {showHint && activeProblem.hint && (
                  <div className="rounded-xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/10 p-3.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100">
                    <strong className="block text-xs uppercase mb-1 text-amber-800 dark:text-amber-300">
                      Gợi ý hướng giải:
                    </strong>
                    <MathRenderer text={activeProblem.hint} />
                  </div>
                )}

                {showSolution && canViewSolution && (
                  <div className="rounded-xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-500/10 p-4 text-xs sm:text-sm text-slate-800 dark:text-slate-100 space-y-2">
                    <div className="text-xs font-extrabold uppercase text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5" />
                      Lời giải chuẩn học thuật
                    </div>
                    <MathRenderer text={activeProblem.solution} />
                    {activeProblem.inputType === 'symbolic' && activeProblem.answerSpec.formulaLatex && (
                      <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-500/20 text-xs">
                        Biểu thức chuẩn:{' '}
                        <MathRenderer latex={activeProblem.answerSpec.formulaLatex} /> (
                        <code className="font-mono">{activeProblem.answerSpec.canonicalFormula}</code>)
                      </div>
                    )}
                  </div>
                )}

                {reportToast && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    {reportToast}
                  </div>
                )}

                {/* Report Modal / Inline Form */}
                {showReportModal && (
                  <form
                    onSubmit={handleSubmitReport}
                    className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-950/20 p-4 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-rose-800 dark:text-rose-300 uppercase flex items-center gap-1.5">
                        <Flag className="w-3.5 h-3.5" />
                        Báo lỗi đề bài {activeProblem.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowReportModal(false)}
                        className="text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <select
                      value={reportCategory}
                      onChange={(e) => setReportCategory(e.target.value as ProblemReportCategory)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                    >
                      {(Object.keys(REPORT_CATEGORY_LABELS) as ProblemReportCategory[]).map((cat) => (
                        <option key={cat} value={cat}>
                          {REPORT_CATEGORY_LABELS[cat]}
                        </option>
                      ))}
                    </select>
                    <textarea
                      rows={3}
                      value={reportMessage}
                      onChange={(e) => setReportMessage(e.target.value)}
                      placeholder="Mô tả chi tiết lỗi (VD: đáp án đúng phải là..., biên độ sai số quá chặt...)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      required
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setShowReportModal(false)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold cursor-pointer"
                      >
                        Hủy
                      </button>
                      <button
                        type="submit"
                        className="px-3.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        Gửi báo lỗi cho Giáo viên
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </article>

            {/* TEACHER JUDGE ADMIN & REJUDGE PANEL */}
            {isTeacher && (
              <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
                      <Settings2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                      Quản trị Judge &amp; Rejudge (Giáo viên)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Chỉnh sửa đáp án chuẩn, biên độ sai số hoặc chạy Rejudge hàng loạt cho tất cả{' '}
                      <strong>{pStats?.totalSubs ?? 0}</strong> lượt nộp của bài này.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleQuickRejudgeOnly}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Rejudge ({pStats?.totalSubs ?? 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowTeacherPanel((v) => !v)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      {showTeacherPanel ? 'Thu gọn' : 'Sửa đáp án / Sai số'}
                    </button>
                  </div>
                </div>

                {rejudgeNotice && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                    {rejudgeNotice}
                  </div>
                )}

                {showTeacherPanel && (
                  <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-500 mb-1">
                          Độ khó Rating (800–3500)
                        </label>
                        <input
                          type="number"
                          min={800}
                          max={3500}
                          step={50}
                          value={editRating}
                          onChange={(e) => setEditRating(e.target.value)}
                          className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
                        />
                      </div>

                      {activeProblem.inputType === 'numeric_unit' && (
                        <>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              Giá trị đáp án đúng
                            </label>
                            <input
                              type="text"
                              value={editCorrectVal}
                              onChange={(e) => setEditCorrectVal(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              Đơn vị SI yêu cầu
                            </label>
                            <input
                              type="text"
                              value={editRequiredUnit}
                              onChange={(e) => setEditRequiredUnit(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              Biên độ sai số
                            </label>
                            <input
                              type="text"
                              value={editTolerance}
                              onChange={(e) => setEditTolerance(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              Loại sai số
                            </label>
                            <select
                              value={editTolType}
                              onChange={(e) => setEditTolType(e.target.value as ToleranceType)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                            >
                              <option value="absolute">Tuyệt đối (± giá trị)</option>
                              <option value="percent">Tương đối (± %)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              Chữ số có nghĩa (để trống = tắt)
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={8}
                              value={editSigFigs}
                              onChange={(e) => setEditSigFigs(e.target.value)}
                              placeholder="Không bắt buộc"
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
                            />
                          </div>
                        </>
                      )}

                      {activeProblem.inputType === 'symbolic' && (
                        <>
                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              Công thức chuẩn (Canonical Formula)
                            </label>
                            <input
                              type="text"
                              value={editCanonicalFormula}
                              onChange={(e) => setEditCanonicalFormula(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-bold text-slate-500 mb-1">
                              Sai số multi-test (%)
                            </label>
                            <input
                              type="text"
                              value={editSymbolicTol}
                              onChange={(e) => setEditSymbolicTol(e.target.value)}
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs font-bold"
                            />
                          </div>
                        </>
                      )}

                      {activeProblem.inputType === 'single_choice' && (
                        <div>
                          <label className="block text-[11px] font-bold text-slate-500 mb-1">
                            Đáp án đúng (A/B/C/D)
                          </label>
                          <select
                            value={editCorrectIndex}
                            onChange={(e) => setEditCorrectIndex(Number(e.target.value))}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
                          >
                            {['A', 'B', 'C', 'D'].map((l, i) => (
                              <option key={l} value={i}>
                                Phương án {l}
                              </option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    {activeProblem.inputType === 'numeric_unit' && (
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editRequireUnitExplicit}
                          onChange={(e) => setEditRequireUnitExplicit(e.target.checked)}
                          className="rounded border-slate-300"
                        />
                        Bắt buộc học sinh nhập kèm đơn vị SI (thiếu đơn vị trả verdict UE)
                      </label>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleSaveTeacherOverride}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Lưu đáp án &amp; Rejudge hàng loạt
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN (5/12): KHUNG NỘP BÀI + VERDICT + LỊCH SỬ NỘP BÀI RIÊNG */}
          <div className="lg:col-span-5 space-y-5 lg:sticky lg:top-20">
            {/* Submission Panel */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-indigo-500" />
                  Khung nộp bài Online Judge
                </h2>
                <div className="flex items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg font-mono text-xs font-bold border ${
                      isOverTime
                        ? 'bg-orange-100 text-orange-700 border-orange-300 dark:bg-orange-500/20 dark:text-orange-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <Timer className="w-3 h-3" />
                    {formatDuration(elapsedSeconds)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setElapsedSeconds(0)}
                    title="Đặt lại đồng hồ"
                    className="p-1 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-indigo-600 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {activeProblem.timeLimitSeconds && (
                <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs cursor-pointer">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    Bật chấm giới hạn thời gian ({formatDuration(activeProblem.timeLimitSeconds)} → TLE)
                  </span>
                  <input
                    type="checkbox"
                    checked={enforceTimer}
                    onChange={(e) => setEnforceTimer(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                </label>
              )}

              {/* INPUT WIDGET BY PROBLEM TYPE */}
              {activeProblem.inputType === 'numeric_unit' && (
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Nhập giá trị số kèm đơn vị SI:
                  </label>
                  <input
                    type="text"
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleJudgeSubmit();
                    }}
                    placeholder={`VD: 9.80 ${activeProblem.answerSpec.requiredUnit || 'm/s'}`}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />

                  {/* Quick unit chips */}
                  {activeProblem.answerSpec.requiredUnit && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                      <span className="text-slate-500 font-semibold">Chèn nhanh đơn vị:</span>
                      {[
                        activeProblem.answerSpec.requiredUnit,
                        ...(activeProblem.answerSpec.acceptedUnitAliases || []).slice(0, 1),
                      ].map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() =>
                            setTextAnswer((prev) =>
                              prev.trim().endsWith(u) ? prev : `${prev.trim()} ${u}`.trim(),
                            )
                          }
                          className="px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-mono font-bold cursor-pointer"
                        >
                          {u}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Live Parser Diagnostic */}
                  {liveNumericParse && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-3 py-2 text-[11px] flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-slate-600 dark:text-slate-300">
                      <span>
                        Số đọc được:{' '}
                        <strong className="text-indigo-600 dark:text-indigo-400">
                          {liveNumericParse.numericValue ?? 'không hợp lệ'}
                        </strong>
                      </span>
                      <span>
                        Đơn vị:{' '}
                        <strong className="text-purple-600 dark:text-purple-400">
                          {liveNumericParse.unitRaw || '(chưa nhập)'}
                        </strong>
                      </span>
                      {liveNumericParse.sigFigs !== null && (
                        <span>
                          SigFigs: <strong>{liveNumericParse.sigFigs}</strong>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}

              {activeProblem.inputType === 'symbolic' && (
                <div className="space-y-2.5">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-300">
                    Nhập biểu thức ký hiệu (Dạng 5 – Symbolic):
                  </label>
                  <input
                    type="text"
                    value={textAnswer}
                    onChange={(e) => setTextAnswer(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleJudgeSubmit();
                    }}
                    placeholder="VD: 1/2*m*v^2 hoặc 2*pi*sqrt(l/g)"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />

                  {/* Variable & Operator Quick Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {(activeProblem.answerSpec.variables || []).map((v) => (
                      <button
                        key={v.name}
                        type="button"
                        onClick={() => setTextAnswer((prev) => `${prev}${v.name}`)}
                        className="px-2 py-0.5 rounded-md border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-mono text-xs font-extrabold cursor-pointer"
                      >
                        {v.name}
                      </button>
                    ))}
                    {['sqrt(', 'pi', '^2', '*', '/', '(', ')'].map((op) => (
                      <button
                        key={op}
                        type="button"
                        onClick={() => setTextAnswer((prev) => `${prev}${op}`)}
                        className="px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-xs font-bold cursor-pointer"
                      >
                        {op}
                      </button>
                    ))}
                  </div>

                  {liveSymbolicPreview && (
                    <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 px-3 py-2 text-[11px] font-mono text-slate-600 dark:text-slate-300">
                      Biểu thức chuẩn hóa: <strong className="text-indigo-600 dark:text-indigo-300">{liveSymbolicPreview}</strong>
                    </div>
                  )}
                </div>
              )}

              {activeProblem.inputType === 'single_choice' && activeProblem.answerSpec.options && (
                <div className="space-y-2">
                  {activeProblem.answerSpec.options.map((opt, idx) => {
                    const labels = ['A', 'B', 'C', 'D'];
                    const selected = choiceAnswer === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setChoiceAnswer(idx)}
                        className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 transition-all cursor-pointer ${
                          selected
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30'
                            : 'border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg font-mono text-xs font-extrabold flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {labels[idx]}
                        </span>
                        <span className="leading-snug text-slate-800 dark:text-slate-100">
                          <MathRenderer text={opt} />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {activeProblem.inputType === 'true_false' && activeProblem.answerSpec.statements && (
                <div className="space-y-2.5">
                  {activeProblem.answerSpec.statements.map((st) => {
                    const val = tfAnswer[st.id];
                    return (
                      <div
                        key={st.id}
                        className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 space-y-2"
                      >
                        <div className="text-xs leading-relaxed text-slate-800 dark:text-slate-100">
                          <strong className="uppercase mr-1 text-indigo-600 dark:text-indigo-400">
                            {st.id})
                          </strong>
                          <MathRenderer text={st.text} />
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setTfAnswer((prev) => ({ ...prev, [st.id]: true }))}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                              val === true
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            Đúng
                          </button>
                          <button
                            type="button"
                            onClick={() => setTfAnswer((prev) => ({ ...prev, [st.id]: false }))}
                            className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                              val === false
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            Sai
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="button"
                disabled={isJudging}
                onClick={handleJudgeSubmit}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:opacity-95 text-white text-sm font-extrabold shadow-sm flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
              >
                {isJudging ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {judgingStageText}
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Nộp bài chấm ngay (Judge)
                  </>
                )}
              </button>

              {/* Latest Judge Verdict Output */}
              {latestSubmission && !isJudging && (
                <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 p-4 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <VerdictBadge verdict={latestSubmission.verdict} showFullLabel />
                    <span className="font-mono text-xs font-extrabold text-slate-700 dark:text-slate-200">
                      {latestSubmission.score}/{latestSubmission.maxScore} điểm · {latestSubmission.elapsedMs}ms
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {latestSubmission.judgeMessage}
                  </p>

                  {/* 5-Testcase Table for Symbolic Formula */}
                  {latestSubmission.testcaseResults && latestSubmission.testcaseResults.length > 0 && (
                    <div className="overflow-x-auto pt-1">
                      <table className="w-full text-[11px] font-mono border-collapse">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-slate-500">
                            <th className="py-1 pr-2">Test</th>
                            <th className="py-1 pr-2">Tham số ngẫu nhiên</th>
                            <th className="py-1 pr-2 text-right">Kết quả</th>
                            <th className="py-1 text-right">TT</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/70 dark:divide-slate-700/60">
                          {latestSubmission.testcaseResults.map((tc) => (
                            <tr key={tc.index}>
                              <td className="py-1.5 pr-2 font-bold">#{tc.index}</td>
                              <td className="py-1.5 pr-2 text-slate-600 dark:text-slate-300">
                                {Object.entries(tc.inputs)
                                  .map(([k, v]) => `${k}=${v}`)
                                  .join(', ')}
                              </td>
                              <td className="py-1.5 pr-2 text-right">
                                {tc.actual !== null ? tc.actual.toPrecision(4) : 'ERR'}
                              </td>
                              <td className="py-1.5 text-right font-extrabold">
                                {tc.passed ? (
                                  <span className="text-emerald-600 dark:text-emerald-400">PASS</span>
                                ) : (
                                  <span className="text-rose-600 dark:text-rose-400">FAIL</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Per-Problem Submission History */}
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
              <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white">
                  Lịch sử nộp bài {activeProblem.code} ({problemHistory.length})
                </h3>
                <span className="text-[11px] text-slate-500">
                  {isTeacher ? 'Toàn bộ thí sinh' : 'Chỉ bài của bạn'}
                </span>
              </div>

              {problemHistory.length === 0 ? (
                <div className="p-6 text-center text-xs text-slate-500">
                  Chưa có lượt nộp nào cho bài này. Hãy thử nộp đáp án đầu tiên!
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-[340px] overflow-y-auto">
                  {problemHistory.map((sub) => {
                    const expanded = expandedSubId === sub.id;
                    return (
                      <div key={sub.id} className="p-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <button
                          type="button"
                          onClick={() => setExpandedSubId(expanded ? null : sub.id)}
                          className="w-full text-left flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-slate-500">
                                #{sub.seqNumber}
                              </span>
                              <VerdictBadge verdict={sub.verdict} />
                              <span className="font-mono text-xs font-bold text-slate-700 dark:text-slate-200">
                                {sub.score}/{sub.maxScore}
                              </span>
                            </div>
                            <div className="mt-1 text-[11px] text-slate-500 truncate">
                              {isTeacher && (
                                <strong className="text-slate-700 dark:text-slate-300 mr-1.5">
                                  {sub.studentName}
                                </strong>
                              )}
                              <code className="font-mono">{sub.displayAnswer}</code>
                            </div>
                          </div>
                          <div className="text-right text-[10px] text-slate-400 shrink-0">
                            <div>{new Date(sub.submittedAt).toLocaleTimeString('vi-VN')}</div>
                            {sub.rejudgedAt && (
                              <span className="text-amber-600 dark:text-amber-400 font-bold">
                                Rejudged
                              </span>
                            )}
                          </div>
                        </button>

                        {expanded && (
                          <div className="mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 space-y-1.5">
                            <div>{sub.judgeMessage}</div>
                            {sub.testcaseResults && (
                              <div className="font-mono text-[10px] text-slate-500">
                                Multi-testcase:{' '}
                                {sub.testcaseResults.filter((t) => t.passed).length}/
                                {sub.testcaseResults.length} PASS
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
        <InExamWorkspaceTools contextKey={`prob_${activeProblem.id}`} />
      </div>
    );
  }

  // ===================== PROBLEMSET ARCHIVE TABLE VIEW =====================
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Physics Online Judge · Chuẩn Codeforces / LQDOJ · Symbolic + Đơn vị SI + SigFigs
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Kho Bài tập (Problemset Archive)
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hệ thống bài tập Vật lí phân độ khó Rating 800 – 3500, chấm tự động biểu thức ký hiệu 5 testcases và kiểm tra thứ nguyên SI.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setShowPolygonStudio(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            Polygon Studio (IPhO Đa phần &amp; ECF)
          </button>
          <button
            type="button"
            onClick={onGoToStatus}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-indigo-400 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 shadow-2xs cursor-pointer"
          >
            <Clock className="w-4 h-4 text-indigo-500" />
            Nhật ký nộp bài (Status · {submissions.length})
          </button>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Tổng số bài Problemset</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {effectiveProblems.length}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Rating 800 → 2800</div>
        </div>
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 p-4">
          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            Bài đã giải AC
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-700 dark:text-emerald-300">
            {mySummary.acCount} / {effectiveProblems.length}
          </div>
          <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80 mt-0.5">
            {Math.round((mySummary.acCount / Math.max(1, effectiveProblems.length)) * 100)}% hoàn thành
          </div>
        </div>
        <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-500/10 p-4">
          <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            Đang thử chưa qua
          </div>
          <div className="mt-1 text-2xl font-extrabold text-rose-700 dark:text-rose-300">
            {mySummary.attemptedCount}
          </div>
          <div className="text-[11px] text-rose-700/80 dark:text-rose-300/80 mt-0.5">
            Cần chinh phục lại
          </div>
        </div>
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-500/10 p-4">
          <div className="text-xs font-semibold text-indigo-700 dark:text-indigo-300">
            Rating cao nhất đã AC
          </div>
          <div className="mt-1 text-2xl font-extrabold text-indigo-700 dark:text-indigo-300 font-mono">
            {mySummary.highestRating > 0 ? mySummary.highestRating : '—'}
          </div>
          <div className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 mt-0.5">
            {mySummary.highestRating > 0
              ? getRatingStyle(mySummary.highestRating).rankLabel
              : 'Chưa có bài AC'}
          </div>
        </div>
      </div>

      {/* Combined Filters Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm mã bài (PHY-001), tên bài, tag..."
              className="w-full pl-10 pr-8 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-2">
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value as 'all' | ProblemLevel)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">Mọi cấp độ</option>
              <option value="THPT">THPT</option>
              <option value="AP Physics">AP Physics</option>
              <option value="HSG/IPhO">HSG/IPhO</option>
              <option value="Đại học">Đại học</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">Mọi chuyên đề (Tag)</option>
              {allTags.map((t) => (
                <option key={t} value={t}>
                  #{t}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | ProblemInputType)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">Mọi dạng chấm</option>
              <option value="numeric_unit">Số &amp; Đơn vị SI</option>
              <option value="symbolic">Biểu thức ký hiệu</option>
              <option value="single_choice">Trắc nghiệm</option>
              <option value="true_false">Đúng / Sai</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as PersonalStatusFilter)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
            >
              <option value="all">Mọi trạng thái</option>
              <option value="ac">Đã AC (Xanh)</option>
              <option value="attempted">Thử chưa qua (Đỏ)</option>
              <option value="unattempted">Chưa làm</option>
            </select>
          </div>
        </div>

        {/* Rating Range Filter Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-bold text-slate-600 dark:text-slate-300">Khoảng Rating:</span>
            <input
              type="number"
              min={800}
              max={3500}
              step={100}
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value) || 800)}
              className="w-20 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono font-bold text-center"
            />
            <span className="text-slate-400">–</span>
            <input
              type="number"
              min={800}
              max={3500}
              step={100}
              value={maxRating}
              onChange={(e) => setMaxRating(Number(e.target.value) || 3500)}
              className="w-20 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono font-bold text-center"
            />

            {(
              [
                { label: 'Tất cả', min: 800, max: 3500 },
                { label: '800–1200', min: 800, max: 1200 },
                { label: '1300–1800', min: 1300, max: 1800 },
                { label: '1900–2400', min: 1900, max: 2400 },
                { label: '2500+', min: 2500, max: 3500 },
              ] as const
            ).map((preset) => {
              const active = minRating === preset.min && maxRating === preset.max;
              return (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    setMinRating(preset.min);
                    setMaxRating(preset.max);
                  }}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <span className="text-xs font-semibold text-slate-500">
            Hiển thị <strong>{filteredProblems.length}</strong> / {effectiveProblems.length} bài
          </span>
        </div>
      </div>

      {/* Problemset Archive Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-left text-slate-600 dark:text-slate-300">
                <th className="py-3 px-3 text-center font-bold w-12">TT</th>
                <th className="py-3 px-3 font-bold whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSortToggle('code')}
                    className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer"
                  >
                    Mã bài <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-bold">Tên bài &amp; Thẻ chuyên đề</th>
                <th className="py-3 px-3 font-bold whitespace-nowrap">Cấp độ</th>
                <th className="py-3 px-3 font-bold text-center whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSortToggle('rating')}
                    className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer"
                  >
                    Rating <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 font-bold text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSortToggle('acRate')}
                    className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer"
                  >
                    % AC <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 font-bold text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => handleSortToggle('acUsers')}
                    className="inline-flex items-center gap-1 hover:text-indigo-600 cursor-pointer"
                  >
                    Số AC <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {filteredProblems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    Không có bài tập nào khớp bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredProblems.map((prob) => {
                  const st = statsByProblem[prob.id];
                  const rStyle = getRatingStyle(prob.rating);
                  const rowTint =
                    st?.myStatus === 'ac'
                      ? 'bg-emerald-50/40 dark:bg-emerald-500/5 hover:bg-emerald-50/80 dark:hover:bg-emerald-500/10'
                      : st?.myStatus === 'attempted'
                        ? 'bg-rose-50/40 dark:bg-rose-500/5 hover:bg-rose-50/80 dark:hover:bg-rose-500/10'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40';
                  return (
                    <tr
                      key={prob.id}
                      onClick={() => setSelectedProblemId(prob.id)}
                      className={`transition-colors cursor-pointer ${rowTint}`}
                    >
                      <td className="py-3 px-3 text-center">
                        {st?.myStatus === 'ac' ? (
                          <span title="Đã giải AC">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mx-auto" />
                          </span>
                        ) : st?.myStatus === 'attempted' ? (
                          <span title="Đã thử nhưng chưa AC">
                            <XCircle className="w-4 h-4 text-rose-500 mx-auto" />
                          </span>
                        ) : (
                          <span className="text-slate-300 dark:text-slate-700 font-mono">—</span>
                        )}
                      </td>
                      <td className="py-3 px-3 font-mono font-extrabold text-indigo-700 dark:text-indigo-400 whitespace-nowrap">
                        {prob.code}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white leading-snug flex flex-wrap items-center gap-1.5">
                          <span>{prob.title}</span>
                          {prob.inputType === 'symbolic' && (
                            <span className="px-1.5 py-0.5 rounded bg-violet-100 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 text-[10px] font-mono font-bold">
                              Symbolic
                            </span>
                          )}
                          {prob.answerSpec.sigFigs && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 text-[10px] font-mono font-bold">
                              {prob.answerSpec.sigFigs} SigFigs
                            </span>
                          )}
                          {isTeacher && (st?.openReports ?? 0) > 0 && (
                            <span
                              title="Có báo lỗi mới từ học sinh"
                              className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-600 text-white text-[10px] font-bold"
                            >
                              <AlertCircle className="w-3 h-3" /> {st.openReports}
                            </span>
                          )}
                        </div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {prob.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-500 dark:text-slate-400"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${LEVEL_BADGE_CLASS[prob.level]}`}
                        >
                          {prob.level}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <span
                          className={`px-2 py-0.5 rounded-lg border font-mono text-xs font-extrabold ${rStyle.badgeClass}`}
                        >
                          {prob.rating}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {st && st.totalSubs > 0 ? `${st.acRate}%` : '—'}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold text-slate-700 dark:text-slate-200 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {st?.acUsers ?? 0}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      <InExamWorkspaceTools contextKey="problemset_archive" />
      {showPolygonStudio && (
        <PolygonStudioModal
          currentUser={currentUser}
          onClose={() => setShowPolygonStudio(false)}
        />
      )}
    </div>
  );
};
