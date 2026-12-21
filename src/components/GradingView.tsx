import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileSpreadsheet,
  Loader2,
  MessageSquareText,
  PenLine,
  Save,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wand2,
} from 'lucide-react';
import type {
  EssayQuestion,
  Exam,
  ExamAttempt,
  GeminiConfig,
  ProblemSubmission,
  UserAccount,
} from '../types';
import { geminiAiService } from '../services/geminiAi';
import { applyTeacherGrading, formatDuration, getResultVerdict } from '../utils/scoring';
import { parseEssayAnswerPayload } from '../utils/visionUtils';
import { ExamAnalyticsPanel } from './ExamAnalyticsPanel';
import { MathRenderer } from './MathRenderer';
import { VERDICT_META, VerdictBadge } from './VerdictBadge';

interface GradingViewProps {
  attempts: ExamAttempt[];
  allExams: Exam[];
  problemSubmissions?: ProblemSubmission[];
  currentTeacher: UserAccount;
  geminiConfig: GeminiConfig;
  onOpenAiSettings: () => void;
  onSaveGradedAttempt: (updated: ExamAttempt) => void;
}

function downloadCsv(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const GradingView: React.FC<GradingViewProps> = ({
  attempts,
  allExams,
  problemSubmissions = [],
  currentTeacher,
  geminiConfig,
  onOpenAiSettings,
  onSaveGradedAttempt,
}) => {
  const [viewMode, setViewMode] = useState<'grading' | 'analytics'>('grading');
  const [examFilter, setExamFilter] = useState('all');
  const [classFilter, setClassFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending_grading' | 'graded'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(() => {
    const firstPending = attempts.find((a) => a.status === 'pending_grading');
    return firstPending?.id || attempts[0]?.id || '';
  });

  // Editor state synced when selecting a submission
  const [essayScores, setEssayScores] = useState<Record<string, string>>({});
  const [essayNotes, setEssayNotes] = useState<Record<string, string>>({});
  const [manualOverride, setManualOverride] = useState<string>('');
  const [teacherComment, setTeacherComment] = useState<string>('');
  const [savedBanner, setSavedBanner] = useState<string>('');
  const [aiGradingLoading, setAiGradingLoading] = useState(false);
  const [aiGradingError, setAiGradingError] = useState('');
  const [aiSuggestion, setAiSuggestion] = useState<{
    essaySuggestions: Array<{
      questionId: string;
      suggestedScore: number;
      note: string;
      transcribedLatex?: string;
      mistakeHighlight?: string;
    }>;
    overallComment: string;
    modelUsed: string;
    fallbackFrom?: string;
  } | null>(null);

  const examMap = useMemo(() => {
    const map = new Map<string, Exam>();
    allExams.forEach((e) => map.set(e.id, e));
    return map;
  }, [allExams]);

  const distinctClasses = useMemo(() => {
    const set = new Set<string>();
    attempts.forEach((a) => {
      if (a.studentClass) set.add(a.studentClass);
    });
    return Array.from(set).sort();
  }, [attempts]);

  const distinctExams = useMemo(() => {
    const map = new Map<string, string>();
    attempts.forEach((a) => map.set(a.examId, a.examTitle));
    return Array.from(map.entries());
  }, [attempts]);

  const filteredAttempts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return attempts.filter((a) => {
      if (examFilter !== 'all' && a.examId !== examFilter) return false;
      if (classFilter !== 'all' && a.studentClass !== classFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      if (!q) return true;
      return (
        a.studentName.toLowerCase().includes(q) ||
        a.studentUsername.toLowerCase().includes(q) ||
        a.examTitle.toLowerCase().includes(q) ||
        a.studentClass.toLowerCase().includes(q)
      );
    });
  }, [attempts, examFilter, classFilter, statusFilter, searchQuery]);

  const activeAttempt = useMemo(() => {
    return (
      filteredAttempts.find((a) => a.id === selectedId) ||
      attempts.find((a) => a.id === selectedId) ||
      filteredAttempts[0] ||
      null
    );
  }, [filteredAttempts, attempts, selectedId]);

  const loadSubmissionIntoEditor = (att: ExamAttempt) => {
    setSelectedId(att.id);
    const scores: Record<string, string> = {};
    const notes: Record<string, string> = {};
    att.results
      .filter((r) => r.questionType === 'essay')
      .forEach((r) => {
        const prefilled =
          typeof r.teacherScore === 'number'
            ? r.teacherScore
            : typeof r.aiScore === 'number'
              ? r.aiScore
              : r.earnedPoints || 0;
        scores[r.questionId] = String(prefilled);
        notes[r.questionId] = r.teacherNote || r.aiFeedback || '';
      });
    setEssayScores(scores);
    setEssayNotes(notes);
    setManualOverride(
      typeof att.manualScoreOverride === 'number' ? String(att.manualScoreOverride) : '',
    );
    setTeacherComment(att.teacherComment || '');
    setSavedBanner('');
    setAiSuggestion(null);
    setAiGradingError('');
  };

  // Initialize editor for initial activeAttempt if empty
  React.useEffect(() => {
    if (activeAttempt) {
      loadSubmissionIntoEditor(activeAttempt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeAttempt?.id]);

  const stats = useMemo(() => {
    const total = filteredAttempts.length;
    const pending = filteredAttempts.filter((a) => a.status === 'pending_grading').length;
    const graded = total - pending;
    const avg =
      total > 0 ? filteredAttempts.reduce((s, a) => s + a.score10, 0) / total : null;
    return { total, pending, graded, avg };
  }, [filteredAttempts]);

  const handleSaveGrade = () => {
    if (!activeAttempt) return;
    const numericEssayScores: Record<string, number> = {};
    Object.entries(essayScores).forEach(([qid, val]) => {
      const n = Number(val.replace(',', '.'));
      numericEssayScores[qid] = Number.isFinite(n) ? n : 0;
    });

    const parsedManual =
      manualOverride.trim() !== '' ? Number(manualOverride.replace(',', '.')) : null;
    const manualScoreOverride =
      parsedManual !== null && Number.isFinite(parsedManual) ? parsedManual : null;

    const updated = applyTeacherGrading(activeAttempt, {
      essayScores: numericEssayScores,
      essayNotes,
      manualScoreOverride,
      teacherComment,
      gradedBy: currentTeacher.fullName,
    });

    onSaveGradedAttempt(updated);
    setSavedBanner(
      `Đã lưu điểm (${updated.score10.toFixed(2)}/10) và nhận xét cho ${updated.studentName}!`,
    );
  };

  const handleExportScoreboardCsv = () => {
    const headers = [
      'STT',
      'Họ và tên',
      'Tên đăng nhập',
      'Lớp',
      'Đề thi',
      'Điểm tự động',
      'Điểm tự luận',
      'Điểm tổng (thang 10)',
      'Trạng thái',
      'Số lần vi phạm',
      'Hình thức nộp',
      'Thời gian làm',
      'Nhận xét giáo viên',
      'Ngày nộp',
    ];
    const rows = filteredAttempts.map((a, idx) => [
      String(idx + 1),
      `"${a.studentName.replace(/"/g, '""')}"`,
      a.studentUsername,
      `"${a.studentClass}"`,
      `"${a.examTitle.replace(/"/g, '""')}"`,
      a.objectiveScore.toFixed(2),
      a.essayScore.toFixed(2),
      a.score10.toFixed(2),
      a.status === 'graded' ? 'Đã chấm' : 'Chưa chấm',
      String(a.violationCount ?? 0),
      a.autoSubmittedReason === 'max_violations'
        ? 'Thu bài do vi phạm'
        : a.autoSubmittedReason === 'time_up'
          ? 'Tự nộp hết giờ'
          : 'Thí sinh tự nộp',
      formatDuration(a.durationSeconds),
      `"${(a.teacherComment || '').replace(/"/g, '""')}"`,
      `"${new Date(a.finishedAt).toLocaleString('vi-VN')}"`,
    ]);
    const csv = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    downloadCsv(
      `bang-diem-lop-${classFilter === 'all' ? 'tat-ca' : classFilter}.csv`,
      csv,
    );
  };

  const activeExamObj = activeAttempt ? examMap.get(activeAttempt.examId) : undefined;
  const essayResults = activeAttempt
    ? activeAttempt.results.filter((r) => r.questionType === 'essay')
    : [];

  const liveEssaySum = useMemo(() => {
    return essayResults.reduce((sum, r) => {
      const n = Number((essayScores[r.questionId] || '0').replace(',', '.'));
      const clamped = Number.isFinite(n) ? Math.max(0, Math.min(r.maxPoints, n)) : 0;
      return sum + clamped;
    }, 0);
  }, [essayResults, essayScores]);

  const previewFinalScore = useMemo(() => {
    if (!activeAttempt) return 0;
    if (manualOverride.trim() !== '') {
      const n = Number(manualOverride.replace(',', '.'));
      if (Number.isFinite(n)) return Math.max(0, Math.min(10, n));
    }
    return Math.min(10, Math.round((activeAttempt.objectiveScore + liveEssaySum) * 100) / 100);
  }, [activeAttempt, liveEssaySum, manualOverride]);

  const handleRequestAiGradingSuggestion = async () => {
    if (!activeAttempt) return;
    setAiGradingError('');
    if (!geminiConfig.apiKey.trim()) {
      setAiGradingError('Chưa nhập Gemini API Key. Hãy bấm "Cài đặt AI" để nhập key miễn phí.');
      return;
    }
    setAiGradingLoading(true);
    try {
      const essayItems = essayResults.map((res) => ({
        questionId: res.questionId,
        maxPoints: res.maxPoints,
        question: activeExamObj?.questions.find((q) => q.id === res.questionId) as
          | EssayQuestion
          | undefined,
        studentAnswer:
          typeof res.userAnswer === 'string' && res.userAnswer.trim()
            ? res.userAnswer
            : '(Học sinh bỏ trống)',
      }));

      const suggestion = await geminiAiService.suggestGrading(geminiConfig, {
        attempt: activeAttempt,
        essayItems,
      });
      setAiSuggestion(suggestion);
    } catch (err) {
      setAiGradingError(err instanceof Error ? err.message : 'Lỗi khi gọi Gemini AI gợi ý chấm.');
    } finally {
      setAiGradingLoading(false);
    }
  };

  const handleApplyAiSuggestion = () => {
    if (!aiSuggestion) return;
    const nextScores: Record<string, string> = { ...essayScores };
    const nextNotes: Record<string, string> = { ...essayNotes };
    aiSuggestion.essaySuggestions.forEach((item) => {
      nextScores[item.questionId] = String(item.suggestedScore);
      if (item.note) nextNotes[item.questionId] = item.note;
    });
    setEssayScores(nextScores);
    setEssayNotes(nextNotes);
    if (aiSuggestion.overallComment) {
      setTeacherComment(aiSuggestion.overallComment);
    }
    setSavedBanner('Đã điền gợi ý điểm & nhận xét của AI vào biểu mẫu! Bạn có thể chỉnh sửa rồi bấm "Lưu điểm & Trả bài".');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Chấm bài &amp; Phân tích Khảo thí
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Chấm Tự luận (hỗ trợ ảnh vở viết tay AI Vision), xem phổ điểm Histogram, phân tích phương án nhiễu và cảnh báo bất thường.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="inline-flex items-center p-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <button
              type="button"
              onClick={() => setViewMode('grading')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                viewMode === 'grading'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Chấm bài ({attempts.length})
            </button>
            <button
              type="button"
              onClick={() => setViewMode('analytics')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                viewMode === 'analytics'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Phân tích &amp; Telemetry
            </button>
          </div>

          {viewMode === 'grading' && (
            <button
              type="button"
              onClick={handleExportScoreboardCsv}
              disabled={filteredAttempts.length === 0}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Xuất bảng điểm (.CSV)
            </button>
          )}
        </div>
      </div>

      {viewMode === 'analytics' ? (
        <ExamAnalyticsPanel
          allExams={allExams}
          attempts={attempts}
          problemSubmissions={problemSubmissions}
        />
      ) : (
        <>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Tổng bài nộp</div>
          <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
            {stats.total}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Chờ chấm tự luận</div>
          <div className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
            {stats.pending}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Đã hoàn tất chấm</div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {stats.graded}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <div className="text-xs font-semibold text-slate-500">Điểm TB (theo lọc)</div>
          <div className="mt-1 text-2xl font-extrabold text-indigo-600 dark:text-indigo-400">
            {stats.avg !== null ? stats.avg.toFixed(2) : '—'}
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center gap-3">
        <select
          value={examFilter}
          onChange={(e) => setExamFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold max-w-[260px]"
        >
          <option value="all">Tất cả đề thi</option>
          {distinctExams.map(([id, title]) => (
            <option key={id} value={id}>
              {title}
            </option>
          ))}
        </select>

        <select
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
        >
          <option value="all">Tất cả lớp</option>
          {distinctClasses.map((cls) => (
            <option key={cls} value={cls}>
              Lớp {cls}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | 'pending_grading' | 'graded')
          }
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
        >
          <option value="all">Mọi trạng thái</option>
          <option value="pending_grading">Chưa chấm</option>
          <option value="graded">Đã chấm</option>
        </select>

        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm học sinh, lớp, đề thi..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm"
          />
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left List of Submissions */}
        <aside className="lg:col-span-5 space-y-2.5 max-h-[680px] overflow-y-auto pr-1">
          {filteredAttempts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center">
              <ClipboardCheck className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
                Chưa có bài nộp nào khớp bộ lọc
              </p>
            </div>
          ) : (
            filteredAttempts.map((att) => {
              const isSelected = activeAttempt?.id === att.id;
              return (
                <button
                  key={att.id}
                  type="button"
                  onClick={() => loadSubmissionIntoEditor(att)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm text-slate-900 dark:text-white">
                        {att.studentName}{' '}
                        <span className="ml-1 px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                          {att.studentClass}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {att.examTitle}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                        {att.score10.toFixed(2)}
                      </div>
                      <span
                        className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          att.status === 'pending_grading'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}
                      >
                        {att.status === 'pending_grading' ? 'Chưa chấm' : 'Đã chấm'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
                    <span className="flex items-center gap-2">
                      <span>
                        Tự động: {att.objectiveScore.toFixed(2)}
                        {att.hasEssay
                          ? ` · Tự luận: ${att.essayScore.toFixed(2)}/${att.essayMaxScore.toFixed(2)}`
                          : ''}
                      </span>
                      {(att.violationCount ?? 0) > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 font-bold">
                          {att.violationCount} vi phạm
                        </span>
                      )}
                    </span>
                    <span>
                      {new Date(att.finishedAt).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </button>
              );
            })
          )}
        </aside>

        {/* Right Grading Detail Panel */}
        <section className="lg:col-span-7">
          {activeAttempt ? (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
              {/* Student & Attempt Header */}
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                      Lớp {activeAttempt.studentClass}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        activeAttempt.status === 'pending_grading'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                      }`}
                    >
                      {activeAttempt.status === 'pending_grading' ? 'Chờ giáo viên chấm' : 'Đã chấm điểm'}
                    </span>
                  </div>
                  <h2 className="mt-2 text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeAttempt.studentName}{' '}
                    <span className="font-mono text-xs font-normal text-slate-500">
                      (@{activeAttempt.studentUsername})
                    </span>
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                    {activeAttempt.examTitle}
                  </p>
                </div>

                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-500">Điểm tổng dự kiến</div>
                  <div className="text-3xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
                    {previewFinalScore.toFixed(2)}
                    <span className="text-sm text-slate-400 font-sans">/10</span>
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11px] text-slate-500 mt-0.5">
                    <Clock className="w-3 h-3" /> {formatDuration(activeAttempt.durationSeconds)}
                  </div>
                </div>
              </div>

              {/* Anti-Cheating Proctoring Audit Log */}
              <div
                className={`rounded-2xl border p-4 space-y-2 text-xs ${
                  (activeAttempt.violationCount ?? 0) > 0
                    ? 'border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10'
                    : 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-500/10'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-extrabold flex items-center gap-1.5">
                    {(activeAttempt.violationCount ?? 0) > 0 ? (
                      <>
                        <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                        <span className="text-rose-800 dark:text-rose-200">
                          Giám sát phòng thi: Phát hiện {activeAttempt.violationCount} lần vi phạm
                        </span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        <span className="text-emerald-800 dark:text-emerald-200">
                          Giám sát phòng thi: Không ghi nhận vi phạm quy chế (0 lỗi)
                        </span>
                      </>
                    )}
                  </div>
                  {activeAttempt.autoSubmittedReason === 'max_violations' && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold">
                      Tự động thu bài do vượt quá giới hạn vi phạm
                    </span>
                  )}
                  {activeAttempt.autoSubmittedReason === 'time_up' && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                      Tự động nộp khi hết giờ (00:00)
                    </span>
                  )}
                </div>

                {Array.isArray(activeAttempt.violationLogs) &&
                  activeAttempt.violationLogs.length > 0 && (
                    <div className="pt-1.5 border-t border-rose-200/70 dark:border-rose-500/20 space-y-1 max-h-36 overflow-y-auto">
                      {activeAttempt.violationLogs.map((log, i) => (
                        <div
                          key={log.id || i}
                          className="text-rose-900 dark:text-rose-200 flex items-start gap-2"
                        >
                          <span className="font-mono font-bold shrink-0">
                            [{new Date(log.timestamp).toLocaleTimeString('vi-VN')}]
                          </span>
                          <span>{log.message}</span>
                        </div>
                      ))}
                    </div>
                  )}
              </div>

              {/* AI Grading Assistant Toolbar */}
              <div className="rounded-2xl border border-violet-200 dark:border-violet-500/30 bg-violet-50/60 dark:bg-violet-500/10 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-violet-900 dark:text-violet-200">
                    <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                    <span>Trợ lý AI hỗ trợ chấm tự luận &amp; soạn lời phê</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {!geminiConfig.apiKey && (
                      <button
                        type="button"
                        onClick={onOpenAiSettings}
                        className="px-3 py-1.5 rounded-xl border border-violet-300 dark:border-violet-500/40 text-violet-800 dark:text-violet-200 text-xs font-bold cursor-pointer"
                      >
                        Nhập API Key
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={aiGradingLoading}
                      onClick={() => void handleRequestAiGradingSuggestion()}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                    >
                      {aiGradingLoading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          AI đang đọc bài làm...
                        </>
                      ) : (
                        <>
                          <Wand2 className="w-3.5 h-3.5" />
                          AI gợi ý chấm &amp; nhận xét
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {aiGradingError && (
                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
                    <span className="flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      {aiGradingError}
                    </span>
                    <button
                      type="button"
                      onClick={onOpenAiSettings}
                      className="underline font-bold shrink-0 cursor-pointer"
                    >
                      Cài đặt AI
                    </button>
                  </div>
                )}

                {aiSuggestion && (
                  <div className="rounded-xl bg-white dark:bg-slate-900 border border-violet-200 dark:border-violet-500/30 p-3.5 space-y-2.5 text-xs">
                    {aiSuggestion.essaySuggestions.length > 0 && (
                      <div className="space-y-1.5">
                        <div className="font-bold text-violet-700 dark:text-violet-300">
                          Điểm tự luận AI đề xuất:
                        </div>
                        {aiSuggestion.essaySuggestions.map((s, i) => (
                          <div key={s.questionId} className="text-slate-700 dark:text-slate-200 space-y-1">
                            <div>
                              • <strong>Câu tự luận {i + 1}:</strong>{' '}
                              <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400">
                                {s.suggestedScore} đ
                              </span>
                              {s.note ? ` — ${s.note}` : ''}
                            </div>
                            {s.transcribedLatex && (
                              <div className="ml-3 p-2 rounded-lg bg-sky-50/70 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30">
                                <span className="font-bold text-sky-700 dark:text-sky-300">Phiên âm viết tay: </span>
                                <MathRenderer text={s.transcribedLatex} />
                              </div>
                            )}
                            {s.mistakeHighlight && (
                              <div className="ml-3 p-2 rounded-lg bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200">
                                <strong>Dòng biến đổi sai: </strong>
                                <MathRenderer text={s.mistakeHighlight} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    <div>
                      <div className="font-bold text-violet-700 dark:text-violet-300">
                        Nhận xét tổng quát AI đề xuất:
                      </div>
                      <p className="mt-0.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                        {aiSuggestion.overallComment}
                      </p>
                    </div>
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-500">
                        {aiSuggestion.fallbackFrom
                          ? `Dự phòng: ${aiSuggestion.fallbackFrom} → ${aiSuggestion.modelUsed}`
                          : `Xử lý bởi: ${aiSuggestion.modelUsed}`}
                      </span>
                      <button
                        type="button"
                        onClick={handleApplyAiSuggestion}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Áp dụng gợi ý vào ô điểm &amp; nhận xét
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Objective Summary + Online Judge Verdict Strip */}
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 p-4 space-y-3 text-xs sm:text-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      Phần chấm tự động (Trắc nghiệm, Đúng/Sai, Trả lời ngắn):
                    </span>
                    <div className="text-xs text-slate-500 mt-0.5">
                      Đúng trọn (AC): {activeAttempt.fullyCorrectCount} · Một phần (PA): {activeAttempt.partialCount} · Sai/Bỏ trống: {activeAttempt.wrongCount}
                    </div>
                  </div>
                  <div className="font-mono text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                    {activeAttempt.objectiveScore.toFixed(2)} đ
                  </div>
                </div>

                {activeAttempt.results.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-200/70 dark:border-slate-700/70">
                    <span className="text-[11px] font-bold text-slate-500 mr-1">Verdict:</span>
                    {activeAttempt.results.map((r, i) => {
                      const v = getResultVerdict(r);
                      return (
                        <span
                          key={r.questionId}
                          title={`Câu ${i + 1}: ${VERDICT_META[v].label} (${r.earnedPoints.toFixed(2)}/${r.maxPoints.toFixed(2)}đ)`}
                          className={`inline-flex items-center justify-center min-w-[26px] h-6 px-1.5 rounded border font-mono text-[10px] font-extrabold ${VERDICT_META[v].cellClass}`}
                        >
                          {i + 1}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Essay Questions Grading */}
              {essayResults.length > 0 ? (
                <div className="space-y-4">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <PenLine className="w-4 h-4 text-indigo-500" />
                    Chấm điểm phần Tự luận ({essayResults.length} câu · tối đa{' '}
                    {activeAttempt.essayMaxScore.toFixed(2)} đ)
                  </h3>

                  {essayResults.map((res, idx) => {
                    const qObj = activeExamObj?.questions.find(
                      (q) => q.id === res.questionId,
                    ) as EssayQuestion | undefined;
                    const parsedEssay = parseEssayAnswerPayload(res.userAnswer);
                    const studentAnswerText = parsedEssay.text.trim();

                    return (
                      <div
                        key={res.questionId}
                        className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/30 dark:bg-indigo-950/20 p-4 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                              Câu tự luận {idx + 1}
                            </span>
                            <VerdictBadge verdict={getResultVerdict(res)} />
                          </div>
                          <span className="text-xs font-mono font-bold text-indigo-700 dark:text-indigo-300">
                            Tối đa: {res.maxPoints.toFixed(2)} điểm
                          </span>
                        </div>

                        {qObj && (
                          <div className="text-sm font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                            <MathRenderer text={qObj.prompt} />
                          </div>
                        )}

                        {/* Student Response (Text + Handwritten Notebook Photo) */}
                        <div className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-3.5 space-y-2">
                          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            Bài làm của học sinh:
                          </div>
                          {studentAnswerText ? (
                            <div className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                              <MathRenderer text={studentAnswerText} />
                            </div>
                          ) : !parsedEssay.imageDataUrl ? (
                            <div className="text-sm text-slate-400 italic">
                              (Học sinh bỏ trống câu này)
                            </div>
                          ) : null}
                          {parsedEssay.imageDataUrl && (
                            <div className="space-y-1.5">
                              <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                                Ảnh chụp vở viết tay của học sinh:
                              </div>
                              <img
                                src={parsedEssay.imageDataUrl}
                                alt={`Ảnh bài viết tay câu ${idx + 1}`}
                                className="max-h-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white object-contain"
                              />
                            </div>
                          )}
                        </div>

                        {/* AI Vision Transcription & Mistake Highlight */}
                        {res.aiCriteria?.transcribedLatex && (
                          <div className="rounded-xl bg-sky-50/70 dark:bg-sky-500/10 border border-sky-200 dark:border-sky-500/30 p-3 text-xs space-y-1">
                            <div className="font-extrabold text-sky-800 dark:text-sky-300">
                              AI Vision phiên âm chữ viết tay → LaTeX:
                            </div>
                            <div className="whitespace-pre-wrap leading-relaxed text-slate-800 dark:text-slate-100">
                              <MathRenderer text={res.aiCriteria.transcribedLatex} />
                            </div>
                          </div>
                        )}
                        {res.aiCriteria?.mistakeHighlight && (
                          <div className="rounded-xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-3 text-xs text-rose-800 dark:text-rose-200">
                            <strong>AI chỉ ra lỗi biến đổi: </strong>
                            <MathRenderer text={res.aiCriteria.mistakeHighlight} />
                          </div>
                        )}

                        {/* AI Judge Pre-grading Feedback (if already judged by Gemini) */}
                        {res.aiFeedback && (
                          <div className="rounded-xl bg-violet-50/70 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 p-3 text-xs text-violet-950 dark:text-violet-200 space-y-1">
                            <div className="font-bold flex items-center justify-between">
                              <span>AI Judge đã chấm sơ bộ:</span>
                              {typeof res.aiScore === 'number' && (
                                <span className="font-mono">{res.aiScore.toFixed(2)}/{res.maxPoints.toFixed(2)} đ</span>
                              )}
                            </div>
                            <div className="leading-relaxed">
                              <MathRenderer text={res.aiFeedback} />
                            </div>
                          </div>
                        )}

                        {/* Sample Answer / Rubric */}
                        {qObj?.sampleAnswer && (
                          <div className="rounded-xl bg-emerald-50/60 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/20 p-3 text-xs text-emerald-900 dark:text-emerald-200">
                            <strong className="inline-flex items-center gap-1 mb-1">
                              <Sparkles className="w-3.5 h-3.5" /> Đáp án mẫu / Biểu điểm:
                            </strong>
                            <div>
                              <MathRenderer text={qObj.sampleAnswer} />
                            </div>
                          </div>
                        )}

                        {/* Teacher Score & Per-question Note */}
                        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-1">
                          <div className="sm:col-span-4">
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                              Điểm chấm (0 – {res.maxPoints.toFixed(2)})
                            </label>
                            <input
                              type="number"
                              step="0.05"
                              min={0}
                              max={res.maxPoints}
                              value={essayScores[res.questionId] ?? '0'}
                              onChange={(e) =>
                                setEssayScores((prev) => ({
                                  ...prev,
                                  [res.questionId]: e.target.value,
                                }))
                              }
                              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-sm font-bold"
                            />
                          </div>
                          <div className="sm:col-span-8">
                            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                              Ghi chú riêng cho câu này (tùy chọn)
                            </label>
                            <input
                              type="text"
                              value={essayNotes[res.questionId] ?? ''}
                              onChange={(e) =>
                                setEssayNotes((prev) => ({
                                  ...prev,
                                  [res.questionId]: e.target.value,
                                }))
                              }
                              placeholder="VD: Trình bày rõ ràng, thiếu đơn vị ở dòng cuối (-0.25đ)..."
                              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm"
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-xs text-slate-500 italic">
                  Bài làm này không có câu Tự luận. Bạn vẫn có thể điều chỉnh điểm tổng hoặc viết lời phê gửi học sinh bên dưới.
                </div>
              )}

              {/* Overall Adjustment & Teacher Comment */}
              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Điều chỉnh điểm tổng thủ công (để trống = tự cộng)
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min={0}
                      max={10}
                      value={manualOverride}
                      onChange={(e) => setManualOverride(e.target.value)}
                      placeholder={`Tự cộng: ${Math.min(10, activeAttempt.objectiveScore + liveEssaySum).toFixed(2)}`}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                    <MessageSquareText className="w-3.5 h-3.5 text-indigo-500" />
                    Nhận xét chi tiết của giáo viên (học sinh sẽ thấy ở trang kết quả &amp; Tổng quan)
                  </label>
                  <textarea
                    rows={3}
                    value={teacherComment}
                    onChange={(e) => setTeacherComment(e.target.value)}
                    placeholder="Viết lời khen, nhận xét điểm mạnh và kiến thức cần ôn bổ sung..."
                    className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                </div>

                {savedBanner && (
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs sm:text-sm font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>{savedBanner}</span>
                  </div>
                )}

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveGrade}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    Lưu điểm &amp; Trả bài
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center text-slate-500">
              Chọn một bài nộp ở danh sách bên trái để xem chi tiết và chấm điểm.
            </div>
          )}
        </section>
      </div>
        </>
      )}
    </div>
  );
};
