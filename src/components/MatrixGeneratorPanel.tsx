import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Grid2x2,
  KeyRound,
  Loader2,
  Plus,
  RefreshCw,
  Settings,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type {
  CognitiveLevel,
  GeminiConfig,
  Grade,
  Question,
  QuestionType,
} from '../types';
import {
  buildMatrixSlots,
  COGNITIVE_LEVELS,
  getTopicsByGrade,
  MATRIX_RATIO_PRESETS,
  sampleMatrixExamFromBank,
} from '../utils/physicsTaxonomy';
import { geminiAiService } from '../services/geminiAi';
import { MathRenderer } from './MathRenderer';
import { QuestionTagsBadge } from './QuestionTagsBadge';

interface MatrixGeneratorPanelProps {
  questionBankPool: Question[];
  geminiConfig: GeminiConfig;
  onOpenAiSettings: () => void;
  onApplyQuestions: (questions: Question[], mode: 'append' | 'replace', suggestedTitle?: string, suggestedGrade?: Grade | 'all') => void;
  onSaveToBank: (questions: Question[]) => void;
}

const QUESTION_TYPE_LIST: Array<{ id: QuestionType; label: string; short: string }> = [
  { id: 'single_choice', label: 'Phần I · Trắc nghiệm 4 lựa chọn', short: 'TN 4 chọn' },
  { id: 'true_false', label: 'Phần II · Đúng / Sai (4 ý)', short: 'Đúng/Sai' },
  { id: 'short_answer', label: 'Phần III · Trả lời ngắn', short: 'TL ngắn' },
  { id: 'essay', label: 'Phần IV · Tự luận', short: 'Tự luận' },
];

export const MatrixGeneratorPanel: React.FC<MatrixGeneratorPanelProps> = ({
  questionBankPool,
  geminiConfig,
  onOpenAiSettings,
  onApplyQuestions,
  onSaveToBank,
}) => {
  const [selectedGrade, setSelectedGrade] = useState<Grade | 'all'>(12);
  const [topicCounts, setTopicCounts] = useState<Record<string, number>>({
    'Vật lí nhiệt': 4,
    'Khí lí tưởng': 3,
    'Từ trường': 3,
    'Vật lí hạt nhân': 2,
  });
  const [levelRatios, setLevelRatios] = useState<Record<CognitiveLevel, number>>({
    'nhan-biet': 40,
    'thong-hieu': 30,
    'van-dung': 20,
    'van-dung-cao': 10,
  });
  const [typeCounts, setTypeCounts] = useState<Record<QuestionType, number>>({
    single_choice: 7,
    true_false: 2,
    short_answer: 2,
    essay: 1,
  });

  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [genNotice, setGenNotice] = useState<{ type: 'ok' | 'warn' | 'err'; text: string } | null>(
    null,
  );
  const [aiLoading, setAiLoading] = useState(false);

  const visibleTopics = useMemo(() => getTopicsByGrade(selectedGrade), [selectedGrade]);

  // Đếm sẵn số câu hiện có trong Ngân hàng cho từng chuyên đề
  const bankCountByTopic = useMemo(() => {
    const map: Record<string, number> = {};
    questionBankPool.forEach((q) => {
      if (q.topic) {
        map[q.topic] = (map[q.topic] || 0) + 1;
      }
    });
    return map;
  }, [questionBankPool]);

  const handleGradeSwitch = (g: Grade | 'all') => {
    setSelectedGrade(g);
    const topics = getTopicsByGrade(g);
    const nextCounts: Record<string, number> = {};
    if (g === 10) {
      nextCounts['Động học'] = 3;
      nextCounts['Động lực học'] = 3;
      nextCounts['Công – Năng lượng – Công suất'] = 3;
      nextCounts['Động lượng'] = 3;
    } else if (g === 11) {
      nextCounts['Dao động cơ'] = 3;
      nextCounts['Sóng cơ'] = 3;
      nextCounts['Điện trường'] = 3;
      nextCounts['Dòng điện không đổi'] = 3;
    } else if (g === 12) {
      nextCounts['Vật lí nhiệt'] = 4;
      nextCounts['Khí lí tưởng'] = 3;
      nextCounts['Từ trường'] = 3;
      nextCounts['Vật lí hạt nhân'] = 2;
    } else {
      topics.slice(0, 6).forEach((t) => {
        nextCounts[t.name] = 2;
      });
    }
    setTopicCounts(nextCounts);
    setTypeCounts({ single_choice: 7, true_false: 2, short_answer: 2, essay: 1 });
  };

  const matrixPlan = useMemo(
    () =>
      buildMatrixSlots({
        topicCounts,
        levelRatios,
        typeCounts,
      }),
    [topicCounts, levelRatios, typeCounts],
  );

  const ratioSum =
    levelRatios['nhan-biet'] +
    levelRatios['thong-hieu'] +
    levelRatios['van-dung'] +
    levelRatios['van-dung-cao'];

  const handleSetTopicCount = (topicName: string, nextVal: number) => {
    const clean = Math.max(0, Math.min(20, Math.round(nextVal)));
    setTopicCounts((prev) => ({ ...prev, [topicName]: clean }));
  };

  const handleAutoBalanceTypes = () => {
    const total = matrixPlan.totalQuestions;
    if (total <= 0) return;
    const sc = Math.max(1, Math.round(total * 0.6));
    const tf = Math.max(0, Math.round(total * 0.17));
    const sa = Math.max(0, Math.round(total * 0.17));
    const es = Math.max(0, total - sc - tf - sa);
    setTypeCounts({
      single_choice: sc + Math.max(0, total - (sc + tf + sa + es)),
      true_false: tf,
      short_answer: sa,
      essay: es,
    });
  };

  // Mode 1: Bốc ngẫu nhiên 100% từ Ngân hàng câu hỏi
  const handleGenerateFromBankOnly = () => {
    setGenNotice(null);
    if (matrixPlan.totalQuestions === 0) {
      setGenNotice({ type: 'err', text: 'Hãy chọn ít nhất 1 câu hỏi cho một chuyên đề trong ma trận.' });
      return;
    }
    const res = sampleMatrixExamFromBank(questionBankPool, matrixPlan.slots, true);
    setGeneratedQuestions(res.selected);
    const missingTotal = res.missingSlots.reduce((s, m) => s + m.count, 0);

    if (res.selected.length === 0) {
      setGenNotice({
        type: 'err',
        text: 'Ngân hàng hiện chưa có câu hỏi thuộc các chuyên đề bạn chọn. Hãy bấm "Sinh mới bằng Gemini AI" hoặc thêm câu vào Ngân hàng.',
      });
      return;
    }

    if (missingTotal > 0) {
      setGenNotice({
        type: 'warn',
        text: `Đã bốc ngẫu nhiên ${res.selected.length}/${matrixPlan.totalQuestions} câu từ Ngân hàng (khớp chuẩn ${res.exactMatchCount} câu). Còn thiếu ${missingTotal} câu — bạn có thể bấm "Ngân hàng + Gemini AI bù câu thiếu" để lấp đầy tự động.`,
      });
    } else {
      setGenNotice({
        type: 'ok',
        text: `Đã bốc ngẫu nhiên đủ ${res.selected.length} câu từ Ngân hàng câu hỏi theo đúng ma trận (${res.exactMatchCount} câu khớp chính xác cả chuyên đề, mức độ & dạng câu)!`,
      });
    }
  };

  // Mode 2: Kết hợp Ngân hàng + Gemini AI bù câu thiếu
  const handleGenerateHybrid = async () => {
    setGenNotice(null);
    if (matrixPlan.totalQuestions === 0) {
      setGenNotice({ type: 'err', text: 'Hãy chọn ít nhất 1 câu hỏi trong ma trận.' });
      return;
    }
    // Bốc khớp chính xác trước để phần thiếu gọi AI sinh chuẩn từng ô ma trận
    const bankRes = sampleMatrixExamFromBank(questionBankPool, matrixPlan.slots, false);
    const missingTotal = bankRes.missingSlots.reduce((s, m) => s + m.count, 0);

    if (missingTotal === 0) {
      setGeneratedQuestions(bankRes.selected);
      setGenNotice({
        type: 'ok',
        text: `Ngân hàng đã đáp ứng đủ 100% (${bankRes.selected.length} câu khớp chính xác ma trận), không cần gọi thêm AI!`,
      });
      return;
    }

    if (!geminiConfig.apiKey.trim()) {
      setGeneratedQuestions(bankRes.selected);
      setGenNotice({
        type: 'warn',
        text: `Đã lấy ${bankRes.selected.length} câu khớp chuẩn từ Ngân hàng, còn thiếu ${missingTotal} câu nhưng chưa nhập Gemini API Key để AI sinh bù.`,
      });
      return;
    }

    setAiLoading(true);
    try {
      const aiRes = await geminiAiService.generateMatrixExam(geminiConfig, bankRes.missingSlots);
      const combined = [...bankRes.selected, ...aiRes.questions];
      setGeneratedQuestions(combined);
      setGenNotice({
        type: 'ok',
        text: `Hoàn tất ma trận ${combined.length} câu: ${bankRes.selected.length} câu từ Ngân hàng + ${aiRes.questions.length} câu mới do Gemini AI (${aiRes.modelUsed}) sinh bù chuẩn THPT!`,
      });
    } catch (err) {
      setGeneratedQuestions(bankRes.selected);
      setGenNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Lỗi khi gọi Gemini AI sinh bù câu hỏi.',
      });
    } finally {
      setAiLoading(false);
    }
  };

  // Mode 3: Sinh mới 100% bằng Gemini AI chuẩn cấu trúc Tốt nghiệp THPT
  const handleGenerate100PercentAi = async () => {
    setGenNotice(null);
    if (matrixPlan.totalQuestions === 0) {
      setGenNotice({ type: 'err', text: 'Hãy chọn ít nhất 1 câu hỏi trong ma trận.' });
      return;
    }
    if (matrixPlan.totalQuestions > 18) {
      setGenNotice({
        type: 'warn',
        text: 'Nên sinh tối đa 18 câu mỗi lượt với AI để đảm bảo tốc độ và độ chính xác công thức LaTeX cao nhất.',
      });
      return;
    }
    if (!geminiConfig.apiKey.trim()) {
      setGenNotice({
        type: 'err',
        text: 'Chưa cấu hình Gemini API Key. Hãy bấm "Cài đặt API Key" để kích hoạt sinh đề bằng AI.',
      });
      return;
    }

    setAiLoading(true);
    try {
      const aiRes = await geminiAiService.generateMatrixExam(geminiConfig, matrixPlan.slots);
      setGeneratedQuestions(aiRes.questions);
      setGenNotice({
        type: 'ok',
        text: aiRes.fallbackFrom
          ? `Model "${aiRes.fallbackFrom}" chưa mở → chuyển sang "${aiRes.modelUsed}". Đã sinh mới ${aiRes.questions.length} câu chuẩn Ma trận THPT!`
          : `Gemini AI (${aiRes.modelUsed}) đã sinh mới ${aiRes.questions.length} câu chuẩn Ma trận Vật lí THPT kèm LaTeX & lời giải chi tiết!`,
      });
    } catch (err) {
      setGenNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Không thể sinh đề theo ma trận bằng AI.',
      });
    } finally {
      setAiLoading(false);
    }
  };

  const suggestedExamTitle = useMemo(() => {
    const activeTopics = Object.entries(topicCounts)
      .filter(([, c]) => c > 0)
      .map(([name]) => name);
    const gradeLabel = selectedGrade === 'all' ? 'Tổng hợp THPT' : `Vật lí ${selectedGrade}`;
    return `Đề ma trận ${gradeLabel} (${activeTopics.slice(0, 2).join(', ')}${
      activeTopics.length > 2 ? '…' : ''
    })`;
  }, [topicCounts, selectedGrade]);

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Matrix Configuration */}
        <div className="lg:col-span-7 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Grid2x2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Thiết lập Ma trận Đề thi Vật lí THPT
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Chọn số câu theo Chuyên đề, tỷ lệ Mức độ nhận thức (NB/TH/VD/VDC) &amp; cấu trúc dạng câu hỏi.
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenAiSettings}
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              {geminiConfig.apiKey ? geminiConfig.model : 'Cài đặt API Key'}
            </button>
          </div>

          {/* Step 1: Grade Selector */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-600 dark:text-slate-400 mr-1">
              Khối lớp:
            </span>
            {([10, 11, 12, 'all'] as const).map((g) => (
              <button
                key={String(g)}
                type="button"
                onClick={() => handleGradeSwitch(g)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  selectedGrade === g
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                }`}
              >
                {g === 'all' ? 'Tổng hợp THPT' : `Vật lí ${g}`}
              </button>
            ))}
          </div>

          {/* Step 2: Topics Allocation */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                1. Số câu theo Chuyên đề (Tổng:{' '}
                <strong className="text-indigo-600 dark:text-indigo-400">
                  {matrixPlan.totalQuestions} câu
                </strong>
                )
              </span>
              <button
                type="button"
                onClick={() => setTopicCounts({})}
                className="text-slate-500 hover:text-rose-600 font-semibold cursor-pointer"
              >
                Đặt lại 0
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[240px] overflow-y-auto pr-1">
              {visibleTopics.map((topic) => {
                const cnt = topicCounts[topic.name] || 0;
                const avail = bankCountByTopic[topic.name] || 0;
                return (
                  <div
                    key={topic.id}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 transition-colors ${
                      cnt > 0
                        ? 'border-indigo-300 dark:border-indigo-500/40 bg-indigo-50/50 dark:bg-indigo-500/10'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                        {topic.name}
                      </div>
                      <div className="text-[10px] text-slate-500">
                        Lớp {topic.grade} · Có sẵn{' '}
                        <strong className="text-indigo-600 dark:text-indigo-400">{avail}</strong> câu
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleSetTopicCount(topic.name, cnt - 1)}
                        className="w-6 h-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        value={cnt}
                        onChange={(e) => handleSetTopicCount(topic.name, Number(e.target.value))}
                        className="w-10 text-center py-0.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => handleSetTopicCount(topic.name, cnt + 1)}
                        className="w-6 h-6 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold hover:bg-slate-100 cursor-pointer"
                      >
                        +
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 3: Cognitive Level Ratios */}
          <div className="space-y-2.5 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                2. Tỷ lệ Mức độ nhận thức (Tổng tỉ lệ: {ratioSum}%)
              </span>
              <div className="flex flex-wrap gap-1">
                {MATRIX_RATIO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setLevelRatios({ ...preset.ratios })}
                    className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 text-[10px] font-bold text-slate-700 dark:text-slate-300 cursor-pointer"
                    title={preset.label}
                  >
                    {preset.id === 'thpt-standard'
                      ? '40-30-20-10 (THPT)'
                      : preset.id === 'basic-review'
                        ? '50-35-15-0'
                        : '10-20-40-30 (HSG)'}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {COGNITIVE_LEVELS.map((lvl) => (
                <div
                  key={lvl.id}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${lvl.badgeClass}`}>
                      {lvl.label}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-700 dark:text-slate-200">
                      {matrixPlan.levelTargets[lvl.id]} câu
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={5}
                      value={levelRatios[lvl.id]}
                      onChange={(e) =>
                        setLevelRatios((prev) => ({
                          ...prev,
                          [lvl.id]: Math.max(0, Math.min(100, Number(e.target.value) || 0)),
                        }))
                      }
                      className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs font-bold"
                    />
                    <span className="text-xs font-bold text-slate-400">%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Step 4: THPT Question Formats */}
          <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-slate-700 dark:text-slate-200">
                3. Cơ cấu dạng câu hỏi chuẩn đề THPT
              </span>
              <button
                type="button"
                onClick={handleAutoBalanceTypes}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Tự cân đối theo {matrixPlan.totalQuestions} câu
              </button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {QUESTION_TYPE_LIST.map((qt) => (
                <div
                  key={qt.id}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40"
                >
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 truncate">
                    {qt.short}
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={40}
                    value={typeCounts[qt.id]}
                    onChange={(e) =>
                      setTypeCounts((prev) => ({
                        ...prev,
                        [qt.id]: Math.max(0, Math.min(40, Number(e.target.value) || 0)),
                      }))
                    }
                    className="w-full px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs font-bold"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
            <button
              type="button"
              disabled={aiLoading}
              onClick={handleGenerateFromBankOnly}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
            >
              <Database className="w-4 h-4 shrink-0" />
              Bốc từ Ngân hàng
            </button>

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleGenerateHybrid()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 shrink-0" />}
              Ngân hàng + AI bù
            </button>

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleGenerate100PercentAi()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 hover:opacity-95 text-white text-xs font-bold shadow-xs disabled:opacity-50 cursor-pointer"
            >
              {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 shrink-0" />}
              Sinh mới 100% AI
            </button>
          </div>

          {!geminiConfig.apiKey && (
            <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 shrink-0" />
                Nút <strong>Bốc từ Ngân hàng</strong> hoạt động ngay không cần API Key. Nhập Gemini API Key để dùng chế độ AI bù / sinh mới 100%.
              </span>
              <button
                type="button"
                onClick={onOpenAiSettings}
                className="font-bold underline shrink-0 cursor-pointer"
              >
                Nhập Key
              </button>
            </div>
          )}

          {genNotice && (
            <div
              className={`p-3 rounded-xl border text-xs font-semibold flex items-start gap-2 ${
                genNotice.type === 'ok'
                  ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
                  : genNotice.type === 'warn'
                    ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-200 dark:border-amber-500/30 text-amber-800 dark:text-amber-300'
                    : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
              }`}
            >
              {genNotice.type === 'ok' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              )}
              <span>{genNotice.text}</span>
            </div>
          )}
        </div>

        {/* Right: Preview Generated Matrix Questions */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Xem trước đề theo Ma trận ({generatedQuestions.length} câu)
            </h2>
            {generatedQuestions.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onApplyQuestions(generatedQuestions, 'replace', suggestedExamTitle, selectedGrade);
                    setGeneratedQuestions([]);
                  }}
                  className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                >
                  Nạp thành bộ đề mới
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onApplyQuestions(generatedQuestions, 'append');
                    setGeneratedQuestions([]);
                  }}
                  className="px-2.5 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                >
                  + Nối thêm
                </button>
                <button
                  type="button"
                  onClick={() => onSaveToBank(generatedQuestions)}
                  className="px-2.5 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
                  title="Lưu các câu hỏi này vào Ngân hàng câu hỏi lâu dài"
                >
                  + Lưu Ngân hàng
                </button>
              </div>
            )}
          </div>

          {/* Live Matrix Breakdown Mini-Table */}
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 p-3 space-y-1.5">
            <div className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              Phân bổ mục tiêu ({matrixPlan.totalQuestions} câu):
            </div>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              {COGNITIVE_LEVELS.map((lvl) => (
                <div
                  key={lvl.id}
                  className={`py-1 px-1.5 rounded-lg border text-[11px] font-bold ${lvl.badgeClass}`}
                >
                  <div>{lvl.shortLabel}</div>
                  <div className="font-mono text-xs">{matrixPlan.levelTargets[lvl.id]}</div>
                </div>
              ))}
            </div>
          </div>

          {generatedQuestions.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl px-4">
              Chọn số lượng câu theo chuyên đề bên trái rồi bấm <strong>Bốc từ Ngân hàng</strong> hoặc{' '}
              <strong>Sinh mới 100% AI</strong>. Đề thi chuẩn ma trận kèm công thức KaTeX sẽ hiện tại đây để bạn duyệt!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[450px] overflow-y-auto pr-1">
              {generatedQuestions.map((q, idx) => (
                <div
                  key={q.id}
                  className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                        Câu {idx + 1}
                      </span>
                      <QuestionTagsBadge
                        grade={q.grade}
                        topic={q.topic}
                        cognitiveLevel={q.cognitiveLevel}
                        compact
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setGeneratedQuestions((prev) => prev.filter((item) => item.id !== q.id))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                      title="Bỏ câu này"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-slate-900 dark:text-slate-100 leading-relaxed">
                    <MathRenderer text={q.prompt} />
                  </div>

                  {q.type === 'single_choice' && (
                    <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      Đáp án: {['A', 'B', 'C', 'D'][q.correctIndex]}.{' '}
                      <MathRenderer text={q.options[q.correctIndex]} />
                    </div>
                  )}
                  {q.type === 'true_false' && (
                    <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      Đ/S: {q.statements.map((s) => `${s.id}-${s.isTrue ? 'Đ' : 'S'}`).join(' · ')}
                    </div>
                  )}
                  {q.type === 'short_answer' && (
                    <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                      Đáp số: {q.correctValue} {q.unit || ''}
                    </div>
                  )}
                  {q.type === 'essay' && (
                    <div className="text-indigo-700 dark:text-indigo-300 font-semibold">
                      Tự luận ({q.maxPoints} điểm)
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {generatedQuestions.length > 0 && (
            <button
              type="button"
              onClick={() => {
                onApplyQuestions(generatedQuestions, 'replace', suggestedExamTitle, selectedGrade);
                setGeneratedQuestions([]);
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Đưa toàn bộ {generatedQuestions.length} câu vào Bộ đề hiện tại
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
