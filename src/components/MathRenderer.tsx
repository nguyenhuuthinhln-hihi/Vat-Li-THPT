import React, { useMemo } from 'react';
import katex from 'katex';

/**
 * Bộ macro Toán – Vật lí chuẩn THPT dùng chung trên toàn ứng dụng
 */
export const PHYSICS_KATEX_MACROS: Record<string, string> = {
  '\\dv': '\\frac{\\mathrm{d}#1}{\\mathrm{d}#2}',
  '\\pdv': '\\frac{\\partial #1}{\\partial #2}',
  '\\vec': '\\overrightarrow{#1}',
  '\\unit': '\\,\\mathrm{#1}',
  '\\degree': '^\\circ',
  '\\angstrom': '\\text{\\AA}',
};

interface MathSegment {
  type: 'text' | 'inline' | 'display';
  content: string;
}

/**
 * Tách chuỗi hỗn hợp Văn bản tiếng Việt + Công thức LaTeX:
 * - Block/Display: $$ ... $$ hoặc \[ ... \]
 * - Inline: $ ... $ hoặc \( ... \)
 * - Giữ nguyên \$ đã escape
 */
export function tokenizeMathText(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  const regex =
    /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|(?<!\\)\$([^$\n]+?)(?<!\\)\$|\\\(([\s\S]+?)\\\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ type: 'text', content: input.slice(lastIndex, match.index) });
    }
    if (match[1] !== undefined) {
      segments.push({ type: 'display', content: match[1].trim() });
    } else if (match[2] !== undefined) {
      segments.push({ type: 'display', content: match[2].trim() });
    } else if (match[3] !== undefined) {
      segments.push({ type: 'inline', content: match[3].trim() });
    } else if (match[4] !== undefined) {
      segments.push({ type: 'inline', content: match[4].trim() });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', content: input.slice(lastIndex) });
  }

  return segments;
}

export function renderPhysicsKatex(latex: string, displayMode = false): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      strict: false,
      throwOnError: false,
      trust: false,
      macros: { ...PHYSICS_KATEX_MACROS },
    });
  } catch {
    return latex;
  }
}

/**
 * Render định dạng nhẹ (**in đậm**, `mã`, và ảnh công thức dự phòng inline ![eq](data:image/...))
 * cho phần văn bản tiếng Việt nằm ngoài công thức KaTeX.
 */
function renderFormattedPlainLine(line: string, keyPrefix: string): React.ReactNode {
  const unescaped = line.replace(/\\\$/g, '$');
  const tokenRegex =
    /(!\[eq\]\(data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/=]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  const parts: React.ReactNode[] = [];
  let lastIdx = 0;
  let m: RegExpExecArray | null;
  let partIdx = 0;

  while ((m = tokenRegex.exec(unescaped)) !== null) {
    if (m.index > lastIdx) {
      parts.push(unescaped.slice(lastIdx, m.index));
    }
    const token = m[0];
    if (token.startsWith('![eq](') && token.endsWith(')')) {
      const src = token.slice(6, -1);
      parts.push(
        <img
          key={`${keyPrefix}-eq-${partIdx++}`}
          src={src}
          alt="Công thức toán học"
          className="inline-block align-middle max-h-10 max-w-full mx-0.5 px-1 py-0.5 rounded bg-white/95 dark:bg-white border border-slate-200/70 dark:border-slate-700 object-contain"
        />,
      );
    } else if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`${keyPrefix}-b-${partIdx++}`} className="font-bold">
          {token.slice(2, -2)}
        </strong>,
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code
          key={`${keyPrefix}-c-${partIdx++}`}
          className="px-1.5 py-0.5 rounded bg-slate-200/75 dark:bg-slate-800 font-mono text-[0.88em]"
        >
          {token.slice(1, -1)}
        </code>,
      );
    }
    lastIdx = tokenRegex.lastIndex;
  }

  if (lastIdx < unescaped.length) {
    parts.push(unescaped.slice(lastIdx));
  }

  return parts.length === 0 ? unescaped : parts;
}

export interface MathRendererProps {
  /** Văn bản hỗn hợp chứa $...$, $$...$$, \(...\), \[...\] */
  text?: string;
  /** Biểu thức LaTeX thuần (không cần bao dấu $) */
  latex?: string;
  /** Hiển thị dạng công thức khối (tự bọc overflow-x-auto chống vỡ khung mobile) */
  block?: boolean;
  className?: string;
  children?: string;
}

/**
 * Component hiển thị công thức Toán – Vật lí thống nhất cho toàn bộ ứng dụng Vật lí THPT.
 */
export const MathRenderer: React.FC<MathRendererProps> = ({
  text,
  latex,
  block = false,
  className = '',
  children,
}) => {
  const pureLatexHtml = useMemo(() => {
    if (typeof latex !== 'string') return null;
    return renderPhysicsKatex(latex.trim(), block);
  }, [latex, block]);

  const rawText = typeof text === 'string' ? text : typeof children === 'string' ? children : '';

  const renderedTextNodes = useMemo(() => {
    if (typeof latex === 'string' || !rawText) return null;
    const segments = tokenizeMathText(rawText);
    return segments.map((seg, idx) => {
      if (seg.type === 'text') {
        const lines = seg.content.split('\n');
        return (
          <React.Fragment key={idx}>
            {lines.map((line, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {renderFormattedPlainLine(line, `${idx}-${li}`)}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      }

      const isDisplay = seg.type === 'display';
      const html = renderPhysicsKatex(seg.content, isDisplay);

      if (isDisplay) {
        return (
          <span
            key={idx}
            className="math-block"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }

      return (
        <span
          key={idx}
          className="math-inline"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      );
    });
  }, [latex, rawText]);

  if (pureLatexHtml !== null) {
    if (block) {
      return (
        <div
          className={`math-block ${className}`.trim()}
          dangerouslySetInnerHTML={{ __html: pureLatexHtml }}
        />
      );
    }
    return (
      <span
        className={`math-inline ${className}`.trim()}
        dangerouslySetInnerHTML={{ __html: pureLatexHtml }}
      />
    );
  }

  return (
    <span className={`math-renderer ${className}`.trim()}>
      {renderedTextNodes}
    </span>
  );
};
