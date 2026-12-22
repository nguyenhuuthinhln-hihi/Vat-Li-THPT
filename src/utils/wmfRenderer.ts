import { decodeMtefBytesToLatex } from './mtefDecoder';

export interface WmfFallbackResult {
  /** Nếu tìm thấy nhúng MTEF bên trong comment WMF thì trả trực tiếp LaTeX */
  mtefLatex?: string;
  /** Data URL SVG hiển thị trực tiếp trên trình duyệt */
  svgDataUrl?: string;
}

interface GdiFont {
  height: number;
  italic: boolean;
  bold: boolean;
  faceName: string;
}

interface GdiPen {
  style: number;
  width: number;
  color: string;
}

interface GdiBrush {
  style: number;
  color: string;
}

type GdiObject =
  | { kind: 'font'; value: GdiFont }
  | { kind: 'pen'; value: GdiPen }
  | { kind: 'brush'; value: GdiBrush };

const SYMBOL_TO_UNICODE: Record<number, string> = {
  0x22: '∀',
  0x24: '∃',
  0x2d: '−',
  0x44: 'Δ',
  0x46: 'Φ',
  0x47: 'Γ',
  0x4c: 'Λ',
  0x50: 'Π',
  0x51: 'Θ',
  0x53: 'Σ',
  0x57: 'Ω',
  0x58: 'Ξ',
  0x59: 'Ψ',
  0x5e: '⊥',
  0x61: 'α',
  0x62: 'β',
  0x63: 'χ',
  0x64: 'δ',
  0x65: 'ε',
  0x66: 'φ',
  0x67: 'γ',
  0x68: 'η',
  0x69: 'ι',
  0x6b: 'κ',
  0x6c: 'λ',
  0x6d: 'μ',
  0x6e: 'ν',
  0x70: 'π',
  0x71: 'θ',
  0x72: 'ρ',
  0x73: 'σ',
  0x74: 'τ',
  0x75: 'υ',
  0x77: 'ω',
  0x78: 'ξ',
  0x79: 'ψ',
  0x7a: 'ζ',
  0xa3: '≤',
  0xa5: '∞',
  0xab: '↔',
  0xac: '←',
  0xae: '→',
  0xb0: '°',
  0xb1: '±',
  0xb3: '≥',
  0xb4: '×',
  0xb5: '∝',
  0xb6: '∂',
  0xb7: '·',
  0xb8: '÷',
  0xb9: '≠',
  0xba: '≡',
  0xbb: '≈',
  0xd0: '∠',
  0xd1: '∇',
  0xd6: '√',
  0xd7: '·',
  0xdb: '⇔',
  0xde: '⇒',
  0xe5: '∑',
  0xf2: '∫',
};

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function rgbFromU32(colorRef: number): string {
  const r = colorRef & 0xff;
  const g = (colorRef >> 8) & 0xff;
  const b = (colorRef >> 16) & 0xff;
  return `rgb(${r},${g},${b})`;
}

function decodeGdiTextBytes(bytes: Uint8Array, fontName: string): string {
  const isSym = /symbol|mt extra|mtextra/i.test(fontName);
  let out = '';
  for (let i = 0; i < bytes.length; i++) {
    const code = bytes[i];
    if (code === 0) break;
    if (isSym && code in SYMBOL_TO_UNICODE) {
      out += SYMBOL_TO_UNICODE[code];
    } else if (code >= 0x20 && code <= 0x7e) {
      out += String.fromCharCode(code);
    } else if (code in SYMBOL_TO_UNICODE) {
      out += SYMBOL_TO_UNICODE[code];
    } else {
      out += String.fromCharCode(code);
    }
  }
  return out;
}

function toBase64Utf8(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) {
    bin += String.fromCharCode(bytes[i]);
  }
  return btoa(bin);
}

/**
 * Cố gắng tách luồng MTEF ẩn bên trong WMF META_ESCAPE (MathType thường lưu bản sao MTEF trong AppsMFC comment)
 * hoặc render trực tiếp WMF (Aldus Placeable / Standard) sang SVG Data URL chạy 100% trên trình duyệt.
 */
export function renderWmfOrEmfFallback(bytes: Uint8Array, isEmf = false): WmfFallbackResult {
  if (!bytes || bytes.length < 22) return {};
  if (isEmf) {
    return renderEmfToSvg(bytes);
  }
  return renderWmfToSvg(bytes);
}

function renderWmfToSvg(bytes: Uint8Array): WmfFallbackResult {
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let pos = 0;

  let bboxLeft = 0;
  let bboxTop = 0;
  let bboxRight = 240;
  let bboxBottom = 80;
  let hasPlaceable = false;

  // Aldus Placeable Metafile Header (magic 0x9AC6CDD7, 22 bytes)
  if (bytes.length >= 22 && dv.getUint32(0, true) === 0x9ac6cdd7) {
    hasPlaceable = true;
    bboxLeft = dv.getInt16(6, true);
    bboxTop = dv.getInt16(8, true);
    bboxRight = dv.getInt16(10, true);
    bboxBottom = dv.getInt16(12, true);
    pos = 22;
  }

  // Standard WMF Header (18 bytes)
  if (pos + 18 > bytes.length) return {};
  const headerSizeWords = dv.getUint16(pos + 2, true);
  if (headerSizeWords !== 9) return {};
  pos += 18;

  let winOrgX = bboxLeft;
  let winOrgY = bboxTop;
  let winExtX = Math.max(1, bboxRight - bboxLeft);
  let winExtY = Math.max(1, bboxBottom - bboxTop);
  let hasWindowExt = false;

  const objects: Array<GdiObject | null> = [];
  const allocObject = (obj: GdiObject) => {
    const freeIdx = objects.findIndex((o) => o === null);
    if (freeIdx >= 0) objects[freeIdx] = obj;
    else objects.push(obj);
  };

  let curFont: GdiFont = { height: 24, italic: false, bold: false, faceName: 'Times New Roman' };
  let curPen: GdiPen = { style: 0, width: 1, color: '#0f172a' };
  let curBrush: GdiBrush = { style: 1, color: 'none' }; // 1 = BS_NULL
  let textColor = '#0f172a';
  let textAlign = 0;
  let curX = 0;
  let curY = 0;

  const svgEls: string[] = [];
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  const trackBounds = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  };

  let extractedMtefLatex: string | undefined;

  while (pos + 6 <= bytes.length) {
    const recSizeWords = dv.getUint32(pos, true);
    const recFunc = dv.getUint16(pos + 4, true);
    const recBytes = recSizeWords * 2;
    if (recSizeWords < 3 || pos + recBytes > bytes.length) break;
    if (recFunc === 0x0000) break; // META_EOF

    const p = pos + 6;
    const payloadLen = recBytes - 6;

    switch (recFunc) {
      case 0x020b: {
        // META_SETWINDOWORG (y, x)
        if (payloadLen >= 4) {
          winOrgY = dv.getInt16(p, true);
          winOrgX = dv.getInt16(p + 2, true);
        }
        break;
      }
      case 0x020c: {
        // META_SETWINDOWEXT (height, width)
        if (payloadLen >= 4) {
          winExtY = dv.getInt16(p, true) || winExtY;
          winExtX = dv.getInt16(p + 2, true) || winExtX;
          hasWindowExt = true;
        }
        break;
      }
      case 0x0209: {
        // META_SETTEXTCOLOR
        if (payloadLen >= 4) textColor = rgbFromU32(dv.getUint32(p, true));
        break;
      }
      case 0x012e: {
        // META_SETTEXTALIGN
        if (payloadLen >= 2) textAlign = dv.getUint16(p, true);
        break;
      }
      case 0x02fb: {
        // META_CREATEFONTINDIRECT
        if (payloadLen >= 18) {
          const height = Math.abs(dv.getInt16(p, true)) || 18;
          const weight = dv.getInt16(p + 8, true);
          const italic = bytes[p + 10] !== 0;
          let faceName = '';
          for (let i = p + 18; i < pos + recBytes && bytes[i] !== 0; i++) {
            faceName += String.fromCharCode(bytes[i]);
          }
          allocObject({
            kind: 'font',
            value: {
              height,
              italic,
              bold: weight >= 600,
              faceName: faceName || 'Times New Roman',
            },
          });
        }
        break;
      }
      case 0x02fa: {
        // META_CREATEPENINDIRECT
        if (payloadLen >= 10) {
          const style = dv.getUint16(p, true);
          const width = Math.max(1, dv.getInt16(p + 2, true));
          const color = rgbFromU32(dv.getUint32(p + 6, true));
          allocObject({ kind: 'pen', value: { style, width, color } });
        }
        break;
      }
      case 0x02fc: {
        // META_CREATEBRUSHINDIRECT
        if (payloadLen >= 8) {
          const style = dv.getUint16(p, true);
          const color = rgbFromU32(dv.getUint32(p + 2, true));
          allocObject({ kind: 'brush', value: { style, color } });
        }
        break;
      }
      case 0x012d: {
        // META_SELECTOBJECT
        if (payloadLen >= 2) {
          const idx = dv.getUint16(p, true);
          const obj = objects[idx];
          if (obj?.kind === 'font') curFont = obj.value;
          else if (obj?.kind === 'pen') curPen = obj.value;
          else if (obj?.kind === 'brush') curBrush = obj.value;
        }
        break;
      }
      case 0x01f0: {
        // META_DELETEOBJECT
        if (payloadLen >= 2) {
          const idx = dv.getUint16(p, true);
          if (idx < objects.length) objects[idx] = null;
        }
        break;
      }
      case 0x0214: {
        // META_MOVETO (y, x)
        if (payloadLen >= 4) {
          curY = dv.getInt16(p, true);
          curX = dv.getInt16(p + 2, true);
        }
        break;
      }
      case 0x0213: {
        // META_LINETO (y, x)
        if (payloadLen >= 4) {
          const ny = dv.getInt16(p, true);
          const nx = dv.getInt16(p + 2, true);
          if (curPen.style !== 5) {
            trackBounds(curX, curY);
            trackBounds(nx, ny);
            svgEls.push(
              `<line x1="${curX}" y1="${curY}" x2="${nx}" y2="${ny}" stroke="${curPen.color}" stroke-width="${Math.max(1, curPen.width)}" stroke-linecap="round"/>`,
            );
          }
          curX = nx;
          curY = ny;
        }
        break;
      }
      case 0x0325:
      case 0x0324: {
        // META_POLYLINE / META_POLYGON
        if (payloadLen >= 2) {
          const count = dv.getUint16(p, true);
          const pts: string[] = [];
          for (let i = 0; i < count && p + 2 + (i + 1) * 4 <= pos + recBytes; i++) {
            const x = dv.getInt16(p + 2 + i * 4, true);
            const y = dv.getInt16(p + 2 + i * 4 + 2, true);
            trackBounds(x, y);
            pts.push(`${x},${y}`);
          }
          if (pts.length >= 2) {
            if (recFunc === 0x0324) {
              const fill = curBrush.style === 1 ? 'none' : curBrush.color;
              const stroke = curPen.style === 5 ? 'none' : curPen.color;
              svgEls.push(
                `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(1, curPen.width)}"/>`,
              );
            } else if (curPen.style !== 5) {
              svgEls.push(
                `<polyline points="${pts.join(' ')}" fill="none" stroke="${curPen.color}" stroke-width="${Math.max(1, curPen.width)}" stroke-linejoin="round" stroke-linecap="round"/>`,
              );
            }
          }
        }
        break;
      }
      case 0x041b: {
        // META_RECTANGLE (bottom, right, top, left)
        if (payloadLen >= 8) {
          const bottom = dv.getInt16(p, true);
          const right = dv.getInt16(p + 2, true);
          const top = dv.getInt16(p + 4, true);
          const left = dv.getInt16(p + 6, true);
          const x = Math.min(left, right);
          const y = Math.min(top, bottom);
          const w = Math.abs(right - left);
          const h = Math.abs(bottom - top);
          trackBounds(x, y);
          trackBounds(x + w, y + h);
          const fill = curBrush.style === 1 ? 'none' : curBrush.color;
          const stroke = curPen.style === 5 ? 'none' : curPen.color;
          svgEls.push(
            `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="${Math.max(1, curPen.width)}"/>`,
          );
        }
        break;
      }
      case 0x0521: {
        // META_TEXTOUT: len(u16), string(len padded to even), y(i16), x(i16)
        if (payloadLen >= 6) {
          const len = dv.getUint16(p, true);
          const padded = len + (len % 2);
          if (p + 2 + padded + 4 <= pos + recBytes) {
            const strBytes = bytes.subarray(p + 2, p + 2 + len);
            const y = dv.getInt16(p + 2 + padded, true);
            const x = dv.getInt16(p + 2 + padded + 2, true);
            const txt = decodeGdiTextBytes(strBytes, curFont.faceName);
            if (txt) {
              const baselineY = (textAlign & 0x18) === 0x18 ? y : y + Math.round(curFont.height * 0.8);
              trackBounds(x, baselineY - curFont.height);
              trackBounds(x + Math.round(txt.length * curFont.height * 0.6), baselineY);
              svgEls.push(
                `<text x="${x}" y="${baselineY}" fill="${textColor}" font-family="'Times New Roman', serif" font-size="${curFont.height}"${curFont.italic ? ' font-style="italic"' : ''}${curFont.bold ? ' font-weight="bold"' : ''}>${escapeXml(txt)}</text>`,
              );
            }
          }
        }
        break;
      }
      case 0x0a32: {
        // META_EXTTEXTOUT: y(i16), x(i16), len(u16), opts(u16), [rect 8B if opts & 6], string(len)
        if (payloadLen >= 8) {
          const y = dv.getInt16(p, true);
          const x = dv.getInt16(p + 2, true);
          const len = dv.getUint16(p + 4, true);
          const opts = dv.getUint16(p + 6, true);
          const strOffset = p + 8 + ((opts & 0x06) !== 0 ? 8 : 0);
          if (len > 0 && strOffset + len <= pos + recBytes) {
            const strBytes = bytes.subarray(strOffset, strOffset + len);
            const txt = decodeGdiTextBytes(strBytes, curFont.faceName);
            if (txt) {
              const baselineY = (textAlign & 0x18) === 0x18 ? y : y + Math.round(curFont.height * 0.8);
              trackBounds(x, baselineY - curFont.height);
              trackBounds(x + Math.round(txt.length * curFont.height * 0.6), baselineY);
              svgEls.push(
                `<text x="${x}" y="${baselineY}" fill="${textColor}" font-family="'Times New Roman', serif" font-size="${curFont.height}"${curFont.italic ? ' font-style="italic"' : ''}${curFont.bold ? ' font-weight="bold"' : ''}>${escapeXml(txt)}</text>`,
              );
            }
          }
        }
        break;
      }
      case 0x0626: {
        // META_ESCAPE: Kiểm tra xem MathType có nhúng AppsMFC MTEF comment trong WMF không!
        if (!extractedMtefLatex && payloadLen > 24) {
          const escapeFunc = dv.getUint16(p, true);
          if (escapeFunc === 0x000f) {
            // MFCOMMENT
            const commentLen = dv.getUint16(p + 2, true);
            const commentStart = p + 4;
            const commentEnd = Math.min(pos + recBytes, commentStart + commentLen);
            const commentBytes = bytes.subarray(commentStart, commentEnd);
            // Tìm chữ ký "AppsMFC"
            const sig = [0x41, 0x70, 0x70, 0x73, 0x4d, 0x46, 0x43];
            let matchPos = -1;
            for (let i = 0; i <= commentBytes.length - sig.length; i++) {
              let ok = true;
              for (let j = 0; j < sig.length; j++) {
                if (commentBytes[i + j] !== sig[j]) {
                  ok = false;
                  break;
                }
              }
              if (ok) {
                matchPos = i;
                break;
              }
            }
            if (matchPos >= 0) {
              // AppsMFC header: "AppsMFC\0" (8B) + version (2B) + totalLen (4B) + chunkLen (4B) + data
              const mtefStart = matchPos + 18;
              if (mtefStart < commentBytes.length) {
                const decoded = decodeMtefBytesToLatex(commentBytes.subarray(mtefStart));
                if (decoded.ok && decoded.latex) {
                  extractedMtefLatex = decoded.latex;
                }
              }
            }
          }
        }
        break;
      }
      default:
        break;
    }

    pos += recBytes;
  }

  let svgDataUrl: string | undefined;
  if (svgEls.length > 0) {
    const vx = hasWindowExt ? winOrgX : hasPlaceable ? bboxLeft : Number.isFinite(minX) ? minX - 4 : 0;
    const vy = hasWindowExt ? winOrgY : hasPlaceable ? bboxTop : Number.isFinite(minY) ? minY - 4 : 0;
    const vw = Math.max(
      12,
      Math.abs(hasWindowExt ? winExtX : hasPlaceable ? bboxRight - bboxLeft : Number.isFinite(maxX) ? maxX - minX + 8 : 120),
    );
    const vh = Math.max(
      12,
      Math.abs(hasWindowExt ? winExtY : hasPlaceable ? bboxBottom - bboxTop : Number.isFinite(maxY) ? maxY - minY + 8 : 40),
    );

    const aspect = vw / vh;
    const displayH = Math.max(18, Math.min(64, Math.round(vh > 100 ? 28 : vh)));
    const displayW = Math.max(16, Math.round(displayH * aspect));

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${displayW}" height="${displayH}">${svgEls.join('')}</svg>`;
    svgDataUrl = `data:image/svg+xml;base64,${toBase64Utf8(svg)}`;
  }

  return {
    mtefLatex: extractedMtefLatex,
    svgDataUrl,
  };
}

function renderEmfToSvg(bytes: Uint8Array): WmfFallbackResult {
  if (bytes.length < 88) return {};
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  // EMR_HEADER type === 1
  if (dv.getUint32(0, true) !== 1) return {};

  const left = dv.getInt32(8, true);
  const top = dv.getInt32(12, true);
  const right = dv.getInt32(16, true);
  const bottom = dv.getInt32(20, true);

  let pos = 0;
  let curFont: GdiFont = { height: 22, italic: false, bold: false, faceName: 'Times New Roman' };
  let curPen: GdiPen = { style: 0, width: 1, color: '#0f172a' };
  let textColor = '#0f172a';
  let curX = 0;
  let curY = 0;
  const objects = new Map<number, GdiObject>();
  const svgEls: string[] = [];

  while (pos + 8 <= bytes.length) {
    const recType = dv.getUint32(pos, true);
    const recSize = dv.getUint32(pos + 4, true);
    if (recSize < 8 || pos + recSize > bytes.length) break;
    if (recType === 14) break; // EMR_EOF

    switch (recType) {
      case 24: {
        // EMR_SETTEXTCOLOR
        if (recSize >= 12) textColor = rgbFromU32(dv.getUint32(pos + 8, true));
        break;
      }
      case 27: {
        // EMR_MOVETOEX
        if (recSize >= 16) {
          curX = dv.getInt32(pos + 8, true);
          curY = dv.getInt32(pos + 12, true);
        }
        break;
      }
      case 54: {
        // EMR_LINETO
        if (recSize >= 16) {
          const nx = dv.getInt32(pos + 8, true);
          const ny = dv.getInt32(pos + 12, true);
          svgEls.push(
            `<line x1="${curX}" y1="${curY}" x2="${nx}" y2="${ny}" stroke="${curPen.color}" stroke-width="${Math.max(1, curPen.width)}"/>`,
          );
          curX = nx;
          curY = ny;
        }
        break;
      }
      case 38: {
        // EMR_CREATEPEN
        if (recSize >= 28) {
          const ih = dv.getUint32(pos + 8, true);
          const style = dv.getUint32(pos + 12, true);
          const width = Math.max(1, dv.getInt32(pos + 16, true));
          const color = rgbFromU32(dv.getUint32(pos + 24, true));
          objects.set(ih, { kind: 'pen', value: { style, width, color } });
        }
        break;
      }
      case 82: {
        // EMR_EXTCREATEFONTINDIRECTW
        if (recSize >= 104) {
          const ih = dv.getUint32(pos + 8, true);
          const height = Math.abs(dv.getInt32(pos + 12, true)) || 18;
          const weight = dv.getInt32(pos + 28, true);
          const italic = bytes[pos + 32] !== 0;
          let faceName = '';
          for (let i = pos + 40; i + 1 < pos + Math.min(recSize, 104); i += 2) {
            const ch = dv.getUint16(i, true);
            if (ch === 0) break;
            faceName += String.fromCharCode(ch);
          }
          objects.set(ih, {
            kind: 'font',
            value: { height, bold: weight >= 600, italic, faceName: faceName || 'Times New Roman' },
          });
        }
        break;
      }
      case 37: {
        // EMR_SELECTOBJECT
        if (recSize >= 12) {
          const ih = dv.getUint32(pos + 8, true);
          const obj = objects.get(ih);
          if (obj?.kind === 'font') curFont = obj.value;
          else if (obj?.kind === 'pen') curPen = obj.value;
        }
        break;
      }
      case 84: {
        // EMR_EXTTEXTOUTW
        if (recSize >= 76) {
          const x = dv.getInt32(pos + 36, true);
          const y = dv.getInt32(pos + 40, true);
          const nChars = dv.getUint32(pos + 44, true);
          const offString = dv.getUint32(pos + 48, true);
          if (nChars > 0 && pos + offString + nChars * 2 <= pos + recSize) {
            const isSym = /symbol|mt extra|mtextra/i.test(curFont.faceName);
            let txt = '';
            for (let i = 0; i < nChars; i++) {
              const code = dv.getUint16(pos + offString + i * 2, true);
              if (isSym && (code & 0xff) in SYMBOL_TO_UNICODE) {
                txt += SYMBOL_TO_UNICODE[code & 0xff];
              } else {
                txt += String.fromCharCode(code);
              }
            }
            if (txt.trim()) {
              svgEls.push(
                `<text x="${x}" y="${y}" fill="${textColor}" font-family="'Times New Roman', serif" font-size="${curFont.height}"${curFont.italic ? ' font-style="italic"' : ''}${curFont.bold ? ' font-weight="bold"' : ''}>${escapeXml(txt)}</text>`,
              );
            }
          }
        }
        break;
      }
      case 87: {
        // EMR_POLYLINE16
        if (recSize >= 28) {
          const count = dv.getUint32(pos + 24, true);
          const pts: string[] = [];
          for (let i = 0; i < count && pos + 28 + (i + 1) * 4 <= pos + recSize; i++) {
            const x = dv.getInt16(pos + 28 + i * 4, true);
            const y = dv.getInt16(pos + 28 + i * 4 + 2, true);
            pts.push(`${x},${y}`);
          }
          if (pts.length >= 2) {
            svgEls.push(
              `<polyline points="${pts.join(' ')}" fill="none" stroke="${curPen.color}" stroke-width="${Math.max(1, curPen.width)}"/>`,
            );
          }
        }
        break;
      }
      default:
        break;
    }

    pos += recSize;
  }

  if (svgEls.length === 0) return {};
  const vw = Math.max(12, right - left || 160);
  const vh = Math.max(12, bottom - top || 40);
  const displayH = Math.max(18, Math.min(64, Math.round(vh > 100 ? 28 : vh)));
  const displayW = Math.max(16, Math.round((displayH * vw) / vh));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${left} ${top} ${vw} ${vh}" width="${displayW}" height="${displayH}">${svgEls.join('')}</svg>`;
  return { svgDataUrl: `data:image/svg+xml;base64,${toBase64Utf8(svg)}` };
}
