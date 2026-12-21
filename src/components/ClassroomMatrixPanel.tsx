import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Download,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import type { PhysicsProblem, ProblemSubmission, UserAccount } from '../types';
import { downloadCsv } from './lab/labUtils';

interface ClassroomMatrixPanelProps {
  accounts: UserAccount[];
  problems: PhysicsProblem[];
  problemSubmissions: ProblemSubmission[];
}

interface HomeworkAssignment {
  id: string;
  title: string;
  className: string; // 'ALL' hoặc tên lớp cụ thể (VD: '10 Lý', '11A1', 'Đội tuyển HSG')
  deadline: string; // ISO datetime
  problemIds: string[];
  createdAt: string;
}

const ASSIGNMENTS_KEY = 'vatli_thpt_classroom_assignments_v1';

function loadAssignments(problems: PhysicsProblem[]): HomeworkAssignment[] {
  try {
    const raw = localStorage.getItem(ASSIGNMENTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HomeworkAssignment[];
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // ignore
  }
  const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16);
  return [
    {
      id: 'hw-default-1',
      title: 'Bài tập tuần 1 — Cơ học, Dao động & Điện từ nền tảng',
      className: 'ALL',
      deadline: nextWeek,
      problemIds: problems.slice(0, 6).map((p) => p.id),
      createdAt: new Date().toISOString(),
    },
  ];
}

export const ClassroomMatrixPanel: React.FC<ClassroomMatrixPanelProps> = ({
  accounts,
  problems,
  problemSubmissions,
}) => {
  const students = useMemo(
    () => accounts.filter((a) => a.role === 'student'),
    [accounts],
  );

  const distinctClasses = useMemo(() => {
    const set = new Set<string>(['10 Lý', '11A1', '12A1', 'Đội tuyển HSG']);
    students.forEach((s) => {
      if (s.className) set.add(s.className);
    });
    return Array.from(set).sort();
  }, [students]);

  const [assignments, setAssignments] = useState<HomeworkAssignment[]>(() =>
    loadAssignments(problems),
  );
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>(
    assignments[0]?.id ?? '',
  );
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Create form state
  const [hwTitle, setHwTitle] = useState('');
  const [hwClass, setHwClass] = useState('ALL');
  const [hwDeadline, setHwDeadline] = useState(() =>
    new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().slice(0, 16),
  );
  const [hwProblemIds, setHwProblemIds] = useState<string[]>(
    problems.slice(0, 5).map((p) => p.id),
  );

  useEffect(() => {
    try {
      localStorage.setItem(ASSIGNMENTS_KEY, JSON.stringify(assignments));
    } catch {
      // ignore
    }
  }, [assignments]);

  const activeAssignment =
    assignments.find((a) => a.id === selectedAssignmentId) ?? assignments[0] ?? null;

  const problemMap = useMemo(() => {
    const m = new Map<string, PhysicsProblem>();
    problems.forEach((p) => m.set(p.id, p));
    return m;
  }, [problems]);

  const visibleStudents = useMemo(() => {
    const targetCls =
      classFilter !== 'ALL'
        ? classFilter
        : activeAssignment && activeAssignment.className !== 'ALL'
          ? activeAssignment.className
          : 'ALL';
    if (targetCls === 'ALL') return students;
    return students.filter((s) => s.className === targetCls);
  }, [students, classFilter, activeAssignment]);

  const assignedProblems = useMemo(() => {
    if (!activeAssignment) return [];
    return activeAssignment.problemIds
      .map((id) => problemMap.get(id))
      .filter((p): p is PhysicsProblem => Boolean(p));
  }, [activeAssignment, problemMap]);

  // Matrix cell evaluator: green (AC on time), yellow (tried or late AC), red (missing)
  const getCellState = (studentId: string, problemId: string) => {
    const subs = problemSubmissions.filter(
      (s) => s.studentId === studentId && s.problemId === problemId,
    );
    if (subs.length === 0) {
      return { status: 'missing' as const, label: '—', score: 0, tries: 0 };
    }
    const bestScore = Math.max(...subs.map((s) => s.score));
    const acSub = subs.find((s) => s.verdict === 'AC');
    const deadlineMs = activeAssignment?.deadline
      ? new Date(activeAssignment.deadline).getTime()
      : Infinity;

    if (acSub) {
      const subMs = new Date(acSub.submittedAt).getTime();
      const isLate = Number.isFinite(deadlineMs) && subMs > deadlineMs;
      return {
        status: isLate ? ('late' as const) : ('ac' as const),
        label: isLate ? 'AC trễ' : 'AC',
        score: bestScore,
        tries: subs.length,
      };
    }
    return {
      status: 'tried' as const,
      label: `${bestScore}đ (${subs.length})`,
      score: bestScore,
      tries: subs.length,
    };
  };

  const handleCreateAssignment = () => {
    if (!hwTitle.trim() || hwProblemIds.length === 0) return;
    const item: HomeworkAssignment = {
      id: `hw-${Date.now()}`,
      title: hwTitle.trim(),
      className: hwClass,
      deadline: hwDeadline,
      problemIds: hwProblemIds,
      createdAt: new Date().toISOString(),
    };
    setAssignments((prev) => [item, ...prev]);
    setSelectedAssignmentId(item.id);
    setHwTitle('');
    setShowCreateForm(false);
  };

  const handleExportMatrixCsv = () => {
    if (!activeAssignment) return;
    const headers = [
      'STT',
      'Họ và tên',
      'Lớp',
      ...assignedProblems.map((p) => `${p.code} (${p.maxScore}đ)`),
      'Số bài AC',
      'Tổng điểm',
      'Tỷ lệ hoàn thành (%)',
    ];
    const rows = visibleStudents.map((st, idx) => {
      let acCount = 0;
      let totalScore = 0;
      const cells = assignedProblems.map((p) => {
        const c = getCellState(st.id, p.id);
        if (c.status === 'ac' || c.status === 'late') acCount += 1;
        totalScore += c.score;
        return c.status === 'missing' ? '0 (Chưa làm)' : `${c.score} (${c.label})`;
      });
      const pct = Math.round((acCount / Math.max(1, assignedProblems.length)) * 100);
      return [idx + 1, st.fullName, st.className, ...cells, acCount, totalScore, `${pct}%`];
    });
    downloadCsv(`ma-tran-bai-tap-${activeAssignment.className}.csv`, headers, rows);
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeAssignment?.id ?? ''}
            onChange={(e) => setSelectedAssignmentId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-bold"
          >
            {assignments.map((a) => (
              <option key={a.id} value={a.id}>
                {a.title} ({a.className === 'ALL' ? 'Tất cả lớp' : `Lớp ${a.className}`})
              </option>
            ))}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-bold"
          >
            <option value="ALL">Lọc: Tất cả lớp</option>
            {distinctClasses.map((c) => (
              <option key={c} value={c}>
                Lớp {c}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Giao bộ bài tập mới
          </button>
          <button
            type="button"
            onClick={handleExportMatrixCsv}
            disabled={!activeAssignment || visibleStudents.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Xuất báo cáo lớp (.CSV)
          </button>
        </div>
      </div>

      {/* Create Homework Form */}
      {showCreateForm && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-3 text-xs">
          <div className="font-extrabold text-sm text-indigo-900 dark:text-indigo-200 flex items-center gap-1.5">
            <ClipboardList className="w-4 h-4" />
            Giao bộ bài tập Problemset theo lớp &amp; Hạn nộp (Deadline)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              value={hwTitle}
              onChange={(e) => setHwTitle(e.target.value)}
              placeholder="Tên đợt bài tập (VD: BTVN Chương Điện từ — Tuần 4)"
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
            />
            <select
              value={hwClass}
              onChange={(e) => setHwClass(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-semibold"
            >
              <option value="ALL">Giao cho Tất cả lớp</option>
              {distinctClasses.map((c) => (
                <option key={c} value={c}>
                  Lớp / Nhóm: {c}
                </option>
              ))}
            </select>
            <input
              type="datetime-local"
              value={hwDeadline}
              onChange={(e) => setHwDeadline(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
            />
          </div>

          <div className="space-y-1.5">
            <div className="font-bold text-slate-600 dark:text-slate-300">
              Chọn các bài Problemset ({hwProblemIds.length} bài đã chọn):
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto">
              {problems.map((p) => {
                const picked = hwProblemIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() =>
                      setHwProblemIds((prev) =>
                        picked ? prev.filter((id) => id !== p.id) : [...prev, p.id],
                      )
                    }
                    className={`px-2.5 py-1 rounded-lg border font-mono text-[11px] font-bold cursor-pointer ${
                      picked
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {p.code} ({p.rating})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCreateAssignment}
              className="px-4 py-2 rounded-xl bg-indigo-600 text-white font-bold cursor-pointer"
            >
              Phát hành bài tập
            </button>
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
            >
              Hủy
            </button>
          </div>
        </div>
      )}

      {/* Active Assignment Info + Matrix Table */}
      {activeAssignment && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-500" />
                Ma trận Tiến độ Lớp ({visibleStudents.length} học sinh × {assignedProblems.length} bài)
              </span>
              {activeAssignment.deadline && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 font-bold">
                  <CalendarClock className="w-3.5 h-3.5" />
                  Hạn nộp: {new Date(activeAssignment.deadline).toLocaleString('vi-VN')}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 font-semibold">
              <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                <span className="w-3 h-3 rounded bg-emerald-500" /> AC đúng hạn
              </span>
              <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                <span className="w-3 h-3 rounded bg-amber-400" /> Đang thử / Trễ
              </span>
              <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-400">
                <span className="w-3 h-3 rounded bg-rose-400" /> Chưa làm
              </span>
              {assignments.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setAssignments((prev) => prev.filter((a) => a.id !== activeAssignment.id));
                    setSelectedAssignmentId('');
                  }}
                  className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded cursor-pointer"
                  title="Xóa đợt bài tập này"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-[11px] font-extrabold text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-3 py-2.5 sticky left-0 bg-slate-50 dark:bg-slate-950">Học sinh</th>
                  <th className="px-2.5 py-2.5">Lớp</th>
                  {assignedProblems.map((p) => (
                    <th key={p.id} className="px-2 py-2.5 text-center font-mono whitespace-nowrap" title={p.title}>
                      {p.code}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 text-right">Hoàn thành</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleStudents.length === 0 ? (
                  <tr>
                    <td colSpan={assignedProblems.length + 3} className="py-8 text-center text-slate-500">
                      Chưa có học sinh nào trong lớp này. Hãy tạo tài khoản học sinh ở tab Danh sách học sinh.
                    </td>
                  </tr>
                ) : (
                  visibleStudents.map((st) => {
                    let acCnt = 0;
                    return (
                      <tr key={st.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="px-3 py-2.5 font-bold text-slate-900 dark:text-white whitespace-nowrap sticky left-0 bg-white dark:bg-slate-900">
                          {st.fullName}
                        </td>
                        <td className="px-2.5 py-2.5 font-semibold text-slate-500 whitespace-nowrap">
                          {st.className}
                        </td>
                        {assignedProblems.map((p) => {
                          const cell = getCellState(st.id, p.id);
                          if (cell.status === 'ac' || cell.status === 'late') acCnt += 1;
                          const cellCls =
                            cell.status === 'ac'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300 border-emerald-300 dark:border-emerald-500/30'
                              : cell.status === 'tried' || cell.status === 'late'
                                ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 border-amber-300 dark:border-amber-500/30'
                                : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400 border-rose-200 dark:border-rose-500/20';
                          return (
                            <td key={p.id} className="px-1.5 py-2 text-center">
                              <span
                                className={`inline-flex items-center justify-center min-w-[44px] px-1.5 py-1 rounded-lg border font-mono text-[10px] font-extrabold ${cellCls}`}
                              >
                                {cell.label}
                              </span>
                            </td>
                          );
                        })}
                        <td className="px-3 py-2.5 text-right font-mono font-extrabold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1">
                            {acCnt === assignedProblems.length && assignedProblems.length > 0 && (
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                            )}
                            {acCnt}/{assignedProblems.length}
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
      )}
    </div>
  );
};
