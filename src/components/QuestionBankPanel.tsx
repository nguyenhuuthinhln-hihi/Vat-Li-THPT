import React, { useMemo, useState } from 'react';
import {
  Check,
  Database,
  Edit3,
  Plus,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { CognitiveLevel, Grade, Question, QuestionType } from '../types';
import {
  COGNITIVE_LEVELS,
  getTopicsByGrade,
  PHYSICS_TOPICS,
} from '../utils/physicsTaxonomy';
import { MathRenderer } from './MathRenderer';
import { QuestionTagsBadge } from './QuestionTagsBadge';

export type BankPoolItem = Question & {
  source: 'teacher_bank' | 'builtin_bank' | 'exam';
  sourceLabel: string;
};

interface QuestionBankPanelProps {
  bankPool: BankPoolItem[];
  currentDraftQuestions: Question[];
  onAddQuestionToExam: (question: Question) => void;
  onSaveQuestionToBank: (questions: Question[]) => void;
  onDeleteFromTeacherBank: (questionId: string) => void;
}

export const QuestionBankPanel: React.FC<QuestionBankPanelProps> = ({
  bankPool,
  currentDraftQuestions,
  onAddQuestionToExam,
  onSaveQuestionToBank,
  onDeleteFromTeacherBank,
}) => {
  const [gradeFilter, setGradeFilter] = useState<Grade | 'all'>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<CognitiveLevel | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<QuestionType | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [editGrade, setEditGrade] = useState<Grade>(12);
  const [editTopic, setEditTopic] = useState<string>('Vật lí nhiệt');
  const [editLevel, setEditLevel] = useState<CognitiveLevel>('thong-hieu');
  const [addedFlashId, setAddedFlashId] = useState<string | null>(null);

  const availableTopics = useMemo(() => getTopicsByGrade(gradeFilter), [gradeFilter]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return bankPool.filter((item) => {
      if (gradeFilter !== 'all' && item.grade !== gradeFilter) return false;
      if (topicFilter !== 'all' && item.topic !== topicFilter) return false;
      if (levelFilter !== 'all' && item.cognitiveLevel !== levelFilter) return false;
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (!q) return true;
      const hay = `${item.prompt} ${item.topic || ''} ${item.explanation}`.toLowerCase();
      return hay.includes(q);
    });
  }, [bankPool, gradeFilter, topicFilter, levelFilter, typeFilter, searchQuery]);

  const statsByLevel = useMemo(() => {
    const counts: Record<CognitiveLevel, number> = {
      'nhan-biet': 0,
      'thong-hieu': 0,
      'van-dung': 0,
      'van-dung-cao': 0,
    };
    filtered.forEach((item) => {
      const lvl = item.cognitiveLevel ?? 'thong-hieu';
      counts[lvl] += 1;
    });
    return counts;
  }, [filtered]);

  const startEditTag = (item: BankPoolItem) => {
    setEditingTagId(item.id);
    const g = item.grade ?? 12;
    setEditGrade(g);
    setEditTopic(item.topic || getTopicsByGrade(g)[0]?.name || 'Vật lí nhiệt');
    setEditLevel(item.cognitiveLevel ?? 'thong-hieu');
  };

  const commitEditTag = (item: BankPoolItem) => {
    const { source: _s, sourceLabel: _sl, ...rawQuestion } = item;
    void _s;
    void _sl;
    const updated: Question = {
      ...rawQuestion,
      id: item.source === 'teacher_bank' ? item.id : `tbank_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
      grade: editGrade,
      topic: editTopic,
      cognitiveLevel: editLevel,
    };
    onSaveQuestionToBank([updated]);
    setEditingTagId(null);
  };

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Database className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Ngân hàng câu hỏi chuẩn Ma trận THPT ({bankPool.length} câu)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Phân loại đầy đủ theo Lớp (10/11/12), Chuyên đề và 4 Mức độ nhận thức. Bấm <strong>+ Thêm vào đề</strong> để chọn câu thủ công.
          </p>
        </div>

        {currentDraftQuestions.length > 0 && (
          <button
            type="button"
            onClick={() => onSaveQuestionToBank(currentDraftQuestions)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            Lưu {currentDraftQuestions.length} câu từ đề hiện tại vào Ngân hàng
          </button>
        )}
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5 text-xs">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm từ khóa, công thức..."
            className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
          />
        </div>

        <select
          value={String(gradeFilter)}
          onChange={(e) => {
            const next = e.target.value === 'all' ? 'all' : (Number(e.target.value) as Grade);
            setGradeFilter(next);
            setTopicFilter('all');
          }}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
        >
          <option value="all">Tất cả khối lớp</option>
          <option value="10">Vật lí 10</option>
          <option value="11">Vật lí 11</option>
          <option value="12">Vật lí 12</option>
        </select>

        <select
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
        >
          <option value="all">Tất cả chuyên đề ({availableTopics.length})</option>
          {availableTopics.map((t) => (
            <option key={t.id} value={t.name}>
              Lớp {t.grade} · {t.name}
            </option>
          ))}
        </select>

        <select
          value={levelFilter}
          onChange={(e) => setLevelFilter(e.target.value as CognitiveLevel | 'all')}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
        >
          <option value="all">Tất cả mức độ</option>
          {COGNITIVE_LEVELS.map((lvl) => (
            <option key={lvl.id} value={lvl.id}>
              {lvl.label} ({lvl.shortLabel})
            </option>
          ))}
        </select>

        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value as QuestionType | 'all')}
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
        >
          <option value="all">Tất cả 4 dạng câu</option>
          <option value="single_choice">Trắc nghiệm 4 chọn</option>
          <option value="true_false">Đúng/Sai 4 ý</option>
          <option value="short_answer">Trả lời ngắn</option>
          <option value="essay">Tự luận</option>
        </select>
      </div>

      {/* Summary Distribution Bar */}
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-bold text-slate-600 dark:text-slate-400">
          Kết quả lọc: <strong className="text-slate-900 dark:text-white">{filtered.length}</strong> câu
        </span>
        {COGNITIVE_LEVELS.map((lvl) => (
          <span
            key={lvl.id}
            className={`px-2 py-0.5 rounded-full border text-[11px] font-bold ${lvl.badgeClass}`}
          >
            {lvl.label}: {statsByLevel[lvl.id]}
          </span>
        ))}
      </div>

      {/* Questions List */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
          Không tìm thấy câu hỏi nào phù hợp bộ lọc. Thử đổi chuyên đề hoặc mức độ khác.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
          {filtered.map((item) => {
            const isEditingTag = editingTagId === item.id;
            const justAdded = addedFlashId === item.id;
            return (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-2"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <QuestionTagsBadge
                      grade={item.grade}
                      topic={item.topic}
                      cognitiveLevel={item.cognitiveLevel}
                    />
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-700/70 text-slate-700 dark:text-slate-300">
                      {item.type === 'single_choice'
                        ? 'Trắc nghiệm'
                        : item.type === 'true_false'
                          ? 'Đúng/Sai'
                          : item.type === 'short_answer'
                            ? 'Trả lời ngắn'
                            : `Tự luận (${item.maxPoints}đ)`}
                    </span>
                    <span className="text-[10px] text-slate-400">{item.sourceLabel}</span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        const { source: _s, sourceLabel: _sl, ...rawQ } = item;
                        void _s;
                        void _sl;
                        onAddQuestionToExam({
                          ...rawQ,
                          id: `bk_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                        });
                        setAddedFlashId(item.id);
                        setTimeout(() => setAddedFlashId(null), 1200);
                      }}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                        justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      {justAdded ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Đã thêm
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" /> Thêm vào đề
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => (isEditingTag ? setEditingTagId(null) : startEditTag(item))}
                      title="Gắn lại thẻ Lớp / Chuyên đề / Mức độ"
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-900 cursor-pointer"
                    >
                      {isEditingTag ? <X className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                    </button>

                    {item.source === 'teacher_bank' && (
                      <button
                        type="button"
                        onClick={() => onDeleteFromTeacherBank(item.id)}
                        title="Xóa khỏi Ngân hàng giáo viên"
                        className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Tag Editor */}
                {isEditingTag && (
                  <div className="p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/50 dark:bg-indigo-500/10 flex flex-wrap items-center gap-2 text-xs">
                    <select
                      value={editGrade}
                      onChange={(e) => {
                        const g = Number(e.target.value) as Grade;
                        setEditGrade(g);
                        const firstTopic = getTopicsByGrade(g)[0]?.name;
                        if (firstTopic) setEditTopic(firstTopic);
                      }}
                      className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold"
                    >
                      <option value={10}>Lớp 10</option>
                      <option value={11}>Lớp 11</option>
                      <option value={12}>Lớp 12</option>
                    </select>

                    <select
                      value={editTopic}
                      onChange={(e) => setEditTopic(e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold"
                    >
                      {PHYSICS_TOPICS.map((t) => (
                        <option key={t.id} value={t.name}>
                          Lớp {t.grade} · {t.name}
                        </option>
                      ))}
                    </select>

                    <select
                      value={editLevel}
                      onChange={(e) => setEditLevel(e.target.value as CognitiveLevel)}
                      className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-semibold"
                    >
                      {COGNITIVE_LEVELS.map((lvl) => (
                        <option key={lvl.id} value={lvl.id}>
                          {lvl.label}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => commitEditTag(item)}
                      className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
                    >
                      Lưu thẻ
                    </button>
                  </div>
                )}

                <div className="text-xs sm:text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
                  <MathRenderer text={item.prompt} />
                </div>

                {item.type === 'single_choice' && (
                  <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                    Đáp án: {['A', 'B', 'C', 'D'][item.correctIndex]}.{' '}
                    <MathRenderer text={item.options[item.correctIndex]} />
                  </div>
                )}
                {item.type === 'short_answer' && (
                  <div className="text-xs text-emerald-700 dark:text-emerald-400 font-semibold">
                    Đáp số: {item.correctValue} {item.unit || ''} (±{item.tolerance}
                    {item.toleranceType === 'percent' ? '%' : ''})
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
