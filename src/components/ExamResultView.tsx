import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import type { Exam, ExamAttempt, Question, TrueFalseAnswer } from '../types';
import { formatDuration } from '../utils/scoring';
import { MathText } from './MathText';

interface ExamResultViewProps {
  exam: Exam;
  attempt: ExamAttempt;
  onRetry: () => void;
  onReviewWrong: (wrongQuestions: Question[]) => void;
  onBackToHub: () => void;
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({
  exam,
  attempt,
  onRetry,
  onReviewWrong,
  onBackToHub,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct'>('all');

  const accuracyPct =
    attempt.totalQuestions > 0
      ? Math.round((attempt.fullyCorrectCount / attempt.totalQuestions) * 100)
      : 0;

  const wrongQuestions = exam.questions.filter((_q, idx) => {
    const res = attempt.results[idx];
    return res && !res.isFullyCorrect;
  });

  const scoreTone =
    attempt.score10 >= 8
      ? 'text-emerald-600 dark:text-emerald-400'
      : attempt.score10 >= 5
        ? 'text-indigo-600 dark:text-indigo-400'
        : 'text-rose-600 dark:text-rose-400';

  const scoreVerdict =
    attempt.score10 >= 9
      ? 'Xuất sắc! Bạn đã nắm rất chắc kiến thức.'
      : attempt.score10 >= 8
        ? 'Giỏi! Phong độ rất tốt, hãy rà soát các lỗi nhỏ.'
        : attempt.score10 >= 6.5
          ? 'Khá! Ôn kỹ lại các câu sai trong Sổ tay để bứt phá.'
          : 'Cần cố gắng thêm! Hãy đọc lại lý thuyết và ôn lại ngay các câu sai.';

  const filteredItems = exam.questions
    .map((q, idx) => ({ q, idx, res: attempt.results[idx] }))
    .filter(({ res }) => {
      if (!res) return false;
      if (filter === 'wrong') return !res.isFullyCorrect;
      if (filter === 'correct') return res.isFullyCorrect;
      return true;
    });

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBackToHub}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-600 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay về danh sách đề
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {wrongQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => onReviewWrong(wrongQuestions)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Ôn lại {wrongQuestions.length} câu sai ngay
            </button>
          )}
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-sm font-semibold text-slate-800 dark:text-slate-100 cursor-pointer"
          >
            Làm lại đề này
          </button>
        </div>
      </div>

      {/* Score Summary Card */}
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          {/* Circular Score */}
          <div className="md:col-span-4 flex flex-col items-center justify-center text-center">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-100 dark:text-slate-800"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - attempt.score10 / 10)}
                  className={scoreTone}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-3xl font-extrabold ${scoreTone}`}>
                  {attempt.score10.toFixed(2)}
                </span>
                <span className="text-xs font-semibold text-slate-400">thang 10</span>
              </div>
            </div>
          </div>

          {/* Info & Stats */}
          <div className="md:col-span-8 space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Kết quả chấm bài tự động
              </span>
              <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {attempt.examTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{scoreVerdict}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Đúng trọn vẹn
                </div>
                <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  {attempt.fullyCorrectCount}/{attempt.totalQuestions}
                </div>
              </div>

              <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <AlertCircle className="w-3.5 h-3.5" /> Đúng một phần
                </div>
                <div className="mt-1 text-xl font-extrabold text-amber-700 dark:text-amber-300">
                  {attempt.partialCount}
                </div>
              </div>

              <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  <Target className="w-3.5 h-3.5" /> Tỷ lệ đạt
                </div>
                <div className="mt-1 text-xl font-extrabold text-indigo-700 dark:text-indigo-300">
                  {accuracyPct}%
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <Clock className="w-3.5 h-3.5" /> Thời gian
                </div>
                <div className="mt-1 text-xl font-extrabold font-mono text-slate-800 dark:text-white">
                  {formatDuration(attempt.durationSeconds)}
                </div>
              </div>
            </div>

            {wrongQuestions.length > 0 && (
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <Award className="w-4 h-4 text-rose-500 shrink-0" />
                <span>
                  Hệ thống đã tự động lưu <strong>{wrongQuestions.length}</strong> câu chưa đúng vào{' '}
                  <strong>Sổ câu sai</strong> để bạn ôn tập lại bất cứ lúc nào.
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Filter Tabs for Detailed Review */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
          Phân tích lời giải chi tiết từng câu
        </h2>
        <div className="flex items-center gap-1.5 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
          {(
            [
              { id: 'all', label: `Tất cả (${attempt.totalQuestions})` },
              { id: 'wrong', label: `Cần xem lại (${wrongQuestions.length})` },
              { id: 'correct', label: `Đúng (${attempt.fullyCorrectCount})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                filter === t.id
                  ? 'bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Question-by-Question Review List */}
      <div className="space-y-4">
        {filteredItems.map(({ q, idx, res }) => {
          const letters = ['A', 'B', 'C', 'D'];
          return (
            <div
              key={q.id}
              className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 space-y-3.5 ${
                res.isFullyCorrect
                  ? 'border-emerald-200 dark:border-emerald-500/30'
                  : res.isPartiallyCorrect
                    ? 'border-amber-200 dark:border-amber-500/30'
                    : 'border-rose-200 dark:border-rose-500/30'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                    Câu {idx + 1}
                  </span>
                  {res.isFullyCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" /> Đúng (+{res.earnedPoints.toFixed(2)} đ)
                    </span>
                  ) : res.isPartiallyCorrect ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400">
                      <AlertCircle className="w-4 h-4" /> Đúng {res.correctSubCount}/4 ý (+
                      {res.earnedPoints.toFixed(2)} đ)
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 dark:text-rose-400">
                      <XCircle className="w-4 h-4" /> Sai (0/{res.maxPoints.toFixed(2)} đ)
                    </span>
                  )}
                </div>
              </div>

              <div className="text-sm sm:text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                <MathText text={q.prompt} />
              </div>

              {/* Type-specific Answer Diff */}
              {q.type === 'single_choice' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const isRight = optIdx === q.correctIndex;
                    const isChosen = res.userAnswer === optIdx;
                    let cls = 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300';
                    if (isRight) {
                      cls =
                        'border-emerald-500 bg-emerald-50/70 dark:bg-emerald-500/15 text-emerald-900 dark:text-emerald-200 font-semibold';
                    } else if (isChosen) {
                      cls =
                        'border-rose-500 bg-rose-50/70 dark:bg-rose-500/15 text-rose-900 dark:text-rose-200';
                    }
                    return (
                      <div key={optIdx} className={`p-2.5 rounded-xl border text-xs sm:text-sm ${cls}`}>
                        <span className="font-extrabold mr-1.5">{letters[optIdx]}.</span>
                        <MathText text={opt} />
                        {isChosen && !isRight && (
                          <span className="ml-2 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                            (Bạn chọn)
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === 'true_false' && (
                <div className="space-y-1.5">
                  {q.statements.map((stmt) => {
                    const userTf = (res.userAnswer as TrueFalseAnswer | undefined) || {};
                    const chosen = userTf[stmt.id];
                    const ok = chosen === stmt.isTrue;
                    return (
                      <div
                        key={stmt.id}
                        className={`p-2.5 rounded-xl border text-xs sm:text-sm flex flex-wrap items-center justify-between gap-2 ${
                          ok
                            ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/40 dark:bg-emerald-500/10'
                            : 'border-rose-200 dark:border-rose-500/30 bg-rose-50/40 dark:bg-rose-500/10'
                        }`}
                      >
                        <span>
                          <strong className="mr-1">{stmt.id})</strong>
                          <MathText text={stmt.text} />
                        </span>
                        <span className="text-xs font-semibold shrink-0">
                          Bạn chọn:{' '}
                          <span className="font-bold">
                            {chosen === undefined ? 'Chưa chọn' : chosen ? 'Đúng' : 'Sai'}
                          </span>{' '}
                          · Đáp án:{' '}
                          <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                            {stmt.isTrue ? 'Đúng' : 'Sai'}
                          </span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {q.type === 'short_answer' && (
                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                  <span>
                    Bạn nhập:{' '}
                    <strong className="font-mono">
                      {typeof res.userAnswer === 'string' && res.userAnswer.trim()
                        ? res.userAnswer
                        : '(Bỏ trống)'}
                    </strong>
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-400">
                    Đáp số đúng:{' '}
                    <strong className="font-mono">
                      {q.correctValue}
                      {q.unit ? ` ${q.unit}` : ''}
                    </strong>
                  </span>
                </div>
              )}

              {/* Explanation */}
              <div className="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <div className="font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                  Lời giải chi tiết:
                </div>
                <MathText text={q.explanation} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
