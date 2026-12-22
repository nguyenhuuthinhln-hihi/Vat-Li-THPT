import * as CFBModule from 'cfb';

const CFB = ((CFBModule as unknown as { default?: typeof CFBModule }).default ??
  CFBModule) as typeof CFBModule;

export interface MtefDecodeResult {
  ok: boolean;
  latex: string;
  version?: number;
  error?: string;
}

/**
 * Bảng ánh xạ mã ký tự font Symbol (8-bit Adobe Symbol / Windows Symbol encoding)
 * thường gặp trong MTEF v3 (Equation.3) và một số ký tự MathType v5 không có MTCode.
 */
const SYMBOL_FONT_MAP: Record<number, string> = {
  0x20: ' ',
  0x21: '!',
  0x22: '\\forall ',
  0x23: '#',
  0x24: '\\exists ',
  0x25: '\\%',
  0x26: '\\&',
  0x27: '\\ni ',
  0x28: '(',
  0x29: ')',
  0x2a: '*',
  0x2b: '+',
  0x2c: ',',
  0x2d: '-',
  0x2e: '.',
  0x2f: '/',
  0x30: '0',
  0x31: '1',
  0x32: '2',
  0x33: '3',
  0x34: '4',
  0x35: '5',
  0x36: '6',
  0x37: '7',
  0x38: '8',
  0x39: '9',
  0x3a: ':',
  0x3b: ';',
  0x3c: '<',
  0x3d: '=',
  0x3e: '>',
  0x3f: '?',
  0x40: '\\cong ',
  0x41: 'A',
  0x42: 'B',
  0x43: 'X',
  0x44: '\\Delta ',
  0x45: 'E',
  0x46: '\\Phi ',
  0x47: '\\Gamma ',
  0x48: 'H',
  0x49: 'I',
  0x4a: '\\vartheta ',
  0x4b: 'K',
  0x4c: '\\Lambda ',
  0x4d: 'M',
  0x4e: 'N',
  0x4f: 'O',
  0x50: '\\Pi ',
  0x51: '\\Theta ',
  0x52: 'P',
  0x53: '\\Sigma ',
  0x54: 'T',
  0x55: '\\Upsilon ',
  0x56: '\\varsigma ',
  0x57: '\\Omega ',
  0x58: '\\Xi ',
  0x59: '\\Psi ',
  0x5a: 'Z',
  0x5b: '[',
  0x5c: '\\therefore ',
  0x5d: ']',
  0x5e: '\\perp ',
  0x5f: '_',
  0x61: '\\alpha ',
  0x62: '\\beta ',
  0x63: '\\chi ',
  0x64: '\\delta ',
  0x65: '\\varepsilon ',
  0x66: '\\varphi ',
  0x67: '\\gamma ',
  0x68: '\\eta ',
  0x69: '\\iota ',
  0x6a: '\\phi ',
  0x6b: '\\kappa ',
  0x6c: '\\lambda ',
  0x6d: '\\mu ',
  0x6e: '\\nu ',
  0x6f: 'o',
  0x70: '\\pi ',
  0x71: '\\theta ',
  0x72: '\\rho ',
  0x73: '\\sigma ',
  0x74: '\\tau ',
  0x75: '\\upsilon ',
  0x76: '\\varpi ',
  0x77: '\\omega ',
  0x78: '\\xi ',
  0x79: '\\psi ',
  0x7a: '\\zeta ',
  0x7b: '\\{',
  0x7c: '|',
  0x7d: '\\}',
  0x7e: '\\sim ',
  0xa0: ' ',
  0xa1: '\\Upsilon ',
  0xa2: "'",
  0xa3: '\\le ',
  0xa4: '/',
  0xa5: '\\infty ',
  0xa6: 'f',
  0xab: '\\leftrightarrow ',
  0xac: '\\leftarrow ',
  0xad: '\\uparrow ',
  0xae: '\\rightarrow ',
  0xaf: '\\downarrow ',
  0xb0: '^\\circ',
  0xb1: '\\pm ',
  0xb2: "''",
  0xb3: '\\ge ',
  0xb4: '\\times ',
  0xb5: '\\propto ',
  0xb6: '\\partial ',
  0xb7: '\\cdot ',
  0xb8: '\\div ',
  0xb9: '\\ne ',
  0xba: '\\equiv ',
  0xbb: '\\approx ',
  0xbc: '\\dots ',
  0xc5: '\\oplus ',
  0xc6: '\\otimes ',
  0xc7: '\\emptyset ',
  0xc8: '\\cap ',
  0xc9: '\\cup ',
  0xcc: '\\subset ',
  0xcd: '\\subseteq ',
  0xce: '\\in ',
  0xcf: '\\notin ',
  0xd0: '\\angle ',
  0xd1: '\\nabla ',
  0xd5: '\\prod ',
  0xd6: '\\sqrt{}',
  0xd7: '\\cdot ',
  0xd8: '\\neg ',
  0xd9: '\\wedge ',
  0xda: '\\vee ',
  0xdb: '\\Leftrightarrow ',
  0xdc: '\\Leftarrow ',
  0xdd: '\\Uparrow ',
  0xde: '\\Rightarrow ',
  0xdf: '\\Downarrow ',
  0xe1: '\\langle ',
  0xe5: '\\sum ',
  0xf1: '\\rangle ',
  0xf2: '\\int ',
};

/**
 * Ánh xạ MTCode (Unicode BMP + MathType Private Use Area 0xE000..0xF8FF) sang LaTeX chuẩn KaTeX.
 */
const MTCODE_MAP: Record<number, string> = {
  // Whitespace / invisible MathType spaces
  0x0020: ' ',
  0x00a0: '\\,',
  0x2002: '\\,',
  0x2003: '\\;',
  0x2004: '\\,',
  0x2005: '\\,',
  0x2006: '\\,',
  0x2009: '\\,',
  0x200a: '\\,',
  0xef00: '', // zero-width / alignment mark
  0xef01: '\\,',
  0xef02: '\\,',
  0xef03: '\\;',
  0xef04: '\\quad ',
  0xef05: '\\;',
  0xef06: '',
  0xef07: '',
  0xef08: '',
  // Basic punctuation / special LaTeX escapes
  0x0025: '\\%',
  0x0026: '\\&',
  0x005c: '\\backslash ',
  0x007b: '\\{',
  0x007d: '\\}',
  0x00b0: '^\\circ',
  0x00b1: '\\pm ',
  0x00b5: '\\mu ',
  0x00b7: '\\cdot ',
  0x00d7: '\\times ',
  0x00f7: '\\div ',
  // Greek uppercase
  0x0391: 'A',
  0x0392: 'B',
  0x0393: '\\Gamma ',
  0x0394: '\\Delta ',
  0x0395: 'E',
  0x0396: 'Z',
  0x0397: 'H',
  0x0398: '\\Theta ',
  0x0399: 'I',
  0x039a: 'K',
  0x039b: '\\Lambda ',
  0x039c: 'M',
  0x039d: 'N',
  0x039e: '\\Xi ',
  0x039f: 'O',
  0x03a0: '\\Pi ',
  0x03a1: 'P',
  0x03a3: '\\Sigma ',
  0x03a4: 'T',
  0x03a5: '\\Upsilon ',
  0x03a6: '\\Phi ',
  0x03a7: 'X',
  0x03a8: '\\Psi ',
  0x03a9: '\\Omega ',
  // Greek lowercase
  0x03b1: '\\alpha ',
  0x03b2: '\\beta ',
  0x03b3: '\\gamma ',
  0x03b4: '\\delta ',
  0x03b5: '\\varepsilon ',
  0x03b6: '\\zeta ',
  0x03b7: '\\eta ',
  0x03b8: '\\theta ',
  0x03b9: '\\iota ',
  0x03ba: '\\kappa ',
  0x03bb: '\\lambda ',
  0x03bc: '\\mu ',
  0x03bd: '\\nu ',
  0x03be: '\\xi ',
  0x03bf: 'o',
  0x03c0: '\\pi ',
  0x03c1: '\\rho ',
  0x03c2: '\\varsigma ',
  0x03c3: '\\sigma ',
  0x03c4: '\\tau ',
  0x03c5: '\\upsilon ',
  0x03c6: '\\varphi ',
  0x03c7: '\\chi ',
  0x03c8: '\\psi ',
  0x03c9: '\\omega ',
  0x03d1: '\\vartheta ',
  0x03d5: '\\phi ',
  0x03d6: '\\varpi ',
  0x03f0: '\\varkappa ',
  0x03f1: '\\varrho ',
  0x03f5: '\\epsilon ',
  // Arrows, primes, dashes
  0x2013: '-',
  0x2014: '-',
  0x2022: '\\cdot ',
  0x2026: '\\dots ',
  0x2032: "'",
  0x2033: "''",
  0x2034: "'''",
  0x210f: '\\hbar ',
  0x2126: '\\Omega ',
  0x212b: '\\text{\\AA}',
  0x2190: '\\leftarrow ',
  0x2191: '\\uparrow ',
  0x2192: '\\rightarrow ',
  0x2193: '\\downarrow ',
  0x2194: '\\leftrightarrow ',
  0x21d0: '\\Leftarrow ',
  0x21d2: '\\Rightarrow ',
  0x21d4: '\\Leftrightarrow ',
  // Math operators
  0x2200: '\\forall ',
  0x2202: '\\partial ',
  0x2203: '\\exists ',
  0x2205: '\\emptyset ',
  0x2206: '\\Delta ',
  0x2207: '\\nabla ',
  0x2208: '\\in ',
  0x2209: '\\notin ',
  0x220f: '\\prod ',
  0x2211: '\\sum ',
  0x2212: '-',
  0x2213: '\\mp ',
  0x2215: '/',
  0x2217: '*',
  0x2218: '\\circ ',
  0x2219: '\\cdot ',
  0x221a: '\\sqrt{}',
  0x221d: '\\propto ',
  0x221e: '\\infty ',
  0x2220: '\\angle ',
  0x2225: '\\parallel ',
  0x2227: '\\wedge ',
  0x2228: '\\vee ',
  0x2229: '\\cap ',
  0x222a: '\\cup ',
  0x222b: '\\int ',
  0x222c: '\\iint ',
  0x222d: '\\iiint ',
  0x222e: '\\oint ',
  0x2234: '\\therefore ',
  0x2235: '\\because ',
  0x223c: '\\sim ',
  0x2243: '\\simeq ',
  0x2245: '\\cong ',
  0x2248: '\\approx ',
  0x2260: '\\ne ',
  0x2261: '\\equiv ',
  0x2264: '\\le ',
  0x2265: '\\ge ',
  0x226a: '\\ll ',
  0x226b: '\\gg ',
  0x2282: '\\subset ',
  0x2283: '\\supset ',
  0x2286: '\\subseteq ',
  0x2287: '\\supseteq ',
  0x2295: '\\oplus ',
  0x2297: '\\otimes ',
  0x22a5: '\\perp ',
  0x22c5: '\\cdot ',
  0x22ef: '\\cdots ',
  0x2329: '\\langle ',
  0x232a: '\\rangle ',
  0x27e8: '\\langle ',
  0x27e9: '\\rangle ',
  // MathType PUA common glyphs
  0xe90b: '\\cdot ',
  0xe98f: '\\Delta ',
  0xeb00: '\\vec{}',
  0xed10: '\\le ',
  0xed11: '\\ge ',
  0xee04: '\\, ',
  0xee05: '\\; ',
  0xee06: '\\quad ',
  0xf020: ' ',
  0xf02b: '+',
  0xf02d: '-',
  0xf03d: '=',
  0xf0a3: '\\le ',
  0xf0b0: '^\\circ',
  0xf0b1: '\\pm ',
  0xf0b3: '\\ge ',
  0xf0b4: '\\times ',
  0xf0b7: '\\cdot ',
  0xf0b8: '\\div ',
  0xf0b9: '\\ne ',
  0xf0bb: '\\approx ',
  0xf0d7: '\\cdot ',
  0xf0de: '\\Rightarrow ',
  0xf0db: '\\Leftrightarrow ',
};

/**
 * Các tên hàm toán học chuẩn trong Vật lí để đổi sang \sin, \cos... khi gõ nối tiếp.
 */
const KNOWN_MATH_FUNCTIONS = [
  'arcsin',
  'arccos',
  'arctan',
  'sinh',
  'cosh',
  'tanh',
  'sin',
  'cos',
  'tan',
  'cot',
  'sec',
  'csc',
  'log',
  'ln',
  'lg',
  'lim',
  'max',
  'min',
  'exp',
  'const',
];

// MTEF v5 record IDs
const REC_END = 0;
const REC_LINE = 1;
const REC_CHAR = 2;
const REC_TMPL = 3;
const REC_PILE = 4;
const REC_MATRIX = 5;
const REC_EMBELL = 6;
const REC_RULER = 7;
const REC_FONT_STYLE_DEF = 8;
const REC_SIZE = 9;
const REC_FULL = 10;
const REC_SUB = 11;
const REC_SUB2 = 12;
const REC_SYM = 13;
const REC_SUBSYM = 14;
const REC_COLOR = 15;
const REC_COLOR_DEF = 16;
const REC_FONT_DEF = 17;
const REC_EQN_PREFS = 18;
const REC_ENCODING_DEF = 19;
const REC_FUTURE = 100;

// MTEF option flags
const OPT_NUDGE = 0x08;
// LINE options
const OPT_LINE_NULL = 0x01;
const OPT_LINE_RULER = 0x02;
const OPT_LINE_LSPACE = 0x04;
// CHAR options (MTEF v5)
const OPT_CHAR_EMBELL = 0x01;
const OPT_CHAR_ENC_CHAR_8 = 0x04;
const OPT_CHAR_ENC_CHAR_16 = 0x10;
const OPT_CHAR_ENC_NO_MTCODE = 0x20;
// PILE options
const OPT_PILE_RULER = 0x02;

interface ParsedNode {
  kind: 'line' | 'char' | 'tmpl' | 'pile' | 'matrix' | 'null';
  latex: string;
}

class ByteReader {
  readonly data: Uint8Array;
  pos: number;
  readonly end: number;

  constructor(data: Uint8Array, start = 0, end = data.length) {
    this.data = data;
    this.pos = start;
    this.end = Math.min(end, data.length);
  }

  get remaining(): number {
    return this.end - this.pos;
  }

  eof(): boolean {
    return this.pos >= this.end;
  }

  readU8(): number {
    if (this.pos >= this.end) throw new Error('MTEF unexpected EOF');
    return this.data[this.pos++];
  }

  readU16LE(): number {
    if (this.pos + 2 > this.end) throw new Error('MTEF unexpected EOF (u16)');
    const lo = this.data[this.pos++];
    const hi = this.data[this.pos++];
    return lo | (hi << 8);
  }

  readI16LE(): number {
    const v = this.readU16LE();
    return v >= 0x8000 ? v - 0x10000 : v;
  }

  readUnsignedInt(): number {
    const b = this.readU8();
    return b === 0xff ? this.readU16LE() : b;
  }

  readSignedInt(): number {
    const b = this.readU8();
    if (b === 0xff) {
      return this.readU16LE() - 32768;
    }
    return b - 128;
  }

  readNullString(): string {
    let s = '';
    while (!this.eof()) {
      const b = this.readU8();
      if (b === 0) break;
      s += String.fromCharCode(b);
    }
    return s;
  }

  readNudge(): void {
    const b1 = this.readU8();
    const b2 = this.readU8();
    if (b1 === 128 && b2 === 128) {
      this.readI16LE();
      this.readI16LE();
    }
  }

  /**
   * Đọc mảng kích thước nén theo nibble trong bản ghi EQN_PREFS (MTEF v5).
   * Mỗi phần tử kết thúc bằng nibble 0xF.
   */
  skipDimensionArray(): void {
    const count = this.readU8();
    if (count === 0) return;
    let terminated = 0;
    let haveBufferedByte = false;
    let currentByte = 0;

    while (terminated < count && !this.eof()) {
      let nibble: number;
      if (!haveBufferedByte) {
        currentByte = this.readU8();
        nibble = (currentByte >> 4) & 0x0f;
        haveBufferedByte = true;
      } else {
        nibble = currentByte & 0x0f;
        haveBufferedByte = false;
      }
      if (nibble === 0x0f) {
        terminated += 1;
      }
    }
  }
}

function applyEmbellishment(base: string, embellType: number): string {
  const b = base.trim();
  if (!b) return base;
  switch (embellType) {
    case 2: // emb1DOT
      return `\\dot{${b}}`;
    case 3: // emb2DOT
      return `\\ddot{${b}}`;
    case 4: // emb3DOT
      return `\\dddot{${b}}`;
    case 5: // emb1PRIME
      return `${b}'`;
    case 6: // emb2PRIME
      return `${b}''`;
    case 7: // embBPRIME (back prime)
      return `${b}'`;
    case 8: // embTILDE
      return `\\tilde{${b}}`;
    case 9: // embHAT
      return `\\hat{${b}}`;
    case 10: // embNOT
      return `\\not ${b}`;
    case 11: // embRARROW (over right arrow -> vector!)
    case 14: // embR1ARROW (over right harpoon)
      return `\\vec{${b}}`;
    case 12: // embLARROW
    case 15: // embL1ARROW
      return `\\overleftarrow{${b}}`;
    case 13: // embBARROW (double-headed arrow)
      return `\\overleftrightarrow{${b}}`;
    case 16: // embMBAR (mid bar)
    case 17: // embOBAR (over bar)
      return `\\bar{${b}}`;
    case 18: // emb3PRIME
      return `${b}'''`;
    case 19: // embFROWN
    case 20: // embSMILE
      return `\\widehat{${b}}`;
    case 21: // embX_BARS (cross out)
      return b;
    case 22: // embUP_BAR
    case 23: // embDOWN_BAR
      return b;
    case 24: // emb4DOT
      return `\\ddot{${b}}`;
    case 25: // embU_1DOT
    case 26: // embU_2DOT
    case 27: // embU_3DOT
    case 28: // embU_4DOT
      return b;
    case 29: // embU_BAR
      return `\\underline{${b}}`;
    case 30: // embU_TILDE
      return `\\underline{${b}}`;
    case 31: // embU_FROWN
    case 32: // embU_SMILE
      return b;
    case 33: // embU_RARROW
      return `\\underrightarrow{${b}}`;
    case 34: // embU_LARROW
      return `\\underleftarrow{${b}}`;
    case 35: // embU_BARROW
      return `\\underleftrightarrow{${b}}`;
    default:
      return b;
  }
}

function wrapVectorLatex(inner: string, variation: number): string {
  const clean = inner.trim();
  if (!clean) return '';
  // Variation bits in tmVEC (31) / tmARROW (14):
  // bit 0 (0x01) = left arrow, bit 1 (0x02) = right arrow, bit 2 (0x04) = under
  const isLeft = (variation & 0x01) !== 0;
  const isRight = (variation & 0x02) !== 0;
  const isUnder = (variation & 0x04) !== 0;

  if (isUnder) {
    if (isLeft && isRight) return `\\underleftrightarrow{${clean}}`;
    if (isLeft) return `\\underleftarrow{${clean}}`;
    return `\\underrightarrow{${clean}}`;
  }
  if (isLeft && isRight) return `\\overleftrightarrow{${clean}}`;
  if (isLeft && !isRight) return `\\overleftarrow{${clean}}`;

  // Single letter/symbol -> \vec{F}, multi-character (e.g. AB) -> \overrightarrow{AB}
  const plainLen = clean.replace(/\\[a-zA-Z]+/g, 'X').replace(/[{}\s]/g, '').length;
  return plainLen <= 1 ? `\\vec{${clean}}` : `\\overrightarrow{${clean}}`;
}

function formatLineTokens(nodes: ParsedNode[]): string {
  let out = '';
  for (let i = 0; i < nodes.length; i++) {
    const cur = nodes[i];
    if (cur.kind === 'null' || !cur.latex) continue;
    const part = cur.latex;

    // Avoid glueing LaTeX command names into following ASCII letters (e.g. \alpha + x -> \alpha x)
    if (
      out.length > 0 &&
      /\\[a-zA-Z]+$/.test(out) &&
      /^[a-zA-Z]/.test(part)
    ) {
      out += ' ';
    }
    out += part;
  }
  return out;
}

function postProcessLatex(raw: string): string {
  let s = raw
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/\{\s+/g, '{')
    .replace(/\s+\}/g, '}')
    .replace(/\s+\^/g, '^')
    .replace(/\s+_/g, '_')
    .trim();

  // Chuẩn hóa tên hàm Vật lí/Toán học (sin, cos, tan, log, ln...) khi chưa có dấu \
  const fnPattern = new RegExp(`(?<!\\\\)\\b(${KNOWN_MATH_FUNCTIONS.join('|')})\\b`, 'g');
  s = s.replace(fnPattern, (m) => (m === 'const' ? '\\text{const}' : `\\${m}`));

  // Dọn khoảng trắng thừa quanh toán tử nhưng giữ an toàn với lệnh LaTeX
  s = s
    .replace(/\\vec\s*\{\s*([^}]+?)\s*\}/g, '\\vec{$1}')
    .replace(/\\overrightarrow\s*\{\s*([^}]+?)\s*\}/g, '\\overrightarrow{$1}')
    .replace(/\\frac\s*\{\s*([^}]*)\s*\}\s*\{\s*([^}]*)\s*\}/g, '\\frac{$1}{$2}')
    .replace(/\s{2,}/g, ' ')
    .trim();

  return s;
}

class MtefParser {
  private reader: ByteReader;
  private version: number;
  private fontNames = new Map<number, string>();
  private nextFontDefId = 1;
  private depth = 0;

  constructor(data: Uint8Array, start: number, end: number, version: number) {
    this.reader = new ByteReader(data, start, end);
    this.version = version;
  }

  private isSymbolTypeface(typeface: number): boolean {
    if (typeface === 4 || typeface === 5 || typeface === 6 || typeface === 11) {
      return true;
    }
    if (typeface < 0) {
      const name = (this.fontNames.get(-typeface) || '').toLowerCase();
      return (
        name.includes('symbol') ||
        name.includes('mt extra') ||
        name.includes('mtextra') ||
        name.includes('euclid symbol') ||
        name.includes('euclid extra')
      );
    }
    return false;
  }

  private decodeCharCode(typeface: number, mtcode: number | null, fontPos: number | null): string {
    // 1. Ưu tiên MTCode (16-bit Unicode / MathType code) trong MTEF v5
    if (mtcode !== null && mtcode !== 0) {
      if (mtcode in MTCODE_MAP) {
        return MTCODE_MAP[mtcode];
      }
      // MathType PUA 0xF000..0xF0FF (Windows Symbol font mapped into PUA)
      if (mtcode >= 0xf020 && mtcode <= 0xf0ff) {
        const low = mtcode & 0xff;
        if (low in SYMBOL_FONT_MAP) return SYMBOL_FONT_MAP[low];
      }
      // Nếu là chữ ASCII in được
      if (mtcode >= 0x20 && mtcode <= 0x7e) {
        const ch = String.fromCharCode(mtcode);
        if (this.version <= 3 && this.isSymbolTypeface(typeface) && mtcode in SYMBOL_FONT_MAP) {
          return SYMBOL_FONT_MAP[mtcode];
        }
        return ch;
      }
      // Ký tự Unicode hợp lệ (kể cả tiếng Việt trong công thức như \text{đ})
      if (mtcode >= 0x80 && mtcode < 0xe000) {
        return String.fromCharCode(mtcode);
      }
    }

    // 2. Fallback qua mã vị trí font (fontPos) cho MTEF v3 hoặc ký tự không có MTCode
    if (fontPos !== null && fontPos !== 0) {
      if (this.isSymbolTypeface(typeface) && fontPos in SYMBOL_FONT_MAP) {
        return SYMBOL_FONT_MAP[fontPos];
      }
      if (fontPos in MTCODE_MAP) {
        return MTCODE_MAP[fontPos];
      }
      if (fontPos >= 0x20 && fontPos <= 0x7e) {
        return String.fromCharCode(fontPos);
      }
    }

    return '';
  }

  private readRuler(): void {
    const nStops = this.reader.readU8();
    for (let i = 0; i < nStops; i++) {
      this.reader.readU8(); // tab stop type
      this.reader.readU16LE(); // tab stop offset
    }
  }

  private readSize(): void {
    const lsize = this.reader.readU8();
    if (lsize === 101) {
      // Explicit point size
      this.reader.readU16LE();
    } else if (lsize === 100) {
      // Large delta
      this.reader.readU8();
      this.reader.readI16LE();
    } else {
      // Standard lsize + dsize byte
      this.reader.readU8();
    }
  }

  private readEqnPrefs(): void {
    this.reader.readU8(); // options (always 0)
    this.reader.skipDimensionArray(); // sizes
    this.reader.skipDimensionArray(); // spaces
    const styleCount = this.reader.readU8();
    for (let i = 0; i < styleCount; i++) {
      const fontDefIdx = this.reader.readUnsignedInt();
      if (fontDefIdx !== 0) {
        this.reader.readU8(); // charStyle
      }
    }
  }

  private readFontDef(): void {
    this.reader.readUnsignedInt(); // encDefIndex
    const name = this.reader.readNullString();
    this.fontNames.set(this.nextFontDefId++, name);
  }

  private readFontStyleDef(): void {
    this.reader.readUnsignedInt(); // fontDefIndex
    this.reader.readU8(); // charStyle
  }

  private readColorDef(): void {
    const opts = this.reader.readU8();
    const isCmyk = (opts & 0x01) !== 0;
    const hasName = (opts & 0x04) !== 0;
    const count = isCmyk ? 4 : 3;
    for (let i = 0; i < count; i++) {
      this.reader.readU16LE();
    }
    if (hasName) {
      this.reader.readNullString();
    }
  }

  private readEmbellList(): number[] {
    const embells: number[] = [];
    while (!this.reader.eof()) {
      const tag = this.reader.readU8();
      const recType = this.version >= 5 ? tag : tag & 0x0f;
      if (recType === REC_END) break;
      if (recType === REC_EMBELL) {
        const opts = this.version >= 5 ? this.reader.readU8() : (tag >> 4) & 0x0f;
        if (opts & OPT_NUDGE) this.reader.readNudge();
        const embType = this.reader.readU8();
        embells.push(embType);
      } else {
        // Unexpected record inside embellishment list — abort cleanly to avoid infinite loop
        break;
      }
    }
    return embells;
  }

  private readChar(options: number): ParsedNode {
    if (options & OPT_NUDGE) {
      this.reader.readNudge();
    }

    let typeface = 0;
    let mtcode: number | null = null;
    let fontPos: number | null = null;

    if (this.version >= 5) {
      typeface = this.reader.readSignedInt();
      if (!(options & OPT_CHAR_ENC_NO_MTCODE)) {
        mtcode = this.reader.readU16LE();
      }
      if (options & OPT_CHAR_ENC_CHAR_8) {
        fontPos = this.reader.readU8();
      } else if (options & OPT_CHAR_ENC_CHAR_16) {
        fontPos = this.reader.readU16LE();
      }
    } else {
      // MTEF v3
      typeface = this.reader.readU8() - 128;
      const rawCode = this.reader.readU16LE();
      mtcode = rawCode;
      fontPos = rawCode & 0xff;
    }

    let latex = this.decodeCharCode(typeface, mtcode, fontPos);

    if (options & OPT_CHAR_EMBELL) {
      const embells = this.readEmbellList();
      for (const emb of embells) {
        latex = applyEmbellishment(latex, emb);
      }
    }

    return { kind: 'char', latex };
  }

  private readLine(options: number): ParsedNode {
    if (options & OPT_NUDGE) this.reader.readNudge();
    if (options & OPT_LINE_LSPACE) this.reader.readU16LE();
    if (options & OPT_LINE_RULER) {
      // Ruler record follows right away (tag + payload or direct)
      const peek = this.reader.readU8();
      const recType = this.version >= 5 ? peek : peek & 0x0f;
      if (recType === REC_RULER) {
        this.readRuler();
      } else {
        this.reader.pos -= 1;
        this.readRuler();
      }
    }
    if (options & OPT_LINE_NULL) {
      return { kind: 'null', latex: '' };
    }
    const children = this.readObjectList();
    return { kind: 'line', latex: formatLineTokens(children) };
  }

  private readPile(options: number): ParsedNode {
    if (options & OPT_NUDGE) this.reader.readNudge();
    this.reader.readU8(); // halign
    this.reader.readU8(); // valign
    if (options & OPT_PILE_RULER) {
      const peek = this.reader.readU8();
      const recType = this.version >= 5 ? peek : peek & 0x0f;
      if (recType === REC_RULER) {
        this.readRuler();
      } else {
        this.reader.pos -= 1;
        this.readRuler();
      }
    }
    const lines = this.readObjectList().filter((n) => n.kind !== 'null' && n.latex.trim());
    if (lines.length === 0) return { kind: 'pile', latex: '' };
    if (lines.length === 1) return { kind: 'pile', latex: lines[0].latex };
    return {
      kind: 'pile',
      latex: `\\begin{aligned} ${lines.map((l) => l.latex).join(' \\\\ ')} \\end{aligned}`,
    };
  }

  private readMatrix(options: number): ParsedNode {
    if (options & OPT_NUDGE) this.reader.readNudge();
    this.reader.readU8(); // valign
    this.reader.readU8(); // h_just
    this.reader.readU8(); // v_just
    const rows = this.reader.readU8();
    const cols = this.reader.readU8();
    // Row & column partition line bit arrays (2 bits per partition -> ceil((n+1)/4) bytes)
    const rowPartBytes = Math.ceil((rows + 1) / 4);
    const colPartBytes = Math.ceil((cols + 1) / 4);
    for (let i = 0; i < rowPartBytes + colPartBytes; i++) {
      this.reader.readU8();
    }
    const cells = this.readObjectList().filter(
      (n) => n.kind === 'line' || n.kind === 'pile' || n.kind === 'null',
    );
    if (rows <= 0 || cols <= 0) return { kind: 'matrix', latex: '' };
    const rowStrs: string[] = [];
    for (let r = 0; r < rows; r++) {
      const colStrs: string[] = [];
      for (let c = 0; c < cols; c++) {
        colStrs.push((cells[r * cols + c]?.latex || '').trim());
      }
      rowStrs.push(colStrs.join(' & '));
    }
    return {
      kind: 'matrix',
      latex: `\\begin{matrix} ${rowStrs.join(' \\\\ ')} \\end{matrix}`,
    };
  }

  private readTmpl(options: number): ParsedNode {
    if (options & OPT_NUDGE) this.reader.readNudge();
    const selector = this.reader.readU8();
    const v1 = this.reader.readU8();
    const variation = (v1 & 0x80) !== 0 ? (v1 & 0x7f) | (this.reader.readU8() << 8) : v1;
    this.reader.readU8(); // template-specific options

    const subObjects = this.readObjectList();
    // Preserve slot positions (LINE, PILE, MATRIX, NULL) while ignoring decorative fence CHARs
    const slots: Array<string | null> = subObjects
      .filter((n) => n.kind === 'line' || n.kind === 'pile' || n.kind === 'matrix' || n.kind === 'null')
      .map((n) => (n.kind === 'null' ? null : n.latex.trim()));

    const nonNullSlots = slots.filter((s): s is string => s !== null && s.length > 0);
    const s0 = slots[0] ?? '';
    const s1 = slots[1] ?? '';
    const s2 = slots[2] ?? '';

    switch (selector) {
      // Fences / Brackets (0..9)
      case 0: // tmANGLE
        return { kind: 'tmpl', latex: `\\left\\langle ${s0} \\right\\rangle` };
      case 1: {
        // tmPAREN (variation: 0x01=left, 0x02=right, 0x03 or 0x00=both)
        const hasL = variation === 0 || (variation & 0x01) !== 0;
        const hasR = variation === 0 || (variation & 0x02) !== 0;
        return {
          kind: 'tmpl',
          latex: `${hasL ? '\\left(' : '\\left.'}${s0}${hasR ? '\\right)' : '\\right.'}`,
        };
      }
      case 2: {
        // tmBRACE (hệ phương trình thường chỉ có ngoặc trái { với variation = 0x01!)
        const hasL = variation === 0 || (variation & 0x01) !== 0;
        const hasR = variation === 0 || (variation & 0x02) !== 0;
        return {
          kind: 'tmpl',
          latex: `${hasL ? '\\left\\{' : '\\left.'}${s0}${hasR ? '\\right\\}' : '\\right.'}`,
        };
      }
      case 3: {
        // tmBRACK
        const hasL = variation === 0 || (variation & 0x01) !== 0;
        const hasR = variation === 0 || (variation & 0x02) !== 0;
        return {
          kind: 'tmpl',
          latex: `${hasL ? '\\left[' : '\\left.'}${s0}${hasR ? '\\right]' : '\\right.'}`,
        };
      }
      case 4: // tmBAR (|x|)
        return { kind: 'tmpl', latex: `\\left| ${s0} \\right|` };
      case 5: // tmDBAR (||x||)
        return { kind: 'tmpl', latex: `\\left\\| ${s0} \\right\\|` };
      case 6: // tmFLOOR
        return { kind: 'tmpl', latex: `\\left\\lfloor ${s0} \\right\\rfloor` };
      case 7: // tmCEILING
        return { kind: 'tmpl', latex: `\\left\\lceil ${s0} \\right\\rceil` };
      case 8: // tmLBLB
        return { kind: 'tmpl', latex: `\\left[ ${s0} \\right[` };
      case 9: // tmRBRB
        return { kind: 'tmpl', latex: `\\left] ${s0} \\right]` };

      // Radical / Root (10)
      case 10: {
        // tmROOT: slot 0 = radicand, slot 1 = index (when variation === 1)
        const deg = s1.trim();
        return {
          kind: 'tmpl',
          latex: deg ? `\\sqrt[${deg}]{${s0}}` : `\\sqrt{${s0}}`,
        };
      }

      // Fraction (11)
      case 11: {
        // tmFRACT: slot 0 = numerator, slot 1 = denominator
        if (variation & 0x02) {
          return { kind: 'tmpl', latex: `${s0}/${s1}` };
        }
        return { kind: 'tmpl', latex: `\\frac{${s0 || ' '}}{${s1 || ' '}}` };
      }

      // Underbar (12) / Overbar (13)
      case 12:
        return { kind: 'tmpl', latex: `\\underline{${s0}}` };
      case 13:
        return { kind: 'tmpl', latex: `\\overline{${s0}}` };

      // Arrow template (14) & Vector template (31)
      case 14:
      case 31: {
        // tmARROW / tmVEC
        const content = nonNullSlots[0] || s0;
        return { kind: 'tmpl', latex: wrapVectorLatex(content, variation) };
      }

      // Integrals (15)
      case 15: {
        // tmINTEG: slot 0 = integrand, slot 1 = lower limit, slot 2 = upper limit
        const op =
          (variation & 0x04) !== 0
            ? '\\oint'
            : (variation & 0x02) !== 0
              ? '\\iint'
              : (variation & 0x03) === 3
                ? '\\iiint'
                : '\\int';
        return {
          kind: 'tmpl',
          latex: `${op}${s1 ? `_{${s1}}` : ''}${s2 ? `^{${s2}}` : ''} ${s0}`,
        };
      }

      // Big operators: SUM (16), PROD (17), COPROD (18), UNION (19), INTER (20)
      case 16:
        return { kind: 'tmpl', latex: `\\sum${s1 ? `_{${s1}}` : ''}${s2 ? `^{${s2}}` : ''} ${s0}` };
      case 17:
        return { kind: 'tmpl', latex: `\\prod${s1 ? `_{${s1}}` : ''}${s2 ? `^{${s2}}` : ''} ${s0}` };
      case 18:
        return { kind: 'tmpl', latex: `\\coprod${s1 ? `_{${s1}}` : ''}${s2 ? `^{${s2}}` : ''} ${s0}` };
      case 19:
        return { kind: 'tmpl', latex: `\\bigcup${s1 ? `_{${s1}}` : ''}${s2 ? `^{${s2}}` : ''} ${s0}` };
      case 20:
        return { kind: 'tmpl', latex: `\\bigcap${s1 ? `_{${s1}}` : ''}${s2 ? `^{${s2}}` : ''} ${s0}` };

      // Limit (23)
      case 23:
        return { kind: 'tmpl', latex: `${s0 || '\\lim'}${s1 ? `_{${s1}}` : ''}${s2 ? `^{${s2}}` : ''}` };

      // Horizontal brace / bracket (24, 25)
      case 24:
        return {
          kind: 'tmpl',
          latex:
            variation & 0x01
              ? `\\overbrace{${s0}}^{${s1}}`
              : `\\underbrace{${s0}}_{${s1}}`,
        };
      case 25:
        return { kind: 'tmpl', latex: s1 ? `${s0}_{${s1}}` : s0 };

      // Subscript (27), Superscript (28), Sub+Sup (29)
      case 27: {
        const sub = slots[0] ?? nonNullSlots[0] ?? '';
        return { kind: 'tmpl', latex: sub ? `_{${sub}}` : '' };
      }
      case 28: {
        // Trong MTEF v5, tmSUP thường có slots = [null, sup] hoặc [sup]
        const sup = slots[1] ?? slots[0] ?? nonNullSlots[0] ?? '';
        return { kind: 'tmpl', latex: sup ? `^{${sup}}` : '' };
      }
      case 29: {
        const sub = slots[0] ?? '';
        const sup = slots[1] ?? '';
        return {
          kind: 'tmpl',
          latex: `${sub ? `_{${sub}}` : ''}${sup ? `^{${sup}}` : ''}`,
        };
      }

      // Dirac bra-ket (30)
      case 30:
        return { kind: 'tmpl', latex: `\\left\\langle ${s0} \\middle| ${s1} \\right\\rangle` };

      // Hat (32), Arc (33), Box (36)
      case 32:
        return { kind: 'tmpl', latex: `\\widehat{${s0}}` };
      case 33:
        return { kind: 'tmpl', latex: `\\overset{\\frown}{${s0}}` };
      case 36:
        return { kind: 'tmpl', latex: `\\boxed{${s0}}` };

      // Intervals (37..42)
      case 37:
        return { kind: 'tmpl', latex: `\\left] ${s0} \\right[` };
      case 38:
        return { kind: 'tmpl', latex: `\\left[ ${s0} \\right)` };
      case 39:
        return { kind: 'tmpl', latex: `\\left( ${s0} \\right]` };

      default:
        return { kind: 'tmpl', latex: nonNullSlots.join(' ') };
    }
  }

  private readObjectList(): ParsedNode[] {
    if (this.depth > 64) {
      throw new Error('MTEF max nesting depth exceeded');
    }
    this.depth += 1;
    const nodes: ParsedNode[] = [];
    try {
      while (!this.reader.eof()) {
        const tag = this.reader.readU8();
        const recType = this.version >= 5 ? tag : tag & 0x0f;
        if (recType === REC_END) break;

        if (recType >= REC_FUTURE) {
          // Future/extension record: skip 1-byte length or abort
          break;
        }

        switch (recType) {
          case REC_LINE: {
            const opts = this.version >= 5 ? this.reader.readU8() : (tag >> 4) & 0x0f;
            nodes.push(this.readLine(opts));
            break;
          }
          case REC_CHAR: {
            const opts = this.version >= 5 ? this.reader.readU8() : (tag >> 4) & 0x0f;
            nodes.push(this.readChar(opts));
            break;
          }
          case REC_TMPL: {
            const opts = this.version >= 5 ? this.reader.readU8() : (tag >> 4) & 0x0f;
            nodes.push(this.readTmpl(opts));
            break;
          }
          case REC_PILE: {
            const opts = this.version >= 5 ? this.reader.readU8() : (tag >> 4) & 0x0f;
            nodes.push(this.readPile(opts));
            break;
          }
          case REC_MATRIX: {
            const opts = this.version >= 5 ? this.reader.readU8() : (tag >> 4) & 0x0f;
            nodes.push(this.readMatrix(opts));
            break;
          }
          case REC_EMBELL: {
            const opts = this.version >= 5 ? this.reader.readU8() : (tag >> 4) & 0x0f;
            if (opts & OPT_NUDGE) this.reader.readNudge();
            const embType = this.reader.readU8();
            if (nodes.length > 0) {
              nodes[nodes.length - 1].latex = applyEmbellishment(
                nodes[nodes.length - 1].latex,
                embType,
              );
            }
            break;
          }
          case REC_RULER:
            this.readRuler();
            break;
          case REC_FONT_STYLE_DEF:
            this.readFontStyleDef();
            break;
          case REC_SIZE:
            this.readSize();
            break;
          case REC_FULL:
          case REC_SUB:
          case REC_SUB2:
          case REC_SYM:
          case REC_SUBSYM:
            // Zero-payload size selector records
            break;
          case REC_COLOR:
            this.reader.readUnsignedInt();
            break;
          case REC_COLOR_DEF:
            this.readColorDef();
            break;
          case REC_FONT_DEF:
            this.readFontDef();
            break;
          case REC_EQN_PREFS:
            this.readEqnPrefs();
            break;
          case REC_ENCODING_DEF:
            this.reader.readNullString();
            break;
          default:
            // Unknown record tag — stop safely
            return nodes;
        }
      }
    } finally {
      this.depth -= 1;
    }
    return nodes;
  }

  parse(): string {
    const topNodes = this.readObjectList();
    return postProcessLatex(formatLineTokens(topNodes));
  }
}

/**
 * Giải mã mảng byte MTEF thuần (hoặc luồng `Equation Native` có EQNOLEFILEHDR 28 byte ở đầu)
 * sang chuỗi LaTeX chuẩn KaTeX.
 */
export function decodeMtefBytesToLatex(rawBytes: Uint8Array): MtefDecodeResult {
  try {
    if (!rawBytes || rawBytes.length < 6) {
      return { ok: false, latex: '', error: 'Luồng MTEF quá ngắn.' };
    }

    let offset = 0;
    let end = rawBytes.length;

    // Kiểm tra EQNOLEFILEHDR (cbHdr = 28 bytes = 0x001C LE)
    const cbHdr = rawBytes[0] | (rawBytes[1] << 8);
    if (cbHdr === 28 && cbHdr + 6 <= rawBytes.length) {
      const cbObject =
        (rawBytes[8] |
          (rawBytes[9] << 8) |
          (rawBytes[10] << 16) |
          (rawBytes[11] << 24)) >>>
        0;
      const verAtHdr = rawBytes[cbHdr];
      if (verAtHdr === 3 || verAtHdr === 5) {
        offset = cbHdr;
        if (cbObject > 0 && offset + cbObject <= rawBytes.length) {
          end = offset + cbObject;
        }
      }
    }

    const version = rawBytes[offset];
    if (version !== 3 && version !== 5) {
      // Thử quét tìm header MTEF v5 ("DSMT" application key ngay sau 5 byte header)
      let foundIdx = -1;
      for (let i = 0; i < Math.min(rawBytes.length - 10, 128); i++) {
        if (
          rawBytes[i] === 5 &&
          rawBytes[i + 5] === 0x44 && // 'D'
          rawBytes[i + 6] === 0x53 && // 'S'
          rawBytes[i + 7] === 0x4d && // 'M'
          rawBytes[i + 8] === 0x54 // 'T'
        ) {
          foundIdx = i;
          break;
        }
      }
      if (foundIdx < 0) {
        return { ok: false, latex: '', error: `Phiên bản MTEF không hỗ trợ (${version}).` };
      }
      offset = foundIdx;
      end = rawBytes.length;
    }

    const mtefVer = rawBytes[offset];
    let bodyStart = offset + 5; // version, platform, product, prodVer, prodSubver

    if (mtefVer >= 5) {
      // Đọc null-terminated applicationKey (VD: "DSMT4\0", "DSMT6\0", "DSMT7\0")
      while (bodyStart < end && rawBytes[bodyStart] !== 0) {
        bodyStart += 1;
      }
      if (bodyStart >= end) {
        return { ok: false, latex: '', version: mtefVer, error: 'Thiếu applicationKey trong header MTEF v5.' };
      }
      bodyStart += 1; // skip null terminator
      bodyStart += 1; // skip equationOptions byte
    }

    const parser = new MtefParser(rawBytes, bodyStart, end, mtefVer);
    const latex = parser.parse();

    if (!latex) {
      return { ok: false, latex: '', version: mtefVer, error: 'Công thức MTEF giải mã ra rỗng.' };
    }

    return { ok: true, latex, version: mtefVer };
  } catch (err) {
    return {
      ok: false,
      latex: '',
      error: err instanceof Error ? err.message : 'Lỗi giải mã MTEF.',
    };
  }
}

/**
 * Mở tệp nhúng `word/embeddings/oleObject*.bin` bằng thư viện `cfb`,
 * trích xuất luồng `Equation Native` và giải mã MTEF v3/v5 → LaTeX.
 */
export function decodeOleMathTypeBinToLatex(oleBin: Uint8Array): MtefDecodeResult {
  try {
    const container = CFB.read(oleBin, { type: 'array' });
    const entry =
      CFB.find(container, 'Equation Native') ||
      CFB.find(container, '/Equation Native') ||
      container.FileIndex.find((f) => f.name.toLowerCase() === 'equation native');

    if (!entry || !entry.content || entry.content.length === 0) {
      return { ok: false, latex: '', error: 'Không tìm thấy luồng Equation Native trong OLE object.' };
    }

    const bytes =
      entry.content instanceof Uint8Array
        ? entry.content
        : new Uint8Array(entry.content as number[]);

    return decodeMtefBytesToLatex(bytes);
  } catch (err) {
    return {
      ok: false,
      latex: '',
      error: err instanceof Error ? err.message : 'Không thể đọc OLE Compound File (CFB).',
    };
  }
}
