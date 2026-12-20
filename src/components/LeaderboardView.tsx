import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Copy,
  Eye,
  EyeOff,
  Link2,
  Medal,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Trophy,
  Users,
} from 'lucide-react';
import type {
  Exam,
  ExamAttempt,
  ExamContestConfig,
  ProblemSubmission,
  SyncConnectionState,
  UserAccount,
} from '../types';
import { getRatingStyle } from '../utils/physicsJudgeEngine';
import {
  buildContestJoinLink,
  buildRankedLeaderboard,
  formatCountdownLong,
  resolveExamContest,
  type CellMatrixStatus,
} from '../utils/contest';
import { formatDuration } from '../utils/scoring';

interface LeaderboardViewProps {
  currentUser: UserAccount;
  allExams: Exam[];
  examClassAssignments: Record<string, string[]>;
  examContestOverrides: Record<string, ExamContestConfig>;
  attempts: ExamAttempt[];
  problemSubmissions?: ProblemSubmission[];
  initialExamId?: string | null;
  syncState: SyncConnectionState;
}

const MATRIX_CELL_STYLES: Record<CellMatrixStatus, { text: string; cls: string; title: string }> = {
  AC: {
    text: 'AC',
    cls: 'bg-emerald-500 text-white border-emerald-600',
    title: 'Accepted — Đạt điểm tối đa',
  },
  PA: {
    text: 'PA',
    cls: 'bg-amber-500 text-white border-amber-600',
    title: 'Partially Accepted — Đạt một phần điểm',
  },
  WA: {
    text: 'WA',
    cls: 'bg-rose-500 text-white border-rose-600',
    title: 'Wrong Answer — Sai đáp án',
  },
  UE: {
    text: 'UE',
    cls: 'bg-purple-600 text-white border-purple-700',
    title: 'Unit Error — Sai / thiếu đơn vị SI',
  },
  TLE: {
    text: 'TLE',
    cls: 'bg-orange-600 text-white border-orange-700',
    title: 'Time Limit Exceeded — Quá giới hạn thời gian',
  },
  UA: {
    text: '—',
    cls: 'bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700',
    title: 'Unanswered — Bỏ trống',
  },
  PENDING: {
    text: '…',
    cls: 'bg-indigo-500 text-white border-indigo-600',
    title: 'Đang chờ chấm Tự luận',
  },
  FROZEN: {
    text: '?',
    cls: 'bg-sky-500 text-white border-sky-600 animate-pulse',
    title: 'Đóng băng BXH — Sẽ mở kết quả khi đóng phòng thi',
  },
};

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  currentUser,
  allExams,
  examClassAssignments,
  examContestOverrides,
  attempts,
  problemSubmissions = [],
  initialExamId,
  syncState,
}) => {
  const isTeacher = currentUser.role === 'teacher';
  const [boardTab, setBoardTab] = useState<'contest' | 'problemset'>('contest');
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [classFilter, setClassFilter] = useState<string>('all');
  const [teacherSimulateFreeze, setTeacherSimulateFreeze] = useState<boolean>(false);
  const [copiedNotice, setCopiedNotice] = useState<string>('');

  // Tick every second for live countdown & auto-unfreeze
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  // Visible exams based on RBAC
  const visibleExams = useMemo(() => {
    if (isTeacher) return allExams;
    const stClass = currentUser.className.trim().toUpperCase();
    return allExams.filter((ex) => {
      const assigned = examClassAssignments[ex.id] ?? ex.assignedClasses ?? [];
      return assigned.length === 0 || assigned.some((c) => c.toUpperCase() === stClass);
    });
  }, [allExams, examClassAssignments, isTeacher, currentUser.className]);

  const [selectedExamId, setSelectedExamId] = useState<string>(() => {
    if (initialExamId && visibleExams.some((e) => e.id === initialExamId)) {
      return initialExamId;
    }
    // Prefer an active Contest or exam with submissions
    const contestExam = visibleExams.find(
      (e) => resolveExamContest(e, examContestOverrides).releaseMode === 'contest',
    );
    if (contestExam) return contestExam.id;
    const examWithAttempts = visibleExams.find((e) => attempts.some((a) => a.examId === e.id));
    return examWithAttempts?.id || visibleExams[0]?.id || '';
  });

  useEffect(() => {
    if (initialExamId && visibleExams.some((e) => e.id === initialExamId)) {
      setSelectedExamId(initialExamId);
    }
  }, [initialExamId, visibleExams]);

  const activeExam = useMemo(() => {
    return visibleExams.find((e) => e.id === selectedExamId) || visibleExams[0] || null;
  }, [visibleExams, selectedExamId]);

  const activeContest = useMemo(() => {
    return activeExam ? resolveExamContest(activeExam, examContestOverrides) : null;
  }, [activeExam, examContestOverrides]);

  const filteredAttempts = useMemo(() => {
    if (classFilter === 'all') return attempts;
    return attempts.filter((a) => a.studentClass === classFilter);
  }, [attempts, classFilter]);

  const availableClasses = useMemo(() => {
    if (!activeExam) return [];
    const set = new Set<string>();
    attempts
      .filter((a) => a.examId === activeExam.id && a.studentClass)
      .forEach((a) => set.add(a.studentClass));
    return Array.from(set).sort();
  }, [attempts, activeExam]);

  const leaderboard = useMemo(() => {
    if (!activeExam || !activeContest) return null;
    const applyFreeze = !isTeacher || teacherSimulateFreeze;
    return buildRankedLeaderboard({
      exam: activeExam,
      attempts: filteredAttempts,
      contest: activeContest,
      applyFreezeMask: applyFreeze,
      nowMs,
    });
  }, [activeExam, activeContest, filteredAttempts, isTeacher, teacherSimulateFreeze, nowMs]);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopiedNotice(label);
      window.setTimeout(() => setCopiedNotice(''), 2500);
    });
  };

  const problemsetRankings = useMemo(() => {
    const byStudent = new Map<
      string,
      {
        studentId: string;
        studentName: string;
        studentClass: string;
        totalSubs: number;
        acSubs: number;
        bestScoreByProblem: Map<string, number>;
        acProblemRatings: Map<string, number>;
      }
    >();

    for (const sub of problemSubmissions) {
      let entry = byStudent.get(sub.studentId);
      if (!entry) {
        entry = {
          studentId: sub.studentId,
          studentName: sub.studentName,
          studentClass: sub.studentClass,
          totalSubs: 0,
          acSubs: 0,
          bestScoreByProblem: new Map(),
          acProblemRatings: new Map(),
        };
        byStudent.set(sub.studentId, entry);
      }
      entry.totalSubs += 1;
      if (sub.verdict === 'AC') {
        entry.acSubs += 1;
        entry.acProblemRatings.set(sub.problemId, sub.problemRating);
      }
      const prevBest = entry.bestScoreByProblem.get(sub.problemId) ?? 0;
      if (sub.score > prevBest) {
        entry.bestScoreByProblem.set(sub.problemId, sub.score);
      }
    }

    return Array.from(byStudent.values())
      .map((item) => {
        const totalScore = Array.from(item.bestScoreByProblem.values()).reduce((a, b) => a + b, 0);
        const acCount = item.acProblemRatings.size;
        const ratings = Array.from(item.acProblemRatings.values());
        const maxRating = ratings.length > 0 ? Math.max(...ratings) : 0;
        const acRate = item.totalSubs > 0 ? Math.round((item.acSubs / item.totalSubs) * 100) : 0;
        return {
          ...item,
          totalScore,
          acCount,
          maxRating,
          acRate,
        };
      })
      .sort(
        (a, b) =>
          b.totalScore - a.totalScore ||
          b.acCount - a.acCount ||
          b.maxRating - a.maxRating ||
          b.acRate - a.acRate,
      );
  }, [problemSubmissions]);

  if (!activeExam || !activeContest || !leaderboard) {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-12 text-center">
        <Trophy className="w-10 h-10 text-amber-500 mx-auto mb-3" />
        <p className="text-base font-bold text-slate-800 dark:text-slate-200">
          Chưa có đề thi hoặc kỳ thi nào để hiển thị Bảng xếp hạng.
        </p>
      </div>
    );
  }

  const { entries, frozenCount, phaseInfo } = leaderboard;
  const topThree = entries.filter((e) => e.displayScore >= 0).slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher: Contest Scoreboard vs Problemset OJ Leaderboard */}
      <div className="inline-flex items-center p-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs">
        <button
          type="button"
          onClick={() => setBoardTab('contest')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-all ${
            boardTab === 'contest'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          BXH Kỳ thi &amp; Phòng thi
        </button>
        <button
          type="button"
          onClick={() => setBoardTab('problemset')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold cursor-pointer transition-all ${
            boardTab === 'problemset'
              ? 'bg-indigo-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          BXH Online Judge Problemset ({problemsetRankings.length})
        </button>
      </div>

      {boardTab === 'problemset' ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-200 dark:border-slate-800">
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Trophy className="w-6 h-6 text-amber-500" />
              Bảng xếp hạng Online Judge (Problemset Archive)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Tự động cập nhật tức thì khi có lượt nộp mới hoặc khi Giáo viên chạy <strong>Rejudge hàng loạt</strong>.
            </p>
          </div>
          {problemsetRankings.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Chưa có lượt nộp nào trong Kho Bài tập Problemset.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/70 text-left text-slate-600 dark:text-slate-300">
                    <th className="py-3 px-4 font-bold w-14 text-center">Hạng</th>
                    <th className="py-3 px-3 font-bold">Thí sinh</th>
                    <th className="py-3 px-3 font-bold text-right">Tổng điểm OJ</th>
                    <th className="py-3 px-3 font-bold text-center">Bài đã AC</th>
                    <th className="py-3 px-3 font-bold text-center">Rating cao nhất AC</th>
                    <th className="py-3 px-4 font-bold text-right">Tỷ lệ AC</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {problemsetRankings.map((row, idx) => {
                    const rStyle = getRatingStyle(row.maxRating || 800);
                    return (
                      <tr
                        key={row.studentId}
                        className={
                          row.studentId === currentUser.id
                            ? 'bg-indigo-50/60 dark:bg-indigo-500/10'
                            : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40'
                        }
                      >
                        <td className="py-3 px-4 text-center font-mono font-extrabold">
                          #{idx + 1}
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {row.studentName}
                          </div>
                          <div className="text-[11px] text-slate-500">{row.studentClass}</div>
                        </td>
                        <td className="py-3 px-3 text-right font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                          {row.totalScore}
                        </td>
                        <td className="py-3 px-3 text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">
                          {row.acCount}
                        </td>
                        <td className="py-3 px-3 text-center">
                          {row.maxRating > 0 ? (
                            <span
                              className={`px-2 py-0.5 rounded-lg border font-mono text-xs font-extrabold ${rStyle.badgeClass}`}
                            >
                              {row.maxRating}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                          {row.acRate}% ({row.acSubs}/{row.totalSubs})
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <>
      {/* Header & Live Badge */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${
                syncState === 'connected'
                  ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                  : 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
              }`}
            >
              <Radio className="w-3 h-3 animate-pulse" />
              {syncState === 'connected' ? 'LIVE · Đồng bộ Firestore Realtime' : 'Cập nhật tức thì (Cục bộ)'}
            </span>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                phaseInfo.phase === 'frozen'
                  ? 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300'
                  : phaseInfo.phase === 'running'
                    ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300'
                    : phaseInfo.phase === 'upcoming'
                      ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                      : phaseInfo.phase === 'ended'
                        ? 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                        : 'bg-violet-100 text-violet-700 dark:bg-violet-500/20 dark:text-violet-300'
              }`}
            >
              {phaseInfo.phase === 'frozen' && <Snowflake className="w-3 h-3" />}
              {phaseInfo.label}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
            <Trophy className="w-7 h-7 text-amber-500 shrink-0" />
            <span>Bảng xếp hạng trực tiếp (Live Scoreboard)</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Xếp hạng tự động chuẩn Online Judge: <strong>Điểm giảm dần → Thời gian làm tăng dần → Số vi phạm tăng dần</strong>.
          </p>
        </div>

        {/* Room Code & Direct Join Link */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              copyToClipboard(activeContest.roomCode, `Đã sao chép mã phòng: ${activeContest.roomCode}`)
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold cursor-pointer"
          >
            <span>Mã phòng:</span>
            <span className="font-mono tracking-wider text-sm">{activeContest.roomCode}</span>
            <Copy className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() =>
              copyToClipboard(
                buildContestJoinLink(activeContest.roomCode),
                'Đã sao chép link vào thẳng phòng thi!',
              )
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            <Link2 className="w-3.5 h-3.5" />
            Sao chép link phòng thi
          </button>
        </div>
      </div>

      {copiedNotice && (
        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-xs font-bold text-emerald-700 dark:text-emerald-300">
          {copiedNotice}
        </div>
      )}

      {/* Selector & Contest Countdown Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <select
            value={activeExam.id}
            onChange={(e) => {
              setSelectedExamId(e.target.value);
              setClassFilter('all');
            }}
            className="flex-1 min-w-[220px] max-w-md px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-bold"
          >
            {visibleExams.map((ex) => {
              const cnt = attempts.filter((a) => a.examId === ex.id).length;
              const cfg = resolveExamContest(ex, examContestOverrides);
              return (
                <option key={ex.id} value={ex.id}>
                  {cfg.releaseMode === 'contest' ? '[CONTEST] ' : ''}
                  {ex.title} ({cnt} bài)
                </option>
              );
            })}
          </select>

          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
          >
            <option value="all">Tất cả lớp ({entries.length} thí sinh)</option>
            {availableClasses.map((cls) => (
              <option key={cls} value={cls}>
                Lớp {cls}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {phaseInfo.phase === 'upcoming' && phaseInfo.secondsUntilStart !== null && (
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 font-mono text-xs font-extrabold text-amber-800 dark:text-amber-300">
              <Clock className="w-3.5 h-3.5" />
              Mở đề sau: {formatCountdownLong(phaseInfo.secondsUntilStart)}
            </div>
          )}
          {(phaseInfo.phase === 'running' || phaseInfo.phase === 'frozen') &&
            phaseInfo.secondsUntilEnd !== null && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 font-mono text-xs font-extrabold text-rose-700 dark:text-rose-300">
                <Clock className="w-3.5 h-3.5" />
                Đóng đề sau: {formatCountdownLong(phaseInfo.secondsUntilEnd)}
              </div>
            )}

          {isTeacher && phaseInfo.isFrozen && (
            <button
              type="button"
              onClick={() => setTeacherSimulateFreeze((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sky-300 dark:border-sky-500/40 bg-sky-50 dark:bg-sky-500/15 text-sky-800 dark:text-sky-200 text-xs font-bold cursor-pointer"
            >
              {teacherSimulateFreeze ? (
                <>
                  <Eye className="w-3.5 h-3.5" /> Xem điểm thật (GV)
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" /> Xem góc nhìn Đóng băng (HS)
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Scoreboard Frozen Banner */}
      {phaseInfo.isFrozen && (!isTeacher || teacherSimulateFreeze) && (
        <div className="rounded-2xl border-2 border-sky-400 bg-sky-50 dark:bg-sky-500/15 p-4 flex items-start gap-3 text-xs sm:text-sm text-sky-900 dark:text-sky-200">
          <Snowflake className="w-5 h-5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5 animate-spin" />
          <div>
            <div className="font-extrabold">
              BẢNG XẾP HẠNG ĐANG ĐÓNG BĂNG ({activeContest.freezeLastMinutes} PHÚT CUỐI KỲ THI)
            </div>
            <p className="mt-0.5 opacity-90">
              Các bài nộp mới trong giai đoạn cuối ({frozenCount} thí sinh) đang được ẩn dưới trạng thái{' '}
              <strong className="font-mono">?</strong> để giữ kịch tính và sẽ tự động mở băng toàn bộ ngay khi hết giờ đóng đề!
            </p>
          </div>
        </div>
      )}

      {/* Top 3 Medal Podium */}
      {topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {topThree.map((entry, i) => {
            const medalMeta =
              i === 0
                ? {
                    title: 'TOP 1 · HUY CHƯƠNG VÀNG',
                    emoji: '🥇',
                    ring: 'border-amber-300 dark:border-amber-500/50 bg-gradient-to-br from-amber-50 via-white to-yellow-50/70 dark:from-amber-950/30 dark:via-slate-900 dark:to-slate-900',
                    badge: 'bg-amber-500 text-white',
                  }
                : i === 1
                  ? {
                      title: 'TOP 2 · HUY CHƯƠNG BẠC',
                      emoji: '🥈',
                      ring: 'border-slate-300 dark:border-slate-600 bg-gradient-to-br from-slate-100/80 via-white to-slate-50 dark:from-slate-800/60 dark:via-slate-900 dark:to-slate-900',
                      badge: 'bg-slate-500 text-white',
                    }
                  : {
                      title: 'TOP 3 · HUY CHƯƠNG ĐỒNG',
                      emoji: '🥉',
                      ring: 'border-orange-300 dark:border-orange-500/40 bg-gradient-to-br from-orange-50 via-white to-amber-50/50 dark:from-orange-950/25 dark:via-slate-900 dark:to-slate-900',
                      badge: 'bg-orange-600 text-white',
                    };

            return (
              <div
                key={entry.attempt.id}
                className={`rounded-2xl border-2 p-5 shadow-xs flex flex-col justify-between gap-3 ${medalMeta.ring}`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${medalMeta.badge}`}>
                    {medalMeta.title}
                  </span>
                  <span className="text-2xl leading-none" aria-hidden="true">
                    {medalMeta.emoji}
                  </span>
                </div>

                <div>
                  <div className="text-lg font-extrabold text-slate-900 dark:text-white truncate">
                    {entry.attempt.studentName}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-mono">@{entry.attempt.studentUsername}</span> · Lớp{' '}
                    <strong>{entry.attempt.studentClass}</strong>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500">Tổng điểm: </span>
                    <span className="font-mono text-lg font-extrabold text-indigo-600 dark:text-indigo-400">
                      {entry.displayScore.toFixed(2)}
                    </span>
                  </div>
                  <div className="text-right font-mono text-slate-600 dark:text-slate-300">
                    <div>{formatDuration(entry.displayDurationSeconds)}</div>
                    <div className="text-[10px] text-slate-400">
                      {entry.acCount} AC · {entry.displayViolations} lỗi
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Live Matrix Scoreboard Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
            <Users className="w-4 h-4 text-indigo-500" />
            <span>Ma trận kết quả thí sinh ({entries.length} thí sinh đã nộp)</span>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded bg-emerald-500 inline-block" /> AC
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded bg-amber-500 inline-block" /> PA
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded bg-rose-500 inline-block" /> WA
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded bg-slate-300 dark:bg-slate-700 inline-block" /> UA
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-4 h-4 rounded bg-sky-500 inline-block" /> Đóng băng (?)
            </span>
          </div>
        </div>

        {entries.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Medal className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
            <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
              Chưa có thí sinh nào nộp bài cho đề thi này
            </p>
            <p className="text-xs text-slate-500">
              Bảng xếp hạng và ma trận AC / PA / WA sẽ tự động xuất hiện ngay khi học sinh đầu tiên bấm nộp bài!
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-3 font-bold text-center w-14">Hạng</th>
                  <th className="py-3 px-3 font-bold min-w-[170px]">Thí sinh</th>
                  <th className="py-3 px-3 font-bold text-right whitespace-nowrap">Điểm</th>
                  <th className="py-3 px-3 font-bold text-right whitespace-nowrap">Thời gian</th>
                  <th className="py-3 px-3 font-bold text-center whitespace-nowrap">Vi phạm</th>
                  {activeExam.questions.map((q, idx) => (
                    <th
                      key={q.id}
                      className="py-3 px-1.5 font-mono text-[11px] font-bold text-center min-w-[38px]"
                      title={`Câu ${idx + 1}`}
                    >
                      C{idx + 1}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {entries.map((entry) => {
                  const isMe = entry.attempt.studentId === currentUser.id;
                  const fullyFrozen = entry.displayScore < 0;
                  const rankBadge =
                    entry.rank === 1 && !fullyFrozen
                      ? '🥇'
                      : entry.rank === 2 && !fullyFrozen
                        ? '🥈'
                        : entry.rank === 3 && !fullyFrozen
                          ? '🥉'
                          : `#${entry.rank}`;

                  return (
                    <tr
                      key={entry.attempt.id}
                      className={
                        isMe
                          ? 'bg-indigo-50/70 dark:bg-indigo-500/15'
                          : 'hover:bg-slate-50/70 dark:hover:bg-slate-800/30'
                      }
                    >
                      <td className="py-3 px-3 text-center font-extrabold text-sm">
                        {rankBadge}
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                          <span>{entry.attempt.studentName}</span>
                          {isMe && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold">
                              Bạn
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          <span className="font-mono">@{entry.attempt.studentUsername}</span> · Lớp{' '}
                          <strong>{entry.attempt.studentClass}</strong>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-extrabold text-base">
                        {fullyFrozen ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-100 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 text-xs">
                            <Snowflake className="w-3 h-3" /> ?
                          </span>
                        ) : (
                          <span className="text-indigo-600 dark:text-indigo-400">
                            {entry.displayScore.toFixed(2)}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                        {formatDuration(entry.displayDurationSeconds)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        {entry.displayViolations > 0 ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-100 dark:bg-rose-500/20 text-rose-700 dark:text-rose-300 text-[11px] font-bold">
                            <ShieldAlert className="w-3 h-3" />
                            {entry.displayViolations}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 text-[11px] font-bold">
                            <ShieldCheck className="w-3.5 h-3.5" />0
                          </span>
                        )}
                      </td>
                      {entry.questionStatuses.map((status, qIdx) => {
                        const cell = MATRIX_CELL_STYLES[status];
                        return (
                          <td key={qIdx} className="py-2 px-1 text-center">
                            <span
                              title={`Câu ${qIdx + 1}: ${cell.title}`}
                              className={`inline-flex items-center justify-center w-8 h-7 rounded-md border font-mono text-[10px] font-extrabold ${cell.cls}`}
                            >
                              {cell.text}
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
        </>
      )}
    </div>
  );
};
