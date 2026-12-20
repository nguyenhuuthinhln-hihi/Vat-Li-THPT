import React from 'react';
import type { JudgeVerdict } from '../types';

interface VerdictMeta {
  code: string;
  label: string;
  badgeClass: string;
  cellClass: string;
}

export const VERDICT_META: Record<JudgeVerdict, VerdictMeta> = {
  AC: {
    code: 'AC',
    label: 'Accepted · Đạt tối đa',
    badgeClass:
      'bg-emerald-600 text-white border-emerald-700 shadow-2xs',
    cellClass:
      'bg-emerald-600 text-white border-emerald-700',
  },
  PA: {
    code: 'PA',
    label: 'Partially Accepted · Đạt một phần',
    badgeClass:
      'bg-amber-500 text-white border-amber-600 shadow-2xs',
    cellClass:
      'bg-amber-500 text-white border-amber-600',
  },
  WA: {
    code: 'WA',
    label: 'Wrong Answer · Sai đáp án',
    badgeClass:
      'bg-rose-600 text-white border-rose-700 shadow-2xs',
    cellClass:
      'bg-rose-600 text-white border-rose-700',
  },
  UE: {
    code: 'UE',
    label: 'Unit Error · Sai / thiếu đơn vị SI',
    badgeClass:
      'bg-purple-600 text-white border-purple-700 shadow-2xs',
    cellClass:
      'bg-purple-600 text-white border-purple-700',
  },
  TLE: {
    code: 'TLE',
    label: 'Time Limit Exceeded · Quá giới hạn thời gian',
    badgeClass:
      'bg-orange-600 text-white border-orange-700 shadow-2xs',
    cellClass:
      'bg-orange-600 text-white border-orange-700',
  },
  UA: {
    code: 'UA',
    label: 'Unanswered · Bỏ trống',
    badgeClass:
      'bg-slate-500 text-white border-slate-600 shadow-2xs',
    cellClass:
      'bg-slate-400 dark:bg-slate-700 text-white border-slate-500 dark:border-slate-600',
  },
  PENDING: {
    code: 'CHỜ CHẤM',
    label: 'Đang chờ chấm Tự luận',
    badgeClass:
      'bg-indigo-600 text-white border-indigo-700 shadow-2xs',
    cellClass:
      'bg-indigo-500 text-white border-indigo-600',
  },
};

interface VerdictBadgeProps {
  verdict: JudgeVerdict;
  showFullLabel?: boolean;
}

export const VerdictBadge: React.FC<VerdictBadgeProps> = ({
  verdict,
  showFullLabel = false,
}) => {
  const meta = VERDICT_META[verdict] || VERDICT_META.WA;
  return (
    <span
      title={meta.label}
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg border font-mono text-[11px] font-extrabold tracking-wide ${meta.badgeClass}`}
    >
      <span>{meta.code}</span>
      {showFullLabel && (
        <span className="font-sans font-semibold opacity-95 hidden sm:inline">
          · {meta.label.split('·')[1]?.trim() || meta.label}
        </span>
      )}
    </span>
  );
};
