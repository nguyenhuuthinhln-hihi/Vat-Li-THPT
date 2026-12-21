/**
 * Bộ máy tính toán an toàn (không dùng eval) cho In-Exam Workspace Tools:
 *  - Tính biểu thức khoa học (DEG/RAD, hằng số CODATA 2022, Ans, biến x cho đồ thị)
 *  - Giải PT bậc 2, hệ tuyến tính 2–3 ẩn, tổng hợp vectơ
 *  - Kiểm tra thứ nguyên 7 đại lượng cơ bản SI [M, L, T, I, Θ, N, J]
 */

export const WORKSPACE_CODATA_CONSTANTS: Array<{
  symbol: string;
  token: string;
  label: string;
  value: number;
  unit: string;
}> = [
  { symbol: 'c', token: 'c', label: 'Tốc độ ánh sáng', value: 299792458, unit: 'm/s' },
  { symbol: 'g', token: 'g', label: 'Gia tốc trọng trường', value: 9.80665, unit: 'm/s²' },
  { symbol: 'h', token: 'h', label: 'Hằng số Planck', value: 6.62607015e-34, unit: 'J·s' },
  { symbol: 'e', token: 'e_q', label: 'Điện tích nguyên tố', value: 1.602176634e-19, unit: 'C' },
  { symbol: 'k_B', token: 'k_B', label: 'Hằng số Boltzmann', value: 1.380649e-23, unit: 'J/K' },
  { symbol: 'N_A', token: 'N_A', label: 'Số Avogadro', value: 6.02214076e23, unit: 'mol⁻¹' },
  { symbol: 'G', token: 'G', label: 'Hằng số hấp dẫn', value: 6.6743e-11, unit: 'N·m²/kg²' },
  { symbol: 'ε₀', token: 'eps0', label: 'Hằng số điện môi', value: 8.8541878128e-12, unit: 'F/m' },
  { symbol: 'π', token: 'pi', label: 'Số Pi', value: Math.PI, unit: '' },
];

type Token =
  | { type: 'num'; val: number }
  | { type: 'id'; val: string }
  | { type: 'op'; val: string }
  | { type: 'lparen' }
  | { type: 'rparen' }
  | { type: 'comma' };

function tokenizeMath(raw: string): Token[] {
  const s = raw
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/π/g, 'pi')
    .replace(/ε₀|ε0/g, 'eps0')
    .replace(/\s+/g, '');
  const tokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];
    if (/[0-9.]/.test(ch)) {
      const start = i;
      while (i < s.length && /[0-9.]/.test(s[i])) i++;
      if (i < s.length && (s[i] === 'e' || s[i] === 'E') && /[0-9+-]/.test(s[i + 1] || '')) {
        i++;
        if (s[i] === '+' || s[i] === '-') i++;
        while (i < s.length && /[0-9]/.test(s[i])) i++;
      }
      const num = Number(s.slice(start, i));
      if (!Number.isFinite(num)) throw new Error('Số không hợp lệ');
      tokens.push({ type: 'num', val: num });
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      const start = i;
      while (i < s.length && /[a-zA-Z0-9_]/.test(s[i])) i++;
      tokens.push({ type: 'id', val: s.slice(start, i) });
      continue;
    }
    if ('+-*/^'.includes(ch)) {
      tokens.push({ type: 'op', val: ch });
      i++;
      continue;
    }
    if (ch === '(') {
      tokens.push({ type: 'lparen' });
      i++;
      continue;
    }
    if (ch === ')') {
      tokens.push({ type: 'rparen' });
      i++;
      continue;
    }
    if (ch === ',') {
      tokens.push({ type: 'comma' });
      i++;
      continue;
    }
    throw new Error(`Ký tự không hợp lệ: "${ch}"`);
  }

  // Insert implicit multiplication (e.g. 2pi, 2(x+1), (x)(y), 2sin(x))
  const out: Token[] = [];
  for (let k = 0; k < tokens.length; k++) {
    const cur = tokens[k];
    const prev = out[out.length - 1];
    if (prev) {
      const prevIsValue = prev.type === 'num' || prev.type === 'rparen';
      const curStartsValue = cur.type === 'id' || cur.type === 'lparen';
      if (prevIsValue && curStartsValue) {
        out.push({ type: 'op', val: '*' });
      }
    }
    out.push(cur);
  }
  return out;
}

export function evaluateScientificExpression(
  expr: string,
  options: {
    angleMode?: 'DEG' | 'RAD';
    ans?: number;
    vars?: Record<string, number>;
  } = {},
): number {
  const { angleMode = 'DEG', ans = 0, vars = {} } = options;
  const tokens = tokenizeMath(expr);
  if (tokens.length === 0) throw new Error('Biểu thức trống');

  const env: Record<string, number> = {
    pi: Math.PI,
    e: Math.E,
    Ans: ans,
    ans,
    c: 299792458,
    g: 9.80665,
    h: 6.62607015e-34,
    e_q: 1.602176634e-19,
    k_B: 1.380649e-23,
    kB: 1.380649e-23,
    N_A: 6.02214076e23,
    NA: 6.02214076e23,
    G: 6.6743e-11,
    eps0: 8.8541878128e-12,
    mu0: 1.25663706212e-6,
    ...vars,
  };

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const toRad = (v: number) => (angleMode === 'DEG' ? (v * Math.PI) / 180 : v);
  const fromRad = (v: number) => (angleMode === 'DEG' ? (v * 180) / Math.PI : v);

  function parseExpr(): number {
    let left = parseTerm();
    while (peek()?.type === 'op' && ((peek() as { val: string }).val === '+' || (peek() as { val: string }).val === '-')) {
      const op = (consume() as { val: string }).val;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  }

  function parseTerm(): number {
    let left = parsePower();
    while (peek()?.type === 'op' && ((peek() as { val: string }).val === '*' || (peek() as { val: string }).val === '/')) {
      const op = (consume() as { val: string }).val;
      const right = parsePower();
      left = op === '*' ? left * right : left / right;
    }
    return left;
  }

  function parsePower(): number {
    const base = parseUnary();
    if (peek()?.type === 'op' && (peek() as { val: string }).val === '^') {
      consume();
      const exp = parsePower();
      return Math.pow(base, exp);
    }
    return base;
  }

  function parseUnary(): number {
    if (peek()?.type === 'op' && ((peek() as { val: string }).val === '+' || (peek() as { val: string }).val === '-')) {
      const op = (consume() as { val: string }).val;
      const val = parseUnary();
      return op === '-' ? -val : val;
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    const tok = peek();
    if (!tok) throw new Error('Thiếu toán hạng');
    if (tok.type === 'num') {
      consume();
      return tok.val;
    }
    if (tok.type === 'lparen') {
      consume();
      const v = parseExpr();
      if (peek()?.type !== 'rparen') throw new Error('Thiếu dấu ngoặc đóng ")"');
      consume();
      return v;
    }
    if (tok.type === 'id') {
      consume();
      if (peek()?.type === 'lparen') {
        consume();
        const args: number[] = [];
        if (peek()?.type !== 'rparen') {
          args.push(parseExpr());
          while (peek()?.type === 'comma') {
            consume();
            args.push(parseExpr());
          }
        }
        if (peek()?.type !== 'rparen') throw new Error('Thiếu ")" sau hàm');
        consume();
        const fn = tok.val.toLowerCase();
        const a = args[0] ?? 0;
        switch (fn) {
          case 'sin': return Math.sin(toRad(a));
          case 'cos': return Math.cos(toRad(a));
          case 'tan': return Math.tan(toRad(a));
          case 'asin': return fromRad(Math.asin(a));
          case 'acos': return fromRad(Math.acos(a));
          case 'atan': return fromRad(Math.atan(a));
          case 'sqrt': return Math.sqrt(a);
          case 'cbrt': return Math.cbrt(a);
          case 'abs': return Math.abs(a);
          case 'ln': return Math.log(a);
          case 'log':
          case 'log10': return Math.log10(a);
          case 'exp': return Math.exp(a);
          case 'pow': return Math.pow(a, args[1] ?? 1);
          default: throw new Error(`Hàm không hỗ trợ: ${tok.val}`);
        }
      }
      if (tok.val in env) return env[tok.val];
      throw new Error(`Biến không xác định: "${tok.val}"`);
    }
    throw new Error('Cú pháp biểu thức không hợp lệ');
  }

  const result = parseExpr();
  if (pos < tokens.length) throw new Error('Dư ký tự cuối biểu thức');
  if (!Number.isFinite(result)) throw new Error('Kết quả vô định (NaN / ∞)');
  return result;
}

/** Giải hệ phương trình tuyến tính A·x = b (2×2 hoặc 3×3) bằng khử Gauss có chọn trụ. */
export function solveLinearSystem(A: number[][], b: number[]): number[] | null {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]]);
  for (let col = 0; col < n; col++) {
    let pivot = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(M[r][col]) > Math.abs(M[pivot][col])) pivot = r;
    }
    if (Math.abs(M[pivot][col]) < 1e-12) return null;
    [M[col], M[pivot]] = [M[pivot], M[col]];
    const div = M[col][col];
    for (let j = col; j <= n; j++) M[col][j] /= div;
    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let j = col; j <= n; j++) M[r][j] -= factor * M[col][j];
    }
  }
  return M.map((row) => row[n]);
}

// ===================== 7-SI DIMENSIONAL CHECKER =====================
// [M, L, T, I, Theta, N, J]
export type DimVector = [number, number, number, number, number, number, number];

const ZERO_DIM: DimVector = [0, 0, 0, 0, 0, 0, 0];

export const DIM_SYMBOL_TABLE: Record<string, { dim: DimVector; name: string }> = {
  // Mechanics
  m: { dim: [1, 0, 0, 0, 0, 0, 0], name: 'Khối lượng (kg)' },
  M: { dim: [1, 0, 0, 0, 0, 0, 0], name: 'Khối lượng (kg)' },
  l: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Chiều dài (m)' },
  L_len: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Chiều dài (m)' },
  h: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Độ cao (m)' },
  x: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Tọa độ / Li độ (m)' },
  s: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Quãng đường (m)' },
  d: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Khoảng cách (m)' },
  r: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Bán kính (m)' },
  A_amp: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Biên độ (m)' },
  lambda: { dim: [0, 1, 0, 0, 0, 0, 0], name: 'Bước sóng (m)' },
  S: { dim: [0, 2, 0, 0, 0, 0, 0], name: 'Diện tích (m²)' },
  V: { dim: [0, 3, 0, 0, 0, 0, 0], name: 'Thể tích (m³)' },
  t: { dim: [0, 0, 1, 0, 0, 0, 0], name: 'Thời gian (s)' },
  T: { dim: [0, 0, 1, 0, 0, 0, 0], name: 'Chu kì (s)' },
  f: { dim: [0, 0, -1, 0, 0, 0, 0], name: 'Tần số (Hz)' },
  omega: { dim: [0, 0, -1, 0, 0, 0, 0], name: 'Tần số góc (rad/s)' },
  v: { dim: [0, 1, -1, 0, 0, 0, 0], name: 'Vận tốc (m/s)' },
  v0: { dim: [0, 1, -1, 0, 0, 0, 0], name: 'Vận tốc đầu (m/s)' },
  c: { dim: [0, 1, -1, 0, 0, 0, 0], name: 'Tốc độ ánh sáng (m/s)' },
  a: { dim: [0, 1, -2, 0, 0, 0, 0], name: 'Gia tốc (m/s²)' },
  g: { dim: [0, 1, -2, 0, 0, 0, 0], name: 'Gia tốc rơi tự do (m/s²)' },
  F: { dim: [1, 1, -2, 0, 0, 0, 0], name: 'Lực (N)' },
  p_mom: { dim: [1, 1, -1, 0, 0, 0, 0], name: 'Động lượng (kg·m/s)' },
  k: { dim: [1, 0, -2, 0, 0, 0, 0], name: 'Độ cứng lò xo (N/m)' },
  rho: { dim: [1, -3, 0, 0, 0, 0, 0], name: 'Khối lượng riêng (kg/m³)' },
  p: { dim: [1, -1, -2, 0, 0, 0, 0], name: 'Áp suất (Pa)' },
  E: { dim: [1, 2, -2, 0, 0, 0, 0], name: 'Năng lượng / Công (J)' },
  W: { dim: [1, 2, -2, 0, 0, 0, 0], name: 'Công / Cơ năng (J)' },
  K: { dim: [1, 2, -2, 0, 0, 0, 0], name: 'Động năng (J)' },
  Q_heat: { dim: [1, 2, -2, 0, 0, 0, 0], name: 'Nhiệt lượng (J)' },
  P: { dim: [1, 2, -3, 0, 0, 0, 0], name: 'Công suất (W)' },
  G: { dim: [-1, 3, -2, 0, 0, 0, 0], name: 'Hằng số hấp dẫn G' },
  h_planck: { dim: [1, 2, -1, 0, 0, 0, 0], name: 'Hằng số Planck h' },
  // Electromagnetism
  I: { dim: [0, 0, 0, 1, 0, 0, 0], name: 'Cường độ dòng điện (A)' },
  q: { dim: [0, 0, 1, 1, 0, 0, 0], name: 'Điện tích (C)' },
  U: { dim: [1, 2, -3, -1, 0, 0, 0], name: 'Hiệu điện thế (V)' },
  R: { dim: [1, 2, -3, -2, 0, 0, 0], name: 'Điện trở (Ω)' },
  C: { dim: [-1, -2, 4, 2, 0, 0, 0], name: 'Điện dung (F)' },
  L: { dim: [1, 2, -2, -2, 0, 0, 0], name: 'Độ tự cảm (H)' },
  B: { dim: [1, 0, -2, -1, 0, 0, 0], name: 'Cảm ứng từ (T)' },
  E_field: { dim: [1, 1, -3, -1, 0, 0, 0], name: 'Cường độ điện trường (V/m)' },
  Phi: { dim: [1, 2, -2, -1, 0, 0, 0], name: 'Từ thông (Wb)' },
  // Thermodynamics & Optics
  Temp: { dim: [0, 0, 0, 0, 1, 0, 0], name: 'Nhiệt độ tuyệt đối (K)' },
  n: { dim: [0, 0, 0, 0, 0, 1, 0], name: 'Số mol (mol)' },
  R_gas: { dim: [1, 2, -2, 0, -1, -1, 0], name: 'Hằng số khí lí tưởng R' },
  k_B: { dim: [1, 2, -2, 0, -1, 0, 0], name: 'Hằng số Boltzmann' },
  Iv: { dim: [0, 0, 0, 0, 0, 0, 1], name: 'Cường độ sáng (cd)' },
  pi: { dim: [0, 0, 0, 0, 0, 0, 0], name: 'Hằng số π' },
};

function addDims(a: DimVector, b: DimVector, sign = 1): DimVector {
  return [
    a[0] + sign * b[0],
    a[1] + sign * b[1],
    a[2] + sign * b[2],
    a[3] + sign * b[3],
    a[4] + sign * b[4],
    a[5] + sign * b[5],
    a[6] + sign * b[6],
  ];
}

function scaleDim(a: DimVector, factor: number): DimVector {
  return a.map((v) => Number((v * factor).toFixed(4))) as DimVector;
}

export function dimsEqual(a: DimVector, b: DimVector): boolean {
  return a.every((v, i) => Math.abs(v - b[i]) < 1e-4);
}

export function formatDimVectorLatex(d: DimVector): string {
  const names = ['M', 'L', 'T', 'I', '\\Theta', 'N', 'J'];
  const parts: string[] = [];
  d.forEach((exp, idx) => {
    if (Math.abs(exp) > 1e-4) {
      const cleanExp = Number.isInteger(exp) ? String(exp) : exp.toFixed(2);
      parts.push(cleanExp === '1' ? `[${names[idx]}]` : `[${names[idx]}]^{${cleanExp}}`);
    }
  });
  return parts.length > 0 ? parts.join(' \\cdot ') : '1 \\; (\\text{Không thứ nguyên})';
}

function parseDimExpr(expr: string): { dim: DimVector; numericVal?: number } {
  const tokens = tokenizeMath(expr);
  if (tokens.length === 0) throw new Error('Vế biểu thức trống');
  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  function pExpr(): { dim: DimVector; numericVal?: number } {
    let left = pTerm();
    while (peek()?.type === 'op' && ((peek() as { val: string }).val === '+' || (peek() as { val: string }).val === '-')) {
      const op = (consume() as { val: string }).val;
      const right = pTerm();
      if (!dimsEqual(left.dim, right.dim)) {
        throw new Error(
          `Không thể cộng/trừ hai đại lượng khác thứ nguyên (${formatDimVectorLatex(left.dim)} và ${formatDimVectorLatex(right.dim)})`,
        );
      }
      const numVal =
        left.numericVal !== undefined && right.numericVal !== undefined
          ? op === '+'
            ? left.numericVal + right.numericVal
            : left.numericVal - right.numericVal
          : undefined;
      left = { dim: left.dim, numericVal: numVal };
    }
    return left;
  }

  function pTerm(): { dim: DimVector; numericVal?: number } {
    let left = pPow();
    while (peek()?.type === 'op' && ((peek() as { val: string }).val === '*' || (peek() as { val: string }).val === '/')) {
      const op = (consume() as { val: string }).val;
      const right = pPow();
      const dim = addDims(left.dim, right.dim, op === '*' ? 1 : -1);
      const numVal =
        left.numericVal !== undefined && right.numericVal !== undefined
          ? op === '*'
            ? left.numericVal * right.numericVal
            : left.numericVal / right.numericVal
          : undefined;
      left = { dim, numericVal: numVal };
    }
    return left;
  }

  function pPow(): { dim: DimVector; numericVal?: number } {
    const base = pUnary();
    if (peek()?.type === 'op' && (peek() as { val: string }).val === '^') {
      consume();
      const exp = pPow();
      if (!dimsEqual(exp.dim, ZERO_DIM) || exp.numericVal === undefined) {
        throw new Error('Số mũ phải là hằng số không thứ nguyên');
      }
      return {
        dim: scaleDim(base.dim, exp.numericVal),
        numericVal: base.numericVal !== undefined ? Math.pow(base.numericVal, exp.numericVal) : undefined,
      };
    }
    return base;
  }

  function pUnary(): { dim: DimVector; numericVal?: number } {
    if (peek()?.type === 'op' && ((peek() as { val: string }).val === '+' || (peek() as { val: string }).val === '-')) {
      const op = (consume() as { val: string }).val;
      const v = pUnary();
      return {
        dim: v.dim,
        numericVal: v.numericVal !== undefined ? (op === '-' ? -v.numericVal : v.numericVal) : undefined,
      };
    }
    return pPrim();
  }

  function pPrim(): { dim: DimVector; numericVal?: number } {
    const tok = peek();
    if (!tok) throw new Error('Thiếu đại lượng');
    if (tok.type === 'num') {
      consume();
      return { dim: ZERO_DIM, numericVal: tok.val };
    }
    if (tok.type === 'lparen') {
      consume();
      const v = pExpr();
      if (peek()?.type !== 'rparen') throw new Error('Thiếu ")"');
      consume();
      return v;
    }
    if (tok.type === 'id') {
      consume();
      if (peek()?.type === 'lparen') {
        consume();
        const inner = pExpr();
        if (peek()?.type !== 'rparen') throw new Error('Thiếu ")" sau hàm');
        consume();
        const fn = tok.val.toLowerCase();
        if (fn === 'sqrt') return { dim: scaleDim(inner.dim, 0.5) };
        if (fn === 'cbrt') return { dim: scaleDim(inner.dim, 1 / 3) };
        if (fn === 'abs') return { dim: inner.dim };
        if (['sin', 'cos', 'tan', 'exp', 'ln', 'log'].includes(fn)) {
          if (!dimsEqual(inner.dim, ZERO_DIM)) {
            throw new Error(`Đối số của hàm ${fn}(...) phải không thứ nguyên`);
          }
          return { dim: ZERO_DIM };
        }
        throw new Error(`Hàm chưa hỗ trợ trong kiểm tra thứ nguyên: ${tok.val}`);
      }
      const found = DIM_SYMBOL_TABLE[tok.val];
      if (!found) {
        throw new Error(`Chưa biết thứ nguyên của ký hiệu "${tok.val}". Xem bảng ký hiệu gợi ý bên dưới.`);
      }
      return { dim: found.dim };
    }
    throw new Error('Lỗi cú pháp công thức');
  }

  const out = pExpr();
  if (pos < tokens.length) throw new Error('Dư ký tự cuối biểu thức');
  return out;
}

export interface DimensionalCheckResult {
  ok: boolean;
  homogeneous: boolean;
  lhsDim?: DimVector;
  rhsDim?: DimVector;
  lhsLatex?: string;
  rhsLatex?: string;
  message: string;
}

export function checkFormulaDimensions(equation: string): DimensionalCheckResult {
  const parts = equation.split('=');
  if (parts.length !== 2) {
    return {
      ok: false,
      homogeneous: false,
      message: 'Hãy nhập phương trình có đúng 1 dấu "=" (ví dụ: v = sqrt(2*g*h) hoặc T = 2*pi*sqrt(l/g)).',
    };
  }
  try {
    const lhs = parseDimExpr(parts[0].trim());
    const rhs = parseDimExpr(parts[1].trim());
    const homogeneous = dimsEqual(lhs.dim, rhs.dim);
    return {
      ok: true,
      homogeneous,
      lhsDim: lhs.dim,
      rhsDim: rhs.dim,
      lhsLatex: formatDimVectorLatex(lhs.dim),
      rhsLatex: formatDimVectorLatex(rhs.dim),
      message: homogeneous
        ? 'Đồng nhất thứ nguyên! Vế trái và vế phải có cùng thứ nguyên SI.'
        : 'KHÔNG đồng nhất thứ nguyên! Công thức này chắc chắn sai về mặt vật lí.',
    };
  } catch (err) {
    return {
      ok: false,
      homogeneous: false,
      message: err instanceof Error ? err.message : 'Lỗi phân tích thứ nguyên.',
    };
  }
}
