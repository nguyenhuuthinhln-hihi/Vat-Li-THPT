import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { AiExplainRequest, Question, WrongQuestionEntry } from '../types';
import { MathRenderer } from './MathRenderer';
import { QuestionTagsBadge } from './QuestionTagsBadge';

interface WrongBookViewProps {
  entries: WrongQuestionEntry[];
  onPracticeWrong: (questions: Question[]) => void;
  onAskAiExplain: (req: AiExplainRequest) => void;
  onToggleMastered: (questionId: string) => void;
  onRemoveEntry: (questionId: string) => void;
}

function getCorrectAnswerText(q: Question): string {
  const letters = ['A', 'B', 'C', 'D'];
  if (q.type === 'single_choice') return `${letters[q.correctIndex]}. ${q.options[q.correctIndex]}`;
  if (q.type === 'true_false') {
    return q.statements.map((s) => `${s.id}) ${s.isTrue ? 'Đúng' : 'Sai'}`).join('; ');
  }
  if (q.type === 'short_answer') return `${q.correctValue}${q.unit ? ` ${q.unit}` : ''}`;
  return q.sampleAnswer || q.explanation;
}

export const WrongBookView: React.FC<WrongBookViewProps> = ({
  entries,
  onPracticeWrong,
  onAskAiExplain,
  onToggleMastered,
  onRemoveEntry,
}) => {
  const [filter, setFilter] = useState<'pending' | 'all' | 'mastered'>('pending');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const pendingEntries = useMemo(() => entries.filter((e) => !e.mastered), [entries]);
  const masteredEntries = useMemo(() => entries.filter((e) => e.mastered), [entries]);

  const displayed = useMemo(() => {
    if (filter === 'pending') return pendingEntries;
    if (filter === 'mastered') return masteredEntries;
    return entries;
  }, [entries, pendingEntries, masteredEntries, filter]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Sổ tay câu làm sai
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Mọi câu bạn làm sai hoặc chưa đúng trọn vẹn trong quá trình luyện đề đều được tự động gom về đây để ôn lại.
          </p>
        </div>

        {pendingEntries.length > 0 && (
          <button
            type="button"
            onClick={() => onPracticeWrong(pendingEntries.map((e) => e.question))}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold shadow-sm shadow-rose-500/25 transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw className="w-4 h-4" />
            Ôn lại {pendingEntries.length} câu sai ngay
          </button>
        )}
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            { id: 'pending', label: `Cần ôn lại (${pendingEntries.length})` },
            { id: 'mastered', label: `Đã nắm vững (${masteredEntries.length})` },
            { id: 'all', label: `Tất cả (${entries.length})` },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
              filter === tab.id
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Empty State */}
      {displayed.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
          <Sparkles className="w-10 h-10 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {entries.length === 0
              ? 'Sổ câu sai đang trống!'
              : filter === 'pending'
                ? 'Tuyệt vời! Bạn đã ôn xong toàn bộ câu sai.'
                : 'Chưa có câu nào ở mục này.'}
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Khi bạn làm bài trong mục Luyện đề &amp; Thi thử, các câu làm sai sẽ tự động xuất hiện tại đây để bạn luyện lại đến khi thành thạo.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {displayed.map((entry) => {
            const q = entry.question;
            const isExpanded = Boolean(expandedIds[q.id]);
            const letters = ['A', 'B', 'C', 'D'];
            return (
              <div
                key={q.id}
                className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 space-y-3 transition-all ${
                  entry.mastered
                    ? 'border-emerald-200 dark:border-emerald-500/30 opacity-85'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 text-xs font-bold">
                      Sai {entry.wrongCount} lần
                    </span>
                    <QuestionTagsBadge
                      grade={q.grade}
                      topic={q.topic}
                      cognitiveLevel={q.cognitiveLevel}
                      compact
                    />
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Nguồn: {entry.examTitle}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleMastered(q.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        entry.mastered
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {entry.mastered ? 'Đã nắm vững' : 'Đánh dấu đã hiểu'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveEntry(q.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                      title="Xóa khỏi sổ"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="text-sm sm:text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                  <MathRenderer text={q.prompt} />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                  >
                    {isExpanded ? (
                      <>
                        Ẩn đáp án &amp; lời giải <ChevronUp className="w-3.5 h-3.5" />
                      </>
                    ) : (
                      <>
                        Xem đáp án chuẩn &amp; lời giải <ChevronDown className="w-3.5 h-3.5" />
                      </>
                    )}
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onAskAiExplain({
                          question: q,
                          correctAnswerText: getCorrectAnswerText(q),
                          sourceLabel: 'Sổ câu sai',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Hỏi AI giải thích câu này
                    </button>
                    <button
                      type="button"
                      onClick={() => onPracticeWrong([q])}
                      className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                    >
                      Làm lại riêng câu này →
                    </button>
                  </div>
                </div>

                {isExpanded && (
                  <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-4 space-y-2.5 text-xs sm:text-sm">
                    <div className="font-bold text-emerald-700 dark:text-emerald-400">
                      Đáp án đúng:{' '}
                      {q.type === 'single_choice' && (
                        <>
                          {letters[q.correctIndex]}. <MathRenderer text={q.options[q.correctIndex]} />
                        </>
                      )}
                      {q.type === 'true_false' &&
                        q.statements.map((s) => `${s.id}) ${s.isTrue ? 'Đúng' : 'Sai'}`).join(' · ')}
                      {q.type === 'short_answer' && (
                        <span className="font-mono">
                          {q.correctValue} {q.unit || ''}
                        </span>
                      )}
                    </div>
                    <div className="text-slate-700 dark:text-slate-200 leading-relaxed">
                      <MathRenderer text={q.explanation} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
