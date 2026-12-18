import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Lock,
  MessageSquareText,
  PenLine,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import type {
  AiExplainRequest,
  Exam,
  ExamAttempt,
  ExamSecurityConfig,
  Question,
  TrueFalseAnswer,
  UserRole,
} from '../types';
import { isResultLockedForStudent } from '../utils/examRandomizer';
import { formatDuration } from '../utils/scoring';
import { MathText } from './MathText';

interface ExamResultViewProps {
  exam: Exam;
  attempt: ExamAttempt;
  viewerRole: UserRole;
  security: ExamSecurityConfig;
  onRetry: () => void;
  onReviewWrong: (wrongQuestions: Question[]) => void;
  onAskAiExplain: (req: AiExplainRequest) => void;
  onBackToHub: () => void;
}

function formatAnswersForAi(
  q: Question,
  userAnswer: unknown,
): { userAnswerText: string; correctAnswerText: string } {
  const letters = ['A', 'B', 'C', 'D'];
  if (q.type === 'single_choice') {
    const userText =
      typeof userAnswer === 'number' && q.options[userAnswer] !== undefined
        ? `${letters[userAnswer]}. ${q.options[userAnswer]}`
        : '(Chưa chọn đáp án)';
    const correctText = `${letters[q.correctIndex]}. ${q.options[q.correctIndex]}`;
    return { userAnswerText: userText, correctAnswerText: correctText };
  }
  if (q.type === 'true_false') {
    const tf = (userAnswer as TrueFalseAnswer | undefined) || {};
    const userText = q.statements
      .map((s) => `${s.id}) ${tf[s.id] === undefined ? 'Chưa chọn' : tf[s.id] ? 'Đúng' : 'Sai'}`)
      .join('; ');
    const correctText = q.statements
      .map((s) => `${s.id}) ${s.isTrue ? 'Đúng' : 'Sai'}`)
      .join('; ');
    return { userAnswerText: userText, correctAnswerText: correctText };
  }
  if (q.type === 'short_answer') {
    const userText =
      typeof userAnswer === 'string' && userAnswer.trim() ? userAnswer.trim() : '(Bỏ trống)';
    const correctText = `${q.correctValue}${q.unit ? ` ${q.unit}` : ''}`;
    return { userAnswerText: userText, correctAnswerText: correctText };
  }
  return {
    userAnswerText:
      typeof userAnswer === 'string' && userAnswer.trim() ? userAnswer.trim() : '(Bỏ trống)',
    correctAnswerText: q.sampleAnswer || q.explanation,
  };
}

export const ExamResultView: React.FC<ExamResultViewProps> = ({
  exam,
  attempt,
  viewerRole,
  security,
  onRetry,
  onReviewWrong,
  onAskAiExplain,
  onBackToHub,
}) => {
  const [filter, setFilter] = useState<'all' | 'wrong' | 'correct'>('all');
  const lockInfo =
    viewerRole === 'student' && attempt.mode === 'exam'
      ? isResultLockedForStudent(security)
      : { locked: false };

  const objectiveQuestionsCount = exam.questions.filter((q) => q.type !== 'essay').length;
  const accuracyPct =
    objectiveQuestionsCount > 0
      ? Math.round((attempt.fullyCorrectCount / objectiveQuestionsCount) * 100)
      : 0;

  const wrongQuestions = exam.questions.filter((q, idx) => {
    const res = attempt.results[idx];
    return q.type !== 'essay' && res && !res.isFullyCorrect;
  });

  const isPending = attempt.status === 'pending_grading';

  const scoreTone =
    attempt.score10 >= 8
      ? 'text-emerald-600 dark:text-emerald-400'
      : attempt.score10 >= 5
        ? 'text-indigo-600 dark:text-indigo-400'
        : 'text-rose-600 dark:text-rose-400';

  const scoreVerdict = isPending
    ? 'Phần trắc nghiệm đã được chấm tự động. Câu Tự luận đang chờ Giáo viên chấm và ghi nhận xét.'
    : attempt.score10 >= 9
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
      <div className="rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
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
                <span className="text-[11px] font-semibold text-slate-400">
                  {isPending ? 'điểm tạm tính' : 'thang 10'}
                </span>
              </div>
            </div>
          </div>

          <div className="md:col-span-8 space-y-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                  {isPending ? 'Chờ giáo viên chấm tự luận' : 'Kết quả bài làm'}
                </span>
                {isPending && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300 text-xs font-bold">
                    Chưa chấm tự luận (+tối đa {attempt.essayMaxScore.toFixed(2)}đ)
                  </span>
                )}
              </div>
              <h1 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
                {attempt.examTitle}
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{scoreVerdict}</p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-100 dark:border-emerald-500/20 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Phần tự động
                </div>
                <div className="mt-1 text-xl font-extrabold text-emerald-700 dark:text-emerald-300">
                  {attempt.objectiveScore.toFixed(2)} đ
                </div>
              </div>

              {attempt.hasEssay ? (
                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <PenLine className="w-3.5 h-3.5" /> Phần tự luận
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-amber-700 dark:text-amber-300">
                    {isPending ? 'Chờ chấm' : `${attempt.essayScore.toFixed(2)} đ`}
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-100 dark:border-amber-500/20 p-3">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                    <AlertCircle className="w-3.5 h-3.5" /> Đúng một phần
                  </div>
                  <div className="mt-1 text-xl font-extrabold text-amber-700 dark:text-amber-300">
                    {attempt.partialCount}
                  </div>
                </div>
              )}

              <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 p-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300">
                  <Target className="w-3.5 h-3.5" /> Trắc nghiệm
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
                  Hệ thống đã tự động lưu <strong>{wrongQuestions.length}</strong> câu trắc nghiệm chưa đúng vào{' '}
                  <strong>Sổ câu sai</strong>.
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Auto-submit & Proctoring Violation Notice */}
        {(attempt.autoSubmittedReason === 'time_up' ||
          attempt.autoSubmittedReason === 'max_violations' ||
          (attempt.violationCount ?? 0) > 0) && (
          <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/70 dark:bg-rose-500/10 p-4 flex items-start gap-3 text-xs sm:text-sm text-rose-900 dark:text-rose-200">
            <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              {attempt.autoSubmittedReason === 'max_violations' && (
                <div className="font-extrabold">
                  Bài thi đã bị hệ thống tự động thu do vượt quá số lần vi phạm quy chế phòng thi.
                </div>
              )}
              {attempt.autoSubmittedReason === 'time_up' && (
                <div className="font-bold">
                  Hết giờ làm bài (00:00) — Hệ thống đã tự động khóa và nộp bài của bạn.
                </div>
              )}
              {(attempt.violationCount ?? 0) > 0 && (
                <div>
                  Số lần vi phạm ghi nhận trong phòng thi:{' '}
                  <strong>{attempt.violationCount} lần</strong> (đã gửi kèm nhật ký thời gian tới Giáo viên).
                </div>
              )}
            </div>
          </div>
        )}

        {/* Teacher Feedback Banner (if graded with comment) */}
        {attempt.teacherComment && (
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 p-4 flex items-start gap-3">
            <MessageSquareText className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
            <div>
              <div className="text-xs font-extrabold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Lời phê của Giáo viên {attempt.gradedBy ? `(${attempt.gradedBy})` : ''}
              </div>
              <p className="mt-1 text-sm text-slate-800 dark:text-slate-100 leading-relaxed whitespace-pre-wrap">
                {attempt.teacherComment}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Lock Detailed Key until Exam Room Ends (if configured by Teacher) */}
      {lockInfo.locked ? (
        <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-8 text-center space-y-2.5">
          <Lock className="w-9 h-9 text-amber-600 dark:text-amber-400 mx-auto" />
          <h2 className="text-base sm:text-lg font-extrabold text-amber-950 dark:text-amber-200">
            Đáp án &amp; Lời giải chi tiết đang được khóa để chống lộ đề
          </h2>
          <p className="text-xs sm:text-sm text-amber-900/90 dark:text-amber-200/90 max-w-lg mx-auto leading-relaxed">
            Bài làm của bạn đã được lưu an toàn. Theo cấu hình của Giáo viên, đáp án và lời giải chi tiết sẽ tự động mở sau{' '}
            <strong>{lockInfo.unlockTimeText}</strong>.
          </p>
        </div>
      ) : (
        /* Filter Tabs */
        attempt.results.length > 0 && (
        <>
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

          <div className="space-y-4">
            {filteredItems.map(({ q, idx, res }) => {
              const letters = ['A', 'B', 'C', 'D'];
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 space-y-3.5 ${
                    q.type === 'essay'
                      ? 'border-indigo-200 dark:border-indigo-500/30'
                      : res.isFullyCorrect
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
                      {q.type === 'essay' ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                          <PenLine className="w-3.5 h-3.5" />
                          {isPending
                            ? `Tự luận · Chờ chấm (tối đa ${res.maxPoints.toFixed(2)} đ)`
                            : `Tự luận · Giáo viên chấm: ${res.earnedPoints.toFixed(2)}/${res.maxPoints.toFixed(2)} đ`}
                        </span>
                      ) : res.isFullyCorrect ? (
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

                    <button
                      type="button"
                      onClick={() => {
                        const { userAnswerText, correctAnswerText } = formatAnswersForAi(
                          q,
                          res.userAnswer,
                        );
                        onAskAiExplain({
                          question: q,
                          userAnswerText,
                          correctAnswerText,
                          sourceLabel: `Câu ${idx + 1}`,
                        });
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-bold shadow-xs cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Hỏi AI giải thích câu này
                    </button>
                  </div>

                  <div className="text-sm sm:text-[15px] font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                    <MathText text={q.prompt} />
                  </div>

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

                  {q.type === 'essay' && (
                    <div className="space-y-2.5">
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 text-sm">
                        <div className="text-[11px] font-bold uppercase text-slate-500 mb-1">
                          Bài làm bạn đã nộp:
                        </div>
                        <div className="whitespace-pre-wrap leading-relaxed">
                          <MathText
                            text={
                              typeof res.userAnswer === 'string' && res.userAnswer.trim()
                                ? res.userAnswer
                                : '(Bỏ trống)'
                            }
                          />
                        </div>
                      </div>
                      {res.teacherNote && (
                        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3 text-xs text-amber-900 dark:text-amber-200">
                          <strong>Nhận xét riêng của Giáo viên:</strong> {res.teacherNote}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <div className="font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                      {q.type === 'essay' ? 'Gợi ý đáp án & Biểu điểm:' : 'Lời giải chi tiết:'}
                    </div>
                    <MathText text={q.explanation} />
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ))}
    </div>
  );
};
