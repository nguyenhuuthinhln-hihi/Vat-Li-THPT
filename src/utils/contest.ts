import type {
  Exam,
  ExamAttempt,
  ExamContestConfig,
  JudgeVerdict,
} from '../types';
import { getResultVerdict } from './scoring';

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateRoomCode(length = 6): string {
  let code = '';
  for (let i = 0; i < length; i++) {
    code += ROOM_CODE_ALPHABET[Math.floor(Math.random() * ROOM_CODE_ALPHABET.length)];
  }
  return code;
}

function deterministicRoomCodeFromId(examId: string): string {
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < examId.length; i++) {
    hash ^= examId.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  let code = '';
  let state = hash;
  for (let i = 0; i < 6; i++) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    code += ROOM_CODE_ALPHABET[state % ROOM_CODE_ALPHABET.length];
  }
  return code;
}

export function createDefaultContestConfig(examId?: string): ExamContestConfig {
  return {
    releaseMode: 'practice',
    roomCode: examId ? deterministicRoomCodeFromId(examId) : generateRoomCode(6),
    freezeEnabled: true,
    freezeLastMinutes: 15,
  };
}

export function resolveExamContest(
  exam: Exam,
  overrides?: Record<string, ExamContestConfig>,
): ExamContestConfig {
  const override = overrides?.[exam.id];
  const base = override ?? exam.contest;
  const fallbackCode = deterministicRoomCodeFromId(exam.id);
  if (!base) {
    return createDefaultContestConfig(exam.id);
  }
  return {
    releaseMode: base.releaseMode === 'contest' ? 'contest' : 'practice',
    roomCode:
      typeof base.roomCode === 'string' && base.roomCode.trim().length >= 4
        ? base.roomCode.trim().toUpperCase().slice(0, 8)
        : fallbackCode,
    startTime: base.startTime,
    endTime: base.endTime,
    freezeEnabled: typeof base.freezeEnabled === 'boolean' ? base.freezeEnabled : true,
    freezeLastMinutes:
      typeof base.freezeLastMinutes === 'number' && base.freezeLastMinutes >= 0
        ? Math.min(60, Math.round(base.freezeLastMinutes))
        : 15,
  };
}

export type ContestPhase = 'practice' | 'upcoming' | 'running' | 'frozen' | 'ended';

export interface ContestPhaseInfo {
  phase: ContestPhase;
  canEnter: boolean;
  isFrozen: boolean;
  freezeAtMs: number | null;
  secondsUntilStart: number | null;
  secondsUntilEnd: number | null;
  label: string;
}

export function getContestPhaseInfo(
  contest: ExamContestConfig,
  nowMs: number = Date.now(),
): ContestPhaseInfo {
  if (contest.releaseMode !== 'contest') {
    return {
      phase: 'practice',
      canEnter: true,
      isFrozen: false,
      freezeAtMs: null,
      secondsUntilStart: null,
      secondsUntilEnd: null,
      label: 'Luyện tập tự do',
    };
  }

  const startMs = contest.startTime ? new Date(contest.startTime).getTime() : null;
  const endMs = contest.endTime ? new Date(contest.endTime).getTime() : null;
  const validStart = startMs !== null && Number.isFinite(startMs) ? startMs : null;
  const validEnd = endMs !== null && Number.isFinite(endMs) ? endMs : null;

  if (validStart !== null && nowMs < validStart) {
    return {
      phase: 'upcoming',
      canEnter: false,
      isFrozen: false,
      freezeAtMs: null,
      secondsUntilStart: Math.max(0, Math.ceil((validStart - nowMs) / 1000)),
      secondsUntilEnd: validEnd ? Math.max(0, Math.ceil((validEnd - nowMs) / 1000)) : null,
      label: 'Sắp mở phòng thi',
    };
  }

  if (validEnd !== null && nowMs > validEnd) {
    return {
      phase: 'ended',
      canEnter: false,
      isFrozen: false,
      freezeAtMs: null,
      secondsUntilStart: 0,
      secondsUntilEnd: 0,
      label: 'Kỳ thi đã kết thúc',
    };
  }

  const freezeMins = Math.max(0, contest.freezeLastMinutes ?? 15);
  const freezeAtMs =
    contest.freezeEnabled && validEnd !== null && freezeMins > 0
      ? validEnd - freezeMins * 60 * 1000
      : null;

  if (freezeAtMs !== null && nowMs >= freezeAtMs) {
    return {
      phase: 'frozen',
      canEnter: true,
      isFrozen: true,
      freezeAtMs,
      secondsUntilStart: 0,
      secondsUntilEnd: validEnd ? Math.max(0, Math.ceil((validEnd - nowMs) / 1000)) : null,
      label: `Đang đóng băng BXH (${freezeMins}p cuối)`,
    };
  }

  return {
    phase: 'running',
    canEnter: true,
    isFrozen: false,
    freezeAtMs,
    secondsUntilStart: 0,
    secondsUntilEnd: validEnd ? Math.max(0, Math.ceil((validEnd - nowMs) / 1000)) : null,
    label: 'Kỳ thi đang diễn ra',
  };
}

export function buildContestJoinLink(roomCode: string): string {
  const clean = roomCode.trim().toUpperCase();
  if (typeof window === 'undefined') {
    return `https://nguyenhuuthinhln-hihi.github.io/Vat-Li-THPT/#join=${clean}`;
  }
  return `${window.location.origin}${window.location.pathname}#join=${clean}`;
}

export type CellMatrixStatus = JudgeVerdict | 'FROZEN';

export interface RankedLeaderboardEntry {
  rank: number;
  attempt: ExamAttempt;
  isFrozenSubmission: boolean;
  displayScore: number;
  displayDurationSeconds: number;
  displayViolations: number;
  questionStatuses: CellMatrixStatus[];
  acCount: number;
  paCount: number;
  waCount: number;
}

/**
 * Sắp xếp bảng xếp hạng chuẩn Online Judge:
 * 1) Tổng điểm (giảm dần)
 * 2) Tổng thời gian làm bài (tăng dần — bằng điểm thì ai nộp nhanh hơn xếp trên)
 * 3) Số lần vi phạm quy chế (tăng dần)
 * 4) Mốc thời gian nộp (tăng dần)
 * Nếu bảng xếp hạng đang đóng băng (Freeze) với học sinh: các bài nộp sau mốc freezeAtMs sẽ hiển thị trạng thái FROZEN (?).
 */
export function buildRankedLeaderboard(params: {
  exam: Exam;
  attempts: ExamAttempt[];
  contest: ExamContestConfig;
  applyFreezeMask: boolean;
  nowMs?: number;
}): {
  entries: RankedLeaderboardEntry[];
  frozenCount: number;
  phaseInfo: ContestPhaseInfo;
} {
  const { exam, attempts, contest, applyFreezeMask, nowMs = Date.now() } = params;
  const phaseInfo = getContestPhaseInfo(contest, nowMs);
  const freezeAtMs = phaseInfo.isFrozen && applyFreezeMask ? phaseInfo.freezeAtMs : null;

  const examAttempts = attempts.filter((a) => a.examId === exam.id);

  // Mỗi học sinh lấy 1 bài nộp đại diện tốt nhất theo tiêu chí OJ
  // (Nếu đang Freeze: các bài nộp sau freezeAtMs bị đánh dấu ẩn điểm / ?)
  const byStudent = new Map<
    string,
    { visibleBest: ExamAttempt | null; frozenLatest: ExamAttempt | null }
  >();

  const compareAttempts = (a: ExamAttempt, b: ExamAttempt): number => {
    if (b.score10 !== a.score10) return b.score10 - a.score10;
    if (a.durationSeconds !== b.durationSeconds) return a.durationSeconds - b.durationSeconds;
    const va = a.violationCount ?? 0;
    const vb = b.violationCount ?? 0;
    if (va !== vb) return va - vb;
    return new Date(a.finishedAt).getTime() - new Date(b.finishedAt).getTime();
  };

  for (const att of examAttempts) {
    const finMs = new Date(att.finishedAt).getTime();
    const isAfterFreeze = freezeAtMs !== null && Number.isFinite(finMs) && finMs >= freezeAtMs;
    const rec = byStudent.get(att.studentId) || { visibleBest: null, frozenLatest: null };

    if (isAfterFreeze) {
      if (
        !rec.frozenLatest ||
        new Date(att.finishedAt).getTime() > new Date(rec.frozenLatest.finishedAt).getTime()
      ) {
        rec.frozenLatest = att;
      }
    } else {
      if (!rec.visibleBest || compareAttempts(att, rec.visibleBest) < 0) {
        rec.visibleBest = att;
      }
    }
    byStudent.set(att.studentId, rec);
  }

  let frozenCount = 0;
  const rawRows: Array<Omit<RankedLeaderboardEntry, 'rank'>> = [];

  for (const rec of byStudent.values()) {
    const hasFrozen = rec.frozenLatest !== null;
    if (hasFrozen) frozenCount += 1;

    // Nếu thí sinh có bài nộp trước khi đóng băng -> giữ nguyên điểm trước đóng băng + đánh dấu có bài đang đóng băng;
    // Nếu chỉ nộp trong thời gian đóng băng -> hiển thị ? (FROZEN)
    const chosen = rec.visibleBest || rec.frozenLatest!;
    const fullyFrozen = !rec.visibleBest && hasFrozen;

    const resultMap = new Map(chosen.results.map((r) => [r.questionId, r]));
    const questionStatuses: CellMatrixStatus[] = exam.questions.map((q) => {
      if (fullyFrozen) return 'FROZEN';
      const r = resultMap.get(q.id);
      if (!r) return 'UA';
      return getResultVerdict(r);
    });

    const acCount = questionStatuses.filter((s) => s === 'AC').length;
    const paCount = questionStatuses.filter((s) => s === 'PA').length;
    const waCount = questionStatuses.filter((s) => s === 'WA').length;

    rawRows.push({
      attempt: chosen,
      isFrozenSubmission: hasFrozen,
      displayScore: fullyFrozen ? -1 : chosen.score10,
      displayDurationSeconds: chosen.durationSeconds,
      displayViolations: chosen.violationCount ?? 0,
      questionStatuses,
      acCount,
      paCount,
      waCount,
    });
  }

  rawRows.sort((a, b) => {
    // 1. Tổng điểm giảm dần (bài bị đóng băng hoàn toàn xếp cuối tạm thời cho đến khi mở băng)
    if (b.displayScore !== a.displayScore) return b.displayScore - a.displayScore;
    // 2. Thời gian làm bài tăng dần
    if (a.displayDurationSeconds !== b.displayDurationSeconds) {
      return a.displayDurationSeconds - b.displayDurationSeconds;
    }
    // 3. Số lần vi phạm tăng dần
    if (a.displayViolations !== b.displayViolations) {
      return a.displayViolations - b.displayViolations;
    }
    return (
      new Date(a.attempt.finishedAt).getTime() - new Date(b.attempt.finishedAt).getTime()
    );
  });

  const entries: RankedLeaderboardEntry[] = rawRows.map((row, idx) => ({
    ...row,
    rank: idx + 1,
  }));

  return { entries, frozenCount, phaseInfo };
}

export function formatCountdownLong(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
