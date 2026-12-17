import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Flag,
  PenLine,
  Send,
  XCircle,
} from 'lucide-react';
import type {
  AnswerMap,
  Exam,
  ExamMode,
  Question,
  TrueFalseAnswer,
  UserAnswer,
} from '../types';
import {
  evaluateQuestion,
  formatDuration,
  getQuestionRawWeight,
  isQuestionAnswered,
} from '../utils/scoring';
import { MathText } from './MathText';

interface ExamRunnerViewProps {
  exam: Exam;
  mode: ExamMode;
  onFinish: (params: {
    answers: AnswerMap;
    startedAt: string;
    durationSeconds: number;
  }) => void;
  onCancel: () => void;
}

const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  single_choice: 'Phần I · Trắc nghiệm 4 lựa chọn',
  true_false: 'Phần II · Trắc nghiệm Đúng/Sai',
  short_answer: 'Phần III · Trả lời ngắn',
  essay: 'Phần IV · Tự luận (Giáo viên chấm)',
};

export const ExamRunnerView: React.FC<ExamRunnerViewProps> = ({
  exam,
  mode,
  onFinish,
  onCancel,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<AnswerMap>({});
  const [flaggedIds, setFlaggedIds] = useState<Record<string, boolean>>({});
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const startedAtRef = useRef<string>(new Date().toISOString());
  const finishedRef = useRef<boolean>(false);
  const answersRef = useRef<AnswerMap>(answers);
  answersRef.current = answers;

  const totalExamSeconds = Math.max(60, exam.durationMinutes * 60);
  const remainingSeconds = Math.max(0, totalExamSeconds - elapsedSeconds);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (mode === 'exam' && remainingSeconds === 0 && !finishedRef.current) {
      finishedRef.current = true;
      onFinish({
        answers: answersRef.current,
        startedAt: startedAtRef.current,
        durationSeconds: totalExamSeconds,
      });
    }
  }, [mode, remainingSeconds, onFinish, totalExamSeconds]);

  const currentQuestion = exam.questions[currentIndex];
  const answeredCount = useMemo(
    () => exam.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length,
    [exam.questions, answers],
  );
  const flaggedCount = useMemo(
    () => Object.values(flaggedIds).filter(Boolean).length,
    [flaggedIds],
  );

  const totalRawWeight = useMemo(
    () => exam.questions.reduce((acc, q) => acc + getQuestionRawWeight(q), 0),
    [exam.questions],
  );

  const setAnswer = (questionId: string, value: UserAnswer) => {
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const toggleFlag = (questionId: string) => {
    setFlaggedIds((prev) => ({ ...prev, [questionId]: !prev[questionId] }));
  };

  const handleConfirmSubmit = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinish({
      answers,
      startedAt: startedAtRef.current,
      durationSeconds: Math.max(1, elapsedSeconds),
    });
  };

  if (!currentQuestion) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-8 text-center">
        <p className="text-slate-600 dark:text-slate-400">Đề thi chưa có câu hỏi nào.</p>
        <button
          type="button"
          onClick={onCancel}
          className="mt-4 px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
        >
          Quay lại
        </button>
      </div>
    );
  }

  const isRevealed = mode === 'practice' && Boolean(revealedIds[currentQuestion.id]);
  const liveEval = isRevealed
    ? evaluateQuestion(
        currentQuestion,
        answers[currentQuestion.id],
        totalRawWeight > 0 ? (getQuestionRawWeight(currentQuestion) * 10) / totalRawWeight : 1,
      )
    : null;

  const isLowTime = mode === 'exam' && remainingSeconds <= 180;
  const currentEssayValue =
    currentQuestion.type === 'essay' && typeof answers[currentQuestion.id] === 'string'
      ? (answers[currentQuestion.id] as string)
      : '';

  return (
    <div className="space-y-5">
      {/* Top Runner Header */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Bạn muốn thoát bài làm hiện tại? Tiến trình làm bài sẽ không được lưu.')) {
                onCancel();
              }
            }}
            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 cursor-pointer"
            title="Quay lại"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                  mode === 'exam'
                    ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                }`}
              >
                {mode === 'exam' ? 'Chế độ Thi thử / Kiểm tra' : 'Chế độ Luyện tập'}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Đã làm {answeredCount}/{exam.questions.length}
              </span>
            </div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate mt-0.5">
              {exam.title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-mono text-sm font-bold border ${
              isLowTime
                ? 'bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-300 border-rose-300 dark:border-rose-500/40 animate-pulse'
                : 'bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700'
            }`}
          >
            <Clock className="w-4 h-4" />
            {mode === 'exam' ? formatDuration(remainingSeconds) : formatDuration(elapsedSeconds)}
          </div>

          <button
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-xs cursor-pointer"
          >
            <Send className="w-4 h-4" />
            Nộp bài
          </button>
        </div>
      </div>

      {/* Main Content + Question Navigator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Question Card */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">
                Câu {currentIndex + 1}/{exam.questions.length}
              </span>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                {QUESTION_TYPE_LABELS[currentQuestion.type]}
              </span>
            </div>

            <button
              type="button"
              onClick={() => toggleFlag(currentQuestion.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                flaggedIds[currentQuestion.id]
                  ? 'bg-amber-500 text-white border-amber-500'
                  : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-amber-400'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {flaggedIds[currentQuestion.id] ? 'Đã gắn cờ xem lại' : 'Gắn cờ xem lại'}
            </button>
          </div>

          {/* Prompt */}
          <div className="text-base leading-relaxed font-medium text-slate-900 dark:text-slate-100">
            <MathText text={currentQuestion.prompt} />
          </div>

          {/* Input Area */}
          {currentQuestion.type === 'single_choice' && (
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const letters = ['A', 'B', 'C', 'D'];
                const selected = answers[currentQuestion.id] === idx;
                const isCorrectOpt = idx === currentQuestion.correctIndex;

                let stateClasses =
                  'border-slate-200 dark:border-slate-800 hover:border-indigo-400 bg-white dark:bg-slate-900';
                if (isRevealed) {
                  if (isCorrectOpt) {
                    stateClasses =
                      'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-500/15 ring-1 ring-emerald-500/30';
                  } else if (selected && !isCorrectOpt) {
                    stateClasses =
                      'border-rose-500 bg-rose-50/80 dark:bg-rose-500/15 ring-1 ring-rose-500/30';
                  }
                } else if (selected) {
                  stateClasses =
                    'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAnswer(currentQuestion.id, idx)}
                    className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-all cursor-pointer ${stateClasses}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-extrabold shrink-0 ${
                        isRevealed && isCorrectOpt
                          ? 'bg-emerald-600 text-white'
                          : isRevealed && selected && !isCorrectOpt
                            ? 'bg-rose-600 text-white'
                            : selected
                              ? 'bg-indigo-600 text-white'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {letters[idx]}
                    </span>
                    <span className="text-sm sm:text-[15px] text-slate-800 dark:text-slate-100 pt-0.5 leading-relaxed">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.type === 'true_false' && (
            <div className="space-y-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Chọn <strong>Đúng</strong> hoặc <strong>Sai</strong> cho từng ý a, b, c, d.
              </p>
              {currentQuestion.statements.map((stmt) => {
                const tfAns = (answers[currentQuestion.id] as TrueFalseAnswer | undefined) || {};
                const chosen = tfAns[stmt.id];
                const setChoice = (val: boolean) => {
                  setAnswer(currentQuestion.id, { ...tfAns, [stmt.id]: val });
                };

                return (
                  <div
                    key={stmt.id}
                    className={`p-3.5 rounded-xl border transition-colors ${
                      isRevealed
                        ? chosen === stmt.isTrue
                          ? 'border-emerald-400 bg-emerald-50/50 dark:bg-emerald-500/10'
                          : 'border-rose-400 bg-rose-50/50 dark:bg-rose-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                        <span className="font-extrabold text-indigo-600 dark:text-indigo-400 mr-2">
                          {stmt.id})
                        </span>
                        <MathText text={stmt.text} />
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setChoice(true)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            chosen === true
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          Đúng
                        </button>
                        <button
                          type="button"
                          onClick={() => setChoice(false)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                            chosen === false
                              ? 'bg-rose-600 text-white border-rose-600'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-rose-400'
                          }`}
                        >
                          Sai
                        </button>
                      </div>
                    </div>
                    {isRevealed && (
                      <div className="mt-2 text-xs font-semibold">
                        Đáp án chuẩn:{' '}
                        <span className={stmt.isTrue ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>
                          {stmt.isTrue ? 'Đúng' : 'Sai'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {currentQuestion.type === 'short_answer' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
                Nhập đáp số bằng chữ số (chấp nhận cả dấu chấm <code>.</code> và dấu phẩy <code>,</code> thập phân):
              </label>
              <div className="flex items-center gap-3 max-w-sm">
                <input
                  type="text"
                  inputMode="decimal"
                  value={typeof answers[currentQuestion.id] === 'string' ? (answers[currentQuestion.id] as string) : ''}
                  onChange={(e) => setAnswer(currentQuestion.id, e.target.value)}
                  placeholder="Ví dụ: 2,5 hoặc 2.5"
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-base font-bold text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
                />
                {currentQuestion.unit && (
                  <span className="px-3 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {currentQuestion.unit}
                  </span>
                )}
              </div>
              {isRevealed && (
                <div className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                  Đáp số chuẩn: <span className="font-mono">{currentQuestion.correctValue}</span>
                  {currentQuestion.unit ? ` ${currentQuestion.unit}` : ''}{' '}
                  {currentQuestion.tolerance > 0 && (
                    <span className="text-xs text-slate-500 font-normal">
                      (dung sai ±{currentQuestion.tolerance})
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {currentQuestion.type === 'essay' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1.5 font-semibold text-indigo-700 dark:text-indigo-300">
                  <PenLine className="w-3.5 h-3.5" />
                  Trình bày lời giải chi tiết (hỗ trợ gõ công thức LaTeX trong <code>$...$</code>):
                </span>
                <span className="text-slate-500 font-mono">
                  Trọng số: {currentQuestion.maxPoints}đ
                </span>
              </div>

              <textarea
                rows={7}
                value={currentEssayValue}
                onChange={(e) => setAnswer(currentQuestion.id, e.target.value)}
                placeholder="Trình bày tóm tắt đề bài, đổi đơn vị, công thức áp dụng và kết quả cuối cùng..."
                className="w-full p-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500"
              />

              {currentEssayValue.includes('$') && (
                <div className="rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 p-3.5 text-sm">
                  <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                    Xem trước công thức bài làm của bạn:
                  </div>
                  <div className="whitespace-pre-wrap leading-relaxed">
                    <MathText text={currentEssayValue} />
                  </div>
                </div>
              )}

              <p className="text-xs text-slate-500">
                Câu tự luận sẽ được lưu lại cùng bài nộp để Giáo viên chấm điểm và viết nhận xét.
              </p>
            </div>
          )}

          {/* Practice Mode: Instant Check & Explanation */}
          {mode === 'practice' && (
            <div className="pt-2">
              {!isRevealed ? (
                <button
                  type="button"
                  onClick={() =>
                    setRevealedIds((prev) => ({ ...prev, [currentQuestion.id]: true }))
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  {currentQuestion.type === 'essay'
                    ? 'Xem gợi ý & đáp án mẫu'
                    : 'Kiểm tra đáp án & Xem lời giải'}
                </button>
              ) : (
                <div
                  className={`rounded-2xl p-4 border ${
                    currentQuestion.type === 'essay'
                      ? 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30'
                      : liveEval?.isFullyCorrect
                        ? 'bg-emerald-50/70 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30'
                        : 'bg-amber-50/70 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30'
                  }`}
                >
                  {currentQuestion.type === 'essay' ? (
                    <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 mb-2">
                      Gợi ý lời giải &amp; Biểu điểm tham khảo:
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 font-bold text-sm mb-2">
                      {liveEval?.isFullyCorrect ? (
                        <>
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                          <span className="text-emerald-700 dark:text-emerald-300">
                            Chính xác hoàn toàn!
                          </span>
                        </>
                      ) : liveEval?.isPartiallyCorrect ? (
                        <>
                          <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                          <span className="text-amber-800 dark:text-amber-300">
                            Đúng {liveEval.correctSubCount}/4 ý — Xem lại các ý chưa đúng bên dưới.
                          </span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                          <span className="text-rose-700 dark:text-rose-300">
                            Chưa chính xác — Hãy xem lời giải chi tiết:
                          </span>
                        </>
                      )}
                    </div>
                  )}
                  <div className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                    <MathText text={currentQuestion.explanation} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Prev / Next */}
          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Câu trước
            </button>

            {currentIndex < exam.questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(exam.questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-sm font-semibold hover:opacity-90 cursor-pointer"
              >
                Câu tiếp
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setShowSubmitModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Nộp bài ngay
              </button>
            )}
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Bảng theo dõi câu hỏi
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {answeredCount}/{exam.questions.length} đã làm
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2">
            {exam.questions.map((q, idx) => {
              const answered = isQuestionAnswered(q, answers[q.id]);
              const flagged = Boolean(flaggedIds[q.id]);
              const isCurrent = idx === currentIndex;
              const revealed = mode === 'practice' && Boolean(revealedIds[q.id]);

              let btnClass =
                'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-transparent';
              if (revealed && q.type !== 'essay') {
                const ev = evaluateQuestion(q, answers[q.id], 1);
                btnClass = ev.isFullyCorrect
                  ? 'bg-emerald-500 text-white border-emerald-600'
                  : 'bg-rose-500 text-white border-rose-600';
              } else if (answered) {
                btnClass = 'bg-indigo-600 text-white border-indigo-600';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`relative h-10 rounded-xl border text-xs font-bold transition-all cursor-pointer ${btnClass} ${
                    isCurrent ? 'ring-2 ring-offset-2 ring-indigo-500 dark:ring-offset-slate-900' : ''
                  }`}
                >
                  {idx + 1}
                  {q.type === 'essay' && (
                    <span
                      title="Tự luận"
                      className="absolute bottom-0.5 right-1 text-[8px] font-extrabold opacity-80"
                    >
                      TL
                    </span>
                  )}
                  {flagged && (
                    <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-amber-400 border-2 border-white dark:border-slate-900" />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-indigo-600 inline-block" />
              Đã trả lời ({answeredCount})
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded bg-slate-200 dark:bg-slate-700 inline-block" />
              Chưa làm ({exam.questions.length - answeredCount})
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400 inline-block" />
              Gắn cờ ({flaggedCount})
            </div>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl">
            <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
              Xác nhận nộp bài?
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Bạn đã trả lời <strong>{answeredCount}/{exam.questions.length}</strong> câu hỏi
              {flaggedCount > 0 ? ` và còn ${flaggedCount} câu đang gắn cờ xem lại` : ''}.
            </p>
            {exam.questions.some((q) => q.type === 'essay') && (
              <div className="mt-3 p-3 rounded-xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 text-xs text-indigo-800 dark:text-indigo-300">
                Đề có câu <strong>Tự luận</strong>: hệ thống sẽ chấm ngay các câu trắc nghiệm và gửi phần tự luận sang trang Chấm bài của Giáo viên.
              </div>
            )}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                Làm tiếp
              </button>
              <button
                type="button"
                onClick={handleConfirmSubmit}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                Nộp bài &amp; Chấm điểm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
