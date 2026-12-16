import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  ClipboardList,
  Download,
  FilePlus2,
  RotateCcw,
  ShieldCheck,
  Trash2,
  TrendingUp,
  Upload,
} from 'lucide-react';
import type { AppStorageData, AppTab, Grade, Lesson } from '../types';
import { formatDuration } from '../utils/scoring';

interface DashboardViewProps {
  storage: AppStorageData;
  lessons: Lesson[];
  onNavigate: (tab: AppTab) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; error?: string };
  onResetAll: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  storage,
  lessons,
  onNavigate,
  onExportBackup,
  onImportBackup,
  onResetAll,
}) => {
  const importRef = useRef<HTMLInputElement | null>(null);
  const [backupNotice, setBackupNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const pendingWrongCount = useMemo(
    () => storage.wrongBook.filter((w) => !w.mastered).length,
    [storage.wrongBook],
  );

  const avgScore = useMemo(() => {
    if (storage.attempts.length === 0) return null;
    const sum = storage.attempts.reduce((s, a) => s + a.score10, 0);
    return sum / storage.attempts.length;
  }, [storage.attempts]);

  const gradeProgress = useMemo(() => {
    const grades: Grade[] = [10, 11, 12];
    return grades.map((g) => {
      const total = lessons.filter((l) => l.grade === g).length;
      const done = lessons.filter(
        (l) => l.grade === g && storage.completedLessonIds.includes(l.id),
      ).length;
      return {
        grade: g,
        total,
        done,
        pct: total > 0 ? Math.round((done / total) * 100) : 0,
      };
    });
  }, [lessons, storage.completedLessonIds]);

  // Last 10 attempts chronologically for chart
  const chartData = useMemo(() => {
    return [...storage.attempts].slice(0, 10).reverse();
  }, [storage.attempts]);

  const handleImportChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = onImportBackup(text);
      if (res.ok) {
        setBackupNotice({ type: 'ok', text: 'Khôi phục dữ liệu sao lưu thành công!' });
      } else {
        setBackupNotice({ type: 'err', text: res.error || 'Tệp sao lưu không hợp lệ.' });
      }
    } catch {
      setBackupNotice({ type: 'err', text: 'Không thể đọc tệp sao lưu.' });
    } finally {
      if (importRef.current) importRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 text-white p-6 sm:p-8 shadow-lg shadow-indigo-500/20">
        <div className="relative z-10 max-w-2xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-semibold">
            <span>Miễn phí 100%</span>
            <span>·</span>
            <span>Lưu trực tiếp trên thiết bị</span>
            <span>·</span>
            <span>Chuẩn GDPT mới</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            Chinh phục Vật lí THPT lớp 10, 11, 12
          </h1>
          <p className="text-sm sm:text-base text-indigo-100 leading-relaxed">
            Tra cứu nhanh công thức LaTeX chuẩn SI, luyện đề theo cấu trúc 3 phần mới của Bộ GD&amp;ĐT, tự up đề và theo dõi tiến độ từng ngày.
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('knowledge')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              Học lý thuyết &amp; Công thức
            </button>
            <button
              type="button"
              onClick={() => onNavigate('exams')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-950/35 hover:bg-indigo-950/50 border border-white/25 text-white font-bold text-sm transition-colors cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" />
              Làm đề thi thử ngay
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
        {/* Decorative Blur Circles */}
        <div className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-cyan-300/25 blur-3xl" />
        <div className="pointer-events-none absolute right-20 -bottom-16 w-48 h-48 rounded-full bg-violet-400/25 blur-3xl" />
      </section>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Điểm trung bình</span>
            <Award className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {avgScore !== null ? avgScore.toFixed(2) : '—'}
            <span className="text-sm font-semibold text-slate-400"> /10</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {storage.attempts.length} lượt làm bài
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Tiến độ bài học</span>
            <BookOpen className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {storage.completedLessonIds.length}
            <span className="text-sm font-semibold text-slate-400"> /{lessons.length}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {storage.bookmarkedLessonIds.length} bài đã đánh dấu
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('wrongbook')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-rose-400 p-4 sm:p-5 shadow-xs transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Câu sai cần ôn</span>
            <RotateCcw className="w-4 h-4 text-rose-500" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-rose-600 dark:text-rose-400">
            {pendingWrongCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">Bấm để mở sổ câu sai →</div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('builder')}
          className="text-left rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400 p-4 sm:p-5 shadow-xs transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 dark:text-slate-400">
            <span>Đề thi tự tạo</span>
            <FilePlus2 className="w-4 h-4 text-sky-500" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {storage.customExams.length}
          </div>
          <div className="mt-1 text-xs text-slate-500">Tạo / Up đề mới →</div>
        </button>
      </section>

      {/* Chart + Progress Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Score Trend SVG Chart */}
        <section className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-indigo-500" />
                Biểu đồ điểm số theo thời gian
              </h2>
              <p className="text-xs text-slate-500">Hiển thị tối đa 10 bài làm gần nhất (thang 10)</p>
            </div>
          </div>

          {chartData.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                Chưa có dữ liệu điểm số
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Hoàn thành bài luyện tập hoặc thi thử đầu tiên để xem biểu đồ tiến bộ của bạn!
              </p>
              <button
                type="button"
                onClick={() => onNavigate('exams')}
                className="mt-3 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700 cursor-pointer"
              >
                Bắt đầu làm đề ngay
              </button>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <svg viewBox="0 0 520 200" className="w-full h-48 min-w-[360px]">
                {/* Horizontal Grid Lines (0, 2.5, 5, 7.5, 10) */}
                {[0, 2.5, 5, 7.5, 10].map((val) => {
                  const y = 170 - (val / 10) * 145;
                  return (
                    <g key={val}>
                      <line
                        x1="36"
                        x2="500"
                        y1={y}
                        y2={y}
                        stroke="currentColor"
                        strokeDasharray="4 4"
                        className="text-slate-200 dark:text-slate-800"
                      />
                      <text
                        x="28"
                        y={y + 4}
                        textAnchor="end"
                        className="fill-slate-400 text-[10px] font-mono"
                      >
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Area & Polyline */}
                {(() => {
                  const n = chartData.length;
                  const pts = chartData.map((att, idx) => {
                    const x = n === 1 ? 268 : 56 + (idx * 424) / (n - 1);
                    const y = 170 - (att.score10 / 10) * 145;
                    return { x, y, att };
                  });
                  const lineStr = pts.map((p) => `${p.x},${p.y}`).join(' ');
                  const areaStr = `M ${pts[0].x},170 ${pts.map((p) => `L ${p.x},${p.y}`).join(' ')} L ${pts[pts.length - 1].x},170 Z`;

                  return (
                    <>
                      <defs>
                        <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#6366f1" stopOpacity="0.02" />
                        </linearGradient>
                      </defs>
                      {n > 1 && <path d={areaStr} fill="url(#scoreAreaGrad)" />}
                      {n > 1 && (
                        <polyline
                          fill="none"
                          stroke="#6366f1"
                          strokeWidth="3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={lineStr}
                        />
                      )}
                      {pts.map((p, i) => (
                        <g key={p.att.id}>
                          <circle
                            cx={p.x}
                            cy={p.y}
                            r="5.5"
                            className="fill-white dark:fill-slate-900 stroke-indigo-600"
                            strokeWidth="3"
                          >
                            <title>
                              {`${p.att.examTitle}: ${p.att.score10.toFixed(2)}/10`}
                            </title>
                          </circle>
                          <text
                            x={p.x}
                            y={p.y - 10}
                            textAnchor="middle"
                            className="fill-indigo-600 dark:fill-indigo-400 text-[10px] font-bold font-mono"
                          >
                            {p.att.score10.toFixed(1)}
                          </text>
                          <text
                            x={p.x}
                            y="188"
                            textAnchor="middle"
                            className="fill-slate-400 text-[10px]"
                          >
                            #{i + 1}
                          </text>
                        </g>
                      ))}
                    </>
                  );
                })()}
              </svg>
            </div>
          )}
        </section>

        {/* Study Progress per Grade */}
        <section className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Tiến độ học lý thuyết theo khối
          </h2>
          <div className="space-y-4">
            {gradeProgress.map((gp) => (
              <div key={gp.grade} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-bold text-slate-800 dark:text-slate-200">
                    Vật lí lớp {gp.grade}
                  </span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                    {gp.done}/{gp.total} bài ({gp.pct}%)
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    style={{ width: `${gp.pct}%` }}
                    className={`h-full rounded-full transition-all duration-500 ${
                      gp.grade === 10
                        ? 'bg-sky-500'
                        : gp.grade === 11
                          ? 'bg-violet-500'
                          : 'bg-emerald-500'
                    }`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => onNavigate('knowledge')}
              className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200 transition-colors cursor-pointer"
            >
              Mở Kho kiến thức &amp; Công thức →
            </button>
          </div>
        </section>
      </div>

      {/* Recent Exam History */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900 dark:text-white">
          Lịch sử làm bài gần đây
        </h2>
        {storage.attempts.length === 0 ? (
          <p className="text-sm text-slate-500">
            Bạn chưa hoàn thành bài kiểm tra nào. Các bài đã nộp sẽ được lưu chi tiết tại đây.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 pr-4 font-semibold">Tên đề thi</th>
                  <th className="py-2 pr-4 font-semibold">Chế độ</th>
                  <th className="py-2 pr-4 font-semibold">Điểm</th>
                  <th className="py-2 pr-4 font-semibold">Đúng trọn</th>
                  <th className="py-2 pr-4 font-semibold">Thời gian</th>
                  <th className="py-2 font-semibold text-right">Ngày nộp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {storage.attempts.slice(0, 10).map((att) => (
                  <tr key={att.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-slate-100 max-w-xs truncate">
                      {att.examTitle}
                    </td>
                    <td className="py-3 pr-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                          att.mode === 'exam'
                            ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                        }`}
                      >
                        {att.mode === 'exam' ? 'Thi thử' : 'Luyện tập'}
                      </span>
                    </td>
                    <td className="py-3 pr-4 font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                      {att.score10.toFixed(2)}
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-600 dark:text-slate-300">
                      {att.fullyCorrectCount}/{att.totalQuestions}
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-600 dark:text-slate-300">
                      {formatDuration(att.durationSeconds)}
                    </td>
                    <td className="py-3 text-right text-slate-500 whitespace-nowrap">
                      {new Date(att.finishedAt).toLocaleString('vi-VN', {
                        day: '2-digit',
                        month: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Data Backup & Restore Panel */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Sao lưu &amp; Khôi phục dữ liệu học tập (.json)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Toàn bộ lịch sử điểm, sổ câu sai, bài đã đánh dấu và đề tự tạo được lưu trong trình duyệt. Hãy xuất file .json khi muốn chuyển sang máy khác.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onExportBackup();
                setBackupNotice({ type: 'ok', text: 'Đã tải xuống tệp sao lưu dữ liệu (.json)!' });
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Xuất sao lưu
            </button>

            <input
              ref={importRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => importRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Nhập sao lưu
            </button>

            <button
              type="button"
              onClick={() => {
                if (
                  window.confirm(
                    'Bạn có chắc muốn xóa toàn bộ lịch sử điểm, sổ câu sai và đề tự tạo? Hành động này không thể hoàn tác.',
                  )
                ) {
                  onResetAll();
                  setBackupNotice({ type: 'ok', text: 'Đã đặt lại toàn bộ dữ liệu về mặc định.' });
                }
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Đặt lại
            </button>
          </div>
        </div>

        {backupNotice && (
          <div
            className={`text-xs font-semibold px-3 py-2 rounded-lg ${
              backupNotice.type === 'ok'
                ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-500/10 text-rose-700 dark:text-rose-300'
            }`}
          >
            {backupNotice.text}
          </div>
        )}
      </section>
    </div>
  );
};
