#!/usr/bin/env node
/**
 * Tự động quét và kiểm tra toàn bộ công thức Toán – Vật lí (KaTeX) trong dự án Vật lí THPT:
 * 1. Dấu phân cách mở không đóng: $, $$, \(...\), \[...\]
 * 2. Lỗi thoát ký tự chuỗi JS/TS (\frac -> \f, \theta/\tau/\times/\text -> \t, \rho -> \r, \beta -> \b, \vec -> \v, \nu -> \n)
 * 3. Lỗi cú pháp KaTeX thực tế (render với throwOnError: true + macro Vật lí chuẩn)
 * 4. Chữ tiếng Việt có dấu (đ, ư, ơ, ệ, ...) bị đặt trần trong math mode thay vì \text{...}
 * 5. Ký hiệu toán (^, _, \frac) bị đặt nhầm bên trong \text{...}
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const PHYSICS_KATEX_MACROS = {
  '\\dv': '\\frac{\\mathrm{d}#1}{\\mathrm{d}#2}',
  '\\pdv': '\\frac{\\partial #1}{\\partial #2}',
  '\\vec': '\\overrightarrow{#1}',
  '\\unit': '\\,\\mathrm{#1}',
  '\\degree': '^\\circ',
  '\\angstrom': '\\text{\\AA}',
};

const PURE_LATEX_PROP_NAMES = new Set([
  'latex',
  'symbol',
  'symbolLatex',
  'valueLatex',
  'notationLatex',
  'formulaLatex',
  'rawLatex',
]);

const VIETNAMESE_CHAR_REGEX =
  /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ]/;

const TARGET_FILES_AND_DIRS = [
  path.join(ROOT_DIR, 'src', 'data'),
  path.join(ROOT_DIR, 'src', 'utils', 'examParser.ts'),
  path.join(ROOT_DIR, 'src', 'components', 'PhysicsMathToolbar.tsx'),
  path.join(ROOT_DIR, 'src', 'components', 'AiTutorWidget.tsx'),
  path.join(ROOT_DIR, 'src', 'components', 'KnowledgeView.tsx'),
  path.join(ROOT_DIR, 'src', 'components', 'FormulaAtlasPanel.tsx'),
  path.join(ROOT_DIR, 'src', 'components', 'PhysicsToolkitPanel.tsx'),
];

function collectFiles(targets) {
  const out = [];
  for (const t of targets) {
    if (!fs.existsSync(t)) continue;
    const stat = fs.statSync(t);
    if (stat.isDirectory()) {
      for (const entry of fs.readdirSync(t)) {
        const full = path.join(t, entry);
        if (fs.statSync(full).isDirectory()) {
          out.push(...collectFiles([full]));
        } else if (full.endsWith('.ts') || full.endsWith('.tsx')) {
          out.push(full);
        }
      }
    } else if (t.endsWith('.ts') || t.endsWith('.tsx')) {
      out.push(t);
    }
  }
  return out;
}

/**
 * Loại bỏ nội dung trong \text{...}, \textbf{...}, \textit{...}, \textrm{...}
 * (xử lý ngoặc nhọn lồng nhau) để kiểm tra phần math mode thuần.
 */
function stripTextCommandArgs(expr) {
  let result = '';
  let i = 0;
  while (i < expr.length) {
    const match = expr.slice(i).match(/^\\text(?:bf|it|rm|sf|tt|normal)?\s*\{/);
    if (match) {
      let j = i + match[0].length;
      let depth = 1;
      let inner = '';
      while (j < expr.length && depth > 0) {
        const ch = expr[j];
        if (ch === '\\' && j + 1 < expr.length) {
          inner += ch + expr[j + 1];
          j += 2;
          continue;
        }
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        if (depth > 0) inner += ch;
        j++;
      }
      result += ' ';
      i = j;
    } else {
      result += expr[i];
      i++;
    }
  }
  return result;
}

/**
 * Trích xuất các đối số bên trong \text{...} để phát hiện toán tử đặt nhầm như ^\circ
 */
function extractTextCommandArgs(expr) {
  const args = [];
  let i = 0;
  while (i < expr.length) {
    const match = expr.slice(i).match(/^\\text(?:bf|it|rm|sf|tt|normal)?\s*\{/);
    if (match) {
      let j = i + match[0].length;
      let depth = 1;
      let inner = '';
      while (j < expr.length && depth > 0) {
        const ch = expr[j];
        if (ch === '\\' && j + 1 < expr.length) {
          inner += ch + expr[j + 1];
          j += 2;
          continue;
        }
        if (ch === '{') depth++;
        else if (ch === '}') depth--;
        if (depth > 0) inner += ch;
        j++;
      }
      args.push(inner);
      i = j;
    } else {
      i++;
    }
  }
  return args;
}

function checkEscapeControlChars(str, rawLiteralText) {
  const issues = [];
  if (str.includes('\f')) {
    issues.push('Phát hiện ký tự điều khiển \\f (khả năng quên escape \\\\frac trong chuỗi JS/TS)');
  }
  if (str.includes('\b')) {
    issues.push('Phát hiện ký tự điều khiển \\b (khả năng quên escape \\\\beta hoặc \\\\bar trong chuỗi JS/TS)');
  }
  if (str.includes('\v')) {
    issues.push('Phát hiện ký tự điều khiển \\v (khả năng quên escape \\\\vec trong chuỗi JS/TS)');
  }
  if (str.includes('\r')) {
    issues.push('Phát hiện ký tự điều khiển \\r (khả năng quên escape \\\\rho hoặc \\\\rightarrow trong chuỗi JS/TS)');
  }
  if (str.includes('\t')) {
    issues.push('Phát hiện ký tự điều khiển \\t (khả năng quên escape \\\\theta, \\\\tau, \\\\times hoặc \\\\text)');
  }
  // Kiểm tra trường hợp \n đặt nhầm ngay trong một lệnh LaTeX như \nu, \neq, \nabla
  if (rawLiteralText && /(?<!\\)\\n(?:u\b|eq\b|abla\b|ot\b)/.test(rawLiteralText)) {
    issues.push('Nghi ngờ lỗi escape \\n thay vì \\\\nu / \\\\neq / \\\\nabla trong chuỗi JS/TS');
  }
  return issues;
}

function checkDelimitersAndExtractMath(text) {
  const issues = [];
  const expressions = [];

  let i = 0;
  while (i < text.length) {
    if (text[i] === '\\') {
      const next = text[i + 1];
      if (next === '$') {
        i += 2;
        continue;
      }
      if (next === '[') {
        const closeIdx = text.indexOf('\\]', i + 2);
        if (closeIdx === -1) {
          issues.push('Dấu mở công thức \\[ không có dấu đóng \\]');
          break;
        }
        expressions.push({ expr: text.slice(i + 2, closeIdx).trim(), displayMode: true });
        i = closeIdx + 2;
        continue;
      }
      if (next === '(') {
        const closeIdx = text.indexOf('\\)', i + 2);
        if (closeIdx === -1) {
          issues.push('Dấu mở công thức \\( không có dấu đóng \\)');
          break;
        }
        expressions.push({ expr: text.slice(i + 2, closeIdx).trim(), displayMode: false });
        i = closeIdx + 2;
        continue;
      }
      i += 2;
      continue;
    }

    if (text[i] === '$') {
      if (text[i + 1] === '$') {
        // Block $$...$$
        let closeIdx = -1;
        for (let j = i + 2; j < text.length - 1; j++) {
          if (text[j] === '\\') {
            j++;
            continue;
          }
          if (text[j] === '$' && text[j + 1] === '$') {
            closeIdx = j;
            break;
          }
        }
        if (closeIdx === -1) {
          issues.push('Dấu mở công thức khối $$ không có dấu đóng $$');
          break;
        }
        expressions.push({ expr: text.slice(i + 2, closeIdx).trim(), displayMode: true });
        i = closeIdx + 2;
        continue;
      } else {
        // Inline $...$
        let closeIdx = -1;
        for (let j = i + 1; j < text.length; j++) {
          if (text[j] === '\\') {
            j++;
            continue;
          }
          if (text[j] === '\n') {
            break;
          }
          if (text[j] === '$') {
            closeIdx = j;
            break;
          }
        }
        if (closeIdx === -1) {
          issues.push(`Dấu mở công thức inline $ không có dấu đóng tương ứng (gần "${text.slice(i, i + 30)}")`);
          i += 1;
          continue;
        }
        expressions.push({ expr: text.slice(i + 1, closeIdx).trim(), displayMode: false });
        i = closeIdx + 1;
        continue;
      }
    }

    i += 1;
  }

  return { issues, expressions };
}

function validateKatexExpression(expr, displayMode) {
  const issues = [];
  if (!expr) {
    issues.push('Công thức rỗng bên trong dấu $...$');
    return issues;
  }

  // 1. Render thực tế với KaTeX (throwOnError: true)
  try {
    katex.renderToString(expr, {
      displayMode,
      throwOnError: true,
      strict: false,
      trust: false,
      macros: { ...PHYSICS_KATEX_MACROS },
    });
  } catch (err) {
    issues.push(`Lỗi cú pháp KaTeX: ${err instanceof Error ? err.message : String(err)} | Expr: "${expr}"`);
  }

  // 2. Kiểm tra chữ tiếng Việt bị đặt trực tiếp trong math mode (ngoài \text{...})
  const mathOnly = stripTextCommandArgs(expr);
  if (VIETNAMESE_CHAR_REGEX.test(mathOnly)) {
    const matchedChars = Array.from(new Set(mathOnly.match(new RegExp(VIETNAMESE_CHAR_REGEX, 'g')) || []));
    issues.push(
      `Ký tự tiếng Việt [${matchedChars.join(', ')}] đặt trần trong math mode (cần bọc \\text{...}): "${expr}"`,
    );
  }

  // 3. Kiểm tra ký hiệu toán đặt nhầm trong \text{...} (như \text{ (^\circ C)})
  const textArgs = extractTextCommandArgs(expr);
  for (const arg of textArgs) {
    if (/(?<!\\)[\^_]|\\(?:frac|sqrt|circ|vec|omega|Delta|lambda|Omega|mu)\b/.test(arg)) {
      issues.push(`Lệnh/toán tử toán học bị đặt nhầm bên trong \\text{${arg}} | Expr: "${expr}"`);
    }
  }

  return issues;
}

function auditFile(filePath) {
  const sourceCode = fs.readFileSync(filePath, 'utf8');
  const relPath = path.relative(ROOT_DIR, filePath).replace(/\\/g, '/');
  const sourceFile = ts.createSourceFile(filePath, sourceCode, ts.ScriptTarget.Latest, true);
  const findings = [];
  let formulaCount = 0;

  function record(node, message) {
    const { line, character } = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
    findings.push({
      file: relPath,
      line: line + 1,
      col: character + 1,
      message,
    });
  }

  function inspectStringValue(node, value, rawText, parentNode, isStringRaw = false) {
    // Xác định tên thuộc tính cha (nếu đây là giá trị của { latex: '...' } hoặc { latex: String.raw`...` })
    let parentPropName = '';
    if (parentNode && ts.isPropertyAssignment(parentNode)) {
      const nameNode = parentNode.name;
      if (ts.isIdentifier(nameNode) || ts.isStringLiteral(nameNode)) {
        parentPropName = nameNode.text;
      }
    }

    const isPureLatexField = PURE_LATEX_PROP_NAMES.has(parentPropName);
    const hasMathDelimiter =
      value.includes('$') || value.includes('\\(') || value.includes('\\[');

    if (!isStringRaw && (isPureLatexField || hasMathDelimiter)) {
      const escapeIssues = checkEscapeControlChars(value, rawText);
      escapeIssues.forEach((msg) => record(node, msg));
    }

    if (isPureLatexField) {
      // Bỏ qua mẫu biểu diễn nút block "$$...$$" hay mô tả text
      if (value.trim() && !value.includes('$')) {
        formulaCount += 1;
        const exprIssues = validateKatexExpression(value.trim(), parentPropName === 'latex');
        exprIssues.forEach((msg) => record(node, msg));
      }
    } else if (hasMathDelimiter) {
      // Bỏ qua chuỗi phân tích code nội bộ (so sánh ký tự '$', '$$') hoặc gợi ý placeholder "$...$"
      const trimmedVal = value.trim();
      const isPurePlaceholder =
        trimmedVal === '$' ||
        trimmedVal === '$$' ||
        /^\$\$?\.{2,3}\$\$?$/.test(trimmedVal) ||
        value.includes('dùng $...$') ||
        value.includes('trong $...$') ||
        value.includes('$\\text{$$\\dots$$}$');

      if (!isPurePlaceholder) {
        const { issues: delimIssues, expressions } = checkDelimitersAndExtractMath(value);
        delimIssues.forEach((msg) => record(node, msg));
        for (const { expr, displayMode } of expressions) {
          if (expr === '...' || expr === '…') continue;
          formulaCount += 1;
          const exprIssues = validateKatexExpression(expr, displayMode);
          exprIssues.forEach((msg) => record(node, msg));
        }
      }
    }
  }

  function visit(node) {
    // Hỗ trợ đầy đủ String.raw`...` (dùng rawText chính xác như runtime)
    if (
      ts.isTaggedTemplateExpression(node) &&
      node.tag.getText(sourceFile).replace(/\s+/g, '') === 'String.raw' &&
      ts.isNoSubstitutionTemplateLiteral(node.template)
    ) {
      const rawContent =
        node.template.rawText !== undefined
          ? node.template.rawText
          : node.template.getText(sourceFile).slice(1, -1);
      inspectStringValue(node, rawContent, node.getText(sourceFile), node.parent, true);
      return; // Không duyệt lại template con để tránh kiểm tra trùng
    }

    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      const value = node.text;
      const rawText = node.getText(sourceFile);
      inspectStringValue(node, value, rawText, node.parent, false);
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return { relPath, formulaCount, findings };
}

function main() {
  const files = collectFiles(TARGET_FILES_AND_DIRS);
  let totalFormulas = 0;
  const allFindings = [];

  console.log(`\n[audit-katex] Đang quét ${files.length} tệp dữ liệu & nội dung công thức Vật lí...\n`);

  for (const f of files) {
    const res = auditFile(f);
    totalFormulas += res.formulaCount;
    allFindings.push(...res.findings);
    const badge = res.findings.length === 0 ? 'OK' : `ERR (${res.findings.length})`;
    console.log(`  [${badge.padEnd(8)}] ${res.relPath} — ${res.formulaCount} công thức`);
  }

  console.log(`\nTổng số công thức đã kiểm tra bằng KaTeX: ${totalFormulas}`);

  if (allFindings.length > 0) {
    console.error(`\nPhát hiện ${allFindings.length} lỗi cần sửa:\n`);
    for (const item of allFindings) {
      console.error(`  • ${item.file}:${item.line}:${item.col} — ${item.message}`);
    }
    console.error('');
    process.exit(1);
  }

  console.log('✓ Hoàn hảo! 0 lỗi cú pháp KaTeX, 0 dấu $ mở không đóng, 0 lỗi escape chuỗi, 0 lỗi tiếng Việt trong math mode.\n');
}

main();
