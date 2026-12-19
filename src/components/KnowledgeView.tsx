import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Copy,
  Lightbulb,
  Play,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import type { Grade, Lesson } from '../types';
import { PHYSICS_CONSTANTS } from '../data/constants';
import { MathRenderer } from './MathRenderer';

interface KnowledgeViewProps {
  lessons: Lesson[];
  bookmarkedIds: string[];
  completedIds: string[];
  onToggleBookmark: (lessonId: string) => void;
  onToggleCompleted: (lessonId: string) => void;
  onGoToExams?: () => void;
}

type GradeFilter = 'all' | 'bookmarked' | 'constants' | Grade;

const GRADE_BADGE_STYLES: Record<Grade, string> = {
  10: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 border-sky-200 dark:border-sky-500/30',
  11: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 border-violet-200 dark:border-violet-500/30',
  12: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
};

export const KnowledgeView: React.FC<KnowledgeViewProps> = ({
  lessons,
  bookmarkedIds,
  completedIds,
  onToggleBookmark,
  onToggleCompleted,
  onGoToExams,
}) => {
  const [gradeFilter, setGradeFilter] = useState<GradeFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessons[0]?.id ?? '');
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [copiedFormulaId, setCopiedFormulaId] = useState<string | null>(null);

  const handleCopyLatex = (formulaId: string, latex: string) => {
    navigator.clipboard?.writeText(`$$${latex}$$`);
    setCopiedFormulaId(formulaId);
    setTimeout(() => setCopiedFormulaId((cur) => (cur === formulaId ? null : cur)), 1500);
  };

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lessons.filter((lesson) => {
      if (gradeFilter === 'bookmarked' && !bookmarkedIds.includes(lesson.id)) {
        return false;
      }
      if (typeof gradeFilter === 'number' && lesson.grade !== gradeFilter) {
        return false;
      }
      if (!q) return true;
      const hay = [
        lesson.title,
        lesson.chapterTitle,
        lesson.summary,
        ...lesson.tags,
        ...lesson.formulas.map((f) => `${f.name} ${f.latex}`),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [lessons, gradeFilter, searchQuery, bookmarkedIds]);

  // Group filtered lessons by Grade -> Chapter
  const groupedByGrade = useMemo(() => {
    const grades: Grade[] = [10, 11, 12];
    return grades
      .map((grade) => {
        const gradeLessons = filteredLessons.filter((l) => l.grade === grade);
        const chapterMap = new Map<string, { chapterTitle: string; lessons: Lesson[] }>();
        for (const lesson of gradeLessons) {
          const existing = chapterMap.get(lesson.chapterId);
          if (existing) {
            existing.lessons.push(lesson);
          } else {
            chapterMap.set(lesson.chapterId, {
              chapterTitle: lesson.chapterTitle,
              lessons: [lesson],
            });
          }
        }
        return {
          grade,
          chapters: Array.from(chapterMap.values()),
        };
      })
      .filter((g) => g.chapters.length > 0);
  }, [filteredLessons]);

  const activeLesson = useMemo(() => {
    return (
      filteredLessons.find((l) => l.id === selectedLessonId) ||
      filteredLessons[0] ||
      lessons.find((l) => l.id === selectedLessonId) ||
      null
    );
  }, [filteredLessons, lessons, selectedLessonId]);

  const toggleExampleSolution = (exId: string) => {
    setOpenSolutions((prev) => ({ ...prev, [exId]: !prev[exId] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Kho kiến thức &amp; Công thức Vật lí
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hệ thống hóa theo chương trình GDPT mới (Lớp 10, 11, 12) · Công thức LaTeX sắc nét &amp; đơn vị chuẩn SI.
          </p>
        </div>

        {/* Search Input */}
        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm bài học, từ khóa, công thức..."
            className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="Xóa từ khóa"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'all', label: `Tất cả (${lessons.length})` },
            { id: 10, label: 'Vật lí 10' },
            { id: 11, label: 'Vật lí 11' },
            { id: 12, label: 'Vật lí 12' },
            { id: 'bookmarked', label: `Đã đánh dấu (${bookmarkedIds.length})` },
            { id: 'constants', label: `Bảng hằng số SI (${PHYSICS_CONSTANTS.length})` },
          ] as Array<{ id: GradeFilter; label: string }>
        ).map((pill) => {
          const active = gradeFilter === pill.id;
          return (
            <button
              key={String(pill.id)}
              type="button"
              onClick={() => setGradeFilter(pill.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm shadow-indigo-500/25'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
              }`}
            >
              {pill.label}
            </button>
          );
        })}
      </div>

      {/* Bảng Hằng số Vật lí chuẩn SI */}
      {gradeFilter === 'constants' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-r from-indigo-50/70 to-sky-50/50 dark:from-indigo-950/30 dark:to-slate-900">
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Bảng Hằng số Vật lí cơ bản (Hệ SI)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Tra cứu nhanh các hằng số phổ biến dùng trong đề thi Tốt nghiệp THPT và bài tập Vật lí 10, 11, 12.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-left text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4 font-bold">Kí hiệu</th>
                  <th className="py-3 px-4 font-bold">Tên hằng số</th>
                  <th className="py-3 px-4 font-bold">Giá trị chuẩn SI</th>
                  <th className="py-3 px-4 font-bold">Nhóm kiến thức</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {PHYSICS_CONSTANTS.filter((c) => {
                  const q = searchQuery.trim().toLowerCase();
                  if (!q) return true;
                  return `${c.name} ${c.symbolLatex} ${c.valueLatex} ${c.category} ${c.note || ''}`
                    .toLowerCase()
                    .includes(q);
                }).map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                      <MathRenderer latex={item.symbolLatex} />
                    </td>
                    <td className="py-3 px-4 text-slate-800 dark:text-slate-100">
                      <div className="font-semibold">{item.name}</div>
                      {item.note && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <MathRenderer text={item.note} />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-900 dark:text-white whitespace-nowrap">
                      <MathRenderer latex={item.valueLatex} />
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                        {item.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
      /* Main Two-Column Layout */
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Sidebar: Grade -> Chapter -> Lesson Tree */}
        <aside className="lg:col-span-4 space-y-4">
          {groupedByGrade.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center bg-white dark:bg-slate-900">
              <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Không tìm thấy bài học phù hợp
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Thử đổi từ khóa tìm kiếm hoặc bộ lọc khối lớp.
              </p>
            </div>
          ) : (
            groupedByGrade.map((group) => (
              <div
                key={group.grade}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs"
              >
                <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Khối lớp {group.grade}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${GRADE_BADGE_STYLES[group.grade]}`}
                  >
                    {group.chapters.reduce((s, c) => s + c.lessons.length, 0)} bài
                  </span>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {group.chapters.map((chapter) => (
                    <div key={chapter.chapterTitle} className="p-2">
                      <div className="px-2.5 py-1.5 text-xs font-bold text-slate-500 dark:text-slate-400">
                        {chapter.chapterTitle}
                      </div>
                      <div className="space-y-1">
                        {chapter.lessons.map((lesson) => {
                          const isSelected = activeLesson?.id === lesson.id;
                          const isBookmarked = bookmarkedIds.includes(lesson.id);
                          const isDone = completedIds.includes(lesson.id);
                          return (
                            <button
                              key={lesson.id}
                              type="button"
                              onClick={() => setSelectedLessonId(lesson.id)}
                              className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start justify-between gap-2 transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30'
                                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                              }`}
                            >
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-semibold leading-snug line-clamp-2">
                                  {lesson.title}
                                </div>
                                <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                                  <span>{lesson.formulas.length} công thức</span>
                                  {isDone && (
                                    <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                                      <CheckCircle2 className="w-3 h-3" /> Đã học
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0 pt-0.5">
                                {isBookmarked && (
                                  <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                )}
                                <ChevronRight className="w-4 h-4 opacity-50" />
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </aside>

        {/* Right Content: Selected Lesson Detail */}
        <section className="lg:col-span-8">
          {activeLesson ? (
            <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
              {/* Lesson Banner Header */}
              <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/50 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${GRADE_BADGE_STYLES[activeLesson.grade]}`}
                    >
                      Vật lí {activeLesson.grade}
                    </span>
                    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {activeLesson.chapterTitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCompleted(activeLesson.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        completedIds.includes(activeLesson.id)
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {completedIds.includes(activeLesson.id) ? 'Đã hoàn thành' : 'Đánh dấu đã học'}
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(activeLesson.id)}
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        bookmarkedIds.includes(activeLesson.id)
                          ? 'bg-amber-500 text-white border-amber-500'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                      }`}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${bookmarkedIds.includes(activeLesson.id) ? 'fill-current' : ''}`}
                      />
                      {bookmarkedIds.includes(activeLesson.id) ? 'Đã lưu' : 'Lưu bài'}
                    </button>

                    {onGoToExams && (
                      <button
                        type="button"
                        onClick={onGoToExams}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        Luyện đề
                      </button>
                    )}
                  </div>
                </div>

                <h2 className="mt-3 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                  {activeLesson.title}
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                  <MathRenderer text={activeLesson.summary} />
                </p>
              </div>

              <div className="p-5 sm:p-6 space-y-7">
                {/* 1. Kiến thức trọng tâm */}
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-3">
                    <Sparkles className="w-4 h-4 text-indigo-500" />
                    Tóm tắt lý thuyết trọng tâm
                  </h3>
                  <ul className="space-y-2">
                    {activeLesson.keyPoints.map((pt, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl px-3.5 py-2.5 border border-slate-100 dark:border-slate-800"
                      >
                        <span className="mt-0.5 w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">
                          {i + 1}
                        </span>
                        <span>
                          <MathRenderer text={pt} />
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 2. Bảng công thức chuẩn LaTeX & đơn vị SI */}
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-3">
                    <BookOpen className="w-4 h-4 text-sky-500" />
                    Hệ thống công thức &amp; Đại lượng chuẩn SI
                  </h3>
                  <div className="space-y-4">
                    {activeLesson.formulas.map((formula) => (
                      <div
                        key={formula.id}
                        className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                      >
                        <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            {formula.name}
                          </span>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleCopyLatex(formula.id, formula.latex)}
                              title="Sao chép mã LaTeX để dán vào đề thi hoặc bài tự luận"
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                            >
                              {copiedFormulaId === formula.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-500" /> Đã chép LaTeX
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" /> Chép LaTeX
                                </>
                              )}
                            </button>
                            <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                              SI
                            </span>
                          </div>
                        </div>
                        <div className="p-4 bg-white dark:bg-slate-900">
                          <div className="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 px-4 py-3 text-center text-slate-900 dark:text-white">
                            <MathRenderer latex={formula.latex} block />
                          </div>
                          {formula.note && (
                            <p className="mt-2.5 text-xs text-indigo-700 dark:text-indigo-300 italic">
                              * <MathRenderer text={formula.note} />
                            </p>
                          )}

                          {/* Variables Table */}
                          <div className="mt-3 overflow-x-auto">
                            <table className="w-full text-xs sm:text-sm border-collapse">
                              <thead>
                                <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500 dark:text-slate-400">
                                  <th className="py-1.5 pr-3 font-semibold">Kí hiệu</th>
                                  <th className="py-1.5 pr-3 font-semibold">Ý nghĩa đại lượng</th>
                                  <th className="py-1.5 font-semibold text-right">Đơn vị SI</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                {formula.variables.map((v, idx) => (
                                  <tr key={idx}>
                                    <td className="py-2 pr-3 font-semibold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                                      <MathRenderer latex={v.symbol} />
                                    </td>
                                    <td className="py-2 pr-3 text-slate-700 dark:text-slate-300">
                                      <MathRenderer text={v.meaning} />
                                    </td>
                                    <td className="py-2 text-right font-mono text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                      {v.unit}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Lưu ý tránh sai sót */}
                <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-4 sm:p-5">
                  <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-amber-900 dark:text-amber-300 mb-2.5">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    Lưu ý tránh sai sót thường gặp
                  </h3>
                  <ul className="space-y-2 list-disc list-inside text-sm text-amber-950/90 dark:text-amber-200/90 leading-relaxed">
                    {activeLesson.pitfalls.map((pitfall, idx) => (
                      <li key={idx}>
                        <MathRenderer text={pitfall} />
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 4. Ví dụ minh họa */}
                <div>
                  <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-3">
                    <Lightbulb className="w-4 h-4 text-emerald-500" />
                    Ví dụ minh họa có lời giải
                  </h3>
                  <div className="space-y-3">
                    {activeLesson.examples.map((ex) => {
                      const isOpen = openSolutions[ex.id] ?? true;
                      return (
                        <div
                          key={ex.id}
                          className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 sm:p-5"
                        >
                          <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 mb-1.5">
                            {ex.title}
                          </div>
                          <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                            <MathRenderer text={ex.problem} />
                          </p>
                          <div className="mt-3 flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                              Đáp số: <MathRenderer text={ex.answer} />
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleExampleSolution(ex.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                            >
                              {isOpen ? (
                                <>
                                  Ẩn lời giải <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  Xem lời giải chi tiết <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                          </div>
                          {isOpen && (
                            <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                              <MathRenderer text={ex.solution} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
              Chọn một bài học ở danh sách bên trái để xem chi tiết.
            </div>
          )}
        </section>
      </div>
      )}
    </div>
  );
};
