import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  Clock,
  Loader2,
  Lock,
  MessageSquareText,
  PenLine,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  Trophy,
  Wand2,
} from 'lucide-react';
import type {
  AiExplainRequest,
  Exam,
  ExamAttempt,
  ExamSecurityConfig,
  JudgeVerdict,
  Question,
  TrueFalseAnswer,
  UserRole,
} from '../types';
import { isResultLockedForStudent } from '../utils/examRandomizer';
import { formatDuration, getResultVerdict } from '../utils/scoring';
import { parseEssayAnswerPayload } from '../utils/visionUtils';
import { MathRenderer } from './MathRenderer';
import { QuestionTagsBadge } from './QuestionTagsBadge';
import { VERDICT_META, VerdictBadge } from './VerdictBadge';

interface ExamResultViewProps {
  exam: Exam;
  attempt: ExamAttempt;
  viewerRole: UserRole;
  security: ExamSecurityConfig;
  isAiJudging?: boolean;
  aiJudgeError?: string;
  onTriggerAiEssayJudge?: () => void;
  onOpenLeaderboard?: () => void;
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
  isAiJudging = false,
  aiJudgeError = '',
  onTriggerAiEssayJudge,
  onOpenLeaderboard,
  onRetry,
  onReviewWrong,
  onAskAiExplain,
  onBackToHub,
}) => {
  const [filter, setFilter] = useState<'all' | JudgeVerdict>('all');
  const lockInfo =
    viewerRole === 'student' && attempt.mode === 'exam'
      ? isResultLockedForStudent(security)
      : { locked: false };

  const verdictCounts = attempt.results.reduce(
    (acc, r) => {
      const v = getResultVerdict(r);
      acc[v] = (acc[v] || 0) + 1;
      return acc;
    },
    { AC: 0, PA: 0, WA: 0, UA: 0, PENDING: 0 } as Record<JudgeVerdict, number>,
  );

  const hasAnsweredEssay = attempt.results.some(
    (r) => r.questionType === 'essay' && r.isAnswered,
  );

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
      if (filter === 'all') return true;
      return getResultVerdict(res) === filter;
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
          {onOpenLeaderboard && (
            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-sm font-bold shadow-xs cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              Xem Bảng xếp hạng
            </button>
          )}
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

        {/* Gemini AI Essay Auto-Judge Status Banner */}
        {attempt.hasEssay && (isAiJudging || attempt.aiJudged || aiJudgeError || (hasAnsweredEssay && onTriggerAiEssayJudge)) && (
          <div
            className={`rounded-2xl border p-4 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm ${
              isAiJudging
                ? 'border-indigo-300 dark:border-indigo-500/40 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-900 dark:text-indigo-200'
                : aiJudgeError
                  ? 'border-rose-200 dark:border-rose-500/30 bg-rose-50 dark:bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  : attempt.aiJudged
                    ? 'border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200'
                    : 'border-violet-200 dark:border-violet-500/30 bg-violet-50/70 dark:bg-violet-500/10 text-violet-900 dark:text-violet-200'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {isAiJudging ? (
                <Loader2 className="w-5 h-5 animate-spin text-indigo-600 shrink-0 mt-0.5" />
              ) : (
                <Sparkles className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <div>
                {isAiJudging ? (
                  <>
                    <div className="font-extrabold">Gemini AI Judge đang chấm từng bước câu Tự luận...</div>
                    <div className="text-xs opacity-90 mt-0.5">
                      Đang đối chiếu công thức, thay số, kết quả và đơn vị SI theo thang điểm chuẩn của Giáo viên.
                    </div>
                  </>
                ) : aiJudgeError ? (
                  <>
                    <div className="font-bold">Chưa thể tự chấm Tự luận bằng AI: {aiJudgeError}</div>
                    <div className="text-xs opacity-90 mt-0.5">
                      Bài làm vẫn đã được lưu an toàn để Giáo viên chấm thủ công, hoặc bạn có thể cấu hình Gemini API Key để chấm AI ngay.
                    </div>
                  </>
                ) : attempt.aiJudged ? (
                  <>
                    <div className="font-extrabold">
                      Gemini AI Judge đã chấm xong phần Tự luận ({attempt.essayScore.toFixed(2)}/{attempt.essayMaxScore.toFixed(2)} đ)
                    </div>
                    <div className="text-xs opacity-90 mt-0.5 font-mono">
                      {attempt.aiFallbackFrom
                        ? `Model dự phòng: ${attempt.aiFallbackFrom} → ${attempt.aiModelUsed}`
                        : `Model xử lý: ${attempt.aiModelUsed || 'Gemini AI'}`}
                      {attempt.status === 'pending_grading'
                        ? ' · Giáo viên có thể duyệt & điều chỉnh điểm chính thức'
                        : ' · Giáo viên đã chốt điểm'}
                    </div>
                  </>
                ) : (
                  <>
                    <div className="font-bold">Phần Tự luận đang chờ chấm điểm</div>
                    <div className="text-xs opacity-90 mt-0.5">
                      Bạn có thể dùng Gemini AI để chấm sơ bộ từng bước và chỉ ra lỗi sai cụ thể ngay lập tức.
                    </div>
                  </>
                )}
              </div>
            </div>

            {!isAiJudging && hasAnsweredEssay && onTriggerAiEssayJudge && (
              <button
                type="button"
                onClick={onTriggerAiEssayJudge}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:opacity-95 text-white text-xs font-bold shadow-xs cursor-pointer shrink-0"
              >
                <Wand2 className="w-3.5 h-3.5" />
                {attempt.aiJudged ? 'Chấm lại Tự luận bằng AI' : 'Chấm Tự luận bằng Gemini AI'}
              </button>
            )}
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

      {/* Online Judge Verdict Bar & Question Grid */}
      {!lockInfo.locked && attempt.results.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Bảng trạng thái Online Judge (Verdict Status)
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                <VerdictBadge verdict="AC" /> {verdictCounts.AC}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-amber-700 dark:text-amber-400">
                <VerdictBadge verdict="PA" /> {verdictCounts.PA}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-rose-700 dark:text-rose-400">
                <VerdictBadge verdict="WA" /> {verdictCounts.WA}
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-slate-600 dark:text-slate-400">
                <VerdictBadge verdict="UA" /> {verdictCounts.UA}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {attempt.results.map((res, idx) => {
              const v = getResultVerdict(res);
              return (
                <button
                  key={res.questionId}
                  type="button"
                  onClick={() => setFilter(v)}
                  title={`Câu ${idx + 1}: ${VERDICT_META[v].label} (${res.earnedPoints.toFixed(2)}/${res.maxPoints.toFixed(2)} đ)`}
                  className={`min-w-[34px] h-8 px-1.5 rounded-lg border font-mono text-xs font-extrabold cursor-pointer transition-transform hover:scale-105 ${VERDICT_META[v].cellClass}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>
      )}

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
            <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-800">
              {(
                [
                  { id: 'all', label: `Tất cả (${attempt.totalQuestions})` },
                  { id: 'AC', label: `AC (${verdictCounts.AC})` },
                  { id: 'PA', label: `PA (${verdictCounts.PA})` },
                  { id: 'WA', label: `WA (${verdictCounts.WA})` },
                  { id: 'UA', label: `UA (${verdictCounts.UA})` },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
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
              const verdict = getResultVerdict(res);
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border bg-white dark:bg-slate-900 p-5 space-y-3.5 ${
                    verdict === 'AC'
                      ? 'border-emerald-200 dark:border-emerald-500/30'
                      : verdict === 'PA'
                        ? 'border-amber-200 dark:border-amber-500/30'
                        : verdict === 'UA'
                          ? 'border-slate-200 dark:border-slate-700'
                          : verdict === 'PENDING'
                            ? 'border-indigo-200 dark:border-indigo-500/30'
                            : 'border-rose-200 dark:border-rose-500/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-slate-700 dark:text-slate-200">
                        Câu {idx + 1}
                      </span>
                      <VerdictBadge verdict={verdict} showFullLabel />
                      <span className="font-mono text-xs font-bold text-slate-600 dark:text-slate-300">
                        {res.earnedPoints.toFixed(2)}/{res.maxPoints.toFixed(2)} đ
                        {q.type === 'true_false' && typeof res.correctSubCount === 'number'
                          ? ` (${res.correctSubCount}/4 ý đúng)`
                          : ''}
                      </span>
                      <QuestionTagsBadge
                        grade={q.grade}
                        topic={q.topic}
                        cognitiveLevel={q.cognitiveLevel}
                        compact
                      />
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
                    <MathRenderer text={q.prompt} />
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
                            <MathRenderer text={opt} />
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
                              <MathRenderer text={stmt.text} />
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
                        {typeof res.parsedNumericValue === 'number' && (
                          <span className="ml-1.5 text-xs text-slate-500">
                            (giá trị trích xuất: <code>{res.parsedNumericValue}</code>)
                          </span>
                        )}
                      </span>
                      <span className="text-emerald-700 dark:text-emerald-400">
                        Đáp số chuẩn:{' '}
                        <strong className="font-mono">
                          {q.correctValue}
                          {q.unit ? ` ${q.unit}` : ''}
                        </strong>
                        {q.tolerance > 0 && (
                          <span className="ml-1 text-xs opacity-80">
                            (sai số cho phép ±{q.tolerance}
                            {q.toleranceType === 'percent' ? '%' : ''})
                          </span>
                        )}
                      </span>
                    </div>
                  )}

                  {q.type === 'essay' &&
                    (() => {
                      const parsedEssay = parseEssayAnswerPayload(res.userAnswer);
                      return (
                        <div className="space-y-2.5">
                          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3.5 text-sm space-y-2">
                            <div className="text-[11px] font-bold uppercase text-slate-500">
                              Bài làm bạn đã nộp:
                            </div>
                            {parsedEssay.text.trim() ? (
                              <div className="whitespace-pre-wrap leading-relaxed">
                                <MathRenderer text={parsedEssay.text} />
                              </div>
                            ) : !parsedEssay.imageDataUrl ? (
                              <div className="text-slate-400 italic">(Bỏ trống)</div>
                            ) : null}
                            {parsedEssay.imageDataUrl && (
                              <img
                                src={parsedEssay.imageDataUrl}
                                alt="Ảnh bài làm viết tay"
                                className="max-h-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white object-contain"
                              />
                            )}
                          </div>

                          {res.aiFeedback && (
                            <div className="rounded-xl bg-violet-50/70 dark:bg-violet-500/10 border border-violet-200 dark:border-violet-500/30 p-3.5 space-y-2 text-xs">
                              <div className="font-extrabold text-violet-800 dark:text-violet-300 flex items-center justify-between gap-2">
                                <span className="inline-flex items-center gap-1.5">
                                  <Sparkles className="w-3.5 h-3.5" />
                                  Đánh giá từng bước từ Gemini AI / Vision Judge
                                </span>
                                {typeof res.aiScore === 'number' && (
                                  <span className="font-mono">
                                    AI đề xuất: {res.aiScore.toFixed(2)}/{res.maxPoints.toFixed(2)} đ
                                  </span>
                                )}
                              </div>
                              {res.aiCriteria?.transcribedLatex && (
                                <div className="p-2.5 rounded-lg bg-white/90 dark:bg-slate-900/80 border border-violet-200/70 dark:border-violet-500/20 space-y-1">
                                  <div className="font-bold text-indigo-700 dark:text-indigo-300">
                                    Phiên âm chữ viết tay sang LaTeX:
                                  </div>
                                  <div className="whitespace-pre-wrap leading-relaxed">
                                    <MathRenderer text={res.aiCriteria.transcribedLatex} />
                                  </div>
                                </div>
                              )}
                              {res.aiCriteria?.mistakeHighlight && (
                                <div className="p-2.5 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200">
                                  <strong>Bước biến đổi sai / cần chú ý: </strong>
                                  <MathRenderer text={res.aiCriteria.mistakeHighlight} />
                                </div>
                              )}
                              {res.aiCriteria && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                                  <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/70">
                                    <strong>Công thức:</strong> {res.aiCriteria.formula}
                                  </div>
                                  <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/70">
                                    <strong>Thay số / Đổi đơn vị:</strong> {res.aiCriteria.substitution}
                                  </div>
                                  <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/70">
                                    <strong>Kết quả:</strong> {res.aiCriteria.result}
                                  </div>
                                  <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/70">
                                    <strong>Đơn vị &amp; Trình bày:</strong> {res.aiCriteria.units}
                                  </div>
                                </div>
                              )}
                              <div className="text-slate-800 dark:text-slate-200 leading-relaxed pt-1">
                                <MathRenderer text={res.aiFeedback} />
                              </div>
                            </div>
                          )}

                          {res.teacherNote && (
                            <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3 text-xs text-amber-900 dark:text-amber-200">
                              <strong>Nhận xét riêng của Giáo viên:</strong> {res.teacherNote}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                  <div className="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 p-3.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    <div className="font-bold text-indigo-700 dark:text-indigo-300 mb-1">
                      {q.type === 'essay' ? 'Gợi ý đáp án & Biểu điểm:' : 'Lời giải chi tiết:'}
                    </div>
                    <MathRenderer text={q.explanation} />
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
