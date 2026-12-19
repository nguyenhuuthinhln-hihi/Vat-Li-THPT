import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sigma } from 'lucide-react';
import { MathRenderer } from './MathRenderer';

export interface PhysicsSymbolItem {
  id: string;
  title: string;
  /** Hiển thị nút bằng KaTeX */
  previewLatex: string;
  /** Mã LaTeX thuần (khi con trỏ đang nằm trong $...$) */
  rawLatex: string;
  /** Nếu true, chèn ở dạng công thức khối $$ ... $$ */
  isBlock?: boolean;
}

/** 10 ký hiệu Vật lí cốt lõi luôn hiển thị nổi bật trên thanh công cụ */
export const PRIMARY_PHYSICS_SYMBOLS: PhysicsSymbolItem[] = [
  { id: 'delta', title: 'Độ biến thiên (Delta)', previewLatex: '$\\Delta$', rawLatex: '\\Delta ' },
  { id: 'omega', title: 'Tần số góc (omega)', previewLatex: '$\\omega$', rawLatex: '\\omega' },
  { id: 'varphi', title: 'Pha ban đầu (phi)', previewLatex: '$\\varphi$', rawLatex: '\\varphi' },
  { id: 'lambda', title: 'Bước sóng (lambda)', previewLatex: '$\\lambda$', rawLatex: '\\lambda' },
  { id: 'ohm', title: 'Đơn vị điện trở (Ohm)', previewLatex: '$\\Omega$', rawLatex: '\\Omega' },
  { id: 'mu', title: 'Hệ số ma sát / micro (mu)', previewLatex: '$\\mu$', rawLatex: '\\mu' },
  { id: 'vecF', title: 'Vectơ lực', previewLatex: '$\\vec{F}$', rawLatex: '\\vec{F}' },
  { id: 'frac', title: 'Phân số a/b', previewLatex: '$\\frac{a}{b}$', rawLatex: '\\frac{a}{b}' },
  { id: 'sqrt', title: 'Căn bậc hai', previewLatex: '$\\sqrt{x}$', rawLatex: '\\sqrt{x}' },
  { id: 'pow10', title: 'Lũy thừa cơ số 10', previewLatex: '$10^{x}$', rawLatex: '10^{x}' },
];

/** Ký hiệu mở rộng thường dùng trong Vật lí THPT */
export const EXTRA_PHYSICS_SYMBOLS: PhysicsSymbolItem[] = [
  { id: 'pi', title: 'Số Pi', previewLatex: '$\\pi$', rawLatex: '\\pi' },
  { id: 'alpha', title: 'Góc / Hạt alpha', previewLatex: '$\\alpha$', rawLatex: '\\alpha' },
  { id: 'beta', title: 'Hạt beta', previewLatex: '$\\beta$', rawLatex: '\\beta' },
  { id: 'gamma', title: 'Tia gamma', previewLatex: '$\\gamma$', rawLatex: '\\gamma' },
  { id: 'Phi', title: 'Từ thông (Phi)', previewLatex: '$\\Phi$', rawLatex: '\\Phi' },
  { id: 'varepsilon', title: 'Hằng số điện môi / suất điện động', previewLatex: '$\\varepsilon$', rawLatex: '\\varepsilon' },
  { id: 'rho', title: 'Khối lượng riêng / điện trở suất', previewLatex: '$\\rho$', rawLatex: '\\rho' },
  { id: 'pm', title: 'Sai số cộng trừ', previewLatex: '$\\pm$', rawLatex: '\\pm ' },
  { id: 'cdot', title: 'Dấu nhân chấm', previewLatex: '$\\cdot$', rawLatex: '\\cdot ' },
  { id: 'degC', title: 'Độ C', previewLatex: '$^\\circ\\text{C}$', rawLatex: '^\\circ\\text{C}' },
  { id: 'vecV', title: 'Vectơ vận tốc', previewLatex: '$\\vec{v}$', rawLatex: '\\vec{v}' },
  { id: 'vecA', title: 'Vectơ gia tốc', previewLatex: '$\\vec{a}$', rawLatex: '\\vec{a}' },
  { id: 'vecB', title: 'Vectơ cảm ứng từ', previewLatex: '$\\vec{B}$', rawLatex: '\\vec{B}' },
  { id: 'vecE', title: 'Vectơ cường độ điện trường', previewLatex: '$\\vec{E}$', rawLatex: '\\vec{E}' },
  { id: 'block', title: 'Khối công thức căn giữa $$...$$', previewLatex: '$\\text{$$\\dots$$}$', rawLatex: 'F = m \\cdot a', isBlock: true },
];

/**
 * Kiểm tra con trỏ hiện tại có đang nằm bên trong vùng công thức $...$ hoặc $$...$$ hay không
 * để tránh lồng dấu $ sai cú pháp.
 */
function isCursorInsideMath(textBeforeCursor: string): boolean {
  let inBlock = false;
  let inInline = false;
  for (let i = 0; i < textBeforeCursor.length; i++) {
    const ch = textBeforeCursor[i];
    if (ch === '\\') {
      i += 1; // bỏ qua ký tự escape
      continue;
    }
    if (ch === '$') {
      if (textBeforeCursor[i + 1] === '$') {
        inBlock = !inBlock;
        i += 1;
      } else if (!inBlock) {
        inInline = !inInline;
      }
    }
  }
  return inBlock || inInline;
}

/**
 * Chèn ký hiệu LaTeX thông minh tại vị trí con trỏ của input/textarea.
 */
export function insertPhysicsSnippetIntoText(
  currentValue: string,
  item: PhysicsSymbolItem,
  selectionStart?: number | null,
  selectionEnd?: number | null,
): { nextValue: string; nextCursorPos: number } {
  const start =
    typeof selectionStart === 'number' && selectionStart >= 0
      ? selectionStart
      : currentValue.length;
  const end =
    typeof selectionEnd === 'number' && selectionEnd >= start ? selectionEnd : start;

  const before = currentValue.slice(0, start);
  const selected = currentValue.slice(start, end);
  const after = currentValue.slice(end);

  let snippetToInsert: string;

  if (item.isBlock) {
    const inner = selected.trim() || item.rawLatex;
    const prefix = before && !before.endsWith('\n') ? '\n' : '';
    const suffix = after && !after.startsWith('\n') ? '\n' : '';
    snippetToInsert = `${prefix}$$${inner}$$${suffix}`;
  } else {
    const insideMath = isCursorInsideMath(before);
    let core = item.rawLatex;
    if (selected) {
      if (item.id === 'sqrt') core = `\\sqrt{${selected}}`;
      else if (item.id === 'frac') core = `\\frac{${selected}}{b}`;
      else if (item.id === 'pow10') core = `10^{${selected}}`;
      else if (item.id === 'vecF') core = `\\vec{${selected}}`;
    }
    snippetToInsert = insideMath ? core : `$${core}$`;
  }

  const nextValue = `${before}${snippetToInsert}${after}`;
  const nextCursorPos = before.length + snippetToInsert.length;
  return { nextValue, nextCursorPos };
}

interface PhysicsMathToolbarProps {
  onInsert: (item: PhysicsSymbolItem) => void;
  disabled?: boolean;
  compact?: boolean;
  label?: string;
}

export const PhysicsMathToolbar: React.FC<PhysicsMathToolbarProps> = ({
  onInsert,
  disabled = false,
  compact = false,
  label = 'Chèn nhanh ký hiệu Vật lí:',
}) => {
  const [showMore, setShowMore] = useState(false);

  return (
    <div
      className={`rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50/90 dark:bg-slate-800/50 ${
        compact ? 'p-2 space-y-1.5' : 'p-2.5 space-y-2'
      }`}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 dark:text-slate-300 mr-0.5 shrink-0">
          <Sigma className="w-3.5 h-3.5 text-indigo-500" />
          {label}
        </span>

        {PRIMARY_PHYSICS_SYMBOLS.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled={disabled}
            title={`${item.title} (${item.isBlock ? '$$...$$' : `$${item.rawLatex}$`})`}
            onMouseDown={(e) => {
              // Giữ nguyên focus & vùng chọn trong input/textarea khi bấm nút
              e.preventDefault();
            }}
            onClick={() => onInsert(item)}
            className={`inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-slate-800 dark:text-slate-100 transition-colors disabled:opacity-40 cursor-pointer ${
              compact ? 'px-2 py-0.5 text-xs min-w-[30px]' : 'px-2.5 py-1 text-xs min-w-[34px]'
            }`}
          >
            <MathRenderer text={item.previewLatex} />
          </button>
        ))}

        <button
          type="button"
          disabled={disabled}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => setShowMore((prev) => !prev)}
          className="inline-flex items-center gap-0.5 px-2 py-1 rounded-lg text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 cursor-pointer ml-auto"
        >
          {showMore ? (
            <>
              Thu gọn <ChevronUp className="w-3 h-3" />
            </>
          ) : (
            <>
              Thêm ký hiệu <ChevronDown className="w-3 h-3" />
            </>
          )}
        </button>
      </div>

      {showMore && (
        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-slate-200/80 dark:border-slate-700/70">
          {EXTRA_PHYSICS_SYMBOLS.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={disabled}
              title={`${item.title} (${item.isBlock ? '$$...$$' : `$${item.rawLatex}$`})`}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => onInsert(item)}
              className="inline-flex items-center justify-center px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/15 text-xs text-slate-800 dark:text-slate-100 transition-colors disabled:opacity-40 cursor-pointer min-w-[32px]"
            >
              {item.isBlock ? (
                <span className="font-mono text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                  $$…$$
                </span>
              ) : (
                <MathRenderer text={item.previewLatex} />
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
