import React, { useMemo, useState } from 'react';
import {
  Clock,
  Download,
  Edit3,
  FilePlus2,
  GraduationCap,
  Layers,
  Play,
  Sparkles,
  Timer,
  Trash2,
} from 'lucide-react';
import type { Exam, ExamAttempt, ExamMode, Grade } from '../types';

interface ExamHubViewProps {
  sampleExams: Exam[];
  customExams: Exam[];
  attempts: ExamAttempt[];
  onStartExam: (exam: Exam, mode: ExamMode) => void;
  onEditCustomExam: (exam: Exam) => void;
  onDeleteCustomExam: (examId: string) => void;
  onGoToBuilder: () => void;
}

function downloadJson(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const ExamHubView: React.FC<ExamHubViewProps> = ({
  sampleExams,
  customExams,
  attempts,
  onStartExam,
  onEditCustomExam,
  onDeleteCustomExam,
  onGoToBuilder,
}) => {
  const [gradeFilter, setGradeFilter] = useState<'all' | 'custom' | Grade>('all');

  const allExams = useMemo(() => [...customExams, ...sampleExams], [customExams, sampleExams]);

  const filteredExams = useMemo(() => {
    return allExams.filter((exam) => {
      if (gradeFilter === 'all') return true;
      if (gradeFilter === 'custom') return Boolean(exam.isCustom);
      return exam.grade === gradeFilter;
    });
  }, [allExams, gradeFilter]);

  const bestScoreMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const att of attempts) {
      const prev = map.get(att.examId);
      if (prev === undefined || att.score10 > prev) {
        map.set(att.examId, att.score10);
      }
    }
    return map;
  }, [attempts]);

  const handleExportExam = (exam: Exam) => {
    const slug = exam.title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 40);
    downloadJson(`${slug || 'de-thi-vat-li'}.json`, JSON.stringify(exam, null, 2));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Luyện đề &amp; Thi thử chuẩn cấu trúc mới
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hỗ trợ đủ 3 phần: Trắc nghiệm 4 lựa chọn · Đúng/Sai 4 ý · Trả lời ngắn. Chọn chế độ Luyện tập hoặc Thi thử bấm giờ.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToBuilder}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm shadow-indigo-500/25 transition-colors cursor-pointer shrink-0"
        >
          <FilePlus2 className="w-4 h-4" />
          Tạo / Up đề mới
        </button>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `Tất cả (${allExams.length})` },
            { id: 10, label: 'Lớp 10' },
            { id: 11, label: 'Lớp 11' },
            { id: 12, label: 'Lớp 12' },
            { id: 'custom', label: `Đề tự tạo (${customExams.length})` },
          ] as Array<{ id: 'all' | 'custom' | Grade; label: string }>
        ).map((pill) => (
          <button
            key={String(pill.id)}
            type="button"
            onClick={() => setGradeFilter(pill.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
              gradeFilter === pill.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Exam Cards Grid */}
      {filteredExams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
          <GraduationCap className="w-10 h-10 text-slate-400 mx-auto mb-3" />
          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
            Chưa có bộ đề nào trong mục này
          </p>
          <p className="text-sm text-slate-500 mt-1">
            Bạn có thể dán văn bản đề thi, tải lên file .txt/.json hoặc tạo từng câu thủ công.
          </p>
          <button
            type="button"
            onClick={onGoToBuilder}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 cursor-pointer"
          >
            <FilePlus2 className="w-4 h-4" />
            Tạo đề thi đầu tiên
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredExams.map((exam) => {
            const mcCount = exam.questions.filter((q) => q.type === 'single_choice').length;
            const tfCount = exam.questions.filter((q) => q.type === 'true_false').length;
            const saCount = exam.questions.filter((q) => q.type === 'short_answer').length;
            const bestScore = bestScoreMap.get(exam.id);

            return (
              <div
                key={exam.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-700 transition-all"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          exam.grade === 10
                            ? 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                            : exam.grade === 11
                              ? 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300'
                              : exam.grade === 12
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {exam.grade === 'all' ? 'Tổng hợp' : `Vật lí ${exam.grade}`}
                      </span>
                      {exam.isCustom && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
                          Đề tự tạo
                        </span>
                      )}
                      {bestScore !== undefined && (
                        <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-500/20 dark:text-indigo-300">
                          Cao nhất: {bestScore.toFixed(2)}/10
                        </span>
                      )}
                    </div>

                    {/* Action Icons (Export / Edit / Delete) */}
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleExportExam(exam)}
                        title="Xuất đề ra file .json"
                        className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                      </button>
                      {exam.isCustom && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditCustomExam(exam)}
                            title="Chỉnh sửa đề"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Xóa đề "${exam.title}"?`)) {
                                onDeleteCustomExam(exam.id);
                              }
                            }}
                            title="Xóa đề"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white leading-snug">
                    {exam.title}
                  </h2>
                  {exam.description && (
                    <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                      {exam.description}
                    </p>
                  )}

                  {/* Metadata Chips */}
                  <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Clock className="w-3.5 h-3.5 text-indigo-500" />
                      {exam.durationMinutes} phút
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Layers className="w-3.5 h-3.5 text-sky-500" />
                      {exam.questions.length} câu hỏi
                    </span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {mcCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                        {mcCount} Trắc nghiệm
                      </span>
                    )}
                    {tfCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                        {tfCount} Đúng/Sai
                      </span>
                    )}
                    {saCount > 0 && (
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800">
                        {saCount} Trả lời ngắn
                      </span>
                    )}
                  </div>
                </div>

                {/* Mode Buttons */}
                <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => onStartExam(exam, 'practice')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    Luyện tập
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartExam(exam, 'exam')}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors cursor-pointer"
                  >
                    <Timer className="w-4 h-4" />
                    Thi thử
                    <Play className="w-3 h-3 fill-current" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
