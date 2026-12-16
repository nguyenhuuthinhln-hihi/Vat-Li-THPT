import React, { useMemo } from 'react';
import katex from 'katex';

interface MathSegment {
  type: 'text' | 'inline' | 'display';
  content: string;
}

function tokenizeMath(input: string): MathSegment[] {
  const segments: MathSegment[] = [];
  // Match $$...$$, \[...\], $...$, \(...\)
  const regex = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)/g;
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

function renderKatexHtml(latex: string, displayMode: boolean): string {
  try {
    return katex.renderToString(latex, {
      displayMode,
      throwOnError: false,
      strict: 'ignore',
      trust: false,
    });
  } catch {
    return latex;
  }
}

interface MathTextProps {
  text: string;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ text, className }) => {
  const rendered = useMemo(() => {
    if (!text) return null;
    const segments = tokenizeMath(text);
    return segments.map((seg, idx) => {
      if (seg.type === 'text') {
        const lines = seg.content.split('\n');
        return (
          <React.Fragment key={idx}>
            {lines.map((line, li) => (
              <React.Fragment key={li}>
                {li > 0 && <br />}
                {line}
              </React.Fragment>
            ))}
          </React.Fragment>
        );
      }
      const html = renderKatexHtml(seg.content, seg.type === 'display');
      if (seg.type === 'display') {
        return (
          <span
            key={idx}
            className="block my-2 overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      }
      return <span key={idx} dangerouslySetInnerHTML={{ __html: html }} />;
    });
  }, [text]);

  return <span className={className}>{rendered}</span>;
};

interface FormulaBlockProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const FormulaBlock: React.FC<FormulaBlockProps> = ({
  latex,
  displayMode = true,
  className = '',
}) => {
  const html = useMemo(() => renderKatexHtml(latex, displayMode), [latex, displayMode]);
  return <div className={`overflow-x-auto ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
};
