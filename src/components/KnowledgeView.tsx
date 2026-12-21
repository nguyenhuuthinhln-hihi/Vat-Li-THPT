import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Compass,
  Copy,
  FlaskConical,
  Globe2,
  KeyRound,
  Layers,
  Lightbulb,
  Loader2,
  Play,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type {
  AiExpansionMode,
  AiLessonExpansionEntry,
  GeminiConfig,
  Grade,
  KnowledgeLevel,
  Lesson,
  PhysicsDomainId,
  PhysicsProblem,
  ProblemSubmission,
  VirtualLabId,
  WrongQuestionEntry,
} from '../types';
import { getDerivationsForLesson } from '../data/formulaDerivations';
import {
  KNOWLEDGE_LEVEL_META,
  PHYSICS_DOMAIN_MAP,
  PHYSICS_DOMAINS,
} from '../data/physicsDomains';
import { aiLessonExpansionCache, geminiAiService } from '../services/geminiAi';
import { FormulaAtlasPanel } from './FormulaAtlasPanel';
import { getRecommendedLabForLesson } from './lab/labUtils';
import { MathRenderer } from './MathRenderer';
import { PhysicsToolkitPanel } from './PhysicsToolkitPanel';
import { SkillTreePanel } from './SkillTreePanel';
import { Sm2FlashcardsHub } from './Sm2FlashcardsHub';

interface KnowledgeViewProps {
  lessons: Lesson[];
  bookmarkedIds: string[];
  completedIds: string[];
  geminiConfig: GeminiConfig;
  onOpenAiSettings: () => void;
  onToggleBookmark: (lessonId: string) => void;
  onToggleCompleted: (lessonId: string) => void;
  onGoToExams?: () => void;
  onOpenLab?: (labId: VirtualLabId) => void;
  problems?: PhysicsProblem[];
  problemSubmissions?: ProblemSubmission[];
  wrongBook?: WrongQuestionEntry[];
  currentUserId?: string;
}

type TopSection = 'encyclopedia' | 'atlas' | 'skilltree' | 'flashcards' | 'toolkit';
type LevelFilter = 'all' | 'bookmarked' | KnowledgeLevel;
type GradeSubFilter = 'all' | Grade;

const GRADE_BADGE_STYLES: Record<Grade, string> = {
  10: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300 border-sky-200 dark:border-sky-500/30',
  11: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-300 border-violet-200 dark:border-violet-500/30',
  12: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
};

const EXPANSION_MODES: Array<{ id: AiExpansionMode; label: string; desc: string }> = [
  { id: 'proof', label: 'Chứng minh công thức', desc: 'Từ nguyên lí đầu tiên & giải tích' },
  { id: 'ipho', label: 'Mở rộng HSG / IPhO', desc: 'Kỹ thuật giải nâng cao & bài mẫu' },
  { id: 'university', label: 'Góc nhìn Đại học / Hiện đại', desc: 'Giới hạn mô hình & vật lí thế kỷ XXI' },
];

export const KnowledgeView: React.FC<KnowledgeViewProps> = ({
  lessons,
  bookmarkedIds,
  completedIds,
  geminiConfig,
  onOpenAiSettings,
  onToggleBookmark,
  onToggleCompleted,
  onGoToExams,
  onOpenLab,
  problems = [],
  problemSubmissions = [],
  wrongBook = [],
  currentUserId = '',
}) => {
  const [topSection, setTopSection] = useState<TopSection>('encyclopedia');
  const [levelFilter, setLevelFilter] = useState<LevelFilter>('all');
  const [gradeFilter, setGradeFilter] = useState<GradeSubFilter>('all');
  const [domainFilter, setDomainFilter] = useState<PhysicsDomainId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(lessons[0]?.id ?? '');
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [openDerivations, setOpenDerivations] = useState<Record<string, boolean>>({});
  const [copiedFormulaId, setCopiedFormulaId] = useState<string | null>(null);

  // AI Biên soạn mở rộng state (có cache localStorage)
  const [aiExpandMode, setAiExpandMode] = useState<AiExpansionMode>('proof');
  const [aiExpandLoading, setAiExpandLoading] = useState(false);
  const [aiExpandError, setAiExpandError] = useState('');
  const [aiExpandFallbackNotice, setAiExpandFallbackNotice] = useState('');
  const [cachedExpansion, setCachedExpansion] = useState<AiLessonExpansionEntry | null>(null);

  const handleCopyLatex = (formulaId: string, latex: string) => {
    navigator.clipboard?.writeText(`$$${latex}$$`);
    setCopiedFormulaId(formulaId);
    setTimeout(() => setCopiedFormulaId((cur) => (cur === formulaId ? null : cur)), 1500);
  };

  const filteredLessons = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return lessons.filter((lesson) => {
      const lessonLevel: KnowledgeLevel = lesson.level ?? 'thpt';
      const lessonDomain: PhysicsDomainId = lesson.domainId ?? 'classical-mechanics';

      if (levelFilter === 'bookmarked' && !bookmarkedIds.includes(lesson.id)) return false;
      if (levelFilter !== 'all' && levelFilter !== 'bookmarked' && lessonLevel !== levelFilter) {
        return false;
      }
      if (gradeFilter !== 'all' && lesson.grade !== gradeFilter) return false;
      if (domainFilter !== 'all' && lessonDomain !== domainFilter) return false;

      if (!q) return true;
      const domainName = PHYSICS_DOMAIN_MAP[lessonDomain]?.name || '';
      const hay = [
        lesson.title,
        lesson.chapterTitle,
        lesson.summary,
        domainName,
        ...lesson.tags,
        ...(lesson.applicableConditions || []),
        ...lesson.formulas.map(
          (f) =>
            `${f.name} ${f.latex} ${f.applicableCondition || ''} ${(f.corollaries || [])
              .map((c) => `${c.label} ${c.latex}`)
              .join(' ')}`,
        ),
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [lessons, levelFilter, gradeFilter, domainFilter, searchQuery, bookmarkedIds]);

  // Group filtered lessons by the 12 Global Physics Domains
  const groupedByDomain = useMemo(() => {
    return PHYSICS_DOMAINS.map((domain) => {
      const domainLessons = filteredLessons.filter(
        (l) => (l.domainId ?? 'classical-mechanics') === domain.id,
      );
      return { domain, lessons: domainLessons };
    }).filter((g) => g.lessons.length > 0);
  }, [filteredLessons]);

  const activeLesson = useMemo(() => {
    return (
      filteredLessons.find((l) => l.id === selectedLessonId) ||
      filteredLessons[0] ||
      lessons.find((l) => l.id === selectedLessonId) ||
      null
    );
  }, [filteredLessons, lessons, selectedLessonId]);

  // Load cached AI expansion whenever activeLesson or aiExpandMode changes
  useEffect(() => {
    if (!activeLesson) {
      setCachedExpansion(null);
      return;
    }
    setCachedExpansion(aiLessonExpansionCache.get(activeLesson.id, aiExpandMode));
    setAiExpandError('');
    setAiExpandFallbackNotice('');
  }, [activeLesson, aiExpandMode]);

  const handleRunAiExpansion = async (forceRefresh = false) => {
    if (!activeLesson) return;
    setAiExpandError('');
    setAiExpandFallbackNotice('');

    if (!forceRefresh) {
      const existing = aiLessonExpansionCache.get(activeLesson.id, aiExpandMode);
      if (existing) {
        setCachedExpansion(existing);
        return;
      }
    }

    if (!geminiConfig.apiKey.trim()) {
      setAiExpandError(
        'Chưa nhập Gemini API Key. Hãy bấm "Cài đặt API Key" để kích hoạt tính năng AI Biên soạn mở rộng.',
      );
      return;
    }

    setAiExpandLoading(true);
    try {
      const res = await geminiAiService.expandLesson(geminiConfig, activeLesson, aiExpandMode);
      setCachedExpansion(res.entry);
      if (res.fallbackFrom) {
        setAiExpandFallbackNotice(
          `Model "${res.fallbackFrom}" chưa mở trên key này → đã tự động chuyển sang "${res.entry.modelUsed}".`,
        );
      }
    } catch (err) {
      setAiExpandError(err instanceof Error ? err.message : 'Không thể biên soạn mở rộng bằng AI.');
    } finally {
      setAiExpandLoading(false);
    }
  };

  const toggleExampleSolution = (exId: string) => {
    setOpenSolutions((prev) => ({ ...prev, [exId]: !prev[exId] }));
  };

  const levelCounts = useMemo(() => {
    return {
      thpt: lessons.filter((l) => (l.level ?? 'thpt') === 'thpt').length,
      olympiad: lessons.filter((l) => l.level === 'olympiad').length,
      modern: lessons.filter((l) => l.level === 'modern').length,
    };
  }, [lessons]);

  const totalFormulaCount = useMemo(() => {
    const ids = new Set<string>();
    for (const l of lessons) {
      for (const f of l.formulas) ids.add(f.id);
    }
    return ids.size;
  }, [lessons]);

  const handleOpenLessonFromAtlas = (lessonId: string) => {
    setLevelFilter('all');
    setGradeFilter('all');
    setDomainFilter('all');
    setSearchQuery('');
    setSelectedLessonId(lessonId);
    setTopSection('encyclopedia');
  };

  return (
    <div className="space-y-6">
      {/* Header & Top Mode Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 text-[11px] font-bold text-indigo-700 dark:text-indigo-300 mb-1.5">
            <Globe2 className="w-3.5 h-3.5" />
            12 Đại chuyên ngành · THPT GDPT 2018 → IPhO/AP → Vật lí Hiện đại
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Bách khoa Toàn thư Vật lí Thế giới
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hệ thống hóa công thức chuẩn KaTeX, điều kiện áp dụng mô hình, AI biên soạn mở rộng &amp; Bộ công cụ tra cứu CODATA 2022.
          </p>
        </div>

        {/* Top Switch: Encyclopedia | Formula Atlas | Skill Tree | Flashcards SM-2 | Physics Toolkit */}
        <div className="inline-flex flex-wrap items-center p-1 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xs shrink-0 self-start lg:self-auto gap-0.5">
          <button
            type="button"
            onClick={() => setTopSection('encyclopedia')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              topSection === 'encyclopedia'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            12 Chuyên ngành ({lessons.length})
          </button>
          <button
            type="button"
            onClick={() => setTopSection('atlas')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              topSection === 'atlas'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Từ điển ({totalFormulaCount})
          </button>
          <button
            type="button"
            onClick={() => setTopSection('skilltree')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              topSection === 'skilltree'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Skill Tree
          </button>
          <button
            type="button"
            onClick={() => setTopSection('flashcards')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              topSection === 'flashcards'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Brain className="w-3.5 h-3.5" />
            Flashcards SM-2
          </button>
          <button
            type="button"
            onClick={() => setTopSection('toolkit')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              topSection === 'toolkit'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            Toolkit
          </button>
        </div>
      </div>

      {/* ================= SUB-VIEWS ================= */}
      {topSection === 'atlas' ? (
        <FormulaAtlasPanel lessons={lessons} onOpenLesson={handleOpenLessonFromAtlas} />
      ) : topSection === 'skilltree' ? (
        <SkillTreePanel
          lessons={lessons}
          completedLessonIds={completedIds}
          problems={problems}
          problemSubmissions={problemSubmissions}
          currentUserId={currentUserId}
          onOpenDomainLessons={(domId) => {
            setDomainFilter(domId);
            setLevelFilter('all');
            setGradeFilter('all');
            setSearchQuery('');
            setTopSection('encyclopedia');
          }}
          onGoToProblemset={() => onGoToExams?.()}
        />
      ) : topSection === 'flashcards' ? (
        <Sm2FlashcardsHub lessons={lessons} wrongBook={wrongBook} />
      ) : topSection === 'toolkit' ? (
        <PhysicsToolkitPanel />
      ) : (
        <>
          {/* Search + Tier Filter Bar */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3 shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
              {/* Search Input */}
              <div className="lg:col-span-5 relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm chuyên đề, công thức (Maxwell, Schrödinger, Lagrange, Carnot...)"
                  className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    aria-label="Xóa từ khóa"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Domain Dropdown */}
              <div className="lg:col-span-4">
                <select
                  value={domainFilter}
                  onChange={(e) => setDomainFilter(e.target.value as PhysicsDomainId | 'all')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  <option value="all">Tất cả 12 Đại chuyên ngành Vật lí</option>
                  {PHYSICS_DOMAINS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Grade Sub-filter */}
              <div className="lg:col-span-3">
                <select
                  value={String(gradeFilter)}
                  onChange={(e) =>
                    setGradeFilter(
                      e.target.value === 'all' ? 'all' : (Number(e.target.value) as Grade),
                    )
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs sm:text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                >
                  <option value="all">Mọi khối lớp liên quan</option>
                  <option value="10">Gắn với Vật lí 10</option>
                  <option value="11">Gắn với Vật lí 11</option>
                  <option value="12">Gắn với Vật lí 12</option>
                </select>
              </div>
            </div>

            {/* Academic Level Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {(
                [
                  { id: 'all', label: `Tất cả phân tầng (${lessons.length})` },
                  { id: 'thpt', label: `THPT GDPT 2018 (${levelCounts.thpt})` },
                  { id: 'olympiad', label: `Bồi dưỡng HSG / IPhO / AP (${levelCounts.olympiad})` },
                  { id: 'modern', label: `Đại học & Vật lí hiện đại (${levelCounts.modern})` },
                  { id: 'bookmarked', label: `Đã đánh dấu (${bookmarkedIds.length})` },
                ] as Array<{ id: LevelFilter; label: string }>
              ).map((pill) => {
                const active = levelFilter === pill.id;
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setLevelFilter(pill.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-slate-50 dark:bg-slate-800/70 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Two-Column Encyclopedia Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar: 12 Global Physics Domains Tree */}
            <aside className="lg:col-span-4 space-y-3 max-h-[calc(100vh-140px)] lg:sticky lg:top-20 overflow-y-auto pr-1">
              {groupedByDomain.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center bg-white dark:bg-slate-900">
                  <BookOpen className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Không tìm thấy bài học phù hợp
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    Thử bỏ bớt bộ lọc phân tầng hoặc đổi từ khóa tìm kiếm.
                  </p>
                </div>
              ) : (
                groupedByDomain.map(({ domain, lessons: domainLessons }) => (
                  <div
                    key={domain.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-2xs"
                  >
                    <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-800 dark:text-slate-100 leading-snug">
                          {domain.name}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border shrink-0 ${domain.accentClass}`}
                        >
                          {domainLessons.length} bài
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {domain.subtitle}
                      </p>
                    </div>

                    <div className="p-2 space-y-1">
                      {domainLessons.map((lesson) => {
                        const isSelected = activeLesson?.id === lesson.id;
                        const isBookmarked = bookmarkedIds.includes(lesson.id);
                        const isDone = completedIds.includes(lesson.id);
                        const lvlMeta = KNOWLEDGE_LEVEL_META[lesson.level ?? 'thpt'];
                        return (
                          <button
                            key={lesson.id}
                            type="button"
                            onClick={() => setSelectedLessonId(lesson.id)}
                            className={`w-full text-left px-3 py-2.5 rounded-xl flex items-start justify-between gap-2 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 ring-1 ring-indigo-500/30'
                                : 'hover:bg-slate-50 dark:hover:bg-slate-800/70 text-slate-800 dark:text-slate-200'
                            }`}
                          >
                            <div className="min-w-0 flex-1">
                              <div className="text-xs sm:text-sm font-semibold leading-snug line-clamp-2">
                                {lesson.title}
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[10px]">
                                <span
                                  className={`px-1.5 py-0.5 rounded border font-bold ${lvlMeta.badgeClass}`}
                                >
                                  {lvlMeta.shortLabel}
                                </span>
                                <span className="text-slate-500 dark:text-slate-400">
                                  {lesson.formulas.length} công thức
                                </span>
                                {isDone && (
                                  <span className="inline-flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 font-semibold">
                                    <CheckCircle2 className="w-3 h-3" /> Đã học
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 shrink-0 pt-0.5">
                              {isBookmarked && (
                                <Bookmark className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              )}
                              <ChevronRight className="w-4 h-4 opacity-50" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </aside>

            {/* Right Content: Academic Article Detail */}
            <section className="lg:col-span-8">
              {activeLesson ? (
                <article className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
                  {/* Lesson Banner Header */}
                  <div className="p-5 sm:p-6 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-50/70 via-white to-sky-50/50 dark:from-indigo-950/30 dark:via-slate-900 dark:to-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {activeLesson.domainId && PHYSICS_DOMAIN_MAP[activeLesson.domainId] && (
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                              PHYSICS_DOMAIN_MAP[activeLesson.domainId].accentClass
                            }`}
                          >
                            {PHYSICS_DOMAIN_MAP[activeLesson.domainId].shortName}
                          </span>
                        )}
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                            KNOWLEDGE_LEVEL_META[activeLesson.level ?? 'thpt'].badgeClass
                          }`}
                        >
                          {KNOWLEDGE_LEVEL_META[activeLesson.level ?? 'thpt'].label}
                        </span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                            GRADE_BADGE_STYLES[activeLesson.grade]
                          }`}
                        >
                          Vật lí {activeLesson.grade}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onToggleCompleted(activeLesson.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            completedIds.includes(activeLesson.id)
                              ? 'bg-emerald-600 text-white border-emerald-600'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {completedIds.includes(activeLesson.id) ? 'Đã hoàn thành' : 'Đánh dấu đã học'}
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleBookmark(activeLesson.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            bookmarkedIds.includes(activeLesson.id)
                              ? 'bg-amber-500 text-white border-amber-500'
                              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:border-amber-400'
                          }`}
                        >
                          <Bookmark
                            className={`w-3.5 h-3.5 ${
                              bookmarkedIds.includes(activeLesson.id) ? 'fill-current' : ''
                            }`}
                          />
                          {bookmarkedIds.includes(activeLesson.id) ? 'Đã lưu' : 'Lưu bài'}
                        </button>

                        {onOpenLab &&
                          (() => {
                            const recLab = getRecommendedLabForLesson(activeLesson);
                            if (!recLab) return null;
                            return (
                              <button
                                type="button"
                                onClick={() => onOpenLab(recLab.labId)}
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white transition-all cursor-pointer"
                                title={recLab.label}
                              >
                                <FlaskConical className="w-3.5 h-3.5" />
                                Mở thí nghiệm minh họa
                              </button>
                            );
                          })()}

                        {onGoToExams && (
                          <button
                            type="button"
                            onClick={onGoToExams}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white transition-all cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            Bài tập thực hành
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="mt-2.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {activeLesson.chapterTitle}
                    </div>
                    <h2 className="mt-1 text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                      {activeLesson.title}
                    </h2>
                    <p className="mt-2.5 text-sm sm:text-[15px] leading-relaxed text-slate-700 dark:text-slate-300">
                      <MathRenderer text={activeLesson.summary} />
                    </p>
                  </div>

                  <div className="p-5 sm:p-6 space-y-7">
                    {/* 1. Bản chất vật lí & Kiến thức trọng tâm */}
                    <div>
                      <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-3">
                        <Sparkles className="w-4 h-4 text-indigo-500" />
                        Tóm tắt bản chất vật lí &amp; Lý thuyết trọng tâm
                      </h3>
                      <ul className="space-y-2">
                        {activeLesson.keyPoints.map((pt, i) => (
                          <li
                            key={i}
                            className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 rounded-xl px-3.5 py-2.5 border border-slate-100 dark:border-slate-800"
                          >
                            <span className="mt-0.5 w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold flex items-center justify-center shrink-0">
                              {i + 1}
                            </span>
                            <span>
                              <MathRenderer text={pt} />
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* 2. Bảng công thức chuẩn LaTeX & đơn vị SI */}
                    <div>
                      <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-3">
                        <BookOpen className="w-4 h-4 text-sky-500" />
                        Hệ thống công thức tổng quát &amp; Hệ quả chuẩn SI
                      </h3>
                      <div className="space-y-4">
                        {activeLesson.formulas.map((formula) => (
                          <div
                            key={formula.id}
                            className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden"
                          >
                            <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                                <MathRenderer text={formula.name} />
                              </span>
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => handleCopyLatex(formula.id, formula.latex)}
                                  title="Sao chép mã LaTeX để dán vào đề thi hoặc bài tự luận"
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
                                >
                                  {copiedFormulaId === formula.id ? (
                                    <>
                                      <Check className="w-3 h-3 text-emerald-500" /> Đã chép LaTeX
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="w-3 h-3" /> Chép LaTeX
                                    </>
                                  )}
                                </button>
                                <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                                  SI
                                </span>
                              </div>
                            </div>
                            <div className="p-4 bg-white dark:bg-slate-900">
                              <div className="rounded-xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 px-3 sm:px-4 py-3 text-center text-slate-900 dark:text-white">
                                <MathRenderer latex={formula.latex} block />
                              </div>
                              {formula.note && (
                                <p className="mt-2.5 text-xs text-indigo-700 dark:text-indigo-300 italic">
                                  * <MathRenderer text={formula.note} />
                                </p>
                              )}

                              {/* Các dạng hệ quả */}
                              {formula.corollaries && formula.corollaries.length > 0 && (
                                <div className="mt-3.5 space-y-2">
                                  <div className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                    Các dạng hệ quả &amp; Trường hợp đặc biệt
                                  </div>
                                  <div className="grid grid-cols-1 gap-2">
                                    {formula.corollaries.map((cor, cIdx) => {
                                      const corCopyKey = `${formula.id}-cor-${cIdx}`;
                                      return (
                                        <div
                                          key={cIdx}
                                          className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 px-3 py-2.5 space-y-1.5"
                                        >
                                          <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                              <MathRenderer text={cor.label} />
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() => handleCopyLatex(corCopyKey, cor.latex)}
                                              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 text-[10px] font-semibold text-slate-500 dark:text-slate-400 cursor-pointer shrink-0"
                                            >
                                              {copiedFormulaId === corCopyKey ? (
                                                <>
                                                  <Check className="w-2.5 h-2.5 text-emerald-500" /> Đã chép
                                                </>
                                              ) : (
                                                <>
                                                  <Copy className="w-2.5 h-2.5" /> LaTeX
                                                </>
                                              )}
                                            </button>
                                          </div>
                                          <div className="text-slate-900 dark:text-white overflow-x-auto">
                                            <MathRenderer latex={cor.latex} block />
                                          </div>
                                          {cor.note && (
                                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                              <MathRenderer text={cor.note} />
                                            </p>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              {/* Variables Table */}
                              <div className="mt-3 overflow-x-auto">
                                <table className="w-full text-xs sm:text-sm border-collapse">
                                  <thead>
                                    <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-slate-500 dark:text-slate-400">
                                      <th className="py-1.5 pr-3 font-semibold">Kí hiệu</th>
                                      <th className="py-1.5 pr-3 font-semibold">Ý nghĩa đại lượng</th>
                                      <th className="py-1.5 font-semibold text-right">Đơn vị SI</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                                    {formula.variables.map((v, idx) => (
                                      <tr key={idx}>
                                        <td className="py-2 pr-3 font-semibold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                                          <MathRenderer latex={v.symbol} />
                                        </td>
                                        <td className="py-2 pr-3 text-slate-700 dark:text-slate-300">
                                          <MathRenderer text={v.meaning} />
                                        </td>
                                        <td className="py-2 text-right font-mono text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                                          <MathRenderer text={v.unit} />
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>

                              {/* Điều kiện áp dụng riêng của công thức */}
                              {formula.applicableCondition && (
                                <div className="mt-3 rounded-xl border border-sky-200/80 dark:border-sky-500/25 bg-sky-50/70 dark:bg-sky-500/10 px-3 py-2 text-xs text-sky-900 dark:text-sky-200 leading-relaxed flex items-start gap-2">
                                  <ShieldCheck className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400 shrink-0 mt-0.5" />
                                  <span>
                                    <strong className="font-bold">Điều kiện áp dụng: </strong>
                                    <MathRenderer text={formula.applicableCondition} />
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* 2B. Trình dẫn xuất công thức từng bước (Step-by-step Derivation) */}
                    {(() => {
                      const derivations = getDerivationsForLesson(activeLesson);
                      if (derivations.length === 0) return null;
                      return (
                        <div className="space-y-2.5">
                          {derivations.map((deriv) => {
                            const isOpen = Boolean(openDerivations[deriv.id]);
                            return (
                              <div
                                key={deriv.id}
                                className="rounded-2xl border border-violet-200 dark:border-violet-500/30 bg-violet-50/50 dark:bg-violet-950/20 overflow-hidden"
                              >
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenDerivations((prev) => ({
                                      ...prev,
                                      [deriv.id]: !prev[deriv.id],
                                    }))
                                  }
                                  className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left hover:bg-violet-100/50 dark:hover:bg-violet-500/10 transition-colors cursor-pointer"
                                >
                                  <div className="flex items-center gap-2 text-xs sm:text-sm font-extrabold text-violet-900 dark:text-violet-200">
                                    <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400 shrink-0" />
                                    Xem chứng minh công thức: {deriv.title}
                                  </div>
                                  {isOpen ? (
                                    <ChevronUp className="w-4 h-4 text-violet-600 shrink-0" />
                                  ) : (
                                    <ChevronDown className="w-4 h-4 text-violet-600 shrink-0" />
                                  )}
                                </button>

                                {isOpen && (
                                  <div className="px-4 pb-4 space-y-3 border-t border-violet-200/70 dark:border-violet-500/20 pt-3 text-xs sm:text-sm">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                      <div className="rounded-xl bg-white/90 dark:bg-slate-900/80 border border-violet-200/70 dark:border-violet-500/20 p-2.5">
                                        <span className="font-extrabold text-violet-700 dark:text-violet-300">
                                          Định luật xuất phát:{' '}
                                        </span>
                                        <MathRenderer text={deriv.startingLaw} />
                                      </div>
                                      <div className="rounded-xl bg-white/90 dark:bg-slate-900/80 border border-amber-200/70 dark:border-amber-500/20 p-2.5">
                                        <span className="font-extrabold text-amber-700 dark:text-amber-300">
                                          Điều kiện gần đúng:{' '}
                                        </span>
                                        <MathRenderer text={deriv.approximations} />
                                      </div>
                                    </div>

                                    <div className="space-y-2.5">
                                      {deriv.steps.map((step, sIdx) => (
                                        <div
                                          key={sIdx}
                                          className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 space-y-1.5"
                                        >
                                          <div className="text-xs font-extrabold text-indigo-700 dark:text-indigo-300">
                                            {step.title}
                                          </div>
                                          <div className="text-xs text-slate-700 dark:text-slate-300">
                                            <MathRenderer text={step.explanation} />
                                          </div>
                                          <div className="overflow-x-auto pt-1">
                                            <MathRenderer latex={step.latex} block />
                                          </div>
                                        </div>
                                      ))}
                                    </div>

                                    <div className="rounded-xl bg-emerald-50/80 dark:bg-emerald-500/10 border border-emerald-300 dark:border-emerald-500/30 p-3 space-y-1">
                                      <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                                        Kết luận:
                                      </div>
                                      <div className="overflow-x-auto">
                                        <MathRenderer latex={deriv.conclusionLatex} block />
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })()}

                    {/* 3. Điều kiện áp dụng & Giới hạn mô hình */}
                    {activeLesson.applicableConditions &&
                      activeLesson.applicableConditions.length > 0 && (
                        <div className="rounded-2xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/70 dark:bg-sky-500/10 p-4 sm:p-5">
                          <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-sky-900 dark:text-sky-300 mb-2.5">
                            <ShieldCheck className="w-4 h-4 shrink-0" />
                            Điều kiện áp dụng &amp; Giới hạn mô hình vật lí
                          </h3>
                          <ul className="space-y-2 list-disc list-inside text-sm text-sky-950/90 dark:text-sky-100/90 leading-relaxed">
                            {activeLesson.applicableConditions.map((cond, idx) => (
                              <li key={idx}>
                                <MathRenderer text={cond} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                    {/* 4. Lưu ý tránh sai sót */}
                    <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50/70 dark:bg-amber-500/10 p-4 sm:p-5">
                      <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold text-amber-900 dark:text-amber-300 mb-2.5">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        Lưu ý tránh sai sót thường gặp
                      </h3>
                      <ul className="space-y-2 list-disc list-inside text-sm text-amber-950/90 dark:text-amber-200/90 leading-relaxed">
                        {activeLesson.pitfalls.map((pitfall, idx) => (
                          <li key={idx}>
                            <MathRenderer text={pitfall} />
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* 5. Ví dụ minh họa */}
                    <div>
                      <h3 className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white mb-3">
                        <Lightbulb className="w-4 h-4 text-emerald-500" />
                        Ví dụ minh họa có lời giải chi tiết
                      </h3>
                      <div className="space-y-3">
                        {activeLesson.examples.map((ex) => {
                          const isOpen = openSolutions[ex.id] ?? true;
                          return (
                            <div
                              key={ex.id}
                              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 p-4 sm:p-5"
                            >
                              <div className="font-bold text-sm text-indigo-700 dark:text-indigo-300 mb-1.5">
                                <MathRenderer text={ex.title} />
                              </div>
                              <p className="text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                                <MathRenderer text={ex.problem} />
                              </p>
                              <div className="mt-3 flex items-center justify-between gap-2">
                                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                                  Đáp số: <MathRenderer text={ex.answer} />
                                </span>
                                <button
                                  type="button"
                                  onClick={() => toggleExampleSolution(ex.id)}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                                >
                                  {isOpen ? (
                                    <>
                                      Ẩn lời giải <ChevronUp className="w-3.5 h-3.5" />
                                    </>
                                  ) : (
                                    <>
                                      Xem lời giải chi tiết <ChevronDown className="w-3.5 h-3.5" />
                                    </>
                                  )}
                                </button>
                              </div>
                              {isOpen && (
                                <div className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                                  <MathRenderer text={ex.solution} />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* 6. AI Biên soạn mở rộng (Chứng minh / IPhO / Đại học — cache localStorage) */}
                    <div className="rounded-2xl border border-violet-200 dark:border-violet-500/30 bg-gradient-to-br from-violet-50/70 via-white to-indigo-50/50 dark:from-violet-950/25 dark:via-slate-900 dark:to-indigo-950/20 p-4 sm:p-5 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-violet-900 dark:text-violet-200">
                            <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-400" />
                            AI Biên soạn mở rộng (Lưu cache tự động)
                          </h3>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            Gọi Gemini AI chứng minh công thức từ nguyên lí đầu tiên hoặc mở rộng trình độ IPhO / Đại học.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={onOpenAiSettings}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          {geminiConfig.apiKey ? geminiConfig.model : 'Cài đặt API Key'}
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {EXPANSION_MODES.map((m) => {
                          const hasCache = Boolean(
                            aiLessonExpansionCache.get(activeLesson.id, m.id),
                          );
                          const active = aiExpandMode === m.id;
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => setAiExpandMode(m.id)}
                              className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                                active
                                  ? 'border-violet-600 bg-violet-100/70 dark:bg-violet-500/20 ring-1 ring-violet-500/30'
                                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-violet-400'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-bold text-slate-900 dark:text-white">
                                  {m.label}
                                </span>
                                {hasCache && (
                                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">
                                    Đã lưu
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{m.desc}</div>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={aiExpandLoading}
                          onClick={() => void handleRunAiExpansion(Boolean(cachedExpansion))}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white text-xs sm:text-sm font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                        >
                          {aiExpandLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Gemini AI đang biên soạn học thuật...
                            </>
                          ) : cachedExpansion ? (
                            <>
                              <RefreshCw className="w-4 h-4" />
                              Biên soạn lại bằng AI
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-4 h-4" />
                              AI Biên soạn mở rộng ngay
                            </>
                          )}
                        </button>

                        {cachedExpansion && !aiExpandLoading && (
                          <button
                            type="button"
                            onClick={() => {
                              aiLessonExpansionCache.remove(activeLesson.id, aiExpandMode);
                              setCachedExpansion(null);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-rose-400 hover:text-rose-600 dark:hover:text-rose-400 text-slate-600 dark:text-slate-300 text-xs font-semibold cursor-pointer"
                            title="Xóa bản biên soạn đã lưu trong trình duyệt"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Xóa cache
                          </button>
                        )}

                        {!geminiConfig.apiKey && (
                          <button
                            type="button"
                            onClick={onOpenAiSettings}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs font-bold cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                            Nhập Gemini API Key
                          </button>
                        )}
                      </div>

                      {aiExpandError && (
                        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
                          {aiExpandError}
                        </div>
                      )}

                      {aiExpandFallbackNotice && (
                        <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300">
                          {aiExpandFallbackNotice}
                        </div>
                      )}

                      {cachedExpansion && (
                        <div className="rounded-xl border border-violet-200/80 dark:border-violet-800/70 bg-white dark:bg-slate-900 p-4 space-y-2.5">
                          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                            <span className="font-bold text-violet-700 dark:text-violet-300">
                              Bản biên soạn đã lưu cache cục bộ · Model:{' '}
                              <span className="font-mono">{cachedExpansion.modelUsed}</span>
                            </span>
                            <span>
                              {new Date(cachedExpansion.createdAt).toLocaleString('vi-VN')}
                            </span>
                          </div>
                          <div className="text-sm text-slate-800 dark:text-slate-100 leading-relaxed">
                            <MathRenderer text={cachedExpansion.content} />
                          </div>
                        </div>
                      )}
                    </div>

                    {/* 7. Liên kết sang bài tập thực hành */}
                    {onGoToExams && (
                      <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-950/25 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="text-sm font-extrabold text-indigo-950 dark:text-indigo-200">
                            Củng cố kiến thức bằng bài tập thực hành
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                            {activeLesson.relatedTopic
                              ? `Chuyên đề liên kết: ${activeLesson.relatedTopic} (Vật lí ${activeLesson.grade}) — luyện tập trắc nghiệm, đúng/sai, trả lời ngắn và tự luận.`
                              : 'Chuyển sang phòng luyện đề để áp dụng ngay hệ thống công thức vừa học.'}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={onGoToExams}
                          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold shadow-xs shrink-0 cursor-pointer"
                        >
                          <Play className="w-4 h-4 fill-current" />
                          Làm bài tập thực hành
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              ) : (
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 p-10 text-center text-slate-500">
                  Chọn một bài học trong 12 Đại chuyên ngành ở bên trái để xem chi tiết.
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
};
