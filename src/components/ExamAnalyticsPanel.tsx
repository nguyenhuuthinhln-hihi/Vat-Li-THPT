import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Clock,
  ShieldAlert,
  Target,
} from 'lucide-react';
import type { Exam, ExamAttempt, ProblemSubmission } from '../types';
import { parseEssayAnswerPayload } from '../utils/visionUtils';
import { MathRenderer } from './MathRenderer';

interface ExamAnalyticsPanelProps {
  allExams: Exam[];
  attempts: ExamAttempt[];
  problemSubmissions: ProblemSubmission[];
}

function tokenizeWords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 2),
  );
}

function jaccardSimilarity(a: string, b: string): number {
  const sa = tokenizeWords(a);
  const sb = tokenizeWords(b);
  if (sa.size < 8 || sb.size < 8) return 0;
  let inter = 0;
  sa.forEach((w) => {
    if (sb.has(w)) inter += 1;
  });
  const union = sa.size + sb.size - inter;
  return union > 0 ? inter / union : 0;
}

export const ExamAnalyticsPanel: React.FC<ExamAnalyticsPanelProps> = ({
  allExams,
  attempts,
  problemSubmissions,
}) => {
  const [selectedExamId, setSelectedExamId] = useState<string>(allExams[0]?.id ?? '');

  const exam = allExams.find((e) => e.id === selectedExamId) ?? allExams[0] ?? null;
  const examAttempts = useMemo(
    () => (exam ? attempts.filter((a) => a.examId === exam.id) : []),
    [attempts, exam],
  );

  // 1. Score Histogram (10 bins: 0-1, 1-2, ..., 9-10)
  const histogram = useMemo(() => {
    const bins = Array.from({ length: 10 }, (_, i) => ({
      label: `${i}–${i + 1}`,
      count: 0,
    }));
    for (const a of examAttempts) {
      const idx = Math.min(9, Math.max(0, Math.floor(a.score10)));
      bins[idx].count += 1;
    }
    const maxCount = Math.max(1, ...bins.map((b) => b.count));
    const avgScore =
      examAttempts.length > 0
        ? examAttempts.reduce((s, a) => s + a.score10, 0) / examAttempts.length
        : 0;
    const passCount = examAttempts.filter((a) => a.score10 >= 5).length;
    const avgSecPerQ =
      examAttempts.length > 0 && exam && exam.questions.length > 0
        ? examAttempts.reduce((s, a) => s + a.durationSeconds, 0) /
          examAttempts.length /
          exam.questions.length
        : 0;
    return { bins, maxCount, avgScore, passCount, avgSecPerQ };
  }, [examAttempts, exam]);

  // 2. Per-Question Accuracy + Distractor Analysis
  const questionStats = useMemo(() => {
    if (!exam) return [];
    return exam.questions.map((q, idx) => {
      const matched = examAttempts
        .map((a) => a.results.find((r) => r.questionId === q.id))
        .filter((r): r is NonNullable<typeof r> => Boolean(r));

      const total = matched.length;
      const correctCount = matched.filter((r) => r.isFullyCorrect).length;
      const accuracyPct = total > 0 ? Math.round((correctCount / total) * 100) : 0;

      let distractorSummary: {
        optionCounts: number[];
        topTrapLetter?: string;
        topTrapPct?: number;
      } | null = null;

      if (q.type === 'single_choice') {
        const counts = [0, 0, 0, 0];
        matched.forEach((r) => {
          if (typeof r.userAnswer === 'number' && r.userAnswer >= 0 && r.userAnswer <= 3) {
            counts[r.userAnswer] += 1;
          }
        });
        let topWrongIdx = -1;
        let topWrongCnt = 0;
        counts.forEach((cnt, oi) => {
          if (oi !== q.correctIndex && cnt > topWrongCnt) {
            topWrongCnt = cnt;
            topWrongIdx = oi;
          }
        });
        const letters = ['A', 'B', 'C', 'D'];
        distractorSummary = {
          optionCounts: counts,
          topTrapLetter: topWrongIdx >= 0 ? letters[topWrongIdx] : undefined,
          topTrapPct: total > 0 && topWrongCnt > 0 ? Math.round((topWrongCnt / total) * 100) : 0,
        };
      }

      return { q, idx, total, correctCount, accuracyPct, distractorSummary };
    });
  }, [exam, examAttempts]);

  // 3. Automated Anomaly & Telemetry Flags
  const anomalyFlags = useMemo(() => {
    const flags: Array<{
      id: string;
      severity: 'high' | 'medium';
      category: string;
      detail: string;
    }> = [];

    // Flag A: High proctoring violations
    for (const a of examAttempts) {
      const vCount = a.violationCount ?? 0;
      if (vCount >= 2 || a.autoSubmittedReason === 'max_violations') {
        flags.push({
          id: `proctor-${a.id}`,
          severity: 'high',
          category: 'Vi phạm giám sát (Proctoring)',
          detail: `${a.studentName} (${a.studentClass}) ghi nhận ${vCount} lần vi phạm${a.autoSubmittedReason === 'max_violations' ? ' — bị tự động thu bài' : ''}.`,
        });
      }
      // Flag B: Suspiciously fast high exam score
      if (exam && a.score10 >= 8.5 && a.durationSeconds < exam.durationMinutes * 60 * 0.15) {
        flags.push({
          id: `fast-exam-${a.id}`,
          severity: 'medium',
          category: 'Tốc độ làm bài bất thường',
          detail: `${a.studentName} đạt ${a.score10.toFixed(2)}/10 chỉ trong ${a.durationSeconds} giây (< 15% thời gian đề thi).`,
        });
      }
    }

    // Flag C: Suspiciously fast high-rating Problemset AC
    for (const sub of problemSubmissions) {
      if (
        sub.verdict === 'AC' &&
        sub.problemRating >= 1600 &&
        typeof sub.solveDurationSeconds === 'number' &&
        sub.solveDurationSeconds > 0 &&
        sub.solveDurationSeconds < 20
      ) {
        flags.push({
          id: `fast-prob-${sub.id}`,
          severity: 'medium',
          category: 'Giải bài Rating cao quá nhanh',
          detail: `${sub.studentName} AC bài ${sub.problemCode} (Rating ${sub.problemRating}) chỉ sau ${sub.solveDurationSeconds}s.`,
        });
      }
    }

    // Flag D: High essay text similarity between two students in the same exam
    if (exam) {
      const essayQs = exam.questions.filter((q) => q.type === 'essay');
      for (const eq of essayQs) {
        const texts = examAttempts
          .map((a) => {
            const res = a.results.find((r) => r.questionId === eq.id);
            const txt = parseEssayAnswerPayload(res?.userAnswer).text.trim();
            return { studentId: a.studentId, studentName: a.studentName, text: txt };
          })
          .filter((x) => x.text.length >= 40);

        for (let i = 0; i < texts.length; i++) {
          for (let j = i + 1; j < texts.length; j++) {
            if (texts[i].studentId === texts[j].studentId) continue;
            const sim = jaccardSimilarity(texts[i].text, texts[j].text);
            if (sim >= 0.65) {
              flags.push({
                id: `plag-${eq.id}-${i}-${j}`,
                severity: 'high',
                category: 'Trùng khớp văn bản Tự luận cao',
                detail: `${texts[i].studentName} và ${texts[j].studentName} có bài tự luận trùng khớp ${Math.round(sim * 100)}% từ vựng.`,
              });
            }
          }
        }
      }
    }

    return flags;
  }, [exam, examAttempts, problemSubmissions]);

  return (
    <div className="space-y-5">
      {/* Exam Selector & Summary KPIs */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-600" />
          <select
            value={exam?.id ?? ''}
            onChange={(e) => setSelectedExamId(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-bold"
          >
            {allExams.map((e) => (
              <option key={e.id} value={e.id}>
                {e.title} ({attempts.filter((a) => a.examId === e.id).length} bài nộp)
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-3 text-xs font-bold">
          <span className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300">
            Điểm TB: {histogram.avgScore.toFixed(2)}/10
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            Đạt (≥5đ): {examAttempts.length > 0 ? Math.round((histogram.passCount / examAttempts.length) * 100) : 0}%
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
            <Clock className="w-3.5 h-3.5" />
            TB mỗi câu: {histogram.avgSecPerQ.toFixed(0)}s
          </span>
        </div>
      </div>

      {/* Row 1: Score Histogram + Anomaly Telemetry Flags */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Histogram */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            Biểu đồ Phổ điểm (Histogram · {examAttempts.length} lượt thi)
          </h3>
          <div className="h-48 flex items-end gap-1.5 pt-4 px-2">
            {histogram.bins.map((bin, idx) => {
              const pct = Math.round((bin.count / histogram.maxCount) * 100);
              return (
                <div key={bin.label} className="flex-1 flex flex-col items-center gap-1 h-full justify-end">
                  <span className="text-[10px] font-mono font-bold text-slate-500">
                    {bin.count > 0 ? bin.count : ''}
                  </span>
                  <div
                    style={{ height: `${Math.max(bin.count > 0 ? 10 : 3, pct)}%` }}
                    className={`w-full rounded-t-lg transition-all ${
                      idx >= 8
                        ? 'bg-emerald-500'
                        : idx >= 5
                          ? 'bg-indigo-500'
                          : 'bg-rose-400'
                    }`}
                  />
                  <span className="text-[10px] font-mono font-semibold text-slate-500">
                    {bin.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Anomaly Telemetry Flags */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            Cảnh báo Bất thường &amp; Telemetry ({anomalyFlags.length})
          </h3>
          {anomalyFlags.length === 0 ? (
            <div className="rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-4 text-xs font-semibold text-emerald-800 dark:text-emerald-200">
              ✓ Không phát hiện bất thường về tốc độ làm bài, vi phạm giám sát hay trùng lặp tự luận.
            </div>
          ) : (
            <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
              {anomalyFlags.map((flag) => (
                <div
                  key={flag.id}
                  className={`p-3 rounded-xl border flex items-start gap-2 ${
                    flag.severity === 'high'
                      ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-200'
                      : 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-200'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-extrabold">{flag.category}</div>
                    <div className="mt-0.5 opacity-90">{flag.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Per-Question Accuracy + Distractor Analysis */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
          <Target className="w-4 h-4 text-amber-500" />
          Tỷ lệ làm đúng từng câu &amp; Phân tích Phương án nhiễu (Distractor Analysis)
        </h3>
        <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1 text-xs">
          {questionStats.map((qs) => (
            <div
              key={qs.q.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="font-bold text-slate-800 dark:text-slate-100 flex-1 min-w-0">
                  <span className="text-indigo-600 dark:text-indigo-400 mr-1.5">Câu {qs.idx + 1}:</span>
                  <MathRenderer text={qs.q.prompt.slice(0, 140)} />
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full font-mono font-extrabold shrink-0 ${
                    qs.accuracyPct >= 70
                      ? 'bg-emerald-100 text-emerald-700'
                      : qs.accuracyPct >= 40
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  Đúng: {qs.accuracyPct}% ({qs.correctCount}/{qs.total})
                </span>
              </div>

              {qs.distractorSummary && qs.q.type === 'single_choice' && (() => {
                const keyIdx = qs.q.correctIndex;
                return (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {(['A', 'B', 'C', 'D'] as const).map((letter, oi) => {
                    const cnt = qs.distractorSummary!.optionCounts[oi];
                    const pct = qs.total > 0 ? Math.round((cnt / qs.total) * 100) : 0;
                    const isKey = oi === keyIdx;
                    const isTopTrap = letter === qs.distractorSummary!.topTrapLetter && cnt > 0;
                    return (
                      <span
                        key={letter}
                        className={`px-2 py-0.5 rounded-lg border font-mono text-[11px] font-bold ${
                          isKey
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : isTopTrap
                              ? 'bg-rose-50 border-rose-300 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                              : 'bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-800 dark:border-slate-700'
                        }`}
                      >
                        {letter}: {pct}%{isKey ? ' ✓' : isTopTrap ? ' (Bẫy nhiều nhất!)' : ''}
                      </span>
                    );
                  })}
                </div>
                );
              })()}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
