import JSZip from 'jszip';
import type { CognitiveLevel, Grade, Question } from '../types';
import { parseExamText } from './examParser';
import { decodeOleMathTypeBinToLatex } from './mtefDecoder';
import { renderWmfOrEmfFallback } from './wmfRenderer';

export interface DocxParseResult {
  questions: Question[];
  warnings: string[];
  extractedText: string;
  imageCount: number;
  ommlCount: number;
  mathTypeCount: number;
  wmfFallbackCount: number;
}

const UNICODE_MATH_MAP: Record<string, string> = {
  '×': '\\times ',
  '·': '\\cdot ',
  '÷': '\\div ',
  '±': '\\pm ',
  '∓': '\\mp ',
  '≤': '\\le ',
  '≥': '\\ge ',
  '≠': '\\ne ',
  '≈': '\\approx ',
  '∞': '\\infty ',
  '→': '\\to ',
  '⇒': '\\Rightarrow ',
  '⇔': '\\Leftrightarrow ',
  '°': '^\\circ',
  'α': '\\alpha ',
  'β': '\\beta ',
  'γ': '\\gamma ',
  'δ': '\\delta ',
  'Δ': '\\Delta ',
  'ε': '\\varepsilon ',
  'ζ': '\\zeta ',
  'η': '\\eta ',
  'θ': '\\theta ',
  'λ': '\\lambda ',
  'μ': '\\mu ',
  'ν': '\\nu ',
  'ξ': '\\xi ',
  'π': '\\pi ',
  'ρ': '\\rho ',
  'σ': '\\sigma ',
  'τ': '\\tau ',
  'φ': '\\varphi ',
  'ϕ': '\\phi ',
  'Φ': '\\Phi ',
  'χ': '\\chi ',
  'ψ': '\\psi ',
  'ω': '\\omega ',
  'Ω': '\\Omega ',
  '∑': '\\sum ',
  '∫': '\\int ',
  '∂': '\\partial ',
  '∇': '\\nabla ',
  '√': '\\sqrt',
  '−': '-',
  '–': '-',
};

function normalizeMathChars(text: string): string {
  let out = '';
  for (const ch of text) {
    out += UNICODE_MATH_MAP[ch] ?? ch;
  }
  return out;
}

function getLocalName(node: Node): string {
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  return el.localName || el.nodeName.replace(/^[^:]+:/, '');
}

function getChildByLocalName(el: Element, localName: string): Element | null {
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = el.childNodes[i];
    if (child.nodeType === 1 && getLocalName(child) === localName) {
      return child as Element;
    }
  }
  return null;
}

function getChildrenByLocalName(el: Element, localName: string): Element[] {
  const res: Element[] = [];
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = el.childNodes[i];
    if (child.nodeType === 1 && getLocalName(child) === localName) {
      res.push(child as Element);
    }
  }
  return res;
}

function findFirstDescendantByLocalName(el: Element, localName: string): Element | null {
  for (let i = 0; i < el.childNodes.length; i++) {
    const child = el.childNodes[i];
    if (child.nodeType !== 1) continue;
    const childEl = child as Element;
    if (getLocalName(childEl) === localName) return childEl;
    const nested = findFirstDescendantByLocalName(childEl, localName);
    if (nested) return nested;
  }
  return null;
}

function getAttrVal(el: Element | null, attrLocalName: string): string {
  if (!el) return '';
  for (let i = 0; i < el.attributes.length; i++) {
    const a = el.attributes[i];
    const local = a.localName || a.name.replace(/^[^:]+:/, '');
    if (local === attrLocalName) return a.value;
  }
  return '';
}

/**
 * Chuyển đổi đệ quy cây Word Equation OMML (<m:oMath>) sang chuỗi LaTeX chuẩn KaTeX.
 */
function ommlNodeToLatex(node: Node): string {
  if (node.nodeType === 3) {
    return normalizeMathChars(node.textContent || '');
  }
  if (node.nodeType !== 1) return '';
  const el = node as Element;
  const tag = getLocalName(el);

  const renderChildren = (target: Element | null): string => {
    if (!target) return '';
    let acc = '';
    for (let i = 0; i < target.childNodes.length; i++) {
      acc += ommlNodeToLatex(target.childNodes[i]);
    }
    return acc;
  };

  switch (tag) {
    case 'oMath':
    case 'oMathPara':
    case 'e':
    case 'num':
    case 'den':
    case 'sup':
    case 'sub':
    case 'deg':
    case 'fName':
    case 'lim':
      return renderChildren(el);

    case 'r': {
      const tNodes = getChildrenByLocalName(el, 't');
      if (tNodes.length > 0) {
        return tNodes.map((t) => normalizeMathChars(t.textContent || '')).join('');
      }
      return renderChildren(el);
    }

    case 't':
      return normalizeMathChars(el.textContent || '');

    case 'f': {
      const num = renderChildren(getChildByLocalName(el, 'num')).trim();
      const den = renderChildren(getChildByLocalName(el, 'den')).trim();
      return `\\frac{${num || ' '}}{${den || ' '}}`;
    }

    case 'sSup': {
      const base = renderChildren(getChildByLocalName(el, 'e')).trim();
      const sup = renderChildren(getChildByLocalName(el, 'sup')).trim();
      return `${base}^{${sup}}`;
    }

    case 'sSub': {
      const base = renderChildren(getChildByLocalName(el, 'e')).trim();
      const sub = renderChildren(getChildByLocalName(el, 'sub')).trim();
      return `${base}_{${sub}}`;
    }

    case 'sSubSup': {
      const base = renderChildren(getChildByLocalName(el, 'e')).trim();
      const sub = renderChildren(getChildByLocalName(el, 'sub')).trim();
      const sup = renderChildren(getChildByLocalName(el, 'sup')).trim();
      return `${base}_{${sub}}^{${sup}}`;
    }

    case 'rad': {
      const deg = renderChildren(getChildByLocalName(el, 'deg')).trim();
      const base = renderChildren(getChildByLocalName(el, 'e')).trim();
      return deg ? `\\sqrt[${deg}]{${base}}` : `\\sqrt{${base}}`;
    }

    case 'd': {
      const dPr = getChildByLocalName(el, 'dPr');
      const begChr = getAttrVal(getChildByLocalName(dPr ?? el, 'begChr'), 'val') || '(';
      const endChr = getAttrVal(getChildByLocalName(dPr ?? el, 'endChr'), 'val') || ')';
      const inner = getChildrenByLocalName(el, 'e')
        .map((c) => renderChildren(c))
        .join(', ');
      const leftDelim = begChr === '{' ? '\\{' : begChr === '|' ? '|' : begChr;
      const rightDelim = endChr === '}' ? '\\}' : endChr === '|' ? '|' : endChr;
      return `\\left${leftDelim}${inner}\\right${rightDelim}`;
    }

    case 'nary': {
      const pr = getChildByLocalName(el, 'naryPr');
      const chr = getAttrVal(getChildByLocalName(pr ?? el, 'chr'), 'val') || '∫';
      const op =
        chr === '∑' ? '\\sum' : chr === '∏' ? '\\prod' : chr === '∮' ? '\\oint' : '\\int';
      const sub = renderChildren(getChildByLocalName(el, 'sub')).trim();
      const sup = renderChildren(getChildByLocalName(el, 'sup')).trim();
      const body = renderChildren(getChildByLocalName(el, 'e')).trim();
      return `${op}${sub ? `_{${sub}}` : ''}${sup ? `^{${sup}}` : ''} ${body}`;
    }

    case 'acc': {
      const pr = getChildByLocalName(el, 'accPr');
      const chr = getAttrVal(getChildByLocalName(pr ?? el, 'chr'), 'val') || '';
      const base = renderChildren(getChildByLocalName(el, 'e')).trim();
      if (chr === '\u20D7' || chr === '→') return `\\vec{${base}}`;
      if (chr === '\u0302' || chr === '^') return `\\hat{${base}}`;
      if (chr === '\u0304' || chr === '¯') return `\\bar{${base}}`;
      if (chr === '\u0307') return `\\dot{${base}}`;
      return `\\vec{${base}}`;
    }

    case 'bar': {
      const base = renderChildren(getChildByLocalName(el, 'e')).trim();
      return `\\overline{${base}}`;
    }

    case 'func': {
      const fn = renderChildren(getChildByLocalName(el, 'fName')).trim();
      const arg = renderChildren(getChildByLocalName(el, 'e')).trim();
      const known = ['sin', 'cos', 'tan', 'cot', 'log', 'ln', 'lim', 'max', 'min'];
      const cleanFn = known.includes(fn.toLowerCase()) ? `\\${fn.toLowerCase()}` : fn;
      return `${cleanFn} ${arg}`;
    }

    case 'm': {
      const rows = getChildrenByLocalName(el, 'mr').map((mr) =>
        getChildrenByLocalName(mr, 'e')
          .map((cell) => renderChildren(cell).trim())
          .join(' & '),
      );
      return `\\begin{matrix} ${rows.join(' \\\\ ')} \\end{matrix}`;
    }

    case 'eqArr': {
      const eqs = getChildrenByLocalName(el, 'e').map((eNode) => renderChildren(eNode).trim());
      return eqs.join(' ; ');
    }

    case 'rPr':
    case 'fPr':
    case 'sSupPr':
    case 'sSubPr':
    case 'sSubSupPr':
    case 'radPr':
    case 'dPr':
    case 'naryPr':
    case 'accPr':
    case 'barPr':
    case 'ctrlPr':
    case 'pPr':
      return '';

    default:
      return renderChildren(el);
  }
}

function mimeFromExt(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.gif')) return 'image/gif';
  if (lower.endsWith('.bmp')) return 'image/bmp';
  if (lower.endsWith('.svg')) return 'image/svg+xml';
  if (lower.endsWith('.wmf')) return 'image/wmf';
  if (lower.endsWith('.emf')) return 'image/emf';
  return 'application/octet-stream';
}

async function compressDataUrlIfLarge(dataUrl: string, mime: string): Promise<string> {
  if (!/^image\/(png|jpeg|webp|bmp|gif)$/.test(mime)) return dataUrl;
  if (dataUrl.length < 180_000) return dataUrl;
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('decode failed'));
      el.src = dataUrl;
    });
    const maxDim = 1200;
    const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight, 1));
    const w = Math.max(1, Math.round(img.naturalWidth * ratio));
    const h = Math.max(1, Math.round(img.naturalHeight * ratio));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (!ctx) return dataUrl;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    return canvas.toDataURL('image/jpeg', 0.82);
  } catch {
    return dataUrl;
  }
}

/**
 * Đọc trực tiếp file Word (.docx) 100% trên trình duyệt bằng JSZip + CFB:
 *  - Giải nén word/document.xml, word/_rels/document.xml.rels, word/embeddings/oleObject*.bin và word/media/*
 *  - Giải mã công thức MathType OLE (<w:object> / Equation.DSMT4 / Equation.3) từ luồng Equation Native (MTEF v3/v5) → $ ... $
 *  - Dự phòng chuyển ảnh WMF/EMF sang SVG Data URL hiển thị inline (không còn đáp án trống chỉ có dấu chấm!)
 *  - Chuyển công thức Word Equation OMML (<m:oMath>) sang $ ... $
 *  - Giữ toàn bộ hình ảnh nhúng & tự động đọc bảng ĐÁP ÁN trắc nghiệm + tự luận ở cuối file
 */
export async function parseDocxExamFile(
  file: File,
  defaultGrade?: Grade,
  defaultTopic?: string,
  defaultCognitiveLevel?: CognitiveLevel,
): Promise<DocxParseResult> {
  const warnings: string[] = [];
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const docXmlFile = zip.file('word/document.xml');
  if (!docXmlFile) {
    return {
      questions: [],
      warnings: ['Tệp .docx không hợp lệ (không tìm thấy word/document.xml).'],
      extractedText: '',
      imageCount: 0,
      ommlCount: 0,
      mathTypeCount: 0,
      wmfFallbackCount: 0,
    };
  }

  // 1. Parse relationships (rId -> target path inside zip)
  const relMap = new Map<string, string>();
  const relsFile = zip.file('word/_rels/document.xml.rels');
  if (relsFile) {
    const relsXml = await relsFile.async('string');
    const relsDoc = new DOMParser().parseFromString(relsXml, 'application/xml');
    const relNodes = relsDoc.getElementsByTagName('Relationship');
    for (let i = 0; i < relNodes.length; i++) {
      const id = relNodes[i].getAttribute('Id') || '';
      const target = relNodes[i].getAttribute('Target') || '';
      if (id && target) {
        const cleanTarget = target.startsWith('/')
          ? target.slice(1)
          : target.startsWith('word/')
            ? target
            : `word/${target.replace(/^\.\//, '')}`;
        relMap.set(id, cleanTarget);
      }
    }
  }

  // 2. Decode MathType OLE binary objects (word/embeddings/oleObject*.bin) via CFB + MTEF v3/v5
  const oleLatexByRelId = new Map<string, string>();
  for (const [rId, targetPath] of relMap.entries()) {
    if (!targetPath.includes('embeddings/') && !targetPath.toLowerCase().endsWith('.bin')) continue;
    const oleFile = zip.file(targetPath);
    if (!oleFile) continue;
    try {
      const binBytes = await oleFile.async('uint8array');
      const decoded = decodeOleMathTypeBinToLatex(binBytes);
      if (decoded.ok && decoded.latex) {
        oleLatexByRelId.set(rId, decoded.latex);
      }
    } catch {
      // Fall back to WMF/EMF image preview below
    }
  }

  // 3. Load media images + convert WMF/EMF fallback previews to inline SVG (plus extract embedded AppsMFC MTEF if present)
  const rIdToToken = new Map<string, string>();
  const rIdToEqToken = new Map<string, string>();
  const wmfMtefLatexByRelId = new Map<string, string>();
  const imageRegistry: Record<string, string> = {};
  let imgCounter = 0;
  let eqImgCounter = 0;

  for (const [rId, targetPath] of relMap.entries()) {
    if (!targetPath.includes('media/')) continue;
    const mediaFile = zip.file(targetPath);
    if (!mediaFile) continue;
    const mime = mimeFromExt(targetPath);

    if (mime === 'image/wmf' || mime === 'image/emf') {
      try {
        const rawBytes = await mediaFile.async('uint8array');
        const fallback = renderWmfOrEmfFallback(rawBytes, mime === 'image/emf');
        if (fallback.mtefLatex) {
          wmfMtefLatexByRelId.set(rId, fallback.mtefLatex);
        }
        if (fallback.svgDataUrl) {
          const eqTok = `[[EQIMG_${eqImgCounter++}]]`;
          rIdToEqToken.set(rId, eqTok);
          imageRegistry[eqTok] = fallback.svgDataUrl;
        }
      } catch {
        // Ignore broken metafile
      }
      continue;
    }

    const base64 = await mediaFile.async('base64');
    const rawDataUrl = `data:${mime};base64,${base64}`;
    const compressedUrl = await compressDataUrlIfLarge(rawDataUrl, mime);
    const token = `[[IMG_${imgCounter++}]]`;
    rIdToToken.set(rId, token);
    imageRegistry[token] = compressedUrl;
  }

  // 4. Walk word/document.xml body preserving paragraphs, OMML, MathType <w:object>, images, and tables
  const docXml = await docXmlFile.async('string');
  const xmlDoc = new DOMParser().parseFromString(docXml, 'application/xml');
  const body = xmlDoc.getElementsByTagNameNS('*', 'body')[0] || xmlDoc.documentElement;

  let ommlCount = 0;
  let mathTypeCount = 0;
  let wmfFallbackCount = 0;

  const extractParagraphText = (pEl: Element): string => {
    let acc = '';
    const walk = (node: Node) => {
      if (node.nodeType !== 1) return;
      const el = node as Element;
      const local = getLocalName(el);

      // Word OMML Equation (<m:oMath> / <m:oMathPara>)
      if (local === 'oMath' || local === 'oMathPara') {
        const latex = ommlNodeToLatex(el).trim().replace(/\s+/g, ' ');
        if (latex) {
          ommlCount += 1;
          acc += ` $${latex}$ `;
        }
        return;
      }

      // MathType / Equation Editor OLE Object (<w:object>)
      if (local === 'object') {
        const oleNode = findFirstDescendantByLocalName(el, 'OLEObject');
        const imgDataNode = findFirstDescendantByLocalName(el, 'imagedata');
        const progId = getAttrVal(oleNode, 'ProgID');
        const oleRelId = getAttrVal(oleNode, 'id');
        const imgRelId = getAttrVal(imgDataNode, 'id');

        const isEquationObject =
          /^Equation\./i.test(progId) ||
          /MathType/i.test(progId) ||
          (oleRelId ? oleLatexByRelId.has(oleRelId) : false);

        // Ưu tiên 1: Giải mã trực tiếp luồng Equation Native (MTEF v3/v5) từ word/embeddings/oleObject*.bin
        const mtefFromOle = oleRelId ? oleLatexByRelId.get(oleRelId) : undefined;
        if (mtefFromOle) {
          mathTypeCount += 1;
          acc += ` $${mtefFromOle}$ `;
          return;
        }

        // Ưu tiên 2: Giải mã bản sao MTEF ẩn trong WMF AppsMFC comment (nếu có)
        const mtefFromWmf = imgRelId ? wmfMtefLatexByRelId.get(imgRelId) : undefined;
        if (mtefFromWmf) {
          mathTypeCount += 1;
          acc += ` $${mtefFromWmf}$ `;
          return;
        }

        // Ưu tiên 3 (Dự phòng): Hiển thị ảnh công thức SVG/PNG chuyển đổi từ WMF/EMF ngay inline
        if (imgRelId) {
          const eqTok = rIdToEqToken.get(imgRelId);
          if (eqTok) {
            wmfFallbackCount += 1;
            acc += ` ${eqTok} `;
            return;
          }
          const normalTok = rIdToToken.get(imgRelId);
          if (normalTok) {
            if (isEquationObject) {
              // Ảnh công thức PNG/BMP đính kèm trong <w:object>: đặt thành inline formula để không rớt khỏi đáp án
              const eqTokInline = `[[EQIMG_${eqImgCounter++}]]`;
              imageRegistry[eqTokInline] = imageRegistry[normalTok];
              wmfFallbackCount += 1;
              acc += ` ${eqTokInline} `;
            } else {
              acc += ` ${normalTok} `;
            }
            return;
          }
        }
        return;
      }

      if (local === 't') {
        acc += el.textContent || '';
        return;
      }
      if (local === 'tab') {
        acc += '    ';
        return;
      }
      if (local === 'br' || local === 'cr') {
        acc += '\n';
        return;
      }

      // Word DrawingML image (<a:blip r:embed="rId..."/>) or standalone VML imagedata (<v:imagedata r:id="rId..."/>)
      if (local === 'blip') {
        const rId = getAttrVal(el, 'embed') || getAttrVal(el, 'link');
        const tok = rId ? rIdToToken.get(rId) || rIdToEqToken.get(rId) : undefined;
        if (tok) acc += ` ${tok} `;
        return;
      }
      if (local === 'imagedata') {
        const rId = getAttrVal(el, 'id');
        const mtefFromWmf = rId ? wmfMtefLatexByRelId.get(rId) : undefined;
        if (mtefFromWmf) {
          mathTypeCount += 1;
          acc += ` $${mtefFromWmf}$ `;
          return;
        }
        const eqTok = rId ? rIdToEqToken.get(rId) : undefined;
        if (eqTok) {
          wmfFallbackCount += 1;
          acc += ` ${eqTok} `;
          return;
        }
        const tok = rId ? rIdToToken.get(rId) : undefined;
        if (tok) acc += ` ${tok} `;
        return;
      }

      for (let i = 0; i < el.childNodes.length; i++) {
        walk(el.childNodes[i]);
      }
    };

    for (let i = 0; i < pEl.childNodes.length; i++) {
      walk(pEl.childNodes[i]);
    }
    return acc.replace(/[ \t]{2,}/g, ' ').trim();
  };

  const extractedLines: string[] = [];
  for (let i = 0; i < body.childNodes.length; i++) {
    const child = body.childNodes[i];
    if (child.nodeType !== 1) continue;
    const el = child as Element;
    const local = getLocalName(el);

    if (local === 'p') {
      const line = extractParagraphText(el);
      if (line) extractedLines.push(line);
    } else if (local === 'tbl') {
      const trs = getChildrenByLocalName(el, 'tr');
      for (const tr of trs) {
        const tcs = getChildrenByLocalName(tr, 'tc');
        const cells = tcs.map((tc) => {
          const ps = getChildrenByLocalName(tc, 'p');
          return ps.map(extractParagraphText).filter(Boolean).join(' ');
        });
        const rowLine = cells.join(' | ').trim();
        if (rowLine.replace(/\|/g, '').trim()) {
          extractedLines.push(rowLine);
        }
      }
    }
  }

  if (wmfFallbackCount > 0) {
    warnings.push(
      `Có ${wmfFallbackCount} công thức MathType phức tạp đã được chuyển dự phòng sang ảnh SVG inline. Bạn có thể bấm nút "Chuyển công thức ảnh sang LaTeX bằng AI" bên dưới để đổi hoàn toàn sang LaTeX.`,
    );
  }

  const extractedText = extractedLines.join('\n');
  const parsed = parseExamText(
    extractedText,
    defaultGrade,
    defaultTopic,
    defaultCognitiveLevel,
    imageRegistry,
  );

  return {
    questions: parsed.questions,
    warnings: [...warnings, ...parsed.warnings],
    extractedText,
    imageCount: imgCounter,
    ommlCount,
    mathTypeCount,
    wmfFallbackCount,
  };
}
