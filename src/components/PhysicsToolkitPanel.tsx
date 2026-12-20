import React, { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Atom,
  Calculator,
  Check,
  Copy,
  FlaskConical,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import { PHYSICS_CONSTANTS, type PhysicsConstantItem } from '../data/constants';
import {
  COMMON_ISOTOPES,
  PERIODIC_ELEMENTS,
  type PeriodicElement,
} from '../data/nuclearData';
import { MathRenderer } from './MathRenderer';

type ToolkitTab = 'codata' | 'converter' | 'nuclear';

// ===================== UNIT CONVERTER DEFINITIONS =====================
type UnitGroupId = 'energy' | 'pressure' | 'length' | 'angle' | 'mass' | 'temperature';

interface LinearUnitDef {
  id: string;
  label: string;
  unitSymbol: string;
  toBase: number; // giá trị 1 đơn vị này tính theo đơn vị gốc SI
}

const UNIT_GROUPS: Record<
  Exclude<UnitGroupId, 'temperature'>,
  { name: string; baseSymbol: string; units: LinearUnitDef[] }
> = {
  energy: {
    name: 'Năng lượng & Công',
    baseSymbol: 'J',
    units: [
      { id: 'J', label: 'Jun (SI)', unitSymbol: 'J', toBase: 1 },
      { id: 'kJ', label: 'Kilôjun', unitSymbol: 'kJ', toBase: 1e3 },
      { id: 'eV', label: 'Electron-vôn', unitSymbol: 'eV', toBase: 1.602176634e-19 },
      { id: 'keV', label: 'Kilô electron-vôn', unitSymbol: 'keV', toBase: 1.602176634e-16 },
      { id: 'MeV', label: 'Mêga electron-vôn', unitSymbol: 'MeV', toBase: 1.602176634e-13 },
      { id: 'kWh', label: 'Kilôoát-giờ', unitSymbol: 'kWh', toBase: 3.6e6 },
      { id: 'cal', label: 'Calo nhiệt hóa', unitSymbol: 'cal', toBase: 4.184 },
      { id: 'erg', label: 'Erg (CGS)', unitSymbol: 'erg', toBase: 1e-7 },
    ],
  },
  pressure: {
    name: 'Áp suất',
    baseSymbol: 'Pa',
    units: [
      { id: 'Pa', label: 'Pascal (SI)', unitSymbol: 'Pa', toBase: 1 },
      { id: 'kPa', label: 'Kilôpascal', unitSymbol: 'kPa', toBase: 1e3 },
      { id: 'atm', label: 'Atmôtphe chuẩn', unitSymbol: 'atm', toBase: 101325 },
      { id: 'bar', label: 'Bar', unitSymbol: 'bar', toBase: 1e5 },
      { id: 'mmHg', label: 'Milimét thủy ngân (Torr)', unitSymbol: 'mmHg', toBase: 133.322368421 },
    ],
  },
  length: {
    name: 'Độ dài & Thiên văn',
    baseSymbol: 'm',
    units: [
      { id: 'm', label: 'Mét (SI)', unitSymbol: 'm', toBase: 1 },
      { id: 'km', label: 'Kilômét', unitSymbol: 'km', toBase: 1e3 },
      { id: 'nm', label: 'Nanômét', unitSymbol: 'nm', toBase: 1e-9 },
      { id: 'A', label: 'Angstrom (Å)', unitSymbol: 'Å', toBase: 1e-10 },
      { id: 'AU', label: 'Đơn vị thiên văn (AU)', unitSymbol: 'AU', toBase: 1.495978707e11 },
      { id: 'ly', label: 'Năm ánh sáng (ly)', unitSymbol: 'ly', toBase: 9.4607304725808e15 },
      { id: 'pc', label: 'Parsec (pc)', unitSymbol: 'pc', toBase: 3.085677581491367e16 },
    ],
  },
  angle: {
    name: 'Góc phẳng',
    baseSymbol: 'rad',
    units: [
      { id: 'rad', label: 'Radian (SI)', unitSymbol: 'rad', toBase: 1 },
      { id: 'deg', label: 'Độ (°)', unitSymbol: '°', toBase: Math.PI / 180 },
      { id: 'rev', label: 'Vòng quay (rev)', unitSymbol: 'vòng', toBase: 2 * Math.PI },
      { id: 'arcmin', label: "Phút cung (')", unitSymbol: "'", toBase: Math.PI / (180 * 60) },
      { id: 'arcsec', label: "Giây cung ('')", unitSymbol: "''", toBase: Math.PI / (180 * 3600) },
    ],
  },
  mass: {
    name: 'Khối lượng & Hạt nhân',
    baseSymbol: 'kg',
    units: [
      { id: 'kg', label: 'Kilôgam (SI)', unitSymbol: 'kg', toBase: 1 },
      { id: 'g', label: 'Gam', unitSymbol: 'g', toBase: 1e-3 },
      { id: 'u', label: 'Đơn vị nguyên tử (u / Da)', unitSymbol: 'u', toBase: 1.66053906892e-27 },
      { id: 'MeVc2', label: 'MeV/c²', unitSymbol: 'MeV/c²', toBase: 1.7826619216279e-30 },
    ],
  },
};

// ===================== SI DIMENSIONAL ANALYSIS CATALOG =====================
interface DimensionPreset {
  id: string;
  name: string;
  symbolLatex: string;
  siUnit: string;
  exponents: { M: number; L: number; T: number; I: number; Theta: number };
}

const DIMENSION_CATALOG: DimensionPreset[] = [
  { id: 'v', name: 'Vận tốc', symbolLatex: 'v', siUnit: 'm/s', exponents: { M: 0, L: 1, T: -1, I: 0, Theta: 0 } },
  { id: 'a', name: 'Gia tốc', symbolLatex: 'a', siUnit: 'm/s²', exponents: { M: 0, L: 1, T: -2, I: 0, Theta: 0 } },
  { id: 'F', name: 'Lực', symbolLatex: 'F', siUnit: 'N', exponents: { M: 1, L: 1, T: -2, I: 0, Theta: 0 } },
  { id: 'p_mom', name: 'Động lượng / Xung lượng', symbolLatex: 'p = mv', siUnit: 'kg·m/s', exponents: { M: 1, L: 1, T: -1, I: 0, Theta: 0 } },
  { id: 'E', name: 'Năng lượng / Công / Mômen lực', symbolLatex: 'E, A, M', siUnit: 'J', exponents: { M: 1, L: 2, T: -2, I: 0, Theta: 0 } },
  { id: 'P', name: 'Công suất', symbolLatex: '\\mathcal{P}', siUnit: 'W', exponents: { M: 1, L: 2, T: -3, I: 0, Theta: 0 } },
  { id: 'press', name: 'Áp suất / Ứng suất / Mật độ năng lượng', symbolLatex: 'p', siUnit: 'Pa', exponents: { M: 1, L: -1, T: -2, I: 0, Theta: 0 } },
  { id: 'h', name: 'Hằng số Planck / Mômen động lượng', symbolLatex: 'h, L', siUnit: 'J·s', exponents: { M: 1, L: 2, T: -1, I: 0, Theta: 0 } },
  { id: 'G', name: 'Hằng số hấp dẫn Newton', symbolLatex: 'G', siUnit: 'N·m²/kg²', exponents: { M: -1, L: 3, T: -2, I: 0, Theta: 0 } },
  { id: 'q', name: 'Điện tích', symbolLatex: 'q', siUnit: 'C', exponents: { M: 0, L: 0, T: 1, I: 1, Theta: 0 } },
  { id: 'U', name: 'Hiệu điện thế / Suất điện động', symbolLatex: 'U, \\mathcal{E}', siUnit: 'V', exponents: { M: 1, L: 2, T: -3, I: -1, Theta: 0 } },
  { id: 'R', name: 'Điện trở / Tổng trở', symbolLatex: 'R, Z', siUnit: 'Ω', exponents: { M: 1, L: 2, T: -3, I: -2, Theta: 0 } },
  { id: 'C', name: 'Điện dung', symbolLatex: 'C', siUnit: 'F', exponents: { M: -1, L: -2, T: 4, I: 2, Theta: 0 } },
  { id: 'L_ind', name: 'Độ tự cảm', symbolLatex: 'L', siUnit: 'H', exponents: { M: 1, L: 2, T: -2, I: -2, Theta: 0 } },
  { id: 'E_field', name: 'Cường độ điện trường', symbolLatex: 'E', siUnit: 'V/m', exponents: { M: 1, L: 1, T: -3, I: -1, Theta: 0 } },
  { id: 'B', name: 'Cảm ứng từ', symbolLatex: 'B', siUnit: 'T', exponents: { M: 1, L: 0, T: -2, I: -1, Theta: 0 } },
  { id: 'Phi', name: 'Từ thông', symbolLatex: '\\Phi', siUnit: 'Wb', exponents: { M: 1, L: 2, T: -2, I: -1, Theta: 0 } },
  { id: 'eps0', name: 'Hằng số điện chân không', symbolLatex: '\\varepsilon_0', siUnit: 'F/m', exponents: { M: -1, L: -3, T: 4, I: 2, Theta: 0 } },
  { id: 'mu0', name: 'Hằng số từ chân không', symbolLatex: '\\mu_0', siUnit: 'H/m', exponents: { M: 1, L: 1, T: -2, I: -2, Theta: 0 } },
  { id: 'kB', name: 'Hằng số Boltzmann / Entropy', symbolLatex: 'k_B, S', siUnit: 'J/K', exponents: { M: 1, L: 2, T: -2, I: 0, Theta: -1 } },
];

function formatPhysicsNumber(val: number): string {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e-4 && abs < 1e7) {
    return Number(val.toPrecision(7)).toString();
  }
  return val.toExponential(5);
}

function buildDimensionLatex(exp: { M: number; L: number; T: number; I: number; Theta: number }): {
  dimLatex: string;
  siBaseLatex: string;
} {
  const dimParts: string[] = [];
  const siParts: string[] = [];
  const entries: Array<[string, string, number]> = [
    ['M', '\\text{kg}', exp.M],
    ['L', '\\text{m}', exp.L],
    ['T', '\\text{s}', exp.T],
    ['I', '\\text{A}', exp.I],
    ['\\Theta', '\\text{K}', exp.Theta],
  ];
  for (const [d, u, p] of entries) {
    if (p !== 0) {
      dimParts.push(p === 1 ? d : `${d}^{${p}}`);
      siParts.push(p === 1 ? u : `${u}^{${p}}`);
    }
  }
  return {
    dimLatex: dimParts.length > 0 ? dimParts.join('\\cdot ') : '1 \\ (\\text{không thứ nguyên})',
    siBaseLatex: siParts.length > 0 ? siParts.join('\\cdot ') : '1',
  };
}

const ELEMENT_CAT_COLORS: Record<PeriodicElement['category'], string> = {
  nonmetal: 'bg-emerald-50 border-emerald-200 text-emerald-900 dark:bg-emerald-500/15 dark:border-emerald-500/30 dark:text-emerald-200',
  noble: 'bg-violet-50 border-violet-200 text-violet-900 dark:bg-violet-500/15 dark:border-violet-500/30 dark:text-violet-200',
  alkali: 'bg-rose-50 border-rose-200 text-rose-900 dark:bg-rose-500/15 dark:border-rose-500/30 dark:text-rose-200',
  alkaline: 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-500/15 dark:border-amber-500/30 dark:text-amber-200',
  metalloid: 'bg-teal-50 border-teal-200 text-teal-900 dark:bg-teal-500/15 dark:border-teal-500/30 dark:text-teal-200',
  metal: 'bg-sky-50 border-sky-200 text-sky-900 dark:bg-sky-500/15 dark:border-sky-500/30 dark:text-sky-200',
  halogen: 'bg-yellow-50 border-yellow-200 text-yellow-900 dark:bg-yellow-500/15 dark:border-yellow-500/30 dark:text-yellow-200',
  actinide: 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-900 dark:bg-fuchsia-500/15 dark:border-fuchsia-500/30 dark:text-fuchsia-200',
};

export const PhysicsToolkitPanel: React.FC = () => {
  const [activeTool, setActiveTool] = useState<ToolkitTab>('codata');

  // CODATA states
  const [constQuery, setConstQuery] = useState('');
  const [constCategory, setConstCategory] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Unit converter states
  const [unitGroup, setUnitGroup] = useState<UnitGroupId>('energy');
  const [inputVal, setInputVal] = useState('1');
  const [fromUnit, setFromUnit] = useState('eV');
  const [tempUnit, setTempUnit] = useState<'K' | 'C' | 'F'>('C');

  // Dimension checker states
  const [dimExp, setDimExp] = useState({ M: 1, L: 2, T: -2, I: 0, Theta: 0 });

  // Nuclear & Periodic states
  const [selectedElement, setSelectedElement] = useState<PeriodicElement>(PERIODIC_ELEMENTS[0]);
  const [isoQuery, setIsoQuery] = useState('');
  const [calcIsoId, setCalcIsoId] = useState('iso-he4');

  const handleCopy = (key: string, value: string) => {
    navigator.clipboard?.writeText(value);
    setCopiedId(key);
    setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1400);
  };

  const constCategories = useMemo(
    () => ['all', ...Array.from(new Set(PHYSICS_CONSTANTS.map((c) => c.category)))],
    [],
  );

  const filteredConstants = useMemo(() => {
    const q = constQuery.trim().toLowerCase();
    return PHYSICS_CONSTANTS.filter((c: PhysicsConstantItem) => {
      if (constCategory !== 'all' && c.category !== constCategory) return false;
      if (!q) return true;
      return `${c.name} ${c.symbolLatex} ${c.valueLatex} ${c.category} ${c.note || ''}`
        .toLowerCase()
        .includes(q);
    });
  }, [constQuery, constCategory]);

  const parsedInputNumber = useMemo(() => {
    const n = Number(inputVal.replace(',', '.').trim());
    return Number.isFinite(n) ? n : NaN;
  }, [inputVal]);

  const linearConversions = useMemo(() => {
    if (unitGroup === 'temperature' || !Number.isFinite(parsedInputNumber)) return [];
    const grp = UNIT_GROUPS[unitGroup];
    const sourceDef = grp.units.find((u) => u.id === fromUnit) || grp.units[0];
    const baseValue = parsedInputNumber * sourceDef.toBase;
    return grp.units.map((u) => ({
      ...u,
      converted: baseValue / u.toBase,
    }));
  }, [unitGroup, fromUnit, parsedInputNumber]);

  const tempConversions = useMemo(() => {
    if (!Number.isFinite(parsedInputNumber)) return null;
    const celsius =
      tempUnit === 'C'
        ? parsedInputNumber
        : tempUnit === 'K'
          ? parsedInputNumber - 273.15
          : ((parsedInputNumber - 32) * 5) / 9;
    return {
      K: celsius + 273.15,
      C: celsius,
      F: (celsius * 9) / 5 + 32,
    };
  }, [parsedInputNumber, tempUnit]);

  const matchedDimensions = useMemo(() => {
    return DIMENSION_CATALOG.filter(
      (d) =>
        d.exponents.M === dimExp.M &&
        d.exponents.L === dimExp.L &&
        d.exponents.T === dimExp.T &&
        d.exponents.I === dimExp.I &&
        d.exponents.Theta === dimExp.Theta,
    );
  }, [dimExp]);

  const dimLatexObj = useMemo(() => buildDimensionLatex(dimExp), [dimExp]);

  const filteredIsotopes = useMemo(() => {
    const q = isoQuery.trim().toLowerCase();
    if (!q) return COMMON_ISOTOPES;
    return COMMON_ISOTOPES.filter((iso) =>
      `${iso.name} ${iso.notationLatex} ${iso.z} ${iso.a} ${iso.halfLife} ${iso.examNote}`
        .toLowerCase()
        .includes(q),
    );
  }, [isoQuery]);

  // Máy tính độ hụt khối cho đồng vị được chọn
  const bindingEnergyCalc = useMemo(() => {
    const iso = COMMON_ISOTOPES.find((i) => i.id === calcIsoId) || COMMON_ISOTOPES[4];
    const MP_ATOMIC_H = 1.007825; // Dùng khối lượng nguyên tử H-1 để khớp khối lượng nguyên tử chuẩn AME
    const MN = 1.008665;
    const rawDeltaM = iso.a <= 1 ? 0 : iso.z * MP_ATOMIC_H + (iso.a - iso.z) * MN - iso.massU;
    const deltaM = Math.max(0, rawDeltaM);
    const eTotal = deltaM * 931.494;
    const ePerNu = iso.a > 0 ? eTotal / iso.a : 0;
    return { iso, deltaM, eTotal, ePerNu };
  }, [calcIsoId]);

  return (
    <div className="space-y-5">
      {/* Sub-tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {(
          [
            {
              id: 'codata',
              title: 'Hằng số CODATA 2022 / SI 2019',
              sub: `${PHYSICS_CONSTANTS.length} hằng số · Copy số & LaTeX`,
              icon: Sparkles,
            },
            {
              id: 'converter',
              title: 'Đổi đơn vị & Thứ nguyên SI',
              sub: 'J↔eV↔kWh, áp suất, AU/ly/pc & [M L T I Θ]',
              icon: ArrowLeftRight,
            },
            {
              id: 'nuclear',
              title: 'Bảng tuần hoàn & Dữ liệu Hạt nhân',
              sub: 'Z, A, khối lượng u, chu kì bán rã & độ hụt khối',
              icon: Atom,
            },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id)}
              className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                active
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400'
              }`}
            >
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {tab.title}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {tab.sub}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* ================= TAB 1: CODATA 2022 / SI 2019 ================= */}
      {activeTool === 'codata' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                  Bảng Hằng số Vật lí Chuẩn CODATA 2022 &amp; Hệ SI 2019
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Nhấn <strong>Copy số</strong> để dán vào máy tính/code hoặc <strong>Copy LaTeX</strong> để chèn vào đề thi &amp; báo cáo.
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={constQuery}
                  onChange={(e) => setConstQuery(e.target.value)}
                  placeholder="Tìm Planck, Boltzmann, c, G..."
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {constCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setConstCategory(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer transition-colors ${
                    constCategory === cat
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  {cat === 'all' ? `Tất cả (${PHYSICS_CONSTANTS.length})` : cat}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60 text-left text-slate-600 dark:text-slate-300">
                  <th className="py-3 px-4 font-bold">Kí hiệu</th>
                  <th className="py-3 px-4 font-bold">Tên hằng số &amp; Ghi chú</th>
                  <th className="py-3 px-4 font-bold">Giá trị CODATA 2022</th>
                  <th className="py-3 px-4 font-bold text-right">Sao chép nhanh</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredConstants.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-4 font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                      <MathRenderer latex={item.symbolLatex} />
                    </td>
                    <td className="py-3 px-4 text-slate-800 dark:text-slate-100">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold">{item.name}</span>
                        {item.isExactSi2019 && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-300">
                            Chính xác SI 2019
                          </span>
                        )}
                      </div>
                      {item.note && (
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <MathRenderer text={item.note} />
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-900 dark:text-white whitespace-nowrap">
                      <MathRenderer latex={item.valueLatex} />
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCopy(`${item.id}-num`, item.numericCopy)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 text-[11px] font-mono font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                          title={`Copy giá trị số: ${item.numericCopy}`}
                        >
                          {copiedId === `${item.id}-num` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" /> Số
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> Số
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(`${item.id}-tex`, item.latexCopy)}
                          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/70 dark:bg-indigo-500/10 hover:bg-indigo-100 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 cursor-pointer"
                          title={`Copy LaTeX: ${item.latexCopy}`}
                        >
                          {copiedId === `${item.id}-tex` ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-500" /> LaTeX
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" /> LaTeX
                            </>
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= TAB 2: UNIT CONVERTER & SI DIMENSIONAL ANALYSIS ================= */}
      {activeTool === 'converter' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Unit Converter */}
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <ArrowLeftRight className="w-4 h-4 text-indigo-500" />
                Bộ đổi đơn vị Vật lí chuẩn SI
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Hỗ trợ đầy đủ năng lượng (J, eV, MeV, kWh), áp suất, góc, khối lượng hạt nhân và khoảng cách thiên văn (AU, ly, pc).
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'energy', label: 'Năng lượng (J/eV/kWh)' },
                  { id: 'pressure', label: 'Áp suất (Pa/atm/mmHg)' },
                  { id: 'length', label: 'Độ dài & Thiên văn (AU/ly/pc)' },
                  { id: 'angle', label: 'Góc (rad/°/arcsec)' },
                  { id: 'mass', label: 'Khối lượng (kg/u/MeV/c²)' },
                  { id: 'temperature', label: 'Nhiệt độ (K/°C/°F)' },
                ] as Array<{ id: UnitGroupId; label: string }>
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => {
                    setUnitGroup(g.id);
                    if (g.id !== 'temperature') {
                      setFromUnit(UNIT_GROUPS[g.id].units[0].id);
                    }
                  }}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-colors ${
                    unitGroup === g.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
              <div className="sm:col-span-6">
                <label className="block text-xs font-bold text-slate-500 mb-1">Giá trị cần đổi</label>
                <input
                  type="text"
                  value={inputVal}
                  onChange={(e) => setInputVal(e.target.value)}
                  placeholder="VD: 1, 2.5e3..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold"
                />
              </div>
              <div className="sm:col-span-6">
                <label className="block text-xs font-bold text-slate-500 mb-1">Đơn vị đầu vào</label>
                {unitGroup === 'temperature' ? (
                  <select
                    value={tempUnit}
                    onChange={(e) => setTempUnit(e.target.value as 'K' | 'C' | 'F')}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold"
                  >
                    <option value="C">Độ Celsius (°C)</option>
                    <option value="K">Kelvin (K)</option>
                    <option value="F">Độ Fahrenheit (°F)</option>
                  </select>
                ) : (
                  <select
                    value={fromUnit}
                    onChange={(e) => setFromUnit(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold"
                  >
                    {UNIT_GROUPS[unitGroup].units.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.unitSymbol} — {u.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            </div>

            {/* Results Grid */}
            {unitGroup === 'temperature' ? (
              tempConversions && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(
                    [
                      { k: 'K', label: 'Kelvin (SI)', val: tempConversions.K },
                      { k: '°C', label: 'Độ Celsius', val: tempConversions.C },
                      { k: '°F', label: 'Độ Fahrenheit', val: tempConversions.F },
                    ] as const
                  ).map((row) => (
                    <div
                      key={row.k}
                      className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                    >
                      <div className="text-[11px] text-slate-500 font-semibold">{row.label}</div>
                      <div className="mt-1 font-mono text-base font-extrabold text-indigo-700 dark:text-indigo-300">
                        {formatPhysicsNumber(row.val)} {row.k}
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {linearConversions.map((row) => (
                  <div
                    key={row.id}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-2 ${
                      row.id === fromUnit
                        ? 'border-indigo-400 bg-indigo-50/60 dark:bg-indigo-500/15'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-semibold text-slate-500 truncate">{row.label}</div>
                      <div className="font-mono text-sm font-extrabold text-slate-900 dark:text-white truncate">
                        {formatPhysicsNumber(row.converted)}{' '}
                        <span className="text-indigo-600 dark:text-indigo-400">{row.unitSymbol}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(`conv-${row.id}`, formatPhysicsNumber(row.converted))}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-500 hover:text-indigo-600 cursor-pointer shrink-0"
                      title="Copy kết quả"
                    >
                      {copiedId === `conv-${row.id}` ? (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SI Dimensional Analysis Checker */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Scale className="w-4 h-4 text-emerald-500" />
                Kiểm tra Thứ nguyên Hệ SI
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                <MathRenderer text="Phân tích đại lượng về 5 thứ nguyên cơ bản $[M, L, T, I, \Theta]$ để kiểm tra nhanh công thức Vật lí." />
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1.5">
                Chọn nhanh đại lượng mẫu:
              </label>
              <div className="flex flex-wrap gap-1.5">
                {DIMENSION_CATALOG.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setDimExp({ ...preset.exponents })}
                    className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-indigo-400 text-[11px] font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    title={`${preset.name} (${preset.siUnit})`}
                  >
                    <MathRenderer latex={preset.symbolLatex} /> ({preset.siUnit})
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-5 gap-2 text-center">
              {(
                [
                  { key: 'M', label: 'M (kg)' },
                  { key: 'L', label: 'L (m)' },
                  { key: 'T', label: 'T (s)' },
                  { key: 'I', label: 'I (A)' },
                  { key: 'Theta', label: 'Θ (K)' },
                ] as const
              ).map((item) => (
                <div
                  key={item.key}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
                >
                  <div className="text-[10px] font-bold text-slate-500 mb-1">{item.label}</div>
                  <input
                    type="number"
                    min={-6}
                    max={6}
                    value={dimExp[item.key]}
                    onChange={(e) =>
                      setDimExp((prev) => ({
                        ...prev,
                        [item.key]: Math.max(-6, Math.min(6, Number(e.target.value) || 0)),
                      }))
                    }
                    className="w-full text-center py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs font-extrabold"
                  />
                </div>
              ))}
            </div>

            <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/60 dark:bg-indigo-950/30 p-4 space-y-2 text-center">
              <div className="text-[11px] font-bold text-indigo-700 dark:text-indigo-300 uppercase">
                Công thức thứ nguyên &amp; Đơn vị SI cơ bản
              </div>
              <MathRenderer latex={`\\dim = ${dimLatexObj.dimLatex}`} block />
              <div className="text-xs text-slate-700 dark:text-slate-200">
                Đơn vị SI cơ bản: <MathRenderer latex={dimLatexObj.siBaseLatex} />
              </div>
              <div className="pt-2 border-t border-indigo-200/70 dark:border-indigo-800/70 text-xs">
                {matchedDimensions.length > 0 ? (
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">
                    Khớp đại lượng:{' '}
                    {matchedDimensions.map((m) => `${m.name} (${m.siUnit})`).join(' · ')}
                  </div>
                ) : (
                  <span className="text-slate-500">
                    Tổ hợp thứ nguyên tùy chỉnh (không trùng sẵn danh mục cơ bản).
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: PERIODIC TABLE & NUCLEAR ISOTOPE DATA ================= */}
      {activeTool === 'nuclear' && (
        <div className="space-y-5">
          {/* Interactive Periodic Elements Grid */}
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <FlaskConical className="w-4 h-4 text-indigo-500" />
                  Bảng tuần hoàn Nguyên tố trọng tâm Vật lí (Z = 1 → 94)
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  <MathRenderer text="Bấm vào từng nguyên tố để xem số proton $Z$, nguyên tử khối ($u$) và ứng dụng vật lí." />
                </p>
              </div>
            </div>

            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-9 lg:grid-cols-12 gap-1.5">
              {PERIODIC_ELEMENTS.map((el) => {
                const active = selectedElement.z === el.z;
                return (
                  <button
                    key={el.z}
                    type="button"
                    onClick={() => setSelectedElement(el)}
                    className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                      ELEMENT_CAT_COLORS[el.category]
                    } ${active ? 'ring-2 ring-indigo-600 scale-105 shadow-sm' : 'hover:scale-[1.02]'}`}
                  >
                    <div className="text-[10px] font-mono font-bold opacity-75">{el.z}</div>
                    <div className="text-sm font-extrabold leading-tight">{el.symbol}</div>
                    <div className="text-[9px] font-mono opacity-80 truncate">{el.massU}</div>
                  </button>
                );
              })}
            </div>

            {/* Selected Element Inspector */}
            <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/50 dark:bg-indigo-950/25 p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-indigo-600 text-white flex flex-col items-center justify-center shrink-0 shadow-sm">
                  <span className="text-[10px] font-mono leading-none">Z = {selectedElement.z}</span>
                  <span className="text-xl font-extrabold leading-tight">{selectedElement.symbol}</span>
                </div>
                <div>
                  <div className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                    {selectedElement.name}
                  </div>
                  <div className="text-xs font-mono text-slate-600 dark:text-slate-300 mt-0.5">
                    Số proton Z = {selectedElement.z} · Nguyên tử khối ≈ {selectedElement.massU} u · Chu kì {selectedElement.period}, Nhóm {selectedElement.group}
                  </div>
                  {selectedElement.physicsNote && (
                    <div className="text-xs text-indigo-800 dark:text-indigo-200 mt-1">
                      <strong>Ứng dụng Vật lí: </strong>
                      <MathRenderer text={selectedElement.physicsNote} />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Binding Energy Mini Calculator + Isotopes Table */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3.5">
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Calculator className="w-4 h-4 text-rose-500" />
                Tính nhanh Độ hụt khối &amp; Năng lượng liên kết
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-500 mb-1">
                  Chọn hạt nhân đồng vị:
                </label>
                <select
                  value={calcIsoId}
                  onChange={(e) => setCalcIsoId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                >
                  {COMMON_ISOTOPES.filter((i) => i.a >= 2).map((iso) => (
                    <option key={iso.id} value={iso.id}>
                      {iso.name} (Z={iso.z}, A={iso.a}, m={iso.massU} u)
                    </option>
                  ))}
                </select>
              </div>

              <div className="rounded-xl border border-rose-200 dark:border-rose-500/30 bg-rose-50/50 dark:bg-rose-500/10 p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Hạt nhân:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    <MathRenderer latex={bindingEnergyCalc.iso.notationLatex} />
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Số proton / neutron:</span>
                  <span className="font-mono font-bold">
                    Z = {bindingEnergyCalc.iso.z} · N = {bindingEnergyCalc.iso.a - bindingEnergyCalc.iso.z}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Độ hụt khối Δm:</span>
                  <span className="font-mono font-extrabold text-indigo-700 dark:text-indigo-300">
                    {bindingEnergyCalc.deltaM.toFixed(5)} u
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">Năng lượng liên kết:</span>
                  <span className="font-mono font-extrabold text-rose-700 dark:text-rose-300">
                    {bindingEnergyCalc.eTotal.toFixed(2)} MeV
                  </span>
                </div>
                <div className="flex items-center justify-between pt-1.5 border-t border-rose-200/70 dark:border-rose-500/20">
                  <span className="text-slate-600 dark:text-slate-300 font-bold">NL liên kết riêng ε:</span>
                  <span className="font-mono font-extrabold text-emerald-700 dark:text-emerald-300">
                    {bindingEnergyCalc.ePerNu.toFixed(3)} MeV/nu
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Dữ liệu Hạt nhân &amp; Đồng vị phóng xạ phổ biến ({filteredIsotopes.length})
                </h3>
                <div className="relative w-full sm:w-56">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={isoQuery}
                    onChange={(e) => setIsoQuery(e.target.value)}
                    placeholder="Tìm U-235, I-131, C-14, Po..."
                    className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
                  />
                </div>
              </div>

              <div className="overflow-x-auto max-h-[420px] overflow-y-auto">
                <table className="w-full text-xs border-collapse">
                  <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800 z-10">
                    <tr className="border-b border-slate-200 dark:border-slate-700 text-left text-slate-600 dark:text-slate-300">
                      <th className="py-2.5 px-3 font-bold">Kí hiệu</th>
                      <th className="py-2.5 px-3 font-bold">Z / A</th>
                      <th className="py-2.5 px-3 font-bold">Khối lượng (u)</th>
                      <th className="py-2.5 px-3 font-bold">Chu kì bán rã</th>
                      <th className="py-2.5 px-3 font-bold">Phân rã</th>
                      <th className="py-2.5 px-3 font-bold">Ghi chú thi cử</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    {filteredIsotopes.map((iso) => (
                      <tr key={iso.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                        <td className="py-2.5 px-3 font-bold text-indigo-700 dark:text-indigo-300 whitespace-nowrap">
                          <MathRenderer latex={iso.notationLatex} />
                        </td>
                        <td className="py-2.5 px-3 font-mono whitespace-nowrap">
                          {iso.z} / {iso.a}
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold whitespace-nowrap">
                          {iso.massU.toFixed(6)}
                        </td>
                        <td className="py-2.5 px-3 font-semibold whitespace-nowrap">{iso.halfLife}</td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <MathRenderer text={iso.decayMode} />
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                          <MathRenderer text={iso.examNote} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
