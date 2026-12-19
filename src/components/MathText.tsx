import React from 'react';
import { MathRenderer } from './MathRenderer';

/**
 * Re-export tương thích ngược trỏ trực tiếp sang <MathRenderer /> thống nhất.
 */
export const MathText: React.FC<{ text: string; className?: string }> = ({ text, className }) => (
  <MathRenderer text={text} className={className} />
);

export const FormulaBlock: React.FC<{
  latex: string;
  displayMode?: boolean;
  className?: string;
}> = ({ latex, displayMode = true, className = '' }) => (
  <MathRenderer latex={latex} block={displayMode} className={className} />
);
