import React, { useMemo, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Eye,
  Flag,
  Lock,
  RefreshCw,
  Search,
  User,
  X,
} from 'lucide-react';
import type {
  JudgeVerdict,
  PhysicsProblem,
  ProblemReport,
  ProblemSubmission,
  UserAccount,
} from '../types';
import { getRatingStyle } from '../utils/physicsJudgeEngine';
import { VerdictBadge } from './VerdictBadge';

interface StatusViewProps {
  currentUser: UserAccount;
  problems: PhysicsProblem[];
  submissions: ProblemSubmission[];
  reports: ProblemReport[];
  onOpenProblem: (problemId: string) => void;
  onRejudgeProblem: (problemId: string) => { totalRejudged: number; changedCount: number };
  onResolveReport: (reportId: string, teacherNote: string) => void;
}

type StatusSubTab = 'submissions' | 'reports';

const VERDICT_FILTER_OPTIONS: Array<{ id: 'all' | JudgeVerdict; label: string }> = [
  { id: 'all', label: 'Mọi Verdict' },
  { id: 'AC', label: 'AC · Đạt' },
  { id: 'PA', label: 'PA · Một phần' },
  { id: 'WA', label: 'WA · Sai đáp án' },
  { id: 'UE', label: 'UE · Sai đơn vị SI' },
  { id: 'TLE', label: 'TLE · Quá thời gian' },
  { id: 'UA', label: 'UA · Bỏ trống' },
];

export const StatusView: React.FC<StatusViewProps> = ({
  currentUser,
  problems,
  submissions,
  reports,
  onOpenProblem,
  onRejudgeProblem,
  onResolveReport,
}) => {
  const isTeacher = currentUser.role === 'teacher';
  const [subTab, setSubTab] = useState<StatusSubTab>('submissions');
  const [searchQuery, setSearchQuery] = useState('');
  const [problemFilter, setProblemFilter] = useState<string>('all');
  const [verdictFilter, setVerdictFilter] = useState<'all' | JudgeVerdict>('all');
  const [onlyMine, setOnlyMine] = useState(false);

  // Submission inspector modal
  const [inspectSub, setInspectSub] = useState<ProblemSubmission | null>(null);

  // Teacher batch rejudge toolbar
  const [rejudgeProblemId, setRejudgeProblemId] = useState<string>(problems[0]?.id ?? '');
  const [rejudgeBanner, setRejudgeBanner] = useState('');

  // Teacher resolve report state
  const [noteByReportId, setNoteByReportId] = useState<Record<string, string>>({});

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'open').length,
    [reports],
  );

  const visibleReports = useMemo(() => {
    if (isTeacher) return reports;
    return reports.filter((r) => r.reporterId === currentUser.id);
  }, [reports, isTeacher, currentUser.id]);

  const filteredSubmissions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return submissions.filter((s) => {
      if (onlyMine && s.studentId !== currentUser.id) return false;
      if (problemFilter !== 'all' && s.problemId !== problemFilter) return false;
      if (verdictFilter !== 'all' && s.verdict !== verdictFilter) return false;
      if (!q) return true;
      return `#${s.seqNumber} ${s.studentName} ${s.studentClass} ${s.problemCode} ${s.problemTitle} ${s.verdict}`
        .toLowerCase()
        .includes(q);
    });
  }, [submissions, onlyMine, currentUser.id, problemFilter, verdictFilter, searchQuery]);

  const handleBatchRejudge = (pid: string) => {
    if (!isTeacher || !pid) return;
    const targetProb = problems.find((p) => p.id === pid);
    const res = onRejudgeProblem(pid);
    setRejudgeBanner(
      `Rejudge hoàn tất bài ${targetProb?.code || pid}: đã chấm lại ${res.totalRejudged} lượt nộp (${res.changedCount} lượt thay đổi Verdict/Điểm · BXH đã cập nhật).`,
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 mb-1.5">
            <Activity className="w-3.5 h-3.5" />
            Real-time Judge Queue · RBAC Privacy &amp; Teacher Rejudge
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Nhật ký nộp bài (Status / Submissions)
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {isTeacher
              ? 'Giáo viên có toàn quyền xem chi tiết mọi bài nộp, chấm lại hàng loạt (Rejudge) và xử lý báo lỗi đề từ học sinh.'
              : 'Theo dõi trạng thái chấm trực tiếp toàn hệ thống. Bạn chỉ có thể mở xem chi tiết bài làm của chính mình.'}
          </p>
        </div>

        {/* Switcher: Submissions vs Problem Reports */}
        <div className="inline-flex items-center p-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setSubTab('submissions')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
              subTab === 'submissions'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            Lượt nộp ({submissions.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('reports')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer ${
              subTab === 'reports'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Flag className="w-4 h-4" />
            Báo lỗi đề ({visibleReports.length})
            {isTeacher && openReportsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold">
                {openReportsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* ================= SUB-TAB 1: SUBMISSIONS LOG ================= */}
      {subTab === 'submissions' ? (
        <>
          {/* Teacher Batch Rejudge Control */}
          {isTeacher && (
            <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/60 dark:bg-amber-500/10 p-4 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-amber-950 dark:text-amber-200 flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                    Chấm lại hàng loạt (Batch Rejudge — Quản trị Giáo viên)
                  </div>
                  <p className="text-xs text-amber-900/80 dark:text-amber-300/80 mt-0.5">
                    Chọn một bài để chấm lại toàn bộ các lượt nộp đã có theo đáp án &amp; biên độ sai số hiện hành.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={rejudgeProblemId}
                    onChange={(e) => setRejudgeProblemId(e.target.value)}
                    className="px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-900 text-xs font-bold"
                  >
                    {problems.map((p) => {
                      const cnt = submissions.filter((s) => s.problemId === p.id).length;
                      return (
                        <option key={p.id} value={p.id}>
                          {p.code} — {p.title} ({cnt} lượt)
                        </option>
                      );
                    })}
                  </select>
                  <button
                    type="button"
                    onClick={() => handleBatchRejudge(rejudgeProblemId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-extrabold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Rejudge hàng loạt
                  </button>
                </div>
              </div>
              {rejudgeBanner && (
                <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold text-emerald-800 dark:text-emerald-300">
                  {rejudgeBanner}
                </div>
              )}
            </div>
          )}

          {/* Filters */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 grid grid-cols-1 md:grid-cols-12 gap-3 shadow-xs">
            <div className="md:col-span-4 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm #ID, tên thí sinh, mã bài..."
                className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={problemFilter}
                onChange={(e) => setProblemFilter(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
              >
                <option value="all">Tất cả bài tập</option>
                {problems.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.code} — {p.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-3">
              <select
                value={verdictFilter}
                onChange={(e) => setVerdictFilter(e.target.value as 'all' | JudgeVerdict)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
              >
                {VERDICT_FILTER_OPTIONS.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2 flex items-center">
              <button
                type="button"
                onClick={() => setOnlyMine((v) => !v)}
                className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold cursor-pointer ${
                  onlyMine
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                Chỉ bài của tôi
              </button>
            </div>
          </div>

          {/* Submissions Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-left text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-4 font-bold whitespace-nowrap">#ID</th>
                    <th className="py-3 px-3 font-bold whitespace-nowrap">Thời gian</th>
                    <th className="py-3 px-3 font-bold">Thí sinh</th>
                    <th className="py-3 px-3 font-bold">Bài tập</th>
                    <th className="py-3 px-3 font-bold text-center">Verdict</th>
                    <th className="py-3 px-3 font-bold text-right">Điểm</th>
                    <th className="py-3 px-3 font-bold text-right whitespace-nowrap">T.gian chấm</th>
                    <th className="py-3 px-4 font-bold text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {filteredSubmissions.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-slate-500">
                        Chưa có lượt nộp bài nào phù hợp. Hãy vào tab <strong>Bài tập (Problemset)</strong> để thử sức!
                      </td>
                    </tr>
                  ) : (
                    filteredSubmissions.map((sub) => {
                      const canInspect = isTeacher || sub.studentId === currentUser.id;
                      const rStyle = getRatingStyle(sub.problemRating);
                      return (
                        <tr
                          key={sub.id}
                          className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono font-bold text-slate-600 dark:text-slate-300 whitespace-nowrap">
                            #{sub.seqNumber}
                          </td>
                          <td className="py-3 px-3 text-xs text-slate-500 whitespace-nowrap">
                            {new Date(sub.submittedAt).toLocaleString('vi-VN')}
                            {sub.rejudgedAt && (
                              <span className="ml-1.5 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                                Rejudged
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 whitespace-nowrap">
                            <div className="font-bold text-slate-900 dark:text-white">
                              {sub.studentName}
                            </div>
                            <div className="text-[11px] text-slate-500">{sub.studentClass}</div>
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              onClick={() => onOpenProblem(sub.problemId)}
                              className="text-left group cursor-pointer"
                            >
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400 group-hover:underline">
                                  {sub.problemCode}
                                </span>
                                <span
                                  className={`px-1.5 py-0.2 rounded border font-mono text-[10px] font-bold ${rStyle.badgeClass}`}
                                >
                                  {sub.problemRating}
                                </span>
                              </div>
                              <div className="text-xs text-slate-700 dark:text-slate-300 line-clamp-1">
                                {sub.problemTitle}
                              </div>
                            </button>
                          </td>
                          <td className="py-3 px-3 text-center whitespace-nowrap">
                            <VerdictBadge verdict={sub.verdict} />
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-extrabold text-slate-800 dark:text-slate-100 whitespace-nowrap">
                            {sub.score}/{sub.maxScore}
                          </td>
                          <td className="py-3 px-3 text-right font-mono text-xs text-slate-500 whitespace-nowrap">
                            {sub.elapsedMs} ms
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            {canInspect ? (
                              <button
                                type="button"
                                onClick={() => setInspectSub(sub)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-100 cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Xem
                              </button>
                            ) : (
                              <span
                                title="Học sinh chỉ được xem chi tiết bài nộp của chính mình"
                                className="inline-flex items-center gap-1 text-[11px] text-slate-400 font-semibold"
                              >
                                <Lock className="w-3 h-3" /> Riêng tư
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* ================= SUB-TAB 2: PROBLEM REPORTS ================= */
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
              Danh sách Báo lỗi đề bài ({visibleReports.length})
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {isTeacher
                ? 'Kiểm tra phản hồi từ học sinh, mở đề bài để chỉnh đáp án/sai số và chạy Rejudge nếu cần.'
                : 'Theo dõi trạng thái xử lý các báo lỗi đề bài bạn đã gửi cho Giáo viên.'}
            </p>
          </div>

          {visibleReports.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Chưa có báo lỗi đề bài nào.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {visibleReports.map((rep) => (
                <div key={rep.id} className="p-4 sm:p-5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenProblem(rep.problemId)}
                        className="font-mono text-xs font-extrabold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 hover:underline cursor-pointer"
                      >
                        {rep.problemCode}
                      </button>
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {rep.problemTitle}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          rep.status === 'resolved'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                        }`}
                      >
                        {rep.status === 'resolved' ? 'Đã xử lý' : 'Chờ xử lý'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {rep.reporterName} ({rep.reporterClass}) ·{' '}
                      {new Date(rep.createdAt).toLocaleString('vi-VN')}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl p-3 border border-slate-100 dark:border-slate-800">
                    {rep.message}
                  </p>

                  {rep.status === 'resolved' ? (
                    <div className="text-xs text-emerald-700 dark:text-emerald-300 font-semibold flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Phản hồi Giáo viên: {rep.teacherNote}
                    </div>
                  ) : (
                    isTeacher && (
                      <div className="flex flex-col sm:flex-row gap-2 pt-1">
                        <input
                          type="text"
                          value={noteByReportId[rep.id] ?? ''}
                          onChange={(e) =>
                            setNoteByReportId((prev) => ({ ...prev, [rep.id]: e.target.value }))
                          }
                          placeholder="Ghi chú xử lý của Giáo viên (VD: Đã nới biên độ sai số & Rejudge)..."
                          className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => onOpenProblem(rep.problemId)}
                          className="px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                        >
                          Mở đề &amp; Sửa
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onResolveReport(rep.id, noteByReportId[rep.id] ?? '')
                          }
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                        >
                          Đánh dấu đã xử lý
                        </button>
                      </div>
                    )
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ================= SUBMISSION INSPECTOR MODAL ================= */}
      {inspectSub && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setInspectSub(null)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono font-extrabold text-sm text-indigo-600 dark:text-indigo-400">
                  Submission #{inspectSub.seqNumber}
                </span>
                <VerdictBadge verdict={inspectSub.verdict} showFullLabel />
              </div>
              <button
                type="button"
                onClick={() => setInspectSub(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-5 space-y-4 max-h-[75vh] overflow-y-auto text-xs sm:text-sm">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-500">Thí sinh</div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {inspectSub.studentName} ({inspectSub.studentClass})
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-500">Bài tập &amp; Điểm</div>
                  <div className="font-bold text-slate-900 dark:text-white mt-0.5">
                    {inspectSub.problemCode} · {inspectSub.score}/{inspectSub.maxScore} điểm
                  </div>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-slate-500 mb-1">Đáp án đã nộp:</div>
                <div className="p-3 rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs overflow-x-auto">
                  {inspectSub.displayAnswer}
                </div>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 space-y-1">
                <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Kết luận của Judge Engine ({inspectSub.elapsedMs} ms):
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {inspectSub.judgeMessage}
                </p>
              </div>

              {inspectSub.testcaseResults && inspectSub.testcaseResults.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-slate-500 mb-1.5">
                    Chi tiết 5 bộ test ngẫu nhiên (Multi-testcase Symbolic):
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                    <table className="w-full text-[11px] font-mono border-collapse">
                      <thead>
                        <tr className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 text-left">
                          <th className="py-2 px-2.5">Test</th>
                          <th className="py-2 px-2.5">Đầu vào</th>
                          <th className="py-2 px-2.5 text-right">Kỳ vọng</th>
                          <th className="py-2 px-2.5 text-right">Bài nộp</th>
                          <th className="py-2 px-2.5 text-right">TT</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {inspectSub.testcaseResults.map((tc) => (
                          <tr key={tc.index}>
                            <td className="py-1.5 px-2.5 font-bold">#{tc.index}</td>
                            <td className="py-1.5 px-2.5 text-slate-600 dark:text-slate-300">
                              {Object.entries(tc.inputs)
                                .map(([k, v]) => `${k}=${v}`)
                                .join(', ')}
                            </td>
                            <td className="py-1.5 px-2.5 text-right">
                              {tc.expected.toPrecision(4)}
                            </td>
                            <td className="py-1.5 px-2.5 text-right">
                              {tc.actual !== null ? tc.actual.toPrecision(4) : 'ERR'}
                            </td>
                            <td className="py-1.5 px-2.5 text-right font-extrabold">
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
                </div>
              )}

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    const pid = inspectSub.problemId;
                    setInspectSub(null);
                    onOpenProblem(pid);
                  }}
                  className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Đi tới đề bài {inspectSub.problemCode} →
                </button>
                {isTeacher && (
                  <button
                    type="button"
                    onClick={() => {
                      handleBatchRejudge(inspectSub.problemId);
                      setInspectSub(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Rejudge bài {inspectSub.problemCode}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
