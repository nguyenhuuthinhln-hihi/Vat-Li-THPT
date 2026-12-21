import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Lock,
  Play,
  Send,
  Swords,
  Trophy,
  Users,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type {
  DuelRoomState,
  PhysicsProblem,
  ProblemSubmission,
  SyncConnectionState,
  UserAccount,
} from '../types';
import { firebaseSyncService } from '../services/firebaseSync';
import { judgeProblemSubmission } from '../utils/physicsJudgeEngine';
import { formatDuration } from '../utils/scoring';
import { MathRenderer } from './MathRenderer';

interface ArenaViewProps {
  currentUser: UserAccount;
  problems: PhysicsProblem[];
  submissions: ProblemSubmission[];
  syncState: SyncConnectionState;
}

interface ArenaProfileRecord {
  wins: number;
  losses: number;
  draws: number;
  history: Array<{
    id: string;
    opponent: string;
    myScore: number;
    oppScore: number;
    result: 'W' | 'L' | 'D';
    mode: 'pvp' | 'bot';
    playedAt: string;
  }>;
}

const ARENA_PROFILE_KEY = 'vatli_thpt_arena_profile_v1';
const DUEL_DURATION = 20 * 60; // 20 phút
const DUEL_POINTS = [100, 200, 300, 400, 500];

function loadArenaProfile(userId: string): ArenaProfileRecord {
  try {
    const raw = localStorage.getItem(`${ARENA_PROFILE_KEY}_${userId}`);
    if (raw) return JSON.parse(raw) as ArenaProfileRecord;
  } catch {
    // ignore
  }
  return { wins: 0, losses: 0, draws: 0, history: [] };
}

function saveArenaProfile(userId: string, rec: ArenaProfileRecord): void {
  try {
    localStorage.setItem(`${ARENA_PROFILE_KEY}_${userId}`, JSON.stringify(rec));
  } catch {
    // ignore
  }
}

function generateDuelCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function pickFiveEscalatingProblems(problems: PhysicsProblem[]): PhysicsProblem[] {
  const sorted = [...problems].sort((a, b) => a.rating - b.rating);
  if (sorted.length <= 5) return sorted;
  const bucketSize = Math.floor(sorted.length / 5);
  const picked: PhysicsProblem[] = [];
  for (let b = 0; b < 5; b++) {
    const start = b * bucketSize;
    const end = b === 4 ? sorted.length : (b + 1) * bucketSize;
    const slice = sorted.slice(start, end);
    const chosen = slice[Math.floor(Math.random() * slice.length)] ?? sorted[start];
    picked.push(chosen);
  }
  return picked;
}

export const ArenaView: React.FC<ArenaViewProps> = ({
  currentUser,
  problems,
  submissions,
  syncState,
}) => {
  const estimatedRating = useMemo(() => {
    const acs = submissions.filter(
      (s) => s.studentId === currentUser.id && s.verdict === 'AC',
    );
    if (acs.length === 0) return 1200;
    const maxR = Math.max(...acs.map((s) => s.problemRating));
    return Math.min(2600, Math.max(900, Math.round((1000 + maxR) / 2 / 50) * 50));
  }, [submissions, currentUser.id]);

  const [profile, setProfile] = useState<ArenaProfileRecord>(() => loadArenaProfile(currentUser.id));
  const [botRating, setBotRating] = useState<number>(estimatedRating);
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [roomError, setRoomError] = useState('');
  const [room, setRoom] = useState<DuelRoomState | null>(null);
  const [mySide, setMySide] = useState<'host' | 'guest'>('host');
  const [selectedProbIdx, setSelectedProbIdx] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  const [mcSelected, setMcSelected] = useState<number | null>(null);
  const [lastJudgeFeedback, setLastJudgeFeedback] = useState<string>('');
  const [remainingSec, setRemainingSec] = useState(DUEL_DURATION);
  const [copiedCode, setCopiedCode] = useState(false);

  const recordedMatchIdsRef = useRef<Set<string>>(new Set());

  const problemMap = useMemo(() => {
    const m = new Map<string, PhysicsProblem>();
    problems.forEach((p) => m.set(p.id, p));
    return m;
  }, [problems]);

  // Firestore real-time subscription for PvP rooms
  useEffect(() => {
    if (!room || room.mode !== 'pvp' || !firebaseSyncService.isConnected()) return;
    const unsub = firebaseSyncService.subscribeDuelRoom(room.roomCode, (remote) => {
      setRoom(remote);
    });
    return () => {
      unsub?.();
    };
  }, [room?.roomCode, room?.mode]);

  // Countdown timer
  useEffect(() => {
    if (!room || room.status !== 'active' || !room.startedAt) return;
    const startedMs = new Date(room.startedAt).getTime();
    const tick = () => {
      const elapsed = Math.floor((Date.now() - startedMs) / 1000);
      const left = Math.max(0, room.durationSeconds - elapsed);
      setRemainingSec(left);
      if (left === 0) {
        setRoom((prev) =>
          prev && prev.status === 'active'
            ? {
                ...prev,
                status: 'finished',
                events: [
                  {
                    id: `ev-end-${Date.now()}`,
                    timestamp: new Date().toLocaleTimeString('vi-VN'),
                    text: 'Hết 20 phút thi đấu! Trận Lockout đã kết thúc.',
                    side: 'system',
                  },
                  ...prev.events,
                ],
              }
            : prev,
        );
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [room?.status, room?.startedAt, room?.durationSeconds]);

  // AI Bot simulated Lockout opponent (offline or bot mode)
  useEffect(() => {
    if (!room || room.mode !== 'bot' || room.status !== 'active') return;
    const id = window.setInterval(() => {
      setRoom((prev) => {
        if (!prev || prev.status !== 'active') return prev;
        const unlockedIndices = prev.problemIds
          .map((pid, idx) => ({ pid, idx, pts: prev.problemPoints[idx] }))
          .filter((item) => !prev.locks[item.pid]);
        if (unlockedIndices.length === 0) {
          return { ...prev, status: 'finished' };
        }
        // Pick easiest unlocked problem for Bot to attempt
        const target = unlockedIndices[0];
        const prob = problemMap.get(target.pid);
        const diff = (prob?.rating ?? 1200) - (prev.guestRating ?? 1200);
        // Probability per 12s tick scaled by rating gap
        const baseProb = Math.max(0.06, Math.min(0.42, 0.24 - diff / 2500));
        if (Math.random() > baseProb) return prev;

        const nextLocks = {
          ...prev.locks,
          [target.pid]: {
            winnerSide: 'guest' as const,
            winnerName: prev.guestName || 'AI Bot',
            lockedAt: new Date().toISOString(),
          },
        };
        const nextGuestScore = prev.guestScore + target.pts;
        const allLocked = Object.keys(nextLocks).length >= prev.problemIds.length;
        const majorityWon = nextGuestScore > 750;
        const nextStatus = allLocked || majorityWon ? 'finished' : 'active';
        return {
          ...prev,
          locks: nextLocks,
          guestScore: nextGuestScore,
          status: nextStatus,
          events: [
            {
              id: `ev-bot-${Date.now()}`,
              timestamp: new Date().toLocaleTimeString('vi-VN'),
              text: `${prev.guestName} đã AC và KHÓA Bài #${target.idx + 1} (+${target.pts}đ)!`,
              side: 'guest',
            },
            ...prev.events,
          ],
        };
      });
    }, 12000);
    return () => window.clearInterval(id);
  }, [room?.mode, room?.status, problemMap]);

  // Persist Win/Loss/Draw record when duel finishes
  useEffect(() => {
    if (!room || room.status !== 'finished') return;
    if (recordedMatchIdsRef.current.has(room.roomCode)) return;
    recordedMatchIdsRef.current.add(room.roomCode);

    const myScore = mySide === 'host' ? room.hostScore : room.guestScore;
    const oppScore = mySide === 'host' ? room.guestScore : room.hostScore;
    const oppName = mySide === 'host' ? room.guestName || 'Đối thủ' : room.hostName;
    const result: 'W' | 'L' | 'D' =
      myScore > oppScore ? 'W' : myScore < oppScore ? 'L' : 'D';

    setProfile((prev) => {
      const next: ArenaProfileRecord = {
        wins: prev.wins + (result === 'W' ? 1 : 0),
        losses: prev.losses + (result === 'L' ? 1 : 0),
        draws: prev.draws + (result === 'D' ? 1 : 0),
        history: [
          {
            id: `${room.roomCode}-${Date.now()}`,
            opponent: oppName,
            myScore,
            oppScore,
            result,
            mode: room.mode,
            playedAt: new Date().toISOString(),
          },
          ...prev.history,
        ].slice(0, 20),
      };
      saveArenaProfile(currentUser.id, next);
      return next;
    });
  }, [room?.status, room?.roomCode, room?.hostScore, room?.guestScore, mySide, currentUser.id]);

  const handleStartBotDuel = () => {
    setRoomError('');
    const picked = pickFiveEscalatingProblems(problems);
    const code = `BOT${generateDuelCode().slice(0, 3)}`;
    const newRoom: DuelRoomState = {
      roomCode: code,
      mode: 'bot',
      status: 'active',
      createdAt: new Date().toISOString(),
      startedAt: new Date().toISOString(),
      durationSeconds: DUEL_DURATION,
      hostId: currentUser.id,
      hostName: currentUser.fullName,
      hostRating: estimatedRating,
      guestId: 'ai-bot',
      guestName: `AI Bot (Rating ${botRating})`,
      guestRating: botRating,
      problemIds: picked.map((p) => p.id),
      problemPoints: DUEL_POINTS.slice(0, picked.length),
      locks: {},
      hostScore: 0,
      guestScore: 0,
      events: [
        {
          id: `ev-start-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('vi-VN'),
          text: `Trận Lockout 1v1 bắt đầu! Ai đạt 800đ trước hoặc cao điểm hơn sau 20 phút sẽ thắng.`,
          side: 'system',
        },
      ],
    };
    setMySide('host');
    setRoom(newRoom);
    setSelectedProbIdx(0);
    setAnswerInput('');
    setMcSelected(null);
    setLastJudgeFeedback('');
  };

  const handleCreatePvpRoom = async () => {
    setRoomError('');
    if (!firebaseSyncService.isConnected()) {
      setRoomError('Chưa kết nối Firebase Cloud Sync. Hãy cấu hình ở mục AI & Đồng bộ hoặc chọn chế độ đấu AI Bot offline!');
      return;
    }
    const picked = pickFiveEscalatingProblems(problems);
    const code = generateDuelCode();
    const newRoom: DuelRoomState = {
      roomCode: code,
      mode: 'pvp',
      status: 'waiting',
      createdAt: new Date().toISOString(),
      durationSeconds: DUEL_DURATION,
      hostId: currentUser.id,
      hostName: currentUser.fullName,
      hostRating: estimatedRating,
      problemIds: picked.map((p) => p.id),
      problemPoints: DUEL_POINTS.slice(0, picked.length),
      locks: {},
      hostScore: 0,
      guestScore: 0,
      events: [
        {
          id: `ev-create-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('vi-VN'),
          text: `${currentUser.fullName} đã mở phòng ${code}. Đang chờ đối thủ nhập mã phòng...`,
          side: 'system',
        },
      ],
    };
    const res = await firebaseSyncService.upsertDuelRoom(newRoom);
    if (!res.ok) {
      setRoomError(res.error);
      return;
    }
    setMySide('host');
    setRoom(newRoom);
    setSelectedProbIdx(0);
  };

  const handleJoinPvpRoom = async () => {
    setRoomError('');
    const code = joinCodeInput.trim().toUpperCase();
    if (code.length !== 6) {
      setRoomError('Mã phòng đấu gồm đúng 6 ký tự.');
      return;
    }
    if (!firebaseSyncService.isConnected()) {
      setRoomError('Chưa kết nối Firebase Cloud Sync để tham gia phòng đối kháng online.');
      return;
    }
    const found = await firebaseSyncService.fetchDuelRoom(code);
    if (!found) {
      setRoomError(`Không tìm thấy phòng đấu có mã "${code}".`);
      return;
    }
    const updated: DuelRoomState = {
      ...found,
      guestId: currentUser.id,
      guestName: currentUser.fullName,
      guestRating: estimatedRating,
      status: 'active',
      startedAt: found.startedAt || new Date().toISOString(),
      events: [
        {
          id: `ev-join-${Date.now()}`,
          timestamp: new Date().toLocaleTimeString('vi-VN'),
          text: `${currentUser.fullName} đã vào phòng! Trận Lockout 1v1 chính thức bắt đầu!`,
          side: 'system',
        },
        ...found.events,
      ],
    };
    await firebaseSyncService.upsertDuelRoom(updated);
    setMySide('guest');
    setRoom(updated);
    setSelectedProbIdx(0);
  };

  const activeProblemId = room ? room.problemIds[selectedProbIdx] : null;
  const activeProblem = activeProblemId ? problemMap.get(activeProblemId) ?? null : null;
  const activeLock = activeProblemId && room ? room.locks[activeProblemId] : undefined;

  const handleSubmitDuelAnswer = async () => {
    if (!room || !activeProblem || room.status !== 'active' || activeLock) return;

    const rawAnswer =
      activeProblem.inputType === 'single_choice'
        ? mcSelected !== null
          ? String(mcSelected)
          : ''
        : answerInput.trim();
    if (!rawAnswer) {
      setLastJudgeFeedback('Hãy nhập đáp án trước khi nộp.');
      return;
    }

    const judged = judgeProblemSubmission({
      problem: activeProblem,
      rawAnswer,
      solveDurationSeconds: 10,
      enforceTimeLimit: false,
    });

    if (judged.verdict === 'AC') {
      const pts = room.problemPoints[selectedProbIdx] ?? 100;
      const nextLocks = {
        ...room.locks,
        [activeProblem.id]: {
          winnerSide: mySide,
          winnerName: currentUser.fullName,
          lockedAt: new Date().toISOString(),
        },
      };
      const nextHostScore = room.hostScore + (mySide === 'host' ? pts : 0);
      const nextGuestScore = room.guestScore + (mySide === 'guest' ? pts : 0);
      const allLocked = Object.keys(nextLocks).length >= room.problemIds.length;
      const majority = Math.max(nextHostScore, nextGuestScore) > 750;
      const nextRoom: DuelRoomState = {
        ...room,
        locks: nextLocks,
        hostScore: nextHostScore,
        guestScore: nextGuestScore,
        status: allLocked || majority ? 'finished' : 'active',
        events: [
          {
            id: `ev-ac-${Date.now()}`,
            timestamp: new Date().toLocaleTimeString('vi-VN'),
            text: `${currentUser.fullName} đạt AC và KHÓA Bài #${selectedProbIdx + 1} (+${pts}đ)!`,
            side: mySide,
          },
          ...room.events,
        ],
      };
      setRoom(nextRoom);
      setAnswerInput('');
      setMcSelected(null);
      setLastJudgeFeedback(`✓ AC! Bạn đã khóa bài và ghi +${pts} điểm!`);
      if (nextRoom.mode === 'pvp') {
        await firebaseSyncService.upsertDuelRoom(nextRoom);
      }
    } else {
      setLastJudgeFeedback(`✗ ${judged.verdict}: ${judged.judgeMessage} — Hãy kiểm tra lại và nộp tiếp!`);
    }
  };

  // ===================== LOBBY VIEW =====================
  if (!room) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold text-rose-700 dark:text-rose-300 mb-1.5">
              <Swords className="w-3.5 h-3.5" />
              Lockout 1v1 · 5 bài (100–500đ) · 20 phút · AC trước = Khóa bài!
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Đấu trường Vật lí 1v1 (Lockout Duel Arena)
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Thi đấu đối kháng trực tiếp theo thời gian thực qua mã phòng 6 ký tự (Firestore) hoặc luyện phản xạ với AI Bot chuẩn Rating.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-bold">
            {syncState === 'connected' ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
                <Wifi className="w-4 h-4" /> Firestore Online (Sẵn sàng PvP)
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-amber-600 dark:text-amber-400">
                <WifiOff className="w-4 h-4" /> Offline (Chơi ngay với AI Bot)
              </span>
            )}
          </div>
        </div>

        {/* Player Arena Profile Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <div className="text-xs font-semibold text-slate-500">Rating Arena ước tính</div>
            <div className="mt-1 text-2xl font-extrabold font-mono text-indigo-600 dark:text-indigo-400">
              {estimatedRating}
            </div>
          </div>
          <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 p-4">
            <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">Trận Thắng (W)</div>
            <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
              {profile.wins}
            </div>
          </div>
          <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-500/10 p-4">
            <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">Trận Thua (L)</div>
            <div className="mt-1 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
              {profile.losses}
            </div>
          </div>
          <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/50 dark:bg-amber-500/10 p-4">
            <div className="text-xs font-semibold text-amber-700 dark:text-amber-300">Hòa (D)</div>
            <div className="mt-1 text-2xl font-extrabold text-amber-600 dark:text-amber-400">
              {profile.draws}
            </div>
          </div>
        </div>

        {roomError && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-3 text-xs font-bold text-rose-700 dark:text-rose-300">
            {roomError}
          </div>
        )}

        {/* Two Modes: AI Bot vs Real-time PvP */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Mode 1: AI Bot */}
          <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Đấu Lockout 1v1 với AI Bot (Chạy ngay Offline)
                </h2>
                <p className="text-xs text-slate-500">
                  AI Bot mô phỏng tốc độ giải bài sát theo mức Rating bạn chọn.
                </p>
              </div>
            </div>

            <label className="block space-y-1.5 text-xs">
              <div className="flex justify-between font-bold">
                <span>Chọn mức Rating của AI Bot</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400">
                  Rating {botRating}
                </span>
              </div>
              <input
                type="range"
                min={800}
                max={2600}
                step={100}
                value={botRating}
                onChange={(e) => setBotRating(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </label>

            <button
              type="button"
              onClick={handleStartBotDuel}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-extrabold shadow-sm cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Vào trận Lockout với AI Bot (Rating {botRating})
            </button>
          </div>

          {/* Mode 2: Firestore PvP 6-Char Code */}
          <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-rose-100 dark:bg-rose-500/20 text-rose-600 dark:text-rose-300 flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Đấu đối kháng 1v1 Thời gian thực (Mã phòng 6 ký tự)
                </h2>
                <p className="text-xs text-slate-500">
                  Tạo phòng gửi mã cho bạn cùng lớp hoặc nhập mã phòng để thách đấu qua Firestore.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => void handleCreatePvpRoom()}
                className="flex-1 min-w-[160px] py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold cursor-pointer"
              >
                Tạo phòng 1v1 mới
              </button>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <input
                type="text"
                maxLength={6}
                value={joinCodeInput}
                onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                placeholder="Nhập mã 6 ký tự (VD: AB12CD)"
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold uppercase"
              />
              <button
                type="button"
                onClick={() => void handleJoinPvpRoom()}
                className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs font-extrabold cursor-pointer"
              >
                Vào phòng
              </button>
            </div>
          </div>
        </div>

        {/* Recent Match History */}
        {profile.history.length > 0 && (
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-2.5">
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500" />
              Lịch sử đấu Lockout gần đây
            </h3>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {profile.history.slice(0, 6).map((h) => (
                <div key={h.id} className="py-2 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-6 h-6 rounded-lg font-extrabold flex items-center justify-center ${
                        h.result === 'W'
                          ? 'bg-emerald-100 text-emerald-700'
                          : h.result === 'L'
                            ? 'bg-rose-100 text-rose-700'
                            : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {h.result}
                    </span>
                    <span className="font-bold text-slate-800 dark:text-slate-100">
                      vs {h.opponent}
                    </span>
                  </div>
                  <div className="font-mono font-extrabold text-indigo-600 dark:text-indigo-400">
                    {h.myScore} – {h.oppScore}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ===================== ACTIVE / FINISHED DUEL BOARD =====================
  const totalPts = Math.max(1, room.hostScore + room.guestScore);
  const hostPct = room.hostScore + room.guestScore === 0 ? 50 : Math.round((room.hostScore / totalPts) * 100);

  return (
    <div className="space-y-4">
      {/* Live Tug-of-War Scoreboard */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs">
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono font-extrabold">
              Phòng: {room.roomCode}
            </span>
            {room.mode === 'pvp' && (
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(room.roomCode);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 1500);
                }}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
              >
                <Copy className="w-3 h-3" />
                {copiedCode ? 'Đã chép mã' : 'Copy mã'}
              </button>
            )}
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 font-mono text-sm font-extrabold">
              <Clock className="w-4 h-4" />
              {formatDuration(remainingSec)}
            </span>
            <button
              type="button"
              onClick={() => setRoom(null)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              Rời đấu trường
            </button>
          </div>
        </div>

        {/* Scores */}
        <div className="grid grid-cols-3 items-center text-center gap-2">
          <div className="text-left">
            <div className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400 truncate">
              {room.hostName} {mySide === 'host' ? '(Bạn)' : ''}
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {room.hostScore}
            </div>
          </div>
          <div className="text-xs font-extrabold uppercase text-slate-400">
            {room.status === 'waiting'
              ? 'Chờ đối thủ...'
              : room.status === 'finished'
                ? 'KẾT THÚC'
                : 'VS · LOCKOUT'}
          </div>
          <div className="text-right">
            <div className="text-xs font-extrabold text-rose-600 dark:text-rose-400 truncate">
              {room.guestName || 'Đang chờ...'} {mySide === 'guest' ? '(Bạn)' : ''}
            </div>
            <div className="text-2xl font-black font-mono text-slate-900 dark:text-white">
              {room.guestScore}
            </div>
          </div>
        </div>

        {/* Tug-of-war progress bar */}
        <div className="h-3 rounded-full bg-rose-500 overflow-hidden flex">
          <div
            style={{ width: `${hostPct}%` }}
            className="h-full bg-indigo-600 transition-all duration-500"
          />
        </div>

        {room.status === 'finished' && (
          <div className="rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-300 dark:border-amber-500/40 p-3 text-center text-sm font-extrabold text-amber-900 dark:text-amber-200 flex items-center justify-center gap-2">
            <Crown className="w-5 h-5 text-amber-500" />
            {room.hostScore > room.guestScore
              ? `${room.hostName} giành chiến thắng (${room.hostScore} – ${room.guestScore})!`
              : room.guestScore > room.hostScore
                ? `${room.guestName} giành chiến thắng (${room.guestScore} – ${room.hostScore})!`
                : `Hai thí sinh hòa nhau kịch tính (${room.hostScore} – ${room.guestScore})!`}
          </div>
        )}
      </div>

      {/* 5-Problem Lockout Board Selector */}
      <div className="grid grid-cols-5 gap-2">
        {room.problemIds.map((pid, idx) => {
          const lock = room.locks[pid];
          const pts = room.problemPoints[idx];
          const isSelected = idx === selectedProbIdx;
          const lockCls = lock
            ? lock.winnerSide === 'host'
              ? 'bg-indigo-600 text-white border-indigo-600'
              : 'bg-rose-600 text-white border-rose-600'
            : isSelected
              ? 'bg-indigo-50 dark:bg-indigo-500/15 border-indigo-500 text-indigo-700 dark:text-indigo-300'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200';
          return (
            <button
              key={pid}
              type="button"
              onClick={() => {
                setSelectedProbIdx(idx);
                setAnswerInput('');
                setMcSelected(null);
                setLastJudgeFeedback('');
              }}
              className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${lockCls}`}
            >
              <div className="text-[10px] font-bold opacity-80">Bài #{idx + 1}</div>
              <div className="text-sm sm:text-base font-black font-mono">{pts}đ</div>
              <div className="text-[10px] font-bold mt-0.5 truncate">
                {lock ? (
                  <span className="inline-flex items-center gap-0.5">
                    <Lock className="w-3 h-3" /> {lock.winnerName.split(' ').slice(-1)[0]}
                  </span>
                ) : (
                  'Đang mở'
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Problem + Event Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4 shadow-xs">
          {activeProblem ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                    {activeProblem.code} · Rating {activeProblem.rating} · {room.problemPoints[selectedProbIdx]} điểm
                  </span>
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                    {activeProblem.title}
                  </h2>
                </div>
                {activeLock && (
                  <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
                    <Lock className="w-3.5 h-3.5" />
                    Đã khóa bởi {activeLock.winnerName}
                  </span>
                )}
              </div>

              <div className="text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                <MathRenderer text={activeProblem.statement} />
              </div>

              <div className="rounded-xl bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3 text-xs text-amber-900 dark:text-amber-200">
                <MathRenderer text={activeProblem.requirementsNote} />
              </div>

              {!activeLock && room.status === 'active' && (
                <div className="space-y-3 pt-2">
                  {activeProblem.inputType === 'single_choice' && activeProblem.answerSpec.options ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeProblem.answerSpec.options.map((opt, oi) => (
                        <button
                          key={oi}
                          type="button"
                          onClick={() => setMcSelected(oi)}
                          className={`p-3 rounded-xl border text-left text-xs sm:text-sm cursor-pointer ${
                            mcSelected === oi
                              ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/15 font-bold'
                              : 'border-slate-200 dark:border-slate-800'
                          }`}
                        >
                          <strong className="mr-1.5">{['A.', 'B.', 'C.', 'D.'][oi]}</strong>
                          <MathRenderer text={opt} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={answerInput}
                      onChange={(e) => setAnswerInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') void handleSubmitDuelAnswer();
                      }}
                      placeholder={
                        activeProblem.inputType === 'symbolic'
                          ? 'Nhập công thức biểu thức (VD: 1/2*m*v^2)...'
                          : 'Nhập đáp số kèm đơn vị SI (VD: 9.8 m/s^2)...'
                      }
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold"
                    />
                  )}

                  <button
                    type="button"
                    onClick={() => void handleSubmitDuelAnswer()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    Nộp bài &amp; Khóa điểm ngay
                  </button>
                </div>
              )}

              {lastJudgeFeedback && (
                <div
                  className={`rounded-xl p-3 text-xs font-bold flex items-center gap-2 ${
                    lastJudgeFeedback.startsWith('✓')
                      ? 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-300'
                      : 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-300'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{lastJudgeFeedback}</span>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Event Feed */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Diễn biến trực tiếp (Event Log)
          </h3>
          <div className="space-y-2 max-h-[360px] overflow-y-auto text-xs">
            {room.events.map((ev) => (
              <div
                key={ev.id}
                className={`p-2.5 rounded-xl border ${
                  ev.side === 'host'
                    ? 'bg-indigo-50/70 dark:bg-indigo-500/10 border-indigo-200 dark:border-indigo-500/30'
                    : ev.side === 'guest'
                      ? 'bg-rose-50/70 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="text-[10px] font-mono text-slate-400">{ev.timestamp}</div>
                <div className="font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                  {ev.text}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArenaView;
