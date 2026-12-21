import React, { useEffect, useMemo, useState } from 'react';
import {
  Brain,
  Check,
  Eye,
  Flame,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { Lesson, WrongQuestionEntry } from '../types';
import { PHYSICS_CONSTANTS } from '../data/constants';
import { PHYSICS_DOMAIN_MAP } from '../data/physicsDomains';
import { MathRenderer } from './MathRenderer';

interface Sm2FlashcardsHubProps {
  lessons: Lesson[];
  wrongBook: WrongQuestionEntry[];
}

type DeckSource = 'all' | 'formulas' | 'codata' | 'si_units' | 'wrongbook' | 'custom';

interface FlashcardItem {
  id: string;
  source: Exclude<DeckSource, 'all'>;
  category: string;
  front: string;
  backLatex?: string;
  backText: string;
  isCustom?: boolean;
}

interface Sm2CardProgress {
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number;
  totalReviews: number;
}

interface StreakState {
  streakDays: number;
  lastStudyDate: string; // YYYY-MM-DD
  reviewedToday: number;
}

const PROGRESS_KEY = 'vatli_thpt_sm2_hub_progress_v1';
const CUSTOM_CARDS_KEY = 'vatli_thpt_sm2_custom_cards_v1';
const STREAK_KEY = 'vatli_thpt_sm2_streak_v1';
const DAY_MS = 24 * 60 * 60 * 1000;

const SI_UNIT_CARDS: FlashcardItem[] = [
  {
    id: 'si-newton',
    source: 'si_units',
    category: 'Đơn vị SI',
    front: 'Đơn vị SI dẫn xuất của Lực (Newton, N) quy về 7 đơn vị cơ bản là gì?',
    backLatex: String.raw`1\unit{N} = 1\unit{kg\cdot m/s^2}`,
    backText: String.raw`Thứ nguyên $[F] = [M][L][T]^{-2}$ theo định luật II Newton $F = ma$.`,
  },
  {
    id: 'si-joule',
    source: 'si_units',
    category: 'Đơn vị SI',
    front: 'Đơn vị SI của Công / Năng lượng (Joule, J) và quy đổi sang eV?',
    backLatex: String.raw`1\unit{J} = 1\unit{kg\cdot m^2/s^2} \quad ; \quad 1\unit{eV} = 1,602\times 10^{-19}\unit{J}`,
    backText: String.raw`Ngoài ra $1\unit{kWh} = 3,6\times 10^6\unit{J}$.`,
  },
  {
    id: 'si-pascal',
    source: 'si_units',
    category: 'Đơn vị SI',
    front: 'Đơn vị SI của Áp suất (Pascal, Pa) và quy đổi sang atm?',
    backLatex: String.raw`1\unit{Pa} = 1\unit{N/m^2} = 1\unit{kg/(m\cdot s^2)} \quad ; \quad 1\unit{atm} = 101\,325\unit{Pa}`,
    backText: String.raw`Áp suất chuẩn $1\unit{bar} = 10^5\unit{Pa}$.`,
  },
  {
    id: 'si-volt',
    source: 'si_units',
    category: 'Đơn vị SI',
    front: 'Đơn vị SI của Hiệu điện thế (Volt, V) theo đơn vị cơ bản?',
    backLatex: String.raw`1\unit{V} = 1\unit{J/C} = 1\unit{kg\cdot m^2/(A\cdot s^3)}`,
    backText: String.raw`Công lực điện $A = q U$.`,
  },
  {
    id: 'si-tesla',
    source: 'si_units',
    category: 'Đơn vị SI',
    front: 'Đơn vị SI của Cảm ứng từ (Tesla, T) và Từ thông (Weber, Wb)?',
    backLatex: String.raw`1\unit{T} = 1\unit{Wb/m^2} = 1\unit{kg/(A\cdot s^2)}`,
    backText: String.raw`Định nghĩa từ lực từ $F = B I \ell\sin\alpha$.`,
  },
  {
    id: 'si-ohm-farad-henry',
    source: 'si_units',
    category: 'Đơn vị SI',
    front: 'Biểu diễn Ohm (Ω), Farad (F) và Henry (H) theo V, A, s?',
    backLatex: String.raw`1\unit{\Omega} = 1\unit{V/A} \quad ; \quad 1\unit{F} = 1\unit{C/V} = 1\unit{A\cdot s/V} \quad ; \quad 1\unit{H} = 1\unit{Wb/A} = 1\unit{V\cdot s/A}`,
    backText: String.raw`Lưu ý tích $RC$ và $\sqrt{LC}$ đều có thứ nguyên thời gian (giây, $\text{s}$).`,
  },
];

function todayStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function nextSm2(cur: Sm2CardProgress | undefined, q: 1 | 3 | 4 | 5, now = Date.now()): Sm2CardProgress {
  let repetitions = cur?.repetitions ?? 0;
  let intervalDays = cur?.intervalDays ?? 0;
  let easeFactor = cur?.easeFactor ?? 2.5;
  const totalReviews = (cur?.totalReviews ?? 0) + 1;

  if (q < 3) {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(1.3, Number((easeFactor - 0.2).toFixed(2)));
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 6;
    else intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    repetitions += 1;
    easeFactor = Math.max(
      1.3,
      Number((easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))).toFixed(2)),
    );
    if (q === 3 && repetitions > 1) intervalDays = Math.max(1, Math.round(intervalDays * 0.8));
    if (q === 5 && repetitions > 1) intervalDays = Math.max(intervalDays + 1, Math.round(intervalDays * 1.15));
  }

  return {
    repetitions,
    intervalDays,
    easeFactor,
    nextReviewAt: now + intervalDays * DAY_MS,
    totalReviews,
  };
}

export const Sm2FlashcardsHub: React.FC<Sm2FlashcardsHubProps> = ({ lessons, wrongBook }) => {
  const [deckSource, setDeckSource] = useState<DeckSource>('all');
  const [progressMap, setProgressMap] = useState<Record<string, Sm2CardProgress>>(() => {
    try {
      const raw = localStorage.getItem(PROGRESS_KEY);
      return raw ? (JSON.parse(raw) as Record<string, Sm2CardProgress>) : {};
    } catch {
      return {};
    }
  });
  const [customCards, setCustomCards] = useState<FlashcardItem[]>(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_CARDS_KEY);
      return raw ? (JSON.parse(raw) as FlashcardItem[]) : [];
    } catch {
      return [];
    }
  });
  const [streak, setStreak] = useState<StreakState>(() => {
    try {
      const raw = localStorage.getItem(STREAK_KEY);
      if (raw) return JSON.parse(raw) as StreakState;
    } catch {
      // ignore
    }
    return { streakDays: 0, lastStudyDate: '', reviewedToday: 0 };
  });

  const [flipped, setFlipped] = useState(false);
  const [cursor, setCursor] = useState(0);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newFront, setNewFront] = useState('');
  const [newBack, setNewBack] = useState('');
  const [newCat, setNewCat] = useState('Thẻ tự tạo');

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(progressMap));
    } catch {
      // ignore
    }
  }, [progressMap]);

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_CARDS_KEY, JSON.stringify(customCards));
    } catch {
      // ignore
    }
  }, [customCards]);

  useEffect(() => {
    try {
      localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
    } catch {
      // ignore
    }
  }, [streak]);

  // Auto-generate unified flashcards from 4 built-in sources + custom cards
  const allCards = useMemo<FlashcardItem[]>(() => {
    const out: FlashcardItem[] = [];

    // 1. Formula cards (take top representative formulas across lessons)
    const seenF = new Set<string>();
    for (const lesson of lessons) {
      const domName = PHYSICS_DOMAIN_MAP[lesson.domainId ?? 'classical-mechanics']?.shortName ?? 'Vật lí';
      for (const f of lesson.formulas) {
        if (seenF.has(f.id)) continue;
        seenF.add(f.id);
        out.push({
          id: `fc-f-${f.id}`,
          source: 'formulas',
          category: domName,
          front: `Công thức: ${f.name}`,
          backLatex: f.latex,
          backText: f.applicableCondition || f.note || `Thuộc bài: ${lesson.title}`,
        });
      }
    }

    // 2. CODATA 2022 constants
    for (const c of PHYSICS_CONSTANTS) {
      out.push({
        id: `fc-c-${c.id}`,
        source: 'codata',
        category: 'Hằng số CODATA 2022',
        front: `Giá trị và ký hiệu của "${c.name}"?`,
        backLatex: `${c.symbolLatex} = ${c.valueLatex}`,
        backText: c.note || c.category,
      });
    }

    // 3. SI Units
    out.push(...SI_UNIT_CARDS);

    // 4. Student WrongBook
    for (const w of wrongBook) {
      if (w.mastered) continue;
      out.push({
        id: `fc-w-${w.question.id}`,
        source: 'wrongbook',
        category: 'Sổ câu sai',
        front: w.question.prompt,
        backText: w.question.explanation || 'Xem lại lời giải câu sai này.',
      });
    }

    // 5. Custom student cards
    out.push(...customCards);
    return out;
  }, [lessons, wrongBook, customCards]);

  const filteredCards = useMemo(() => {
    if (deckSource === 'all') return allCards;
    return allCards.filter((c) => c.source === deckSource);
  }, [allCards, deckSource]);

  const nowTs = Date.now();
  const dueCards = useMemo(() => {
    return filteredCards.filter((c) => {
      const p = progressMap[c.id];
      return !p || p.nextReviewAt <= nowTs;
    });
  }, [filteredCards, progressMap, nowTs]);

  const currentCard = dueCards.length > 0 ? dueCards[cursor % dueCards.length] : null;
  const currentProg = currentCard ? progressMap[currentCard.id] : undefined;

  const handleRate = (q: 1 | 3 | 4 | 5) => {
    if (!currentCard) return;
    const updated = nextSm2(currentProg, q);
    setProgressMap((prev) => ({ ...prev, [currentCard.id]: updated }));
    setFlipped(false);

    // Update daily study Streak
    const today = todayStr();
    setStreak((prev) => {
      if (prev.lastStudyDate === today) {
        return { ...prev, reviewedToday: prev.reviewedToday + 1 };
      }
      const yesterday = new Date(Date.now() - DAY_MS);
      const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;
      const nextDays = prev.lastStudyDate === yStr ? prev.streakDays + 1 : 1;
      return { streakDays: nextDays, lastStudyDate: today, reviewedToday: 1 };
    });

    if (q < 3) {
      setCursor((c) => c + 1);
    } else {
      setCursor(0);
    }
  };

  const handleCreateCustom = () => {
    if (!newFront.trim() || !newBack.trim()) return;
    const item: FlashcardItem = {
      id: `fc-custom-${Date.now()}`,
      source: 'custom',
      category: newCat.trim() || 'Thẻ tự tạo',
      front: newFront.trim(),
      backText: newBack.trim(),
      isCustom: true,
    };
    setCustomCards((prev) => [item, ...prev]);
    setNewFront('');
    setNewBack('');
    setShowCreateForm(false);
    setDeckSource('custom');
    setCursor(0);
    setFlipped(false);
  };

  const masteredCount = useMemo(
    () => Object.values(progressMap).filter((p) => p.intervalDays >= 6).length,
    [progressMap],
  );

  return (
    <div className="space-y-5">
      {/* KPI & Streak Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-4">
          <div className="text-xs font-bold text-amber-700 dark:text-amber-300 flex items-center gap-1">
            <Flame className="w-4 h-4 text-orange-500" />
            Chuỗi ngày ôn (Streak)
          </div>
          <div className="mt-1 text-2xl font-extrabold text-amber-800 dark:text-amber-200">
            {streak.streakDays} ngày
          </div>
          <div className="text-[11px] text-amber-700/80 dark:text-amber-300/80">
            Hôm nay đã ôn: {streak.lastStudyDate === todayStr() ? streak.reviewedToday : 0} thẻ
          </div>
        </div>

        <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/60 dark:bg-rose-500/10 p-4">
          <div className="text-xs font-bold text-rose-700 dark:text-rose-300">
            Thẻ đến hạn ôn hôm nay
          </div>
          <div className="mt-1 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
            {dueCards.length}
          </div>
          <div className="text-[11px] text-rose-700/80 dark:text-rose-300/80">
            Trong bộ đang lọc ({filteredCards.length} thẻ)
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-500/10 p-4">
          <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
            Đã nhớ dài hạn (≥ 6 ngày)
          </div>
          <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
            {masteredCount}
          </div>
          <div className="text-[11px] text-emerald-700/80 dark:text-emerald-300/80">
            Theo thuật toán SuperMemo-2
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col justify-between">
          <div className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Tạo thẻ riêng có LaTeX
          </div>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="mt-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Thêm thẻ mới ({customCards.length})
          </button>
        </div>
      </div>

      {/* Custom Card Creator with Live MathRenderer Preview */}
      {showCreateForm && (
        <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs text-xs">
          <div className="font-extrabold text-sm text-slate-900 dark:text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            Tạo thẻ ghi nhớ mới (hỗ trợ LaTeX trong <code>$...$</code>)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-2">
              <input
                type="text"
                value={newCat}
                onChange={(e) => setNewCat(e.target.value)}
                placeholder="Chủ đề (VD: Dao động cơ)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
              />
              <textarea
                rows={3}
                value={newFront}
                onChange={(e) => setNewFront(e.target.value)}
                placeholder="Mặt trước (câu hỏi / tên định luật, VD: Công thức chu kì con lắc đơn góc nhỏ?)"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <textarea
                rows={3}
                value={newBack}
                onChange={(e) => setNewBack(e.target.value)}
                placeholder="Mặt sau (đáp án & công thức, VD: $T = 2\pi\sqrt{\ell/g}$ với $\alpha_0 \le 10\degree$)"
                className="w-full p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCreateCustom}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                >
                  Lưu thẻ vào bộ SM-2
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 font-bold cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>

            <div className="rounded-xl border border-indigo-100 dark:border-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-950/20 p-3 space-y-2">
              <div className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                Xem trước KaTeX trực tiếp:
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Mặt trước</div>
                <MathRenderer text={newFront || 'Nhập câu hỏi mặt trước...'} />
              </div>
              <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                <div className="text-[10px] font-bold text-slate-400 uppercase mb-1">Mặt sau</div>
                <MathRenderer text={newBack || 'Nhập công thức / lời giải mặt sau...'} />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Deck Source Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            { id: 'all', label: `Tất cả (${allCards.length})` },
            { id: 'formulas', label: `Bảng công thức (${allCards.filter((c) => c.source === 'formulas').length})` },
            { id: 'codata', label: `Hằng số CODATA (${allCards.filter((c) => c.source === 'codata').length})` },
            { id: 'si_units', label: `Đơn vị SI (${SI_UNIT_CARDS.length})` },
            { id: 'wrongbook', label: `Sổ câu sai (${allCards.filter((c) => c.source === 'wrongbook').length})` },
            { id: 'custom', label: `Thẻ tự tạo (${customCards.length})` },
          ] as Array<{ id: DeckSource; label: string }>
        ).map((pill) => (
          <button
            key={pill.id}
            type="button"
            onClick={() => {
              setDeckSource(pill.id);
              setCursor(0);
              setFlipped(false);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
              deckSource === pill.id
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-indigo-400'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Main Flashcard Reviewer */}
      {!currentCard ? (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
          <Check className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
            Tuyệt vời! Bạn đã hoàn thành hết thẻ đến hạn trong bộ này!
          </h3>
          <button
            type="button"
            onClick={() => {
              setDeckSource('all');
              setCursor(0);
              setFlipped(false);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Chuyển sang tất cả bộ thẻ
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold">
                {currentCard.category}
              </span>
              <span className="text-slate-500 font-mono">
                EF {(currentProg?.easeFactor ?? 2.5).toFixed(2)} · Chuỗi: {currentProg?.repetitions ?? 0}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-500">
                Còn {dueCards.length} thẻ đến hạn
              </span>
              {currentCard.isCustom && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomCards((prev) => prev.filter((c) => c.id !== currentCard.id));
                    setFlipped(false);
                  }}
                  className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 rounded-lg cursor-pointer"
                  title="Xóa thẻ tự tạo này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 text-center space-y-2">
            <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-indigo-500">
              <Brain className="w-3.5 h-3.5" />
              Gợi nhớ chủ động (Active Recall)
            </div>
            <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-relaxed">
              <MathRenderer text={currentCard.front} />
            </div>
          </div>

          {!flipped ? (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setFlipped(true)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold shadow-sm cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                Lật xem đáp án &amp; công thức
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/30 dark:bg-indigo-500/5 p-5 space-y-3">
                {currentCard.backLatex && (
                  <div className="overflow-x-auto">
                    <MathRenderer latex={currentCard.backLatex} block />
                  </div>
                )}
                <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap">
                  <MathRenderer text={currentCard.backText} />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {(
                  [
                    { q: 1 as const, label: 'Quên', cls: 'bg-rose-600 hover:bg-rose-700 text-white' },
                    { q: 3 as const, label: 'Khó', cls: 'bg-amber-500 hover:bg-amber-600 text-white' },
                    { q: 4 as const, label: 'Tốt', cls: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
                    { q: 5 as const, label: 'Dễ', cls: 'bg-sky-600 hover:bg-sky-700 text-white' },
                  ]
                ).map((btn) => {
                  const preview = nextSm2(currentProg, btn.q, nowTs);
                  return (
                    <button
                      key={btn.q}
                      type="button"
                      onClick={() => handleRate(btn.q)}
                      className={`px-3 py-2.5 rounded-xl font-bold text-xs sm:text-sm cursor-pointer shadow-xs ${btn.cls}`}
                    >
                      <div>{btn.label}</div>
                      <div className="text-[10px] opacity-90 mt-0.5">
                        Ôn sau {preview.intervalDays} ngày
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
