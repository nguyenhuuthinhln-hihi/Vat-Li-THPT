import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  Compass,
  Lock,
  Sparkles,
  Target,
} from 'lucide-react';
import type {
  Lesson,
  PhysicsDomainId,
  PhysicsProblem,
  ProblemSubmission,
} from '../types';
import { PHYSICS_DOMAIN_MAP } from '../data/physicsDomains';

interface SkillTreePanelProps {
  lessons: Lesson[];
  completedLessonIds: string[];
  problems: PhysicsProblem[];
  problemSubmissions: ProblemSubmission[];
  currentUserId: string;
  onOpenDomainLessons: (domainId: PhysicsDomainId) => void;
  onGoToProblemset: () => void;
}

interface SkillNodeSpec {
  id: PhysicsDomainId;
  tier: 1 | 2 | 3 | 4;
  col: number; // 0..3
  label: string;
  subtitle: string;
  prereqs: PhysicsDomainId[];
}

const SKILL_TREE_NODES: SkillNodeSpec[] = [
  // Tier 1: Nền tảng
  {
    id: 'classical-mechanics',
    tier: 1,
    col: 0,
    label: 'Cơ học Cổ điển & Giải tích',
    subtitle: 'Động học → Newton → Bảo toàn → Lagrange',
    prereqs: [],
  },
  {
    id: 'experimental-physics',
    tier: 1,
    col: 2,
    label: 'Thực nghiệm & Xử lí Sai số',
    subtitle: 'Sai số, Truyền sai số, Thứ nguyên SI',
    prereqs: [],
  },
  // Tier 2: Cổ điển mở rộng
  {
    id: 'oscillations-waves',
    tier: 2,
    col: 0,
    label: 'Dao động, Sóng & Âm học',
    subtitle: 'Điều hòa, Giao thoa, Sóng dừng, Doppler',
    prereqs: ['classical-mechanics'],
  },
  {
    id: 'thermodynamics-statmech',
    tier: 2,
    col: 1,
    label: 'Nhiệt động & Thống kê',
    subtitle: 'Khí lí tưởng, Carnot, Entropy, Boltzmann',
    prereqs: ['classical-mechanics'],
  },
  {
    id: 'electromagnetism',
    tier: 2,
    col: 2,
    label: 'Điện từ học & Maxwell',
    subtitle: 'Tĩnh điện, Mạch DC/AC, Lorentz, Maxwell',
    prereqs: ['classical-mechanics'],
  },
  {
    id: 'optics-photonics',
    tier: 2,
    col: 3,
    label: 'Quang học & Quang tử',
    subtitle: 'Quang hình, Khe Young, Nhiễu xạ, Laser',
    prereqs: ['oscillations-waves', 'electromagnetism'],
  },
  // Tier 3: Vật lí Hiện đại cốt lõi
  {
    id: 'relativity',
    tier: 3,
    col: 0,
    label: 'Thuyết Tương đối Hẹp & Rộng',
    subtitle: 'Lorentz, E²=(pc)²+(m₀c²)², Einstein',
    prereqs: ['classical-mechanics', 'electromagnetism'],
  },
  {
    id: 'quantum-mechanics',
    tier: 3,
    col: 2,
    label: 'Cơ học Lượng tử',
    subtitle: 'de Broglie, Schrödinger, Heisenberg, Spin',
    prereqs: ['oscillations-waves', 'optics-photonics'],
  },
  // Tier 4: Chuyên ngành Mũi nhọn
  {
    id: 'atomic-molecular',
    tier: 4,
    col: 0,
    label: 'Nguyên tử & Quang phổ',
    subtitle: 'Bohr–Rydberg, Moseley, Spin–Quỹ đạo',
    prereqs: ['quantum-mechanics'],
  },
  {
    id: 'condensed-matter',
    tier: 4,
    col: 1,
    label: 'Vật chất Ngưng tụ & Chất rắn',
    subtitle: 'Bragg, Bloch, Bán dẫn, Siêu dẫn BCS',
    prereqs: ['quantum-mechanics', 'thermodynamics-statmech'],
  },
  {
    id: 'nuclear-particle',
    tier: 4,
    col: 2,
    label: 'Hạt nhân & Hạt cơ bản',
    subtitle: 'Phóng xạ, Phản ứng hạt nhân, Higgs',
    prereqs: ['quantum-mechanics', 'relativity'],
  },
  {
    id: 'astrophysics-cosmology',
    tier: 4,
    col: 3,
    label: 'Thiên văn & Vũ trụ học',
    subtitle: 'Tiến hóa sao, Lỗ đen, Friedmann, CMB',
    prereqs: ['relativity', 'nuclear-particle'],
  },
];

const TIER_TITLES: Record<1 | 2 | 3 | 4, string> = {
  1: 'Tầng 1 · Nền tảng Cổ điển & Thực nghiệm',
  2: 'Tầng 2 · Trụ cột Vật lí Phổ thông & IPhO',
  3: 'Tầng 3 · Cách mạng Vật lí Thế kỷ XX',
  4: 'Tầng 4 · Chuyên ngành Hiện đại & Mũi nhọn',
};

export const SkillTreePanel: React.FC<SkillTreePanelProps> = ({
  lessons,
  completedLessonIds,
  problems,
  problemSubmissions,
  currentUserId,
  onOpenDomainLessons,
  onGoToProblemset,
}) => {
  const [selectedId, setSelectedId] = useState<PhysicsDomainId>('classical-mechanics');

  const nodeStats = useMemo(() => {
    const completedSet = new Set(completedLessonIds);
    const myAcProblemIds = new Set(
      problemSubmissions
        .filter((s) => s.studentId === currentUserId && s.verdict === 'AC')
        .map((s) => s.problemId),
    );

    const map = new Map<
      PhysicsDomainId,
      {
        totalLessons: number;
        doneLessons: number;
        totalProblems: number;
        acProblems: number;
        mastery: number;
        status: 'locked' | 'learning' | 'mastered';
      }
    >();

    // First pass: raw mastery per domain
    for (const node of SKILL_TREE_NODES) {
      const domainLessons = lessons.filter((l) => (l.domainId ?? 'classical-mechanics') === node.id);
      const doneLessons = domainLessons.filter((l) => completedSet.has(l.id)).length;
      const domainProblems = problems.filter((p) => p.domainId === node.id);
      const acProblems = domainProblems.filter((p) => myAcProblemIds.has(p.id)).length;

      const lessonPct = domainLessons.length > 0 ? doneLessons / domainLessons.length : 0;
      const probPct = domainProblems.length > 0 ? acProblems / domainProblems.length : lessonPct;
      const mastery =
        domainProblems.length > 0
          ? Math.round((lessonPct * 0.5 + probPct * 0.5) * 100)
          : Math.round(lessonPct * 100);

      map.set(node.id, {
        totalLessons: domainLessons.length,
        doneLessons,
        totalProblems: domainProblems.length,
        acProblems,
        mastery,
        status: mastery >= 75 ? 'mastered' : 'learning',
      });
    }

    // Second pass: determine 'locked' vs 'learning' vs 'mastered' from prerequisites
    for (const node of SKILL_TREE_NODES) {
      const cur = map.get(node.id)!;
      if (cur.mastery >= 75) {
        cur.status = 'mastered';
      } else if (cur.mastery > 0 || node.prereqs.length === 0) {
        cur.status = 'learning';
      } else {
        const prereqReady = node.prereqs.some((pid) => (map.get(pid)?.mastery ?? 0) >= 20);
        cur.status = prereqReady ? 'learning' : 'locked';
      }
    }

    return map;
  }, [lessons, completedLessonIds, problems, problemSubmissions, currentUserId]);

  // Next-step recommendation: weakest unlocked ('learning') node
  const recommendedNext = useMemo(() => {
    const candidates = SKILL_TREE_NODES.map((n) => ({
      node: n,
      stat: nodeStats.get(n.id)!,
    }))
      .filter((x) => x.stat.status !== 'mastered')
      .sort((a, b) => {
        // Prefer unlocked ('learning') first, then lowest mastery, then lower tier
        const lockScoreA = a.stat.status === 'learning' ? 0 : 1;
        const lockScoreB = b.stat.status === 'learning' ? 0 : 1;
        if (lockScoreA !== lockScoreB) return lockScoreA - lockScoreB;
        if (a.stat.mastery !== b.stat.mastery) return a.stat.mastery - b.stat.mastery;
        return a.node.tier - b.node.tier;
      });
    return candidates[0] ?? null;
  }, [nodeStats]);

  // 6-axis Radar Chart pillars
  const radarAxes = useMemo(() => {
    const avgOf = (ids: PhysicsDomainId[]) => {
      const vals = ids.map((id) => nodeStats.get(id)?.mastery ?? 0);
      return Math.round(vals.reduce((s, v) => s + v, 0) / Math.max(1, vals.length));
    };
    return [
      { label: 'Cơ học', value: avgOf(['classical-mechanics']), domainId: 'classical-mechanics' as PhysicsDomainId },
      { label: 'Sóng & Quang', value: avgOf(['oscillations-waves', 'optics-photonics']), domainId: 'oscillations-waves' as PhysicsDomainId },
      { label: 'Nhiệt & TK', value: avgOf(['thermodynamics-statmech']), domainId: 'thermodynamics-statmech' as PhysicsDomainId },
      { label: 'Điện & Từ', value: avgOf(['electromagnetism']), domainId: 'electromagnetism' as PhysicsDomainId },
      { label: 'Hiện đại', value: avgOf(['relativity', 'quantum-mechanics', 'nuclear-particle']), domainId: 'quantum-mechanics' as PhysicsDomainId },
      { label: 'Thực nghiệm', value: avgOf(['experimental-physics', 'condensed-matter', 'astrophysics-cosmology']), domainId: 'experimental-physics' as PhysicsDomainId },
    ];
  }, [nodeStats]);

  const overallMastery = useMemo(() => {
    const vals = Array.from(nodeStats.values()).map((s) => s.mastery);
    return Math.round(vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length));
  }, [nodeStats]);

  const selectedNode = SKILL_TREE_NODES.find((n) => n.id === selectedId) ?? SKILL_TREE_NODES[0];
  const selectedStat = nodeStats.get(selectedNode.id)!;
  const selectedDomainInfo = PHYSICS_DOMAIN_MAP[selectedNode.id];

  // Radar SVG geometry
  const radarCx = 135;
  const radarCy = 128;
  const radarR = 88;
  const radarPolygonPoints = radarAxes
    .map((ax, i) => {
      const ang = -Math.PI / 2 + (i * 2 * Math.PI) / radarAxes.length;
      const r = (Math.max(8, ax.value) / 100) * radarR;
      return `${(radarCx + Math.cos(ang) * r).toFixed(1)},${(radarCy + Math.sin(ang) * r).toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-5">
      {/* Top Banner: Next-Step Recommendation + Radar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Next Step Recommendation Card */}
        <div className="lg:col-span-7 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-gradient-to-br from-indigo-50 via-white to-sky-50 dark:from-indigo-950/40 dark:via-slate-900 dark:to-slate-900 p-5 flex flex-col justify-between gap-4 shadow-xs">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-600/10 text-indigo-700 dark:text-indigo-300 text-[11px] font-bold">
              <Compass className="w-3.5 h-3.5" />
              Lộ trình học tập thích ứng · Độ thành thạo toàn cầu: {overallMastery}%
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-500 shrink-0" />
              Gợi ý bước tiếp theo cho bạn
            </h2>

            {recommendedNext ? (
              <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-500/30 bg-white/90 dark:bg-slate-900/90 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm sm:text-base font-extrabold text-indigo-700 dark:text-indigo-300">
                    {recommendedNext.node.label}
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                    Hiện đạt {recommendedNext.stat.mastery}%
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Đây là chuyên đề đang yếu nhất trên biểu đồ Radar mà bạn đã mở khóa ({recommendedNext.stat.doneLessons}/{recommendedNext.stat.totalLessons} bài học đã hoàn thành, {recommendedNext.stat.acProblems}/{recommendedNext.stat.totalProblems} bài Problemset AC). Hoàn thiện nút này sẽ giúp mở rộng mạnh các nhánh Vật lí hiện đại phía sau!
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenDomainLessons(recommendedNext.node.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Học ngay chuyên đề này
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={onGoToProblemset}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    Luyện Problemset
                  </button>
                </div>
              </div>
            ) : (
              <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 p-4 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                🎉 Xuất sắc! Bạn đã đạt trạng thái Thành thạo trên toàn bộ 12 đại chuyên ngành Vật lí!
              </div>
            )}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-slate-300 dark:bg-slate-700" /> Chưa mở
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-indigo-500" /> Đang học (1–74%)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500" /> Thành thạo (≥ 75%)
            </span>
          </div>
        </div>

        {/* Radar Chart Card */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 flex flex-col items-center justify-center shadow-xs">
          <div className="text-xs font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 self-start mb-1">
            <Target className="w-4 h-4 text-indigo-500" />
            Biểu đồ Radar Năng lực Vật lí (6 Trụ cột)
          </div>
          <svg viewBox="0 0 270 250" className="w-full max-w-[270px] h-auto">
            {[0.25, 0.5, 0.75, 1].map((frac) => {
              const pts = radarAxes
                .map((_, i) => {
                  const ang = -Math.PI / 2 + (i * 2 * Math.PI) / radarAxes.length;
                  return `${(radarCx + Math.cos(ang) * radarR * frac).toFixed(1)},${(radarCy + Math.sin(ang) * radarR * frac).toFixed(1)}`;
                })
                .join(' ');
              return (
                <polygon
                  key={frac}
                  points={pts}
                  fill="none"
                  stroke="rgba(148,163,184,0.28)"
                  strokeWidth={1}
                />
              );
            })}
            {radarAxes.map((ax, i) => {
              const ang = -Math.PI / 2 + (i * 2 * Math.PI) / radarAxes.length;
              const ex = radarCx + Math.cos(ang) * radarR;
              const ey = radarCy + Math.sin(ang) * radarR;
              const lx = radarCx + Math.cos(ang) * (radarR + 22);
              const ly = radarCy + Math.sin(ang) * (radarR + 18);
              return (
                <g key={ax.label}>
                  <line x1={radarCx} y1={radarCy} x2={ex} y2={ey} stroke="rgba(148,163,184,0.28)" strokeWidth={1} />
                  <text
                    x={lx}
                    y={ly + 3}
                    textAnchor="middle"
                    fontSize={10}
                    fontWeight="bold"
                    fill="#64748b"
                  >
                    {ax.label} ({ax.value}%)
                  </text>
                </g>
              );
            })}
            <polygon
              points={radarPolygonPoints}
              fill="rgba(99,102,241,0.24)"
              stroke="#6366f1"
              strokeWidth={2.2}
            />
          </svg>
        </div>
      </div>

      {/* Interactive 4-Tier Skill Tree Graph */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-5 shadow-xs">
        {([1, 2, 3, 4] as const).map((tier) => {
          const tierNodes = SKILL_TREE_NODES.filter((n) => n.tier === tier);
          return (
            <div key={tier} className="space-y-2.5">
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {TIER_TITLES[tier]}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {tierNodes.map((node) => {
                  const st = nodeStats.get(node.id)!;
                  const isSelected = selectedId === node.id;
                  const stateCardCls =
                    st.status === 'mastered'
                      ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/10'
                      : st.status === 'learning'
                        ? 'border-indigo-300 dark:border-indigo-500/40 bg-indigo-50/40 dark:bg-indigo-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 opacity-80';

                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedId(node.id)}
                      className={`text-left p-3.5 rounded-2xl border transition-all cursor-pointer space-y-2 ${stateCardCls} ${
                        isSelected ? 'ring-2 ring-indigo-500 shadow-sm' : 'hover:border-indigo-400'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                            st.status === 'mastered'
                              ? 'bg-emerald-600 text-white'
                              : st.status === 'learning'
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          {st.status === 'mastered' ? (
                            <>
                              <Award className="w-3 h-3" /> Thành thạo
                            </>
                          ) : st.status === 'learning' ? (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Đang học
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" /> Chưa mở
                            </>
                          )}
                        </span>
                        <span className="font-mono text-xs font-extrabold text-slate-700 dark:text-slate-200">
                          {st.mastery}%
                        </span>
                      </div>

                      <div className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white leading-snug">
                        {node.label}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                        {node.subtitle}
                      </div>

                      {/* Progress bar */}
                      <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          style={{ width: `${st.mastery}%` }}
                          className={`h-full rounded-full transition-all ${
                            st.status === 'mastered' ? 'bg-emerald-500' : 'bg-indigo-500'
                          }`}
                        />
                      </div>

                      {node.prereqs.length > 0 && (
                        <div className="text-[10px] text-slate-400 truncate">
                          Tiên quyết:{' '}
                          {node.prereqs
                            .map((pid) => PHYSICS_DOMAIN_MAP[pid]?.shortName)
                            .join(' + ')}
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Node Detail Inspector */}
      <div className="rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="space-y-1">
          <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
            Chi tiết nút kỹ năng đang chọn
          </div>
          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
            {selectedDomainInfo?.name || selectedNode.label}
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Lý thuyết: <strong>{selectedStat.doneLessons}/{selectedStat.totalLessons}</strong> bài đã học · Problemset OJ:{' '}
            <strong>{selectedStat.acProblems}/{selectedStat.totalProblems}</strong> bài đạt AC · Thành thạo:{' '}
            <strong>{selectedStat.mastery}%</strong>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenDomainLessons(selectedNode.id)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
          >
            <BookOpen className="w-4 h-4" />
            Mở bài học chuyên đề
          </button>
          <button
            type="button"
            onClick={onGoToProblemset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-indigo-400 cursor-pointer"
          >
            <Code2 className="w-4 h-4" />
            Giải Problemset
          </button>
        </div>
      </div>
    </div>
  );
};
