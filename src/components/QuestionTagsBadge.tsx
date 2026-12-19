import React from 'react';
import type { CognitiveLevel, Grade } from '../types';
import { COGNITIVE_LEVEL_MAP } from '../utils/physicsTaxonomy';

interface QuestionTagsBadgeProps {
  grade?: Grade;
  topic?: string;
  cognitiveLevel?: CognitiveLevel;
  compact?: boolean;
  hideLevel?: boolean;
}

const GRADE_STYLE: Record<Grade, string> = {
  10: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/30',
  11: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/30',
  12: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-500/10 dark:text-teal-300 dark:border-teal-500/30',
};

export const QuestionTagsBadge: React.FC<QuestionTagsBadgeProps> = ({
  grade,
  topic,
  cognitiveLevel,
  compact = false,
  hideLevel = false,
}) => {
  if (!grade && !topic && !cognitiveLevel) return null;
  const levelInfo = cognitiveLevel ? COGNITIVE_LEVEL_MAP[cognitiveLevel] : null;
  const pad = compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-0.5 text-[11px]';

  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      {grade && (
        <span className={`${pad} rounded-md border font-bold ${GRADE_STYLE[grade]}`}>
          Lớp {grade}
        </span>
      )}
      {topic && (
        <span
          className={`${pad} rounded-md border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50/80 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 font-semibold`}
        >
          {topic}
        </span>
      )}
      {!hideLevel && levelInfo && (
        <span
          className={`${pad} rounded-md border font-bold ${levelInfo.badgeClass}`}
          title={levelInfo.description}
        >
          {compact ? levelInfo.shortLabel : levelInfo.label}
        </span>
      )}
    </span>
  );
};
