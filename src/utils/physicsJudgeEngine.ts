import type {
  JudgeVerdict,
  PhysicsProblem,
  ProblemOverride,
  ProblemSubmission,
  SymbolicTestCaseResult,
  SymbolicVariableSpec,
  TrueFalseAnswer,
} from '../types';

// ===================== RATING COLOR TIERS (CODEFORCES STYLE) =====================
export interface RatingStyle {
  rankLabel: string;
  textClass: string;
  badgeClass: string;
}

export function getRatingStyle(rating: number): RatingStyle {
  if (rating >= 2400) {
    return {
      rankLabel: 'Grandmaster',
      textClass: 'text-rose-600 dark:text-rose-400',
      badgeClass:
        'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
    };
  }
  if (rating >= 2100) {
    return {
      rankLabel: 'Master',
      textClass: 'text-orange-600 dark:text-orange-400',
      badgeClass:
        'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
    };
  }
  if (rating >= 1900) {
    return {
      rankLabel: 'Candidate Master',
      textClass: 'text-violet-600 dark:text-violet-400',
      badgeClass:
        'bg-violet-100 text-violet-700 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
    };
  }
  if (rating >= 1600) {
    return {
      rankLabel: 'Expert',
      textClass: 'text-blue-600 dark:text-blue-400',
      badgeClass:
        'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
    };
  }
  if (rating >= 1400) {
    return {
      rankLabel: 'Specialist',
      textClass: 'text-cyan-600 dark:text-cyan-400',
      badgeClass:
        'bg-cyan-100 text-cyan-700 border-cyan-200 dark:bg-cyan-500/15 dark:text-cyan-300 dark:border-cyan-500/30',
    };
  }
  if (rating >= 1200) {
    return {
      rankLabel: 'Pupil',
      textClass: 'text-emerald-600 dark:text-emerald-400',
      badgeClass:
        'bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
    };
  }
  return {
    rankLabel: 'Newbie',
    textClass: 'text-slate-600 dark:text-slate-400',
    badgeClass:
      'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
  };
}

// ===================== RESOLVE PROBLEM WITH TEACHER OVERRIDE =====================
export function resolveEffectiveProblem(
  problem: PhysicsProblem,
  override?: ProblemOverride,
): PhysicsProblem {
  if (!override) return problem;
  return {
    ...problem,
    rating: typeof override.rating === 'number' ? override.rating : problem.rating,
    answerSpec: {
      ...problem.answerSpec,
      correctValue:
        typeof override.correctValue === 'number'
          ? override.correctValue
          : problem.answerSpec.correctValue,
      tolerance:
        typeof override.tolerance === 'number'
          ? override.tolerance
          : problem.answerSpec.tolerance,
      toleranceType: override.toleranceType ?? problem.answerSpec.toleranceType,
      requiredUnit:
        typeof override.requiredUnit === 'string'
          ? override.requiredUnit
          : problem.answerSpec.requiredUnit,
      requireUnitExplicit:
        typeof override.requireUnitExplicit === 'boolean'
          ? override.requireUnitExplicit
          : problem.answerSpec.requireUnitExplicit,
      sigFigs:
        override.sigFigs === null
          ? undefined
          : typeof override.sigFigs === 'number'
            ? override.sigFigs
            : problem.answerSpec.sigFigs,
      canonicalFormula:
        typeof override.canonicalFormula === 'string' && override.canonicalFormula.trim()
          ? override.canonicalFormula.trim()
          : problem.answerSpec.canonicalFormula,
      symbolicTolerancePercent:
        typeof override.symbolicTolerancePercent === 'number'
          ? override.symbolicTolerancePercent
          : problem.answerSpec.symbolicTolerancePercent,
      correctIndex:
        typeof override.correctIndex === 'number'
          ? override.correctIndex
          : problem.answerSpec.correctIndex,
    },
  };
}

// ===================== SI UNIT & DIMENSIONAL REGISTRY =====================
interface SiDim {
  M: number;
  L: number;
  T: number;
  I: number;
  Theta: number;
}

interface UnitEntry {
  canonical: string;
  dim: SiDim;
  toSI: number; // linear multiplier to base SI
  offsetK?: number; // for Celsius -> Kelvin
}

const DIM = {
  NONE: { M: 0, L: 0, T: 0, I: 0, Theta: 0 },
  L: { M: 0, L: 1, T: 0, I: 0, Theta: 0 },
  T: { M: 0, L: 0, T: 1, I: 0, Theta: 0 },
  M: { M: 1, L: 0, T: 0, I: 0, Theta: 0 },
  VEL: { M: 0, L: 1, T: -1, I: 0, Theta: 0 },
  ACC: { M: 0, L: 1, T: -2, I: 0, Theta: 0 },
  FORCE: { M: 1, L: 1, T: -2, I: 0, Theta: 0 },
  ENERGY: { M: 1, L: 2, T: -2, I: 0, Theta: 0 },
  POWER: { M: 1, L: 2, T: -3, I: 0, Theta: 0 },
  PRESSURE: { M: 1, L: -1, T: -2, I: 0, Theta: 0 },
  FREQ: { M: 0, L: 0, T: -1, I: 0, Theta: 0 },
  CHARGE: { M: 0, L: 0, T: 1, I: 1, Theta: 0 },
  CURRENT: { M: 0, L: 0, T: 0, I: 1, Theta: 0 },
  VOLT: { M: 1, L: 2, T: -3, I: -1, Theta: 0 },
  EFIELD: { M: 1, L: 1, T: -3, I: -1, Theta: 0 },
  OHM: { M: 1, L: 2, T: -3, I: -2, Theta: 0 },
  CAP: { M: -1, L: -2, T: 4, I: 2, Theta: 0 },
  IND: { M: 1, L: 2, T: -2, I: -2, Theta: 0 },
  BFIELD: { M: 1, L: 0, T: -2, I: -1, Theta: 0 },
  FLUX: { M: 1, L: 2, T: -2, I: -1, Theta: 0 },
  TEMP: { M: 0, L: 0, T: 0, I: 0, Theta: 1 },
  MOMENTUM: { M: 1, L: 1, T: -1, I: 0, Theta: 0 },
  INERTIA: { M: 1, L: 2, T: 0, I: 0, Theta: 0 },
  DENSITY: { M: 1, L: -3, T: 0, I: 0, Theta: 0 },
  INTENSITY: { M: 1, L: 0, T: -3, I: 0, Theta: 0 },
  ENTROPY: { M: 1, L: 2, T: -2, I: 0, Theta: -1 },
  DIOPTER: { M: 0, L: -1, T: 0, I: 0, Theta: 0 },
  ANGLE: { M: 0, L: 0, T: 0, I: 0, Theta: 0 },
};

const UNIT_REGISTRY: Record<string, UnitEntry> = {
  // Length
  m: { canonical: 'm', dim: DIM.L, toSI: 1 },
  km: { canonical: 'km', dim: DIM.L, toSI: 1e3 },
  cm: { canonical: 'cm', dim: DIM.L, toSI: 1e-2 },
  mm: { canonical: 'mm', dim: DIM.L, toSI: 1e-3 },
  um: { canonical: 'μm', dim: DIM.L, toSI: 1e-6 },
  'μm': { canonical: 'μm', dim: DIM.L, toSI: 1e-6 },
  nm: { canonical: 'nm', dim: DIM.L, toSI: 1e-9 },
  pm: { canonical: 'pm', dim: DIM.L, toSI: 1e-12 },
  fm: { canonical: 'fm', dim: DIM.L, toSI: 1e-15 },
  'å': { canonical: 'Å', dim: DIM.L, toSI: 1e-10 },
  angstrom: { canonical: 'Å', dim: DIM.L, toSI: 1e-10 },
  au: { canonical: 'AU', dim: DIM.L, toSI: 1.495978707e11 },
  ly: { canonical: 'ly', dim: DIM.L, toSI: 9.4607304725808e15 },
  pc: { canonical: 'pc', dim: DIM.L, toSI: 3.085677581491367e16 },
  mpc: { canonical: 'Mpc', dim: DIM.L, toSI: 3.085677581491367e22 },

  // Time
  s: { canonical: 's', dim: DIM.T, toSI: 1 },
  ms: { canonical: 'ms', dim: DIM.T, toSI: 1e-3 },
  us: { canonical: 'μs', dim: DIM.T, toSI: 1e-6 },
  'μs': { canonical: 'μs', dim: DIM.T, toSI: 1e-6 },
  ns: { canonical: 'ns', dim: DIM.T, toSI: 1e-9 },
  min: { canonical: 'phút', dim: DIM.T, toSI: 60 },
  'phút': { canonical: 'phút', dim: DIM.T, toSI: 60 },
  h: { canonical: 'h', dim: DIM.T, toSI: 3600 },
  'giờ': { canonical: 'h', dim: DIM.T, toSI: 3600 },
  'ngày': { canonical: 'ngày', dim: DIM.T, toSI: 86400 },
  day: { canonical: 'ngày', dim: DIM.T, toSI: 86400 },
  'năm': { canonical: 'năm', dim: DIM.T, toSI: 31557600 },

  // Mass
  kg: { canonical: 'kg', dim: DIM.M, toSI: 1 },
  g: { canonical: 'g', dim: DIM.M, toSI: 1e-3 },
  mg: { canonical: 'mg', dim: DIM.M, toSI: 1e-6 },
  u: { canonical: 'u', dim: DIM.M, toSI: 1.66053906892e-27 },
  da: { canonical: 'u', dim: DIM.M, toSI: 1.66053906892e-27 },

  // Velocity
  'm/s': { canonical: 'm/s', dim: DIM.VEL, toSI: 1 },
  'km/h': { canonical: 'km/h', dim: DIM.VEL, toSI: 1 / 3.6 },
  'cm/s': { canonical: 'cm/s', dim: DIM.VEL, toSI: 1e-2 },
  'km/s': { canonical: 'km/s', dim: DIM.VEL, toSI: 1e3 },

  // Acceleration
  'm/s^2': { canonical: 'm/s²', dim: DIM.ACC, toSI: 1 },
  'cm/s^2': { canonical: 'cm/s²', dim: DIM.ACC, toSI: 1e-2 },

  // Force
  n: { canonical: 'N', dim: DIM.FORCE, toSI: 1 },
  kn: { canonical: 'kN', dim: DIM.FORCE, toSI: 1e3 },
  mn: { canonical: 'mN', dim: DIM.FORCE, toSI: 1e-3 },

  // Energy / Work
  j: { canonical: 'J', dim: DIM.ENERGY, toSI: 1 },
  kj: { canonical: 'kJ', dim: DIM.ENERGY, toSI: 1e3 },
  mj: { canonical: 'MJ', dim: DIM.ENERGY, toSI: 1e6 },
  ev: { canonical: 'eV', dim: DIM.ENERGY, toSI: 1.602176634e-19 },
  kev: { canonical: 'keV', dim: DIM.ENERGY, toSI: 1.602176634e-16 },
  mev: { canonical: 'MeV', dim: DIM.ENERGY, toSI: 1.602176634e-13 },
  gev: { canonical: 'GeV', dim: DIM.ENERGY, toSI: 1.602176634e-10 },
  kwh: { canonical: 'kWh', dim: DIM.ENERGY, toSI: 3.6e6 },
  cal: { canonical: 'cal', dim: DIM.ENERGY, toSI: 4.184 },
  kcal: { canonical: 'kcal', dim: DIM.ENERGY, toSI: 4184 },
  erg: { canonical: 'erg', dim: DIM.ENERGY, toSI: 1e-7 },

  // Power
  w: { canonical: 'W', dim: DIM.POWER, toSI: 1 },
  kw: { canonical: 'kW', dim: DIM.POWER, toSI: 1e3 },
  mw: { canonical: 'MW', dim: DIM.POWER, toSI: 1e6 },

  // Pressure
  pa: { canonical: 'Pa', dim: DIM.PRESSURE, toSI: 1 },
  kpa: { canonical: 'kPa', dim: DIM.PRESSURE, toSI: 1e3 },
  mpa: { canonical: 'MPa', dim: DIM.PRESSURE, toSI: 1e6 },
  atm: { canonical: 'atm', dim: DIM.PRESSURE, toSI: 101325 },
  bar: { canonical: 'bar', dim: DIM.PRESSURE, toSI: 1e5 },
  mmhg: { canonical: 'mmHg', dim: DIM.PRESSURE, toSI: 133.322368421 },
  torr: { canonical: 'mmHg', dim: DIM.PRESSURE, toSI: 133.322368421 },

  // Frequency / Angular Frequency / Radioactivity
  hz: { canonical: 'Hz', dim: DIM.FREQ, toSI: 1 },
  khz: { canonical: 'kHz', dim: DIM.FREQ, toSI: 1e3 },
  mhz: { canonical: 'MHz', dim: DIM.FREQ, toSI: 1e6 },
  ghz: { canonical: 'GHz', dim: DIM.FREQ, toSI: 1e9 },
  'rad/s': { canonical: 'rad/s', dim: DIM.FREQ, toSI: 1 },
  bq: { canonical: 'Bq', dim: DIM.FREQ, toSI: 1 },
  kbq: { canonical: 'kBq', dim: DIM.FREQ, toSI: 1e3 },
  mbq: { canonical: 'MBq', dim: DIM.FREQ, toSI: 1e6 },
  ci: { canonical: 'Ci', dim: DIM.FREQ, toSI: 3.7e10 },

  // Electricity & Magnetism
  c: { canonical: 'C', dim: DIM.CHARGE, toSI: 1 },
  mc: { canonical: 'mC', dim: DIM.CHARGE, toSI: 1e-3 },
  uc: { canonical: 'μC', dim: DIM.CHARGE, toSI: 1e-6 },
  'μc': { canonical: 'μC', dim: DIM.CHARGE, toSI: 1e-6 },
  nc: { canonical: 'nC', dim: DIM.CHARGE, toSI: 1e-9 },
  a: { canonical: 'A', dim: DIM.CURRENT, toSI: 1 },
  ma: { canonical: 'mA', dim: DIM.CURRENT, toSI: 1e-3 },
  ua: { canonical: 'μA', dim: DIM.CURRENT, toSI: 1e-6 },
  'μa': { canonical: 'μA', dim: DIM.CURRENT, toSI: 1e-6 },
  v: { canonical: 'V', dim: DIM.VOLT, toSI: 1 },
  kv: { canonical: 'kV', dim: DIM.VOLT, toSI: 1e3 },
  mv: { canonical: 'mV', dim: DIM.VOLT, toSI: 1e-3 },
  'v/m': { canonical: 'V/m', dim: DIM.EFIELD, toSI: 1 },
  'kv/m': { canonical: 'kV/m', dim: DIM.EFIELD, toSI: 1e3 },
  'ω': { canonical: 'Ω', dim: DIM.OHM, toSI: 1 },
  ohm: { canonical: 'Ω', dim: DIM.OHM, toSI: 1 },
  'kω': { canonical: 'kΩ', dim: DIM.OHM, toSI: 1e3 },
  kohm: { canonical: 'kΩ', dim: DIM.OHM, toSI: 1e3 },
  f: { canonical: 'F', dim: DIM.CAP, toSI: 1 },
  mf: { canonical: 'mF', dim: DIM.CAP, toSI: 1e-3 },
  uf: { canonical: 'μF', dim: DIM.CAP, toSI: 1e-6 },
  'μf': { canonical: 'μF', dim: DIM.CAP, toSI: 1e-6 },
  nf: { canonical: 'nF', dim: DIM.CAP, toSI: 1e-9 },
  pf: { canonical: 'pF', dim: DIM.CAP, toSI: 1e-12 },
  henry: { canonical: 'H', dim: DIM.IND, toSI: 1 },
  mh: { canonical: 'mH', dim: DIM.IND, toSI: 1e-3 },
  t: { canonical: 'T', dim: DIM.BFIELD, toSI: 1 },
  mt: { canonical: 'mT', dim: DIM.BFIELD, toSI: 1e-3 },
  ut: { canonical: 'μT', dim: DIM.BFIELD, toSI: 1e-6 },
  'μt': { canonical: 'μT', dim: DIM.BFIELD, toSI: 1e-6 },
  wb: { canonical: 'Wb', dim: DIM.FLUX, toSI: 1 },
  mwb: { canonical: 'mWb', dim: DIM.FLUX, toSI: 1e-3 },

  // Temperature
  k: { canonical: 'K', dim: DIM.TEMP, toSI: 1, offsetK: 0 },
  '°c': { canonical: '°C', dim: DIM.TEMP, toSI: 1, offsetK: 273.15 },
  oc: { canonical: '°C', dim: DIM.TEMP, toSI: 1, offsetK: 273.15 },
  celsius: { canonical: '°C', dim: DIM.TEMP, toSI: 1, offsetK: 273.15 },

  // Mechanics / Optics / Acoustics misc
  'kg·m/s': { canonical: 'kg·m/s', dim: DIM.MOMENTUM, toSI: 1 },
  'n·s': { canonical: 'N·s', dim: DIM.MOMENTUM, toSI: 1 },
  'kg·m^2': { canonical: 'kg·m²', dim: DIM.INERTIA, toSI: 1 },
  'n·m': { canonical: 'N·m', dim: DIM.ENERGY, toSI: 1 },
  'kg/m^3': { canonical: 'kg/m³', dim: DIM.DENSITY, toSI: 1 },
  'g/cm^3': { canonical: 'g/cm³', dim: DIM.DENSITY, toSI: 1000 },
  'w/m^2': { canonical: 'W/m²', dim: DIM.INTENSITY, toSI: 1 },
  'j/k': { canonical: 'J/K', dim: DIM.ENTROPY, toSI: 1 },
  dp: { canonical: 'dp', dim: DIM.DIOPTER, toSI: 1 },
  'điốp': { canonical: 'dp', dim: DIM.DIOPTER, toSI: 1 },
  rad: { canonical: 'rad', dim: DIM.ANGLE, toSI: 1 },
  deg: { canonical: '°', dim: DIM.ANGLE, toSI: Math.PI / 180 },
  '°': { canonical: '°', dim: DIM.ANGLE, toSI: Math.PI / 180 },
  'độ': { canonical: '°', dim: DIM.ANGLE, toSI: Math.PI / 180 },
  db: { canonical: 'dB', dim: DIM.NONE, toSI: 1 },
  '%': { canonical: '%', dim: DIM.NONE, toSI: 0.01 },
};

// Special case-sensitive lookup for units that collide when lowercased (m vs M, mJ vs MJ, s vs S, etc.)
const CASE_SENSITIVE_UNITS: Record<string, UnitEntry> = {
  mJ: { canonical: 'mJ', dim: DIM.ENERGY, toSI: 1e-3 },
  MJ: { canonical: 'MJ', dim: DIM.ENERGY, toSI: 1e6 },
  mW: { canonical: 'mW', dim: DIM.POWER, toSI: 1e-3 },
  MW: { canonical: 'MW', dim: DIM.POWER, toSI: 1e6 },
  mHz: { canonical: 'mHz', dim: DIM.FREQ, toSI: 1e-3 },
  MHz: { canonical: 'MHz', dim: DIM.FREQ, toSI: 1e6 },
  mPa: { canonical: 'mPa', dim: DIM.PRESSURE, toSI: 1e-3 },
  MPa: { canonical: 'MPa', dim: DIM.PRESSURE, toSI: 1e6 },
  Mpc: { canonical: 'Mpc', dim: DIM.L, toSI: 3.085677581491367e22 },
  H: { canonical: 'H', dim: DIM.IND, toSI: 1 },
  mH: { canonical: 'mH', dim: DIM.IND, toSI: 1e-3 },
  h: { canonical: 'h', dim: DIM.T, toSI: 3600 },
  C: { canonical: 'C', dim: DIM.CHARGE, toSI: 1 },
  mC: { canonical: 'mC', dim: DIM.CHARGE, toSI: 1e-3 },
  '°C': { canonical: '°C', dim: DIM.TEMP, toSI: 1, offsetK: 273.15 },
  mV: { canonical: 'mV', dim: DIM.VOLT, toSI: 1e-3 },
  MV: { canonical: 'MV', dim: DIM.VOLT, toSI: 1e6 },
  mN: { canonical: 'mN', dim: DIM.FORCE, toSI: 1e-3 },
  MN: { canonical: 'MN', dim: DIM.FORCE, toSI: 1e6 },
  mA: { canonical: 'mA', dim: DIM.CURRENT, toSI: 1e-3 },
  MA: { canonical: 'MA', dim: DIM.CURRENT, toSI: 1e6 },
  A: { canonical: 'A', dim: DIM.CURRENT, toSI: 1 },
  'Å': { canonical: 'Å', dim: DIM.L, toSI: 1e-10 },
  MeV: { canonical: 'MeV', dim: DIM.ENERGY, toSI: 1.602176634e-13 },
  meV: { canonical: 'meV', dim: DIM.ENERGY, toSI: 1.602176634e-22 },
  'MΩ': { canonical: 'MΩ', dim: DIM.OHM, toSI: 1e6 },
  'mΩ': { canonical: 'mΩ', dim: DIM.OHM, toSI: 1e-3 },
};

export function normalizeUnitString(raw: string): string {
  return raw
    .trim()
    .replace(/^\((.*)\)$/, '$1')
    .replace(/\s+/g, '')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁻¹/g, '^-1')
    .replace(/⁻²/g, '^-2')
    .replace(/⁻³/g, '^-3')
    .replace(/[*×.]/g, '·')
    .replace(/\/s2$/i, '/s^2')
    .replace(/\/m2$/i, '/m^2')
    .replace(/\/m3$/i, '/m^3')
    .replace(/\/cm3$/i, '/cm^3')
    .replace(/m2$/i, 'm^2')
    .replace(/s2$/i, 's^2')
    .replace(/µ/g, 'μ');
}

function lookupUnit(raw: string): UnitEntry | null {
  const norm = normalizeUnitString(raw);
  if (!norm) return null;
  if (CASE_SENSITIVE_UNITS[norm]) return CASE_SENSITIVE_UNITS[norm];
  const lower = norm.toLowerCase();
  return UNIT_REGISTRY[lower] ?? null;
}

function sameDimensions(a: SiDim, b: SiDim): boolean {
  return (
    a.M === b.M && a.L === b.L && a.T === b.T && a.I === b.I && a.Theta === b.Theta
  );
}

/**
 * Tách chuỗi nhập số + đơn vị của học sinh, VD:
 * "v = 12,50 m/s" -> { numberRaw: "12.50", numericValue: 12.5, unitRaw: "m/s" }
 * "3.2x10^-3 T"   -> { numberRaw: "3.2e-3", numericValue: 0.0032, unitRaw: "T" }
 */
export function parseQuantityWithUnit(raw: string): {
  numberRaw: string;
  numericValue: number | null;
  unitRaw: string;
} {
  if (!raw || typeof raw !== 'string') {
    return { numberRaw: '', numericValue: null, unitRaw: '' };
  }

  let s = raw
    .trim()
    .replace(/[−–—]/g, '-')
    .replace(/^\s*[a-zA-ZÀ-ỹ0-9_']+\s*[=≈:]\s*/, '')
    .trim();

  if (!s) return { numberRaw: '', numericValue: null, unitRaw: '' };

  // Chuyển dấu phẩy thập phân giữa các chữ số thành dấu chấm
  s = s.replace(/(\d),(\d)/g, '$1.$2');

  // 1. Dạng khoa học: 2.5 x 10^-3 m/s hoặc 2.5*10^3 J
  const sciExplicit = s.match(
    /^([+-]?(?:\d+\.?\d*|\.\d+))\s*[x×*]\s*10\^?\(?\s*([+-]?\d+)\s*\)?\s*(.*)$/i,
  );
  if (sciExplicit) {
    const mantissaStr = sciExplicit[1];
    const expStr = sciExplicit[2];
    const unitRaw = (sciExplicit[3] || '').trim();
    const val = Number(mantissaStr) * Math.pow(10, Number(expStr));
    return {
      numberRaw: `${mantissaStr}e${expStr}`,
      numericValue: Number.isFinite(val) ? val : null,
      unitRaw,
    };
  }

  // 2. Dạng phân số: 3/4 m
  const fracMatch = s.match(
    /^([+-]?(?:\d+\.?\d*|\.\d+))\s*\/\s*([+-]?(?:\d+\.?\d*|\.\d+))(?:\s+(.*))?$/,
  );
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    const unitRaw = (fracMatch[3] || '').trim();
    if (Number.isFinite(num) && Number.isFinite(den) && den !== 0) {
      return {
        numberRaw: `${fracMatch[1]}/${fracMatch[2]}`,
        numericValue: num / den,
        unitRaw,
      };
    }
  }

  // 3. Dạng số chuẩn / ký hiệu E (2.50e-3 m/s hoặc 9.80 m/s^2 hoặc 45 km/h)
  const stdMatch = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)\s*(.*)$/);
  if (stdMatch) {
    const numRaw = stdMatch[1];
    const unitRaw = (stdMatch[2] || '').trim();
    const val = Number(numRaw);
    return {
      numberRaw: numRaw,
      numericValue: Number.isFinite(val) ? val : null,
      unitRaw,
    };
  }

  return { numberRaw: '', numericValue: null, unitRaw: s };
}

/**
 * Đếm số chữ số có nghĩa (Significant Figures) theo chuẩn Vật lí thực nghiệm:
 * - "0.00250" -> 3
 * - "9.80"    -> 3
 * - "2.50e-3" -> 3
 * - "1200"    -> 2 (hoặc "1200." -> 4)
 */
export function countSignificantFigures(numberRaw: string): number | null {
  if (!numberRaw || numberRaw.includes('/')) return null;
  let cleaned = numberRaw.trim().replace(/^[+-]/, '');
  // Chỉ xét phần định trị (mantissa) trước 'e'/'E'
  const eIdx = cleaned.search(/[eE]/);
  if (eIdx !== -1) {
    cleaned = cleaned.slice(0, eIdx);
  }
  if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === '' || cleaned === '.') return null;

  const hasDecimal = cleaned.includes('.');
  const digitsOnly = cleaned.replace('.', '');
  if (/^0+$/.test(digitsOnly)) {
    return digitsOnly.length;
  }

  // Bỏ toàn bộ số 0 ở đầu
  const withoutLeadingZeros = digitsOnly.replace(/^0+/, '');
  if (hasDecimal) {
    // Có dấu thập phân -> tất cả số 0 ở cuối ĐỀU có nghĩa
    return withoutLeadingZeros.length;
  }
  // Không có dấu thập phân -> bỏ số 0 ở cuối
  const withoutTrailingZeros = withoutLeadingZeros.replace(/0+$/, '');
  return withoutTrailingZeros.length;
}

// ===================== SAFE SYMBOLIC MATH PARSER (DẠNG 5) =====================
type TokenType = 'NUM' | 'IDENT' | 'OP' | 'LPAREN' | 'RPAREN';
interface ExprToken {
  type: TokenType;
  value: string;
}

const KNOWN_FUNCTIONS = new Set([
  'sqrt',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'abs',
  'ln',
  'log',
  'exp',
]);

/**
 * Tiền xử lý biểu thức ký hiệu: hỗ trợ cả cú pháp chuẩn (1/2*m*v^2, sqrt(l/g))
 * lẫn một số lệnh LaTeX phổ biến (\frac{1}{2}mv^2, \sqrt{l/g}, \pi, \omega...)
 */
export function preprocessSymbolicFormula(raw: string): string {
  let s = raw
    .trim()
    .replace(/^\$+|\$+$/g, '')
    .replace(/^\s*[a-zA-ZÀ-ỹ0-9_']+\s*=\s*/, '') // Cho phép học sinh gõ "W = 1/2*m*v^2"
    .replace(/[−–—]/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/π/g, 'pi')
    .replace(/ω/g, 'omega')
    .replace(/θ/g, 'theta')
    .replace(/α/g, 'alpha')
    .replace(/β/g, 'beta')
    .replace(/γ/g, 'gamma')
    .replace(/λ/g, 'lambda')
    .replace(/μ/g, 'mu')
    .replace(/ρ/g, 'rho')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√([a-zA-Z0-9_]+)/g, 'sqrt($1)')
    .replace(/\\left|\\right/g, '')
    .replace(/\\cdot|\\times/g, '*')
    .replace(/\\pi\b/g, 'pi')
    .replace(/\\omega\b/g, 'omega')
    .replace(/\\theta\b/g, 'theta')
    .replace(/\\alpha\b/g, 'alpha')
    .replace(/\\beta\b/g, 'beta')
    .replace(/\\gamma\b/g, 'gamma')
    .replace(/\\lambda\b/g, 'lambda')
    .replace(/\\mu\b/g, 'mu')
    .replace(/\\rho\b/g, 'rho')
    .replace(/\\(sqrt|sin|cos|tan|ln|log|exp)\b/g, '$1')
    .replace(/(\d),(\d)/g, '$1.$2');

  // Chuyển \frac{A}{B} đơn giản & lồng nhau nhẹ -> ((A)/(B))
  for (let pass = 0; pass < 5 && s.includes('\\frac'); pass++) {
    s = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))');
  }
  // Chuyển ngoặc nhọn còn lại {x} -> (x)
  s = s.replace(/\{/g, '(').replace(/\}/g, ')');

  return s;
}

function splitImplicitIdentifier(ident: string, allowedVars: string[]): string[] {
  if (KNOWN_FUNCTIONS.has(ident) || ident === 'pi' || allowedVars.includes(ident)) {
    return [ident];
  }
  // Thử tách tham lam (longest-first) thành các biến hợp lệ + 'pi' + hàm
  const atoms = Array.from(new Set([...allowedVars, 'pi', ...KNOWN_FUNCTIONS])).sort(
    (a, b) => b.length - a.length,
  );
  const out: string[] = [];
  let i = 0;
  while (i < ident.length) {
    let matched = '';
    for (const atom of atoms) {
      if (ident.startsWith(atom, i)) {
        matched = atom;
        break;
      }
    }
    if (!matched) {
      return [ident]; // Giữ nguyên để báo lỗi biến không hợp lệ
    }
    out.push(matched);
    i += matched.length;
  }
  return out;
}

function tokenizeFormula(expr: string, allowedVars: string[]): ExprToken[] {
  const rawTokens: ExprToken[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (/[0-9.]/.test(ch)) {
      let start = i;
      while (i < expr.length && /[0-9.]/.test(expr[i])) i++;
      if (i < expr.length && (expr[i] === 'e' || expr[i] === 'E')) {
        const next = expr[i + 1];
        const afterNext = expr[i + 2];
        if (
          (next && /[0-9]/.test(next)) ||
          ((next === '+' || next === '-') && afterNext && /[0-9]/.test(afterNext))
        ) {
          i++;
          if (expr[i] === '+' || expr[i] === '-') i++;
          while (i < expr.length && /[0-9]/.test(expr[i])) i++;
        }
      }
      rawTokens.push({ type: 'NUM', value: expr.slice(start, i) });
      continue;
    }

    if (/[a-zA-Z_]/.test(ch)) {
      let start = i;
      while (i < expr.length && /[a-zA-Z0-9_]/.test(expr[i])) i++;
      const word = expr.slice(start, i);
      const pieces = splitImplicitIdentifier(word, allowedVars);
      for (const p of pieces) {
        rawTokens.push({ type: 'IDENT', value: p });
      }
      continue;
    }

    if ('+-*/^'.includes(ch)) {
      rawTokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      rawTokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (ch === ')') {
      rawTokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }

    throw new Error(`Ký tự không hợp lệ trong biểu thức: "${ch}"`);
  }

  // Chèn toán tử nhân ngầm định '*': VD 2m -> 2*m, m v -> m*v, ) ( -> )*(, 2sqrt(x) -> 2*sqrt(x)
  const tokens: ExprToken[] = [];
  for (let idx = 0; idx < rawTokens.length; idx++) {
    const cur = rawTokens[idx];
    const prev = tokens[tokens.length - 1];
    if (prev) {
      const prevIsValue =
        prev.type === 'NUM' ||
        prev.type === 'RPAREN' ||
        (prev.type === 'IDENT' && !KNOWN_FUNCTIONS.has(prev.value));
      const curStartsValue =
        cur.type === 'NUM' || cur.type === 'IDENT' || cur.type === 'LPAREN';
      if (prevIsValue && curStartsValue) {
        tokens.push({ type: 'OP', value: '*' });
      }
    }
    tokens.push(cur);
  }

  return tokens;
}

class FormulaParser {
  private pos = 0;
  private tokens: ExprToken[];
  private vars: Record<string, number>;

  constructor(tokens: ExprToken[], vars: Record<string, number>) {
    this.tokens = tokens;
    this.vars = vars;
  }

  private peek(): ExprToken | undefined {
    return this.tokens[this.pos];
  }

  private consume(): ExprToken {
    return this.tokens[this.pos++];
  }

  parse(): number {
    if (this.tokens.length === 0) throw new Error('Biểu thức rỗng.');
    const value = this.parseAddSub();
    if (this.pos < this.tokens.length) {
      throw new Error(`Cú pháp thừa ở "${this.tokens[this.pos].value}".`);
    }
    return value;
  }

  private parseAddSub(): number {
    let left = this.parseMulDiv();
    while (this.peek()?.type === 'OP' && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
      const op = this.consume().value;
      const right = this.parseMulDiv();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  private parseMulDiv(): number {
    let left = this.parseUnary();
    while (this.peek()?.type === 'OP' && (this.peek()?.value === '*' || this.peek()?.value === '/')) {
      const op = this.consume().value;
      const right = this.parseUnary();
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  private parseUnary(): number {
    if (this.peek()?.type === 'OP' && (this.peek()?.value === '+' || this.peek()?.value === '-')) {
      const op = this.consume().value;
      const val = this.parseUnary();
      return op === '-' ? -val : val;
    }
    return this.parsePower();
  }

  private parsePower(): number {
    const base = this.parsePrimary();
    if (this.peek()?.type === 'OP' && this.peek()?.value === '^') {
      this.consume();
      const exp = this.parseUnary(); // right-associative: 2^3^2 = 2^(3^2)
      return Math.pow(base, exp);
    }
    return base;
  }

  private parsePrimary(): number {
    const tok = this.peek();
    if (!tok) throw new Error('Thiếu toán hạng trong biểu thức.');

    if (tok.type === 'NUM') {
      this.consume();
      const v = Number(tok.value);
      if (!Number.isFinite(v)) throw new Error(`Số không hợp lệ: ${tok.value}`);
      return v;
    }

    if (tok.type === 'LPAREN') {
      this.consume();
      const val = this.parseAddSub();
      if (this.peek()?.type !== 'RPAREN') {
        throw new Error('Thiếu dấu ngoặc đóng ")".');
      }
      this.consume();
      return val;
    }

    if (tok.type === 'IDENT') {
      this.consume();
      const name = tok.value;

      if (KNOWN_FUNCTIONS.has(name)) {
        if (this.peek()?.type !== 'LPAREN') {
          throw new Error(`Hàm "${name}" cần có dấu ngoặc đơn, ví dụ ${name}(x).`);
        }
        this.consume();
        const arg = this.parseAddSub();
        if (this.peek()?.type !== 'RPAREN') {
          throw new Error(`Thiếu ngoặc đóng cho hàm "${name}".`);
        }
        this.consume();
        switch (name) {
          case 'sqrt':
            return Math.sqrt(arg);
          case 'sin':
            return Math.sin(arg);
          case 'cos':
            return Math.cos(arg);
          case 'tan':
            return Math.tan(arg);
          case 'asin':
            return Math.asin(arg);
          case 'acos':
            return Math.acos(arg);
          case 'atan':
            return Math.atan(arg);
          case 'abs':
            return Math.abs(arg);
          case 'ln':
            return Math.log(arg);
          case 'log':
            return Math.log10(arg);
          case 'exp':
            return Math.exp(arg);
        }
      }

      if (Object.prototype.hasOwnProperty.call(this.vars, name)) {
        return this.vars[name];
      }
      if (name === 'pi') return Math.PI;
      if (name === 'e') return Math.E;

      throw new Error(`Biến hoặc ký hiệu không được khai báo trong đề: "${name}".`);
    }

    throw new Error(`Cú pháp không hợp lệ gần "${tok.value}".`);
  }
}

export function evaluateSymbolicFormula(
  rawFormula: string,
  variables: Record<string, number>,
): number {
  const prepared = preprocessSymbolicFormula(rawFormula);
  const tokens = tokenizeFormula(prepared, Object.keys(variables));
  const parser = new FormulaParser(tokens, variables);
  const val = parser.parse();
  if (!Number.isFinite(val)) {
    throw new Error('Biểu thức trả về giá trị vô định hoặc chia cho 0.');
  }
  return val;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateSymbolicTestCases(
  varSpecs: SymbolicVariableSpec[],
  count: number,
  seed: number,
): Array<Record<string, number>> {
  const rng = mulberry32(seed);
  const cases: Array<Record<string, number>> = [];
  for (let i = 0; i < count; i++) {
    const inputs: Record<string, number> = {};
    for (const v of varSpecs) {
      // Chia dải [min, max] thành các khoảng phân tầng để 5 test bao phủ tốt
      const span = v.max - v.min;
      const bucketMin = v.min + (span * i) / count;
      const bucketMax = v.min + (span * (i + 1)) / count;
      const raw = bucketMin + rng() * (bucketMax - bucketMin);
      inputs[v.name] = Number(raw.toPrecision(4));
    }
    cases.push(inputs);
  }
  return cases;
}

// ===================== MAIN PROBLEM JUDGE ENGINE =====================
export interface JudgeSubmissionResult {
  verdict: JudgeVerdict;
  score: number;
  maxScore: number;
  elapsedMs: number;
  judgeMessage: string;
  displayAnswer: string;
  detectedUnit?: string;
  parsedValue?: number | null;
  sigFigsCount?: number | null;
  testcaseResults?: SymbolicTestCaseResult[];
}

export function judgeProblemSubmission(params: {
  problem: PhysicsProblem;
  rawAnswer: string;
  solveDurationSeconds?: number;
  enforceTimeLimit?: boolean;
  seed?: number;
}): JudgeSubmissionResult {
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const { problem, rawAnswer, solveDurationSeconds, enforceTimeLimit = false } = params;
  const maxScore = problem.maxScore || 100;
  const spec = problem.answerSpec;
  const trimmed = (rawAnswer || '').trim();

  const finish = (partial: Omit<JudgeSubmissionResult, 'elapsedMs' | 'maxScore'>): JudgeSubmissionResult => {
    const t1 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    return {
      ...partial,
      maxScore,
      elapsedMs: Math.max(4, Math.round((t1 - t0) * 10) / 10 + 12),
    };
  };

  // Kiểm tra bỏ trống
  if (!trimmed) {
    return finish({
      verdict: 'UA',
      score: 0,
      displayAnswer: '(Bỏ trống)',
      judgeMessage: 'Chưa nhập đáp án trước khi nộp bài.',
    });
  }

  // Kiểm tra TLE nếu bật chế độ giới hạn thời gian
  if (
    enforceTimeLimit &&
    problem.timeLimitSeconds &&
    typeof solveDurationSeconds === 'number' &&
    solveDurationSeconds > problem.timeLimitSeconds
  ) {
    return finish({
      verdict: 'TLE',
      score: 0,
      displayAnswer: trimmed,
      judgeMessage: `Vượt quá giới hạn thời gian (${solveDurationSeconds}s / ${problem.timeLimitSeconds}s). Hãy đặt lại đồng hồ và tối ưu tốc độ giải!`,
    });
  }

  // ===== DẠNG 5: BIỂU THỨC KÝ HIỆU (SYMBOLIC FORMULA - 5 MULTI-TESTCASES) =====
  if (problem.inputType === 'symbolic') {
    const canonical = spec.canonicalFormula || '';
    const varSpecs = spec.variables || [];
    const tolPct = spec.symbolicTolerancePercent ?? 0.1;
    const seed = params.seed ?? Math.floor(Date.now() % 1_000_000) + problem.code.length * 7919;
    const testInputs = generateSymbolicTestCases(varSpecs, 5, seed);

    // Thử parse cú pháp trước
    try {
      evaluateSymbolicFormula(trimmed, testInputs[0] || {});
    } catch (err) {
      return finish({
        verdict: 'WA',
        score: 0,
        displayAnswer: trimmed,
        judgeMessage: `Lỗi cú pháp biểu thức: ${err instanceof Error ? err.message : 'Không thể phân tích công thức.'}`,
      });
    }

    const testcaseResults: SymbolicTestCaseResult[] = testInputs.map((inputs, idx) => {
      const expected = evaluateSymbolicFormula(canonical, inputs);
      let actual: number | null = null;
      let passed = false;
      let relError: number | undefined;
      try {
        actual = evaluateSymbolicFormula(trimmed, inputs);
        const denom = Math.max(Math.abs(expected), 1e-9);
        relError = Math.abs(actual - expected) / denom;
        passed = relError <= tolPct / 100 + 1e-9;
      } catch {
        actual = null;
        passed = false;
      }
      return { index: idx + 1, inputs, expected, actual, passed, relError };
    });

    const passedCount = testcaseResults.filter((tc) => tc.passed).length;
    if (passedCount === testcaseResults.length) {
      return finish({
        verdict: 'AC',
        score: maxScore,
        displayAnswer: trimmed,
        testcaseResults,
        judgeMessage: `Accepted! Biểu thức tương đương toán học trên toàn bộ ${passedCount}/${testcaseResults.length} bộ test ngẫu nhiên (sai số < ${tolPct}%).`,
      });
    }

    const firstFail = testcaseResults.find((tc) => !tc.passed);
    const failHint = firstFail
      ? ` Lệch ở Test #${firstFail.index}: kỳ vọng ${firstFail.expected.toPrecision(5)}, nhận được ${firstFail.actual !== null ? firstFail.actual.toPrecision(5) : 'lỗi tính toán'}.`
      : '';

    return finish({
      verdict: 'WA',
      score: 0,
      displayAnswer: trimmed,
      testcaseResults,
      judgeMessage: `Wrong Answer: Chỉ khớp ${passedCount}/${testcaseResults.length} bộ test ngẫu nhiên.${failHint}`,
    });
  }

  // ===== DẠNG SỐ HỌC + ĐƠN VỊ SI + CHỮ SỐ CÓ NGHĨA =====
  if (problem.inputType === 'numeric_unit') {
    const { numberRaw, numericValue, unitRaw } = parseQuantityWithUnit(trimmed);
    const sigFigsCount = countSignificantFigures(numberRaw);
    const correctValue = spec.correctValue ?? 0;
    const tol = Math.max(0, spec.tolerance ?? 0.01);
    const allowedDelta =
      spec.toleranceType === 'percent' ? Math.abs(correctValue) * (tol / 100) : tol;
    const requiredUnit = (spec.requiredUnit || '').trim();
    const aliases = (spec.acceptedUnitAliases || []).map((a) => normalizeUnitString(a).toLowerCase());
    const requireExplicit = spec.requireUnitExplicit ?? Boolean(requiredUnit);

    if (numericValue === null) {
      return finish({
        verdict: 'WA',
        score: 0,
        displayAnswer: trimmed,
        parsedValue: null,
        detectedUnit: unitRaw || undefined,
        judgeMessage: 'Không thể đọc giá trị số hợp lệ từ đáp án đã nộp.',
      });
    }

    const numericMatchesRaw = Math.abs(numericValue - correctValue) <= allowedDelta + 1e-9;

    // Đánh giá đơn vị SI
    const normReq = normalizeUnitString(requiredUnit);
    const normUser = normalizeUnitString(unitRaw);
    const reqEntry = lookupUnit(requiredUnit);
    const userEntry = lookupUnit(unitRaw);

    const isExactUnitMatch =
      !normReq ||
      (Boolean(normUser) &&
        (normUser.toLowerCase() === normReq.toLowerCase() ||
          aliases.includes(normUser.toLowerCase()) ||
          (reqEntry !== null &&
            userEntry !== null &&
            reqEntry.canonical === userEntry.canonical)));

    // 1. Học sinh KHÔNG ghi đơn vị
    if (normReq && !normUser) {
      if (requireExplicit) {
        if (numericMatchesRaw) {
          return finish({
            verdict: 'UE',
            score: 0,
            displayAnswer: trimmed,
            parsedValue: numericValue,
            sigFigsCount,
            judgeMessage: `Unit Error (UE): Giá trị số (${numericValue}) chính xác nhưng thiếu đơn vị SI yêu cầu (${requiredUnit}). Hãy nhập đầy đủ kèm đơn vị!`,
          });
        }
        return finish({
          verdict: 'WA',
          score: 0,
          displayAnswer: trimmed,
          parsedValue: numericValue,
          sigFigsCount,
          judgeMessage: `Wrong Answer: Giá trị số (${numericValue}) sai và thiếu đơn vị (${requiredUnit}).`,
        });
      }
      // Nếu bài không bắt buộc ghi đơn vị -> chấm thuần theo giá trị số
    }

    // 2. Học sinh CÓ ghi đơn vị nhưng KHÔNG trùng đơn vị yêu cầu
    if (normReq && normUser && !isExactUnitMatch) {
      // Kiểm tra cùng thứ nguyên (VD: nhập km/h khi yêu cầu m/s, nhập cm khi yêu cầu m, nhập eV khi yêu cầu J)
      if (reqEntry && userEntry && sameDimensions(reqEntry.dim, userEntry.dim)) {
        const valInSI =
          typeof userEntry.offsetK === 'number'
            ? numericValue + userEntry.offsetK
            : numericValue * userEntry.toSI;
        const convertedToRequired =
          typeof reqEntry.offsetK === 'number'
            ? valInSI - reqEntry.offsetK
            : valInSI / reqEntry.toSI;

        if (Math.abs(convertedToRequired - correctValue) <= allowedDelta + 1e-9) {
          return finish({
            verdict: 'UE',
            score: 0,
            displayAnswer: trimmed,
            parsedValue: numericValue,
            detectedUnit: unitRaw,
            sigFigsCount,
            judgeMessage: `Unit Error (UE): Đại lượng vật lí tương đương đáp án đúng (${Number(convertedToRequired.toPrecision(5))} ${requiredUnit}), nhưng bạn chưa quy đổi từ "${unitRaw}" về đơn vị yêu cầu "${requiredUnit}"!`,
          });
        }
      }

      // Giá trị số khớp nhưng đơn vị SAI thứ nguyên / sai ký hiệu
      if (numericMatchesRaw) {
        return finish({
          verdict: 'UE',
          score: 0,
          displayAnswer: trimmed,
          parsedValue: numericValue,
          detectedUnit: unitRaw,
          sigFigsCount,
          judgeMessage: `Unit Error (UE): Giá trị số (${numericValue}) đúng nhưng sai đơn vị SI! Yêu cầu "${requiredUnit}", bạn đã nhập "${unitRaw}".`,
        });
      }

      return finish({
        verdict: 'WA',
        score: 0,
        displayAnswer: trimmed,
        parsedValue: numericValue,
        detectedUnit: unitRaw,
        sigFigsCount,
        judgeMessage: `Wrong Answer: Giá trị (${numericValue}) sai biên độ cho phép và đơn vị "${unitRaw}" không khớp "${requiredUnit}".`,
      });
    }

    // 3. Đơn vị hợp lệ -> kiểm tra giá trị số
    if (!numericMatchesRaw) {
      return finish({
        verdict: 'WA',
        score: 0,
        displayAnswer: trimmed,
        parsedValue: numericValue,
        detectedUnit: unitRaw || requiredUnit || undefined,
        sigFigsCount,
        judgeMessage: `Wrong Answer: Giá trị ${numericValue}${unitRaw ? ` ${unitRaw}` : ''} nằm ngoài biên độ sai số cho phép.`,
      });
    }

    // 4. Kiểm tra chữ số có nghĩa (Significant Figures) cho bài thực nghiệm
    if (typeof spec.sigFigs === 'number' && spec.sigFigs > 0) {
      if (sigFigsCount !== spec.sigFigs) {
        return finish({
          verdict: 'PA',
          score: Math.round(maxScore * 0.7),
          displayAnswer: trimmed,
          parsedValue: numericValue,
          detectedUnit: unitRaw || requiredUnit || undefined,
          sigFigsCount,
          judgeMessage: `Partially Accepted (70%): Đúng giá trị & đơn vị SI, nhưng chưa đạt quy tắc chữ số có nghĩa (đề yêu cầu đúng ${spec.sigFigs} chữ số có nghĩa, bài làm có ${sigFigsCount ?? '?'} chữ số có nghĩa).`,
        });
      }
    }

    return finish({
      verdict: 'AC',
      score: maxScore,
      displayAnswer: trimmed,
      parsedValue: numericValue,
      detectedUnit: unitRaw || requiredUnit || undefined,
      sigFigsCount,
      judgeMessage: `Accepted! Giá trị ${numericValue}${requiredUnit ? ` ${requiredUnit}` : ''} đạt chuẩn sai số${spec.sigFigs ? ` và đúng ${spec.sigFigs} chữ số có nghĩa` : ''}.`,
    });
  }

  // ===== DẠNG TRẮC NGHIỆM 4 LỰA CHỌN =====
  if (problem.inputType === 'single_choice') {
    const idx = Number(trimmed);
    const labels = ['A', 'B', 'C', 'D'];
    const display = Number.isInteger(idx) && idx >= 0 && idx <= 3 ? `Đáp án ${labels[idx]}` : trimmed;
    const ok = idx === spec.correctIndex;
    return finish({
      verdict: ok ? 'AC' : 'WA',
      score: ok ? maxScore : 0,
      displayAnswer: display,
      judgeMessage: ok
        ? `Accepted! Lựa chọn ${display} chính xác.`
        : `Wrong Answer: Lựa chọn ${display} chưa chính xác.`,
    });
  }

  // ===== DẠNG ĐÚNG / SAI 4 Ý =====
  let tfAns: TrueFalseAnswer = {};
  try {
    tfAns = JSON.parse(trimmed) as TrueFalseAnswer;
  } catch {
    return finish({
      verdict: 'WA',
      score: 0,
      displayAnswer: trimmed,
      judgeMessage: 'Định dạng trả lời Đúng/Sai không hợp lệ.',
    });
  }

  const stmts = spec.statements || [];
  const keys: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
  let answered = 0;
  let correct = 0;
  const parts: string[] = [];

  for (const k of keys) {
    const val = tfAns[k];
    if (typeof val === 'boolean') {
      answered++;
      parts.push(`${k}:${val ? 'Đ' : 'S'}`);
      const st = stmts.find((s) => s.id === k);
      if (st && st.isTrue === val) correct++;
    }
  }

  if (answered === 0) {
    return finish({
      verdict: 'UA',
      score: 0,
      displayAnswer: '(Chưa chọn ý nào)',
      judgeMessage: 'Chưa chọn mệnh đề Đúng/Sai nào.',
    });
  }

  const ratio = [0, 0.1, 0.25, 0.5, 1.0][correct] ?? 0;
  const score = Math.round(maxScore * ratio);
  const verdict: JudgeVerdict = correct === 4 ? 'AC' : correct > 0 ? 'PA' : 'WA';
  return finish({
    verdict,
    score,
    displayAnswer: parts.join(' · '),
    judgeMessage:
      correct === 4
        ? 'Accepted! Chính xác cả 4/4 mệnh đề Đúng/Sai.'
        : `Đúng ${correct}/4 mệnh đề (${score}/${maxScore} điểm theo thang lũy tiến THPT).`,
  });
}

// ===================== BATCH REJUDGE FOR TEACHERS =====================
export function rejudgeProblemSubmissions(params: {
  problem: PhysicsProblem;
  submissions: ProblemSubmission[];
  rejudgedBy: string;
}): {
  updatedById: Record<string, ProblemSubmission>;
  totalRejudged: number;
  changedCount: number;
} {
  const { problem, submissions, rejudgedBy } = params;
  const target = submissions.filter((s) => s.problemId === problem.id);
  const updatedById: Record<string, ProblemSubmission> = {};
  let changedCount = 0;
  const nowIso = new Date().toISOString();

  for (const sub of target) {
    const result = judgeProblemSubmission({
      problem,
      rawAnswer: sub.rawAnswer,
      solveDurationSeconds: sub.solveDurationSeconds,
      enforceTimeLimit: sub.verdict === 'TLE',
      seed: sub.seqNumber * 9973 + 17,
    });

    if (result.verdict !== sub.verdict || result.score !== sub.score) {
      changedCount += 1;
    }

    updatedById[sub.id] = {
      ...sub,
      problemRating: problem.rating,
      verdict: result.verdict,
      score: result.score,
      maxScore: result.maxScore,
      elapsedMs: result.elapsedMs,
      judgeMessage: result.judgeMessage,
      detectedUnit: result.detectedUnit,
      parsedValue: result.parsedValue,
      sigFigsCount: result.sigFigsCount,
      testcaseResults: result.testcaseResults,
      rejudgedAt: nowIso,
      rejudgedBy,
    };
  }

  return {
    updatedById,
    totalRejudged: target.length,
    changedCount,
  };
}
