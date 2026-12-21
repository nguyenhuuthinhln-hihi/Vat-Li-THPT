import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Brain,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Filter,
  Layers,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { FormulaItem, KnowledgeLevel, Lesson, PhysicsDomainId } from '../types';
import {
  KNOWLEDGE_LEVEL_META,
  PHYSICS_DOMAIN_MAP,
  PHYSICS_DOMAINS,
} from '../data/physicsDomains';
import { ELECTROMAGNETISM_ENCYCLOPEDIA_LESSONS } from '../data/encyclopedia/electromagnetism';
import { FRONTIER_EXPERIMENTAL_ENCYCLOPEDIA_LESSONS } from '../data/encyclopedia/frontier-experimental';
import { MECHANICS_ENCYCLOPEDIA_LESSONS } from '../data/encyclopedia/mechanics';
import { MODERN_PHYSICS_ENCYCLOPEDIA_LESSONS } from '../data/encyclopedia/modern-physics';
import { THERMODYNAMICS_ENCYCLOPEDIA_LESSONS } from '../data/encyclopedia/thermodynamics';
import { WAVES_OPTICS_ENCYCLOPEDIA_LESSONS } from '../data/encyclopedia/waves-optics';
import { MathRenderer } from './MathRenderer';

interface FormulaAtlasPanelProps {
  lessons: Lesson[];
  onOpenLesson?: (lessonId: string) => void;
}

interface AtlasFormulaEntry {
  id: string;
  formula: FormulaItem;
  lessonId: string;
  lessonTitle: string;
  chapterTitle: string;
  domainId: PhysicsDomainId;
  level: KnowledgeLevel;
  tags: string[];
  searchHaystack: string;
  searchHaystackAscii: string;
}

export interface Sm2FlashcardState {
  formulaId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  nextReviewAt: number; // epoch ms
  lastReviewedAt?: number;
  totalReviews: number;
  lapses: number;
  addedAt: number;
}

const SM2_STORAGE_KEY = 'vatli_thpt_formula_sm2_v1';
const DAY_MS = 24 * 60 * 60 * 1000;
const PAGE_STEP = 24;

const SIX_ENCYCLOPEDIA_MODULES: Lesson[] = [
  ...MECHANICS_ENCYCLOPEDIA_LESSONS,
  ...WAVES_OPTICS_ENCYCLOPEDIA_LESSONS,
  ...THERMODYNAMICS_ENCYCLOPEDIA_LESSONS,
  ...ELECTROMAGNETISM_ENCYCLOPEDIA_LESSONS,
  ...MODERN_PHYSICS_ENCYCLOPEDIA_LESSONS,
  ...FRONTIER_EXPERIMENTAL_ENCYCLOPEDIA_LESSONS,
];

const QUICK_SEARCH_CHIPS = [
  'Maxwell',
  'Carnot',
  'gamma',
  'Lorentz',
  'Schrödinger',
  'Lagrange',
  'Friedmann',
  'Bragg',
  'BCS',
  'Buckingham',
];

function stripVietnameseDiacritics(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

function normalizeLatexForSearch(latex: string): string {
  return latex
    .replace(/\\([a-zA-Z]+)/g, (_match, cmd: string) => ` ${cmd} `)
    .replace(/[{}_^$()[\]]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function loadSm2Deck(): Record<string, Sm2FlashcardState> {
  try {
    const raw = localStorage.getItem(SM2_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      return parsed as Record<string, Sm2FlashcardState>;
    }
  } catch {
    // ignore corrupted storage
  }
  return {};
}

function saveSm2Deck(deck: Record<string, Sm2FlashcardState>): void {
  try {
    localStorage.setItem(SM2_STORAGE_KEY, JSON.stringify(deck));
  } catch {
    // ignore quota errors
  }
}

/**
 * Thuật toán SuperMemo-2 (SM-2) chuẩn cho ôn tập cách quãng công thức Vật lí.
 * quality: 1 (Quên), 3 (Khó), 4 (Tốt), 5 (Dễ)
 */
function computeSm2Next(
  card: Sm2FlashcardState,
  quality: 1 | 3 | 4 | 5,
  now = Date.now(),
): Sm2FlashcardState {
  let { repetitions, intervalDays, easeFactor, lapses } = card;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 1;
    lapses += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(intervalDays * easeFactor));
    }
    repetitions += 1;
    const nextEf = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    easeFactor = Math.max(1.3, Number(nextEf.toFixed(2)));
    if (quality === 3 && repetitions > 1) {
      intervalDays = Math.max(1, Math.round(intervalDays * 0.8));
    } else if (quality === 5 && repetitions > 1) {
      intervalDays = Math.max(intervalDays + 1, Math.round(intervalDays * 1.15));
    }
  }

  return {
    ...card,
    repetitions,
    intervalDays,
    easeFactor,
    lapses,
    totalReviews: card.totalReviews + 1,
    lastReviewedAt: now,
    nextReviewAt: now + intervalDays * DAY_MS,
  };
}

function formatDueBadge(card: Sm2FlashcardState, now: number): string {
  if (card.nextReviewAt <= now) {
    return card.totalReviews === 0 ? 'Mới thêm · Cần ôn' : 'Đến hạn ôn';
  }
  const diffDays = Math.max(1, Math.ceil((card.nextReviewAt - now) / DAY_MS));
  return `Ôn sau ${diffDays} ngày`;
}

export const FormulaAtlasPanel: React.FC<FormulaAtlasPanelProps> = ({
  lessons,
  onOpenLesson,
}) => {
  const [subMode, setSubMode] = useState<'atlas' | 'flashcards'>('atlas');
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<'all' | KnowledgeLevel>('all');
  const [domainFilter, setDomainFilter] = useState<'all' | PhysicsDomainId>('all');
  const [savedOnly, setSavedOnly] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_STEP);

  // SM-2 Flashcard deck state
  const [sm2Deck, setSm2Deck] = useState<Record<string, Sm2FlashcardState>>(() => loadSm2Deck());
  const [flashcardFlipped, setFlashcardFlipped] = useState(false);
  const [reviewAllMode, setReviewAllMode] = useState(false);
  const [reviewCursor, setReviewCursor] = useState(0);

  useEffect(() => {
    saveSm2Deck(sm2Deck);
  }, [sm2Deck]);

  // Gộp toàn bộ công thức từ 6 tệp chuyên ngành + toàn bộ lessons truyền vào (loại trùng theo formula.id)
  const atlasEntries = useMemo<AtlasFormulaEntry[]>(() => {
    const mergedLessons: Lesson[] = [];
    const seenLessonIds = new Set<string>();
    for (const lesson of [...SIX_ENCYCLOPEDIA_MODULES, ...lessons]) {
      if (seenLessonIds.has(lesson.id)) continue;
      seenLessonIds.add(lesson.id);
      mergedLessons.push(lesson);
    }

    const entries: AtlasFormulaEntry[] = [];
    const seenFormulaIds = new Set<string>();

    for (const lesson of mergedLessons) {
      const domainId: PhysicsDomainId = lesson.domainId ?? 'classical-mechanics';
      const level: KnowledgeLevel = lesson.level ?? 'thpt';
      const domainName = PHYSICS_DOMAIN_MAP[domainId]?.name ?? '';

      for (const formula of lesson.formulas) {
        if (seenFormulaIds.has(formula.id)) continue;
        seenFormulaIds.add(formula.id);

        const corollaryText = (formula.corollaries ?? [])
          .map((c) => `${c.label} ${c.latex} ${normalizeLatexForSearch(c.latex)} ${c.note ?? ''}`)
          .join(' ');
        const variableText = formula.variables
          .map(
            (v) =>
              `${v.symbol} ${normalizeLatexForSearch(v.symbol)} ${v.meaning} ${v.unit}`,
          )
          .join(' ');

        const rawHaystack = [
          formula.name,
          formula.latex,
          normalizeLatexForSearch(formula.latex),
          formula.note ?? '',
          formula.applicableCondition ?? '',
          corollaryText,
          variableText,
          lesson.title,
          lesson.chapterTitle,
          domainName,
          ...lesson.tags,
        ]
          .join(' ')
          .toLowerCase();

        entries.push({
          id: formula.id,
          formula,
          lessonId: lesson.id,
          lessonTitle: lesson.title,
          chapterTitle: lesson.chapterTitle,
          domainId,
          level,
          tags: lesson.tags,
          searchHaystack: rawHaystack,
          searchHaystackAscii: stripVietnameseDiacritics(rawHaystack),
        });
      }
    }

    return entries;
  }, [lessons]);

  const entryMap = useMemo(() => {
    const map = new Map<string, AtlasFormulaEntry>();
    for (const entry of atlasEntries) {
      map.set(entry.id, entry);
    }
    return map;
  }, [atlasEntries]);

  const atlasStats = useMemo(() => {
    let totalCorollaries = 0;
    const byLevel: Record<KnowledgeLevel, number> = { thpt: 0, olympiad: 0, modern: 0 };
    for (const entry of atlasEntries) {
      byLevel[entry.level] += 1;
      totalCorollaries += entry.formula.corollaries?.length ?? 0;
    }
    return {
      totalPrimary: atlasEntries.length,
      totalCorollaries,
      totalAllExpressions: atlasEntries.length + totalCorollaries,
      byLevel,
    };
  }, [atlasEntries]);

  const filteredEntries = useMemo(() => {
    const rawQ = searchQuery.trim().toLowerCase();
    const tokens = rawQ
      ? stripVietnameseDiacritics(rawQ)
          .replace(/\\/g, ' ')
          .split(/\s+/)
          .filter(Boolean)
      : [];

    return atlasEntries.filter((entry) => {
      if (levelFilter !== 'all' && entry.level !== levelFilter) return false;
      if (domainFilter !== 'all' && entry.domainId !== domainFilter) return false;
      if (savedOnly && !sm2Deck[entry.id]) return false;

      if (tokens.length === 0) return true;
      return tokens.every(
        (tok) =>
          entry.searchHaystack.includes(tok) || entry.searchHaystackAscii.includes(tok),
      );
    });
  }, [atlasEntries, levelFilter, domainFilter, savedOnly, searchQuery, sm2Deck]);

  // Reset visible pagination when filters change
  useEffect(() => {
    setVisibleLimit(PAGE_STEP);
  }, [searchQuery, levelFilter, domainFilter, savedOnly]);

  const visibleEntries = useMemo(
    () => filteredEntries.slice(0, visibleLimit),
    [filteredEntries, visibleLimit],
  );

  // Flashcard queue
  const nowTs = Date.now();
  const savedFlashcardEntries = useMemo(() => {
    return Object.values(sm2Deck)
      .filter((card) => entryMap.has(card.formulaId))
      .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
  }, [sm2Deck, entryMap]);

  const dueFlashcardEntries = useMemo(() => {
    return savedFlashcardEntries.filter((card) => card.nextReviewAt <= nowTs);
  }, [savedFlashcardEntries, nowTs]);

  const activeQueue = reviewAllMode ? savedFlashcardEntries : dueFlashcardEntries;
  const activeSm2Card =
    activeQueue.length > 0 ? activeQueue[reviewCursor % activeQueue.length] : null;
  const activeAtlasEntry = activeSm2Card ? entryMap.get(activeSm2Card.formulaId) ?? null : null;

  const handleCopyLatex = (key: string, latex: string) => {
    navigator.clipboard?.writeText(`$$${latex}$$`);
    setCopiedId(key);
    setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1500);
  };

  const handleToggleExpand = (formulaId: string) => {
    setExpandedIds((prev) => ({ ...prev, [formulaId]: !prev[formulaId] }));
  };

  const handleToggleSm2Card = (formulaId: string) => {
    setSm2Deck((prev) => {
      if (prev[formulaId]) {
        const next = { ...prev };
        delete next[formulaId];
        return next;
      }
      const now = Date.now();
      return {
        ...prev,
        [formulaId]: {
          formulaId,
          repetitions: 0,
          intervalDays: 0,
          easeFactor: 2.5,
          nextReviewAt: now,
          totalReviews: 0,
          lapses: 0,
          addedAt: now,
        },
      };
    });
  };

  const handleRateFlashcard = (quality: 1 | 3 | 4 | 5) => {
    if (!activeSm2Card) return;
    const updated = computeSm2Next(activeSm2Card, quality);
    setSm2Deck((prev) => ({
      ...prev,
      [activeSm2Card.formulaId]: updated,
    }));
    setFlashcardFlipped(false);
    if (reviewAllMode) {
      setReviewCursor((prev) => prev + 1);
    } else {
      setReviewCursor(0);
    }
  };

  const handleSeedStarterDeck = () => {
    const starterKeywords = [
      'maxwell',
      'carnot',
      'lorentz',
      'schrodinger',
      'lagrange',
      'friedmann',
      'bragg',
      'buckingham',
    ];
    const pickedIds: string[] = [];
    for (const kw of starterKeywords) {
      const found = atlasEntries.find(
        (e) =>
          !pickedIds.includes(e.id) &&
          (e.searchHaystackAscii.includes(kw) || e.searchHaystack.includes(kw)),
      );
      if (found) pickedIds.push(found.id);
    }
    const now = Date.now();
    setSm2Deck((prev) => {
      const next = { ...prev };
      for (const id of pickedIds) {
        if (!next[id]) {
          next[id] = {
            formulaId: id,
            repetitions: 0,
            intervalDays: 0,
            easeFactor: 2.5,
            nextReviewAt: now,
            totalReviews: 0,
            lapses: 0,
            addedAt: now,
          };
        }
      }
      return next;
    });
    setFlashcardFlipped(false);
    setReviewCursor(0);
  };

  const handleClearDeck = () => {
    setSm2Deck({});
    setFlashcardFlipped(false);
    setReviewCursor(0);
  };

  return (
    <div className="space-y-5">
      {/* Banner thống kê tổng số công thức toàn cầu & Chuyển chế độ Atlas / SM-2 */}
      <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 p-5 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-600/10 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold mb-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              Formula Atlas · Tổng hợp toàn bộ 6 tệp chuyên ngành &amp; 12 Đại chuyên ngành
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Từ điển Công thức Vật lí Toàn cầu
            </h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Hiện có{' '}
              <span className="font-extrabold text-indigo-700 dark:text-indigo-300">
                {atlasStats.totalPrimary} nhóm công thức chính
              </span>{' '}
              và{' '}
              <span className="font-extrabold text-sky-700 dark:text-sky-300">
                {atlasStats.totalCorollaries} dạng biến đổi / hệ quả
              </span>{' '}
              (tổng{' '}
              <span className="font-extrabold text-emerald-700 dark:text-emerald-300">
                {atlasStats.totalAllExpressions} biểu thức KaTeX
              </span>
              ) sẵn sàng tra cứu tức thì &amp; ôn tập SM-2.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 shadow-2xs shrink-0 self-start lg:self-auto">
            <button
              type="button"
              onClick={() => setSubMode('atlas')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                subMode === 'atlas'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Layers className="w-4 h-4" />
              Tra cứu ({atlasStats.totalPrimary})
            </button>
            <button
              type="button"
              onClick={() => {
                setSubMode('flashcards');
                setFlashcardFlipped(false);
              }}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                subMode === 'flashcards'
                  ? 'bg-amber-500 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Brain className="w-4 h-4" />
              Flashcards SM-2 ({savedFlashcardEntries.length})
              {dueFlashcardEntries.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-500 text-white">
                  {dueFlashcardEntries.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ================= CHẾ ĐỘ 1: TRA CỨU TỪ ĐIỂN CÔNG THỨC ================= */}
      {subMode === 'atlas' ? (
        <>
          {/* Thanh tìm kiếm & bộ lọc */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Instant Search */}
              <div className="lg:col-span-6 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm tên định luật, ký hiệu biến (Maxwell, Carnot, gamma, Lorentz, Bragg, chi...)"
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Xóa từ khóa tìm kiếm"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Domain Filter */}
              <div className="lg:col-span-4">
                <select
                  value={domainFilter}
                  onChange={(e) =>
                    setDomainFilter(e.target.value as 'all' | PhysicsDomainId)
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  <option value="all">Tất cả 12 Đại chuyên ngành</option>
                  {PHYSICS_DOMAINS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Saved SM-2 Toggle */}
              <div className="lg:col-span-2">
                <button
                  type="button"
                  onClick={() => setSavedOnly((v) => !v)}
                  className={`w-full h-full min-h-[42px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    savedOnly
                      ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                      : 'bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Star className={`w-3.5 h-3.5 ${savedOnly ? 'fill-white' : ''}`} />
                  Đã lưu ({savedFlashcardEntries.length})
                </button>
              </div>
            </div>

            {/* Level Pills + Quick Search Chips */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 mr-1">
                  <Filter className="w-3.5 h-3.5" />
                  Cấp độ:
                </span>
                {(
                  [
                    { id: 'all', label: `Tất cả (${atlasStats.totalPrimary})` },
                    { id: 'thpt', label: `THPT (${atlasStats.byLevel.thpt})` },
                    { id: 'olympiad', label: `HSG / IPhO (${atlasStats.byLevel.olympiad})` },
                    { id: 'modern', label: `Đại học (${atlasStats.byLevel.modern})` },
                  ] as Array<{ id: 'all' | KnowledgeLevel; label: string }>
                ).map((pill) => {
                  const active = levelFilter === pill.id;
                  return (
                    <button
                      key={pill.id}
                      type="button"
                      onClick={() => setLevelFilter(pill.id)}
                      className={`px-3 py-1 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                          : 'bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-300'
                      }`}
                    >
                      {pill.label}
                    </button>
                  );
                })}
              </div>

              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                Khớp{' '}
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                  {filteredEntries.length}
                </span>{' '}
                / {atlasStats.totalPrimary} công thức
              </div>
            </div>

            {/* Gợi ý tìm nhanh ký hiệu / định luật */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400 mr-1">Tra nhanh:</span>
              {QUICK_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setSearchQuery(chip)}
                  className="px-2.5 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Danh sách kết quả công thức */}
          {filteredEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-10 text-center">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Không tìm thấy công thức nào khớp bộ lọc hiện tại.
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Thử tìm theo tên định luật (ví dụ: Maxwell, Carnot, Lorentz, Bragg) hoặc ký hiệu LaTeX (gamma, omega, lambda).
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setLevelFilter('all');
                  setDomainFilter('all');
                  setSavedOnly(false);
                }}
                className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Đặt lại bộ lọc
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {visibleEntries.map((entry) => {
                  const domain = PHYSICS_DOMAIN_MAP[entry.domainId];
                  const levelMeta = KNOWLEDGE_LEVEL_META[entry.level];
                  const isExpanded = !!expandedIds[entry.id];
                  const sm2Card = sm2Deck[entry.id];
                  const corollaryCount = entry.formula.corollaries?.length ?? 0;

                  return (
                    <div
                      key={entry.id}
                      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-xs hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-colors flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-3">
                        {/* Badges & Source */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {domain && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${domain.accentClass}`}
                              >
                                {domain.shortName}
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${levelMeta.badgeClass}`}
                            >
                              {levelMeta.shortLabel}
                            </span>
                            {sm2Card && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30">
                                {formatDueBadge(sm2Card, nowTs)}
                              </span>
                            )}
                          </div>

                          {onOpenLesson && (
                            <button
                              type="button"
                              onClick={() => onOpenLesson(entry.lessonId)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                              title={`Mở bài học: ${entry.lessonTitle}`}
                            >
                              <BookOpen className="w-3 h-3" />
                              Bài học
                            </button>
                          )}
                        </div>

                        {/* Title */}
                        <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white leading-snug">
                          {entry.formula.name}
                        </h3>

                        {/* Main Formula Box */}
                        <div className="rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/80 dark:border-slate-800 px-3.5 py-3 overflow-x-auto">
                          <MathRenderer latex={entry.formula.latex} block />
                        </div>

                        {/* Expanded Corollaries + Variables + Condition */}
                        {isExpanded && (
                          <div className="space-y-3 pt-1">
                            {corollaryCount > 0 && (
                              <div className="space-y-2">
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                                  Dạng biến đổi &amp; Hệ quả ({corollaryCount})
                                </div>
                                {entry.formula.corollaries!.map((cor, idx) => {
                                  const corKey = `${entry.id}-cor-${idx}`;
                                  return (
                                    <div
                                      key={corKey}
                                      className="rounded-xl border border-indigo-100 dark:border-indigo-500/20 bg-indigo-50/40 dark:bg-indigo-500/5 p-3 space-y-1.5"
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                          <MathRenderer text={cor.label} />
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => handleCopyLatex(corKey, cor.latex)}
                                          className="shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 cursor-pointer"
                                        >
                                          {copiedId === corKey ? (
                                            <>
                                              <Check className="w-3 h-3 text-emerald-500" />
                                              Copied
                                            </>
                                          ) : (
                                            <>
                                              <Copy className="w-3 h-3" />
                                              LaTeX
                                            </>
                                          )}
                                        </button>
                                      </div>
                                      <div className="overflow-x-auto">
                                        <MathRenderer latex={cor.latex} block />
                                      </div>
                                      {cor.note && (
                                        <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                          <MathRenderer text={cor.note} />
                                        </p>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            {entry.formula.variables.length > 0 && (
                              <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                                <table className="w-full text-left text-xs">
                                  <thead className="bg-slate-100/80 dark:bg-slate-800/70 text-[10px] uppercase text-slate-500">
                                    <tr>
                                      <th className="px-2.5 py-1.5 font-bold">Ký hiệu</th>
                                      <th className="px-2.5 py-1.5 font-bold">Ý nghĩa</th>
                                      <th className="px-2.5 py-1.5 font-bold">Đơn vị SI</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {entry.formula.variables.map((v, idx) => (
                                      <tr key={`${entry.id}-v-${idx}`}>
                                        <td className="px-2.5 py-1.5 font-semibold whitespace-nowrap text-indigo-700 dark:text-indigo-300">
                                          <MathRenderer latex={v.symbol} />
                                        </td>
                                        <td className="px-2.5 py-1.5 text-slate-700 dark:text-slate-300">
                                          <MathRenderer text={v.meaning} />
                                        </td>
                                        <td className="px-2.5 py-1.5 text-slate-500 dark:text-slate-400 whitespace-nowrap font-mono text-[11px]">
                                          {v.unit}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            )}

                            {entry.formula.note && (
                              <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-950 rounded-xl px-3 py-2 border border-slate-200/70 dark:border-slate-800">
                                <MathRenderer text={entry.formula.note} />
                              </div>
                            )}

                            {entry.formula.applicableCondition && (
                              <div className="flex items-start gap-2 rounded-xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 px-3 py-2 text-xs text-emerald-900 dark:text-emerald-200">
                                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                <div>
                                  <span className="font-bold">Điều kiện áp dụng: </span>
                                  <MathRenderer text={entry.formula.applicableCondition} />
                                </div>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <button
                          type="button"
                          onClick={() => handleToggleExpand(entry.id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors cursor-pointer"
                        >
                          {isExpanded ? (
                            <>
                              <ChevronUp className="w-3.5 h-3.5" />
                              Thu gọn
                            </>
                          ) : (
                            <>
                              <ChevronDown className="w-3.5 h-3.5" />
                              {corollaryCount > 0
                                ? `Xem ${corollaryCount} hệ quả & chi tiết`
                                : 'Xem đại lượng & điều kiện'}
                            </>
                          )}
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyLatex(entry.id, entry.formula.latex)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 hover:border-indigo-400 text-xs font-bold text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
                          >
                            {copiedId === entry.id ? (
                              <>
                                <Check className="w-3.5 h-3.5 text-emerald-500" />
                                Đã chép
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" />
                                Copy LaTeX
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleSm2Card(entry.id)}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              sm2Card
                                ? 'bg-amber-500 text-white border-amber-500 hover:bg-amber-600'
                                : 'bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-500/30 hover:bg-amber-100 dark:hover:bg-amber-500/20'
                            }`}
                          >
                            <Star className={`w-3.5 h-3.5 ${sm2Card ? 'fill-white' : ''}`} />
                            {sm2Card ? 'Đã lưu SM-2' : 'Lưu SM-2'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Pagination controls */}
              {visibleLimit < filteredEntries.length && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setVisibleLimit((n) => n + PAGE_STEP)}
                    className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
                  >
                    Xem thêm {Math.min(PAGE_STEP, filteredEntries.length - visibleLimit)} công thức
                    (đang hiện {visibleEntries.length}/{filteredEntries.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisibleLimit(filteredEntries.length)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Hiện tất cả ({filteredEntries.length})
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      ) : (
        /* ================= CHẾ ĐỘ 2: ÔN TẬP FLASHCARDS SM-2 ================= */
        <div className="space-y-4">
          {/* SM-2 Dashboard */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <div className="text-xs font-semibold text-slate-500">Tổng thẻ đã lưu SM-2</div>
              <div className="mt-1 text-2xl font-extrabold text-slate-900 dark:text-white">
                {savedFlashcardEntries.length}
              </div>
            </div>
            <div className="rounded-2xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/60 dark:bg-rose-500/10 p-4">
              <div className="text-xs font-semibold text-rose-700 dark:text-rose-300">
                Thẻ đến hạn ôn hôm nay
              </div>
              <div className="mt-1 text-2xl font-extrabold text-rose-600 dark:text-rose-400">
                {dueFlashcardEntries.length}
              </div>
            </div>
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/60 dark:bg-emerald-500/10 p-4">
              <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                Đã nhớ bền (chu kì ≥ 6 ngày)
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-400">
                {savedFlashcardEntries.filter((c) => c.intervalDays >= 6).length}
              </div>
            </div>
          </div>

          {savedFlashcardEntries.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-amber-300 dark:border-amber-500/40 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
              <Brain className="w-10 h-10 text-amber-500 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Chưa có công thức nào trong bộ Flashcards SM-2
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 max-w-lg mx-auto">
                Nhấn nút <strong>Lưu SM-2</strong> ở bất kì công thức nào trong Từ điển để lập lịch ôn tập cách quãng tự động (thuật toán SuperMemo-2), hoặc nạp nhanh 8 công thức kinh điển bên dưới.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSeedStarterDeck}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-bold shadow-xs cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  Nạp nhanh 8 công thức kinh điển
                </button>
                <button
                  type="button"
                  onClick={() => setSubMode('atlas')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                >
                  Quay lại Từ điển chọn công thức
                </button>
              </div>
            </div>
          ) : !activeSm2Card || !activeAtlasEntry ? (
            <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-white dark:bg-slate-900 p-8 text-center space-y-3">
              <Check className="w-10 h-10 text-emerald-500 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Bạn đã hoàn thành toàn bộ thẻ đến hạn hôm nay!
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                Lịch ôn tập SM-2 đã tự động giãn cách theo trí nhớ của bạn. Bạn vẫn có thể ôn luyện trước toàn bộ {savedFlashcardEntries.length} thẻ đã lưu.
              </p>
              <button
                type="button"
                onClick={() => {
                  setReviewAllMode(true);
                  setReviewCursor(0);
                  setFlashcardFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Ôn luyện tự do tất cả ({savedFlashcardEntries.length} thẻ)
              </button>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:p-6 shadow-sm space-y-5">
              {/* Top status of current card */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 font-bold">
                    {PHYSICS_DOMAIN_MAP[activeAtlasEntry.domainId]?.shortName}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-bold border ${KNOWLEDGE_LEVEL_META[activeAtlasEntry.level].badgeClass}`}
                  >
                    {KNOWLEDGE_LEVEL_META[activeAtlasEntry.level].shortLabel}
                  </span>
                  <span className="text-slate-500 font-semibold">
                    EF = {activeSm2Card.easeFactor.toFixed(2)} · Chuỗi nhớ: {activeSm2Card.repetitions} · Lượt ôn: {activeSm2Card.totalReviews}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-500">
                    Còn lại: {activeQueue.length} thẻ {reviewAllMode ? '(Ôn tự do)' : '(Đến hạn)'}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleToggleSm2Card(activeSm2Card.formulaId)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 font-bold cursor-pointer"
                    title="Xóa thẻ này khỏi bộ SM-2"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Xóa thẻ
                  </button>
                </div>
              </div>

              {/* Front of Card */}
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 text-center space-y-3">
                <div className="text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                  Hãy tự viết ra công thức tổng quát cho định luật / hệ thức sau
                </div>
                <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
                  {activeAtlasEntry.formula.name}
                </h3>
                {activeAtlasEntry.formula.variables.length > 0 && (
                  <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                    <span className="text-xs text-slate-500 font-semibold">Gợi ý đại lượng:</span>
                    {activeAtlasEntry.formula.variables.map((v, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-semibold text-indigo-700 dark:text-indigo-300"
                      >
                        <MathRenderer latex={v.symbol} />
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Flip Button OR Back of Card */}
              {!flashcardFlipped ? (
                <div className="flex justify-center">
                  <button
                    type="button"
                    onClick={() => setFlashcardFlipped(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-extrabold shadow-sm cursor-pointer"
                  >
                    <Eye className="w-4 h-4" />
                    Lật xem công thức &amp; hệ quả
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="rounded-2xl border-2 border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/30 dark:bg-indigo-500/5 p-4 space-y-3">
                    <div className="overflow-x-auto">
                      <MathRenderer latex={activeAtlasEntry.formula.latex} block />
                    </div>

                    {activeAtlasEntry.formula.corollaries &&
                      activeAtlasEntry.formula.corollaries.length > 0 && (
                        <div className="space-y-2 pt-2 border-t border-indigo-200/60 dark:border-indigo-500/20">
                          <div className="text-[11px] font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                            Hệ quả / Dạng biến đổi
                          </div>
                          {activeAtlasEntry.formula.corollaries.map((c, idx) => (
                            <div key={idx} className="text-xs space-y-1">
                              <div className="font-bold text-slate-700 dark:text-slate-200">
                                <MathRenderer text={c.label} />
                              </div>
                              <div className="overflow-x-auto">
                                <MathRenderer latex={c.latex} block />
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                    {activeAtlasEntry.formula.applicableCondition && (
                      <div className="text-xs text-emerald-800 dark:text-emerald-300 bg-emerald-50/80 dark:bg-emerald-500/10 rounded-xl px-3 py-2 border border-emerald-200 dark:border-emerald-500/30">
                        <span className="font-bold">Điều kiện áp dụng: </span>
                        <MathRenderer text={activeAtlasEntry.formula.applicableCondition} />
                      </div>
                    )}
                  </div>

                  {/* SM-2 Rating Buttons */}
                  <div className="space-y-2">
                    <div className="text-center text-xs font-bold text-slate-500">
                      Đánh giá mức độ ghi nhớ của bạn (SM-2 sẽ tự tính ngày ôn tiếp theo):
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      {(
                        [
                          {
                            q: 1 as const,
                            label: 'Quên (Again)',
                            cls: 'bg-rose-600 hover:bg-rose-700 text-white',
                          },
                          {
                            q: 3 as const,
                            label: 'Khó (Hard)',
                            cls: 'bg-amber-500 hover:bg-amber-600 text-white',
                          },
                          {
                            q: 4 as const,
                            label: 'Tốt (Good)',
                            cls: 'bg-emerald-600 hover:bg-emerald-700 text-white',
                          },
                          {
                            q: 5 as const,
                            label: 'Dễ (Easy)',
                            cls: 'bg-sky-600 hover:bg-sky-700 text-white',
                          },
                        ]
                      ).map((btn) => {
                        const preview = computeSm2Next(activeSm2Card, btn.q, nowTs);
                        return (
                          <button
                            key={btn.q}
                            type="button"
                            onClick={() => handleRateFlashcard(btn.q)}
                            className={`px-3 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer shadow-xs ${btn.cls}`}
                          >
                            <div>{btn.label}</div>
                            <div className="text-[10px] opacity-90 font-semibold mt-0.5">
                              Ôn sau {preview.intervalDays} ngày
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quản lý danh sách thẻ SM-2 đã lưu */}
          {savedFlashcardEntries.length > 0 && (
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Danh sách thẻ trong bộ SM-2 ({savedFlashcardEntries.length})
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setReviewAllMode((v) => !v);
                      setReviewCursor(0);
                      setFlashcardFlipped(false);
                    }}
                    className="px-3 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    {reviewAllMode ? 'Chỉ ôn thẻ đến hạn' : 'Ôn tất cả thẻ'}
                  </button>
                  <button
                    type="button"
                    onClick={handleClearDeck}
                    className="px-3 py-1 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 cursor-pointer"
                  >
                    Xóa toàn bộ bộ thẻ
                  </button>
                </div>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
                {savedFlashcardEntries.map((card) => {
                  const entry = entryMap.get(card.formulaId);
                  if (!entry) return null;
                  const isDue = card.nextReviewAt <= nowTs;
                  return (
                    <div
                      key={card.formulaId}
                      className="py-2.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-bold text-slate-800 dark:text-slate-100 truncate">
                          {entry.formula.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {PHYSICS_DOMAIN_MAP[entry.domainId]?.shortName} · EF {card.easeFactor.toFixed(2)} · Chu kì {card.intervalDays} ngày
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            isDue
                              ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                              : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                          }`}
                        >
                          {formatDueBadge(card, nowTs)}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleSm2Card(card.formulaId)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer"
                          aria-label="Xóa thẻ"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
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
