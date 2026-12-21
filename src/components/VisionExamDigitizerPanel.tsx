import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  FileImage,
  FileText,
  KeyRound,
  Loader2,
  Plus,
  ScanLine,
  Sparkles,
  Trash2,
  Upload,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { CognitiveLevel, GeminiConfig, Grade, Question } from '../types';
import { geminiAiService } from '../services/geminiAi';
import { COGNITIVE_LEVELS, PHYSICS_TOPICS } from '../utils/physicsTaxonomy';
import {
  compressImageUnder500KB,
  renderPdfFileToImages,
  type RenderedExamPage,
} from '../utils/visionUtils';
import { MathRenderer } from './MathRenderer';

interface VisionExamDigitizerPanelProps {
  geminiConfig: GeminiConfig;
  defaultGrade: Grade;
  onOpenAiSettings: () => void;
  onImportToExam: (questions: Question[]) => void;
  onImportToBank: (questions: Question[]) => void;
}

export const VisionExamDigitizerPanel: React.FC<VisionExamDigitizerPanelProps> = ({
  geminiConfig,
  defaultGrade,
  onOpenAiSettings,
  onImportToExam,
  onImportToBank,
}) => {
  const [pages, setPages] = useState<RenderedExamPage[]>([]);
  const [activePageIdx, setActivePageIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [loadingFiles, setLoadingFiles] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [modelNotice, setModelNotice] = useState('');
  const [extracted, setExtracted] = useState<Question[]>([]);
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    setError('');
    setLoadingFiles(true);
    try {
      const nextPages: RenderedExamPage[] = [];
      for (const file of files) {
        const lower = file.name.toLowerCase();
        if (lower.endsWith('.pdf') || file.type === 'application/pdf') {
          const pdfPages = await renderPdfFileToImages(file, 10, 1.6);
          nextPages.push(...pdfPages);
        } else if (file.type.startsWith('image/') || /\.(png|jpe?g|webp|bmp)$/i.test(lower)) {
          const compressed = await compressImageUnder500KB(file, 600 * 1024, 1600);
          nextPages.push({
            id: `img-${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
            label: file.name,
            dataUrl: compressed.dataUrl,
            sizeKB: compressed.sizeKB,
          });
        }
      }
      if (nextPages.length === 0) {
        setError('Chỉ hỗ trợ tệp ảnh (.jpg, .png, .webp) hoặc tệp PDF (.pdf).');
      } else {
        setPages((prev) => [...prev, ...nextPages]);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi khi đọc ảnh hoặc render trang PDF.');
    } finally {
      setLoadingFiles(false);
    }
  };

  const handleRunVisionScan = async () => {
    setError('');
    setModelNotice('');
    if (!geminiConfig.apiKey.trim()) {
      setError('Vui lòng nhập Gemini API Key trong Cài đặt AI trước khi quét đề bằng Gemini Vision.');
      return;
    }
    if (pages.length === 0) {
      setError('Hãy tải lên ít nhất 1 ảnh đề thi hoặc tệp PDF.');
      return;
    }
    setScanning(true);
    try {
      const res = await geminiAiService.digitizeExamImages(geminiConfig, {
        pages: pages.map((p) => ({ label: p.label, dataUrl: p.dataUrl })),
        defaultGrade,
      });
      setExtracted(res.questions);
      const allSel: Record<string, boolean> = {};
      res.questions.forEach((q) => {
        allSel[q.id] = true;
      });
      setSelectedIds(allSel);
      setModelNotice(
        res.fallbackFrom
          ? `Quét thành công ${res.questions.length} câu (dự phòng ${res.fallbackFrom} → ${res.modelUsed}).`
          : `Quét thành công ${res.questions.length} câu bằng ${res.modelUsed}.`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Lỗi khi gọi Gemini Vision API.');
    } finally {
      setScanning(false);
    }
  };

  const updateQuestion = (id: string, patch: Partial<Question>) => {
    setExtracted((prev) =>
      prev.map((q) => (q.id === id ? ({ ...q, ...patch } as Question) : q)),
    );
  };

  const selectedQuestions = extracted.filter((q) => selectedIds[q.id]);
  const activePage = pages[activePageIdx] ?? pages[0];

  return (
    <div className="space-y-4">
      {/* Dropzone & Controls */}
      <div className="rounded-2xl border border-indigo-200/80 dark:border-indigo-500/30 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ScanLine className="w-4 h-4 text-indigo-600" />
              AI Quét đề từ Ảnh / PDF (Smart Exam Digitizer — Gemini Vision)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
              Kéo thả nhiều ảnh đề thi hoặc tệp PDF (tự render từng trang ngay trên trình duyệt bằng <code>pdfjs-dist</code>) để AI trích xuất 4 dạng câu hỏi, chuyển LaTeX &amp; gợi ý đáp án.
            </p>
          </div>
          {!geminiConfig.apiKey.trim() && (
            <button
              type="button"
              onClick={onOpenAiSettings}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              Cài đặt Gemini API Key
            </button>
          )}
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            if (e.dataTransfer.files) void handleFiles(e.dataTransfer.files);
          }}
          className={`rounded-2xl border-2 border-dashed p-5 text-center transition-colors ${
            isDragging
              ? 'border-indigo-500 bg-indigo-100/50 dark:bg-indigo-500/20'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*,.pdf,application/pdf"
            onChange={(e) => {
              if (e.target.files) void handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />
          <div className="flex flex-col items-center gap-2">
            <div className="w-11 h-11 rounded-2xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center">
              {loadingFiles ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Upload className="w-5 h-5" />
              )}
            </div>
            <div className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              {loadingFiles
                ? 'Đang chuyển đổi trang PDF / nén ảnh trên trình duyệt...'
                : 'Kéo thả ảnh đề thi (.jpg, .png, .webp) hoặc tệp .PDF vào đây'}
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
            >
              Chọn Ảnh / Tệp PDF từ máy
            </button>
          </div>
        </div>

        {/* Thumbnails & Scan CTA */}
        {pages.length > 0 && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              {pages.map((p, idx) => (
                <div
                  key={p.id}
                  onClick={() => setActivePageIdx(idx)}
                  className={`group relative rounded-xl border p-1.5 flex items-center gap-2 cursor-pointer text-xs ${
                    idx === activePageIdx
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-500/15'
                      : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                  }`}
                >
                  <img
                    src={p.dataUrl}
                    alt={p.label}
                    className="w-10 h-12 object-cover rounded-lg border border-slate-200 dark:border-slate-700"
                  />
                  <div className="max-w-[130px]">
                    <div className="font-bold truncate text-slate-800 dark:text-slate-100">
                      Trang {idx + 1}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {p.sizeKB} KB
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setPages((prev) => prev.filter((item) => item.id !== p.id));
                      setActivePageIdx(0);
                    }}
                    className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                    aria-label="Xóa trang"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                Đã nạp <strong>{pages.length}</strong> trang ảnh sẵn sàng gửi Gemini Vision.
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPages([]);
                    setExtracted([]);
                  }}
                  className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  Xóa hết trang
                </button>
                <button
                  type="button"
                  disabled={scanning}
                  onClick={() => void handleRunVisionScan()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 disabled:opacity-60 text-white text-xs sm:text-sm font-extrabold shadow-sm cursor-pointer"
                >
                  {scanning ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      AI Vision đang đọc công thức &amp; trích xuất...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      Quét đề bằng Gemini Vision ({pages.length} trang)
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 p-3 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {modelNotice && (
          <div className="rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/30 p-3 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{modelNotice}</span>
          </div>
        )}
      </div>

      {/* 2-Column Side-by-Side Review Screen */}
      {pages.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* LEFT COLUMN: Original Image for Side-by-Side Verification */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs lg:sticky lg:top-20">
            <div className="px-3.5 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
              <span className="font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5 truncate">
                <FileImage className="w-4 h-4 text-indigo-500 shrink-0" />
                Ảnh gốc đối chiếu: {activePage?.label}
              </span>
              <button
                type="button"
                onClick={() => setZoomed((z) => !z)}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 font-bold cursor-pointer shrink-0"
              >
                {zoomed ? <ZoomOut className="w-3.5 h-3.5" /> : <ZoomIn className="w-3.5 h-3.5" />}
                {zoomed ? 'Thu gọn' : 'Phóng to'}
              </button>
            </div>
            <div className="max-h-[580px] overflow-auto bg-slate-100 dark:bg-slate-950 p-2">
              {activePage && (
                <img
                  src={activePage.dataUrl}
                  alt={activePage.label}
                  className={`${zoomed ? 'w-[165%] max-w-none' : 'w-full'} h-auto rounded-lg shadow-xs`}
                />
              )}
            </div>
          </div>

          {/* RIGHT COLUMN: Extracted Questions Rendered with MathRenderer + Quick Edit */}
          <div className="lg:col-span-7 space-y-3">
            {extracted.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-xs text-slate-500">
                <FileText className="w-8 h-8 mx-auto mb-2 opacity-40" />
                Nhấn <strong>Quét đề bằng Gemini Vision</strong> để xem danh sách câu hỏi trích xuất chuẩn KaTeX tại đây.
              </div>
            ) : (
              <>
                {/* Bulk import bar */}
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-500/30 bg-emerald-50/50 dark:bg-emerald-500/10 p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-extrabold text-emerald-800 dark:text-emerald-200">
                    Đã chọn {selectedQuestions.length} / {extracted.length} câu trích xuất
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={selectedQuestions.length === 0}
                      onClick={() => onImportToBank(selectedQuestions)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-300 dark:border-indigo-500/40 bg-white dark:bg-slate-900 text-indigo-700 dark:text-indigo-300 text-xs font-bold hover:bg-indigo-50 disabled:opacity-50 cursor-pointer"
                    >
                      <Database className="w-3.5 h-3.5" />
                      Lưu vào Ngân hàng ({selectedQuestions.length})
                    </button>
                    <button
                      type="button"
                      disabled={selectedQuestions.length === 0}
                      onClick={() => onImportToExam(selectedQuestions)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Nạp thẳng vào Đề thi ({selectedQuestions.length})
                    </button>
                  </div>
                </div>

                {/* Question cards */}
                <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
                  {extracted.map((q, idx) => {
                    const isEditing = editingId === q.id;
                    const checked = Boolean(selectedIds[q.id]);
                    return (
                      <div
                        key={q.id}
                        className={`rounded-2xl border p-4 space-y-2.5 transition-colors ${
                          checked
                            ? 'border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900'
                            : 'border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 opacity-65'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <label className="inline-flex items-center gap-2 font-extrabold cursor-pointer">
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setSelectedIds((prev) => ({ ...prev, [q.id]: e.target.checked }))
                              }
                              className="w-4 h-4 accent-indigo-600"
                            />
                            <span className="text-indigo-600 dark:text-indigo-400">Câu {idx + 1}</span>
                            <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-bold">
                              {q.type}
                            </span>
                            {q.topic && (
                              <span className="px-2 py-0.5 rounded bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 text-[10px] font-bold">
                                {q.topic}
                              </span>
                            )}
                          </label>

                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingId(isEditing ? null : q.id)}
                              className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-bold cursor-pointer"
                            >
                              {isEditing ? 'Xong sửa' : 'Sửa nhanh'}
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setExtracted((prev) => prev.filter((item) => item.id !== q.id))
                              }
                              className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2 text-xs">
                            <textarea
                              rows={3}
                              value={q.prompt}
                              onChange={(e) => updateQuestion(q.id, { prompt: e.target.value })}
                              className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <select
                                value={q.topic || ''}
                                onChange={(e) => updateQuestion(q.id, { topic: e.target.value })}
                                className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                              >
                                {PHYSICS_TOPICS.map((t) => (
                                  <option key={t.id} value={t.name}>
                                    {t.name}
                                  </option>
                                ))}
                              </select>
                              <select
                                value={q.cognitiveLevel || 'thong-hieu'}
                                onChange={(e) =>
                                  updateQuestion(q.id, {
                                    cognitiveLevel: e.target.value as CognitiveLevel,
                                  })
                                }
                                className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                              >
                                {COGNITIVE_LEVELS.map((lvl) => (
                                  <option key={lvl.id} value={lvl.id}>
                                    {lvl.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                            {q.type === 'single_choice' && (
                              <div className="space-y-1.5">
                                {q.options.map((opt, oi) => (
                                  <div key={oi} className="flex items-center gap-2">
                                    <input
                                      type="radio"
                                      name={`correct-${q.id}`}
                                      checked={q.correctIndex === oi}
                                      onChange={() => updateQuestion(q.id, { correctIndex: oi })}
                                    />
                                    <input
                                      type="text"
                                      value={opt}
                                      onChange={(e) => {
                                        const nextOpts = [...q.options] as [
                                          string,
                                          string,
                                          string,
                                          string,
                                        ];
                                        nextOpts[oi] = e.target.value;
                                        updateQuestion(q.id, { options: nextOpts });
                                      }}
                                      className="flex-1 px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                                    />
                                  </div>
                                ))}
                              </div>
                            )}
                            <textarea
                              rows={2}
                              value={q.explanation}
                              onChange={(e) => updateQuestion(q.id, { explanation: e.target.value })}
                              placeholder="Lời giải chi tiết..."
                              className="w-full p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                            />
                          </div>
                        ) : (
                          <div className="space-y-2 text-xs sm:text-sm">
                            <div className="font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
                              <MathRenderer text={q.prompt} />
                            </div>
                            {q.type === 'single_choice' && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs">
                                {q.options.map((opt, oi) => (
                                  <div
                                    key={oi}
                                    className={`px-2.5 py-1.5 rounded-lg border ${
                                      oi === q.correctIndex
                                        ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/15 font-bold text-emerald-800 dark:text-emerald-200'
                                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                                    }`}
                                  >
                                    <span className="font-extrabold mr-1">
                                      {['A.', 'B.', 'C.', 'D.'][oi]}
                                    </span>
                                    <MathRenderer text={opt} />
                                  </div>
                                ))}
                              </div>
                            )}
                            {q.type === 'true_false' && (
                              <div className="space-y-1 text-xs">
                                {q.statements.map((st) => (
                                  <div key={st.id} className="flex items-start gap-2">
                                    <span
                                      className={`px-1.5 py-0.5 rounded font-bold text-[10px] ${
                                        st.isTrue
                                          ? 'bg-emerald-100 text-emerald-700'
                                          : 'bg-rose-100 text-rose-700'
                                      }`}
                                    >
                                      {st.id}) {st.isTrue ? 'Đ' : 'S'}
                                    </span>
                                    <MathRenderer text={st.text} />
                                  </div>
                                ))}
                              </div>
                            )}
                            {q.type === 'short_answer' && (
                              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                Đáp số: <span className="font-mono">{q.correctValue}</span>{' '}
                                {q.unit || ''} (±{q.tolerance})
                              </div>
                            )}
                            {q.type === 'essay' && (
                              <div className="text-xs text-indigo-700 dark:text-indigo-300 font-semibold">
                                Tự luận · {q.maxPoints} điểm
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
