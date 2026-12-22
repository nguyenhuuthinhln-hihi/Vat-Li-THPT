import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Database,
  Download,
  FileCode2,
  FileText,
  Grid2x2,
  KeyRound,
  Link2,
  Loader2,
  Play,
  Plus,
  RefreshCw,
  Save,
  ScanLine,
  Settings,
  ShieldAlert,
  Snowflake,
  Sparkles,
  Trash2,
  Trophy,
  Upload,
  Users,
  Wand2,
} from 'lucide-react';
import type {
  CognitiveLevel,
  Exam,
  ExamContestConfig,
  ExamReleaseMode,
  ExamSecurityConfig,
  GeminiConfig,
  Grade,
  Question,
  QuestionType,
  ResultReleasePolicy,
  ToleranceType,
  TrueFalseStatement,
} from '../types';
import {
  buildContestJoinLink,
  createDefaultContestConfig,
  generateRoomCode,
} from '../utils/contest';
import { DEFAULT_EXAM_SECURITY } from '../utils/examRandomizer';
import {
  buildUnifiedQuestionBank,
  COGNITIVE_LEVELS,
  getTopicsByGrade,
  PHYSICS_TOPICS,
} from '../utils/physicsTaxonomy';
import { BUILTIN_QUESTION_BANK } from '../data/questionBank';
import { geminiAiService } from '../services/geminiAi';
import {
  parseExamJsonFile,
  parseExamText,
  SAMPLE_JSON_TEMPLATE,
  SAMPLE_SMART_TEXT,
} from '../utils/examParser';
import { parseDocxExamFile } from '../utils/docxExamParser';
import { MathRenderer } from './MathRenderer';
import {
  insertPhysicsSnippetIntoText,
  PhysicsMathToolbar,
  type PhysicsSymbolItem,
} from './PhysicsMathToolbar';
import { MatrixGeneratorPanel } from './MatrixGeneratorPanel';
import { QuestionBankPanel } from './QuestionBankPanel';
import { QuestionTagsBadge } from './QuestionTagsBadge';
import { VisionExamDigitizerPanel } from './VisionExamDigitizerPanel';

interface ExamBuilderViewProps {
  editingExam: Exam | null;
  allExams: Exam[];
  teacherQuestionBank: Question[];
  availableClasses: string[];
  geminiConfig: GeminiConfig;
  onOpenAiSettings: () => void;
  onSaveExam: (exam: Exam) => void;
  onSaveAndStart: (exam: Exam) => void;
  onClearEditing: () => void;
  onSaveQuestionsToBank: (questions: Question[]) => void;
  onDeleteBankQuestion: (questionId: string) => void;
}

type BuilderTab = 'matrix' | 'bank' | 'manual' | 'smart' | 'upload' | 'vision' | 'ai';

function downloadTextFile(filename: string, content: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export const ExamBuilderView: React.FC<ExamBuilderViewProps> = ({
  editingExam,
  allExams,
  teacherQuestionBank,
  availableClasses,
  geminiConfig,
  onOpenAiSettings,
  onSaveExam,
  onSaveAndStart,
  onClearEditing,
  onSaveQuestionsToBank,
  onDeleteBankQuestion,
}) => {
  const [activeTab, setActiveTab] = useState<BuilderTab>('matrix');
  const [title, setTitle] = useState('Đề kiểm tra Vật lí tự tạo');
  const [description, setDescription] = useState('');
  const [grade, setGrade] = useState<Grade | 'all'>(12);
  const [durationMinutes, setDurationMinutes] = useState(30);
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  const [newClassTag, setNewClassTag] = useState('');
  const [security, setSecurity] = useState<ExamSecurityConfig>(() => ({
    ...DEFAULT_EXAM_SECURITY,
  }));
  const [contest, setContest] = useState<ExamContestConfig>(() => createDefaultContestConfig());
  const [questions, setQuestions] = useState<Question[]>([]);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  // Smart parser state
  const [smartText, setSmartText] = useState('');
  const [parseWarnings, setParseWarnings] = useState<string[]>([]);
  const [smartDefaultTopic, setSmartDefaultTopic] = useState<string>('');
  const [smartDefaultLevel, setSmartDefaultLevel] = useState<CognitiveLevel>('thong-hieu');
  const smartTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Upload state + AI inline formula image conversion
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [convertingFormulaImgs, setConvertingFormulaImgs] = useState(false);

  const INLINE_EQ_IMG_REGEX =
    /!\[eq\]\((data:image\/(?:svg\+xml|png|jpeg|webp);base64,[A-Za-z0-9+/=]+)\)/g;

  const inlineFormulaImageCount = useMemo(() => {
    let total = 0;
    const countIn = (s?: string) => {
      if (!s) return;
      const matches = s.match(INLINE_EQ_IMG_REGEX);
      if (matches) total += matches.length;
    };
    questions.forEach((q) => {
      countIn(q.prompt);
      countIn(q.explanation);
      if (q.type === 'single_choice') q.options.forEach(countIn);
      else if (q.type === 'true_false') q.statements.forEach((st) => countIn(st.text));
      else if (q.type === 'essay') countIn(q.sampleAnswer);
    });
    return total;
  }, [questions]);

  const rasterizeDataUrlToPng = async (src: string): Promise<string> => {
    if (src.startsWith('data:image/png;base64,') || src.startsWith('data:image/jpeg;base64,')) {
      return src;
    }
    return new Promise<string>((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const w = Math.max(60, Math.min(800, (img.naturalWidth || 160) * 2));
        const h = Math.max(32, Math.min(400, (img.naturalHeight || 48) * 2));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.onerror = () => reject(new Error('Không thể render ảnh SVG sang PNG'));
      img.src = src;
    });
  };

  const handleConvertFormulaImagesWithAi = async () => {
    if (!geminiConfig.apiKey.trim()) {
      onOpenAiSettings();
      return;
    }
    if (inlineFormulaImageCount === 0) return;

    setConvertingFormulaImgs(true);
    setStatusMessage(null);
    try {
      const uniqueUrls = new Set<string>();
      const collect = (s?: string) => {
        if (!s) return;
        for (const m of s.matchAll(INLINE_EQ_IMG_REGEX)) {
          if (m[1]) uniqueUrls.add(m[1]);
        }
      };
      questions.forEach((q) => {
        collect(q.prompt);
        collect(q.explanation);
        if (q.type === 'single_choice') q.options.forEach(collect);
        else if (q.type === 'true_false') q.statements.forEach((st) => collect(st.text));
        else if (q.type === 'essay') collect(q.sampleAnswer);
      });

      const urlToLatex = new Map<string, string>();
      let convertedCount = 0;
      for (const url of uniqueUrls) {
        try {
          const pngUrl = await rasterizeDataUrlToPng(url);
          const res = await geminiAiService.convertFormulaImageToLatex(geminiConfig, pngUrl);
          if (res.latex) {
            urlToLatex.set(url, `$${res.latex}$`);
            convertedCount += 1;
          }
        } catch {
          // Giữ lại ảnh SVG inline nếu 1 công thức đơn lẻ lỗi
        }
      }

      const replaceIn = (s: string): string =>
        s.replace(INLINE_EQ_IMG_REGEX, (full, url: string) => urlToLatex.get(url) ?? full);

      setQuestions((prev) =>
        prev.map((q) => {
          if (q.type === 'single_choice') {
            return {
              ...q,
              prompt: replaceIn(q.prompt),
              explanation: replaceIn(q.explanation),
              options: q.options.map(replaceIn) as [string, string, string, string],
            };
          }
          if (q.type === 'true_false') {
            return {
              ...q,
              prompt: replaceIn(q.prompt),
              explanation: replaceIn(q.explanation),
              statements: q.statements.map((st) => ({
                ...st,
                text: replaceIn(st.text),
              })) as typeof q.statements,
            };
          }
          if (q.type === 'essay') {
            return {
              ...q,
              prompt: replaceIn(q.prompt),
              explanation: replaceIn(q.explanation),
              ...(q.sampleAnswer !== undefined ? { sampleAnswer: replaceIn(q.sampleAnswer) } : {}),
            };
          }
          return {
            ...q,
            prompt: replaceIn(q.prompt),
            explanation: replaceIn(q.explanation),
          };
        }),
      );

      setStatusMessage({
        type: convertedCount > 0 ? 'ok' : 'err',
        text:
          convertedCount > 0
            ? `AI Vision đã chuyển thành công ${convertedCount}/${uniqueUrls.size} công thức ảnh sang LaTeX chuẩn KaTeX!`
            : 'Không chuyển được công thức ảnh nào. Hãy kiểm tra lại Gemini API Key.',
      });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : 'Lỗi khi gọi AI chuyển công thức ảnh.',
      });
    } finally {
      setConvertingFormulaImgs(false);
    }
  };

  // Manual form state + Matrix metadata tags + Cursor-aware Physics Symbol insertion
  const [qType, setQType] = useState<QuestionType>('single_choice');
  const [mGrade, setMGrade] = useState<Grade>(12);
  const [mTopic, setMTopic] = useState<string>('Vật lí nhiệt');
  const [mCognitiveLevel, setMCognitiveLevel] = useState<CognitiveLevel>('thong-hieu');
  const [mAlsoSaveToBank, setMAlsoSaveToBank] = useState<boolean>(true);
  const [mPrompt, setMPrompt] = useState('');
  const [mOptions, setMOptions] = useState<[string, string, string, string]>(['', '', '', '']);
  const [mCorrectIdx, setMCorrectIdx] = useState(0);
  const [mTfStatements, setMTfStatements] = useState<
    [TrueFalseStatement, TrueFalseStatement, TrueFalseStatement, TrueFalseStatement]
  >([
    { id: 'a', text: '', isTrue: true },
    { id: 'b', text: '', isTrue: false },
    { id: 'c', text: '', isTrue: true },
    { id: 'd', text: '', isTrue: false },
  ]);
  const [mShortValue, setMShortValue] = useState('');
  const [mShortTol, setMShortTol] = useState('0.05');
  const [mShortTolType, setMShortTolType] = useState<ToleranceType>('absolute');
  const [mShortUnit, setMShortUnit] = useState('');
  const [mEssayPoints, setMEssayPoints] = useState('2');
  const [mEssaySample, setMEssaySample] = useState('');
  const [mExplanation, setMExplanation] = useState('');

  type ManualFieldKey =
    | 'prompt'
    | 'explanation'
    | 'essaySample'
    | 'opt-0'
    | 'opt-1'
    | 'opt-2'
    | 'opt-3'
    | 'tf-0'
    | 'tf-1'
    | 'tf-2'
    | 'tf-3';
  const activeManualFieldRef = useRef<ManualFieldKey>('prompt');
  const manualFieldElRefs = useRef<
    Partial<Record<ManualFieldKey, HTMLTextAreaElement | HTMLInputElement | null>>
  >({});

  const unifiedBankPool = useMemo(
    () => buildUnifiedQuestionBank(BUILTIN_QUESTION_BANK, teacherQuestionBank, allExams),
    [teacherQuestionBank, allExams],
  );

  const insertSymbolIntoSmartText = (item: PhysicsSymbolItem) => {
    const el = smartTextareaRef.current;
    const { nextValue, nextCursorPos } = insertPhysicsSnippetIntoText(
      smartText,
      item,
      el?.selectionStart,
      el?.selectionEnd,
    );
    setSmartText(nextValue);
    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(nextCursorPos, nextCursorPos);
      }
    });
  };

  const insertSymbolIntoManualField = (item: PhysicsSymbolItem) => {
    const field = activeManualFieldRef.current || 'prompt';
    const el = manualFieldElRefs.current[field];
    const start = el?.selectionStart;
    const end = el?.selectionEnd;

    const applyUpdate = (currentVal: string, setter: (v: string) => void) => {
      const { nextValue, nextCursorPos } = insertPhysicsSnippetIntoText(
        currentVal,
        item,
        start,
        end,
      );
      setter(nextValue);
      requestAnimationFrame(() => {
        if (el) {
          el.focus();
          el.setSelectionRange(nextCursorPos, nextCursorPos);
        }
      });
    };

    if (field === 'prompt') {
      applyUpdate(mPrompt, setMPrompt);
    } else if (field === 'explanation') {
      applyUpdate(mExplanation, setMExplanation);
    } else if (field === 'essaySample') {
      applyUpdate(mEssaySample, setMEssaySample);
    } else if (field.startsWith('opt-')) {
      const idx = Number(field.slice(4));
      applyUpdate(mOptions[idx] || '', (val) => {
        setMOptions((prev) => {
          const next = [...prev] as [string, string, string, string];
          next[idx] = val;
          return next;
        });
      });
    } else if (field.startsWith('tf-')) {
      const idx = Number(field.slice(3));
      applyUpdate(mTfStatements[idx]?.text || '', (val) => {
        setMTfStatements((prev) => {
          const next = [...prev] as typeof mTfStatements;
          next[idx] = { ...next[idx], text: val };
          return next;
        });
      });
    }
  };

  // AI Question Generator state
  const [aiTopic, setAiTopic] = useState('Dao động điều hòa và con lắc lò xo');
  const [aiGrade, setAiGrade] = useState<Grade>(11);
  const [aiCount, setAiCount] = useState(4);
  const [aiDifficulty, setAiDifficulty] = useState('Tổng hợp (Nhận biết, Thông hiểu, Vận dụng)');
  const [aiSelectedTypes, setAiSelectedTypes] = useState<QuestionType[]>([
    'single_choice',
    'true_false',
    'short_answer',
  ]);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiGeneratedPreview, setAiGeneratedPreview] = useState<Question[]>([]);

  const toggleAiType = (t: QuestionType) => {
    setAiSelectedTypes((prev) =>
      prev.includes(t) ? (prev.length > 1 ? prev.filter((x) => x !== t) : prev) : [...prev, t],
    );
  };

  const handleGenerateWithAi = async () => {
    setAiError('');
    if (!geminiConfig.apiKey.trim()) {
      setAiError('Chưa nhập Gemini API Key. Hãy bấm "Cài đặt Gemini API Key" để cấu hình.');
      return;
    }
    if (!aiTopic.trim()) {
      setAiError('Vui lòng nhập chủ đề hoặc nội dung kiến thức muốn tạo câu hỏi.');
      return;
    }
    setAiLoading(true);
    try {
      const res = await geminiAiService.generateQuestions(geminiConfig, {
        topic: aiTopic.trim(),
        grade: aiGrade,
        count: aiCount,
        difficulty: aiDifficulty,
        types: aiSelectedTypes,
      });
      setAiGeneratedPreview(res.questions);
      setStatusMessage({
        type: 'ok',
        text: res.fallbackFrom
          ? `Model "${res.fallbackFrom}" chưa mở trên key → tự chuyển dự phòng sang "${res.modelUsed}". Đã tạo ${res.questions.length} câu hỏi chuẩn LaTeX!`
          : `Gemini AI (${res.modelUsed}) đã tạo ${res.questions.length} câu hỏi chuẩn LaTeX! Hãy kiểm tra lại rồi bấm "Nạp vào bộ đề".`,
      });
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Không thể sinh câu hỏi bằng AI.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleLoadAiQuestions = (mode: 'append' | 'replace') => {
    if (aiGeneratedPreview.length === 0) return;
    setQuestions((prev) =>
      mode === 'replace' ? aiGeneratedPreview : [...prev, ...aiGeneratedPreview],
    );
    if (!editingExam && title === 'Đề kiểm tra Vật lí tự tạo') {
      setTitle(`Đề Vật lí ${aiGrade} — ${aiTopic.trim()}`);
      setGrade(aiGrade);
    }
    setStatusMessage({
      type: 'ok',
      text: `Đã nạp ${aiGeneratedPreview.length} câu hỏi do AI tạo vào bộ đề! Bạn có thể kiểm tra và bấm "Lưu vào kho đề".`,
    });
    setAiGeneratedPreview([]);
  };

  useEffect(() => {
    if (editingExam) {
      setTitle(editingExam.title);
      setDescription(editingExam.description);
      setGrade(editingExam.grade);
      setDurationMinutes(editingExam.durationMinutes);
      setAssignedClasses(editingExam.assignedClasses ?? []);
      setSecurity(
        editingExam.security
          ? { ...DEFAULT_EXAM_SECURITY, ...editingExam.security }
          : { ...DEFAULT_EXAM_SECURITY },
      );
      setContest(
        editingExam.contest
          ? { ...createDefaultContestConfig(editingExam.id), ...editingExam.contest }
          : createDefaultContestConfig(editingExam.id),
      );
      setQuestions(editingExam.questions);
      setActiveTab('manual');
      setStatusMessage(null);
    }
  }, [editingExam]);

  const liveSmartParse = useMemo(() => {
    if (!smartText.trim()) return { questions: [], warnings: [] };
    return parseExamText(
      smartText,
      grade === 'all' ? undefined : grade,
      smartDefaultTopic || undefined,
      smartDefaultLevel,
    );
  }, [smartText, grade, smartDefaultTopic, smartDefaultLevel]);

  const allClassChoices = useMemo(
    () => Array.from(new Set([...availableClasses, ...assignedClasses])).sort(),
    [availableClasses, assignedClasses],
  );

  const toggleAssignedClass = (cls: string) => {
    setAssignedClasses((prev) =>
      prev.includes(cls) ? prev.filter((c) => c !== cls) : [...prev, cls],
    );
  };

  const handleApplySmartParse = (mode: 'replace' | 'append') => {
    const res = parseExamText(
      smartText,
      grade === 'all' ? undefined : grade,
      smartDefaultTopic || undefined,
      smartDefaultLevel,
    );
    setParseWarnings(res.warnings);
    if (res.questions.length === 0) {
      setStatusMessage({
        type: 'err',
        text: 'Không phân tích được câu hỏi nào. Hãy kiểm tra lại định dạng "Câu 1:", "A.", "*B." hoặc "[Tự luận]"...',
      });
      return;
    }
    setQuestions((prev) => (mode === 'replace' ? res.questions : [...prev, ...res.questions]));
    setStatusMessage({
      type: 'ok',
      text: `Đã đưa ${res.questions.length} câu hỏi vào đề thi! Kiểm tra khung xem trước bên dưới rồi bấm Lưu đề.`,
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const lowerName = file.name.toLowerCase();
      if (lowerName.endsWith('.docx')) {
        const docxRes = await parseDocxExamFile(
          file,
          grade === 'all' ? undefined : grade,
        );
        setParseWarnings(docxRes.warnings);
        if (docxRes.questions.length === 0) {
          setUploadError(
            docxRes.warnings[0] ||
              'Không nhận diện được câu hỏi nào trong file Word (.docx). Hãy kiểm tra định dạng "Câu 1:" / "Bài 1:" hoặc thử tab "Quét từ Ảnh / PDF".',
          );
          return;
        }
        if (!editingExam) {
          setTitle(file.name.replace(/\.[^.]+$/, ''));
        }
        setQuestions(docxRes.questions);
        const formulaParts: string[] = [];
        if (docxRes.mathTypeCount > 0) formulaParts.push(`${docxRes.mathTypeCount} công thức MathType → LaTeX`);
        if (docxRes.ommlCount > 0) formulaParts.push(`${docxRes.ommlCount} công thức OMML → LaTeX`);
        if (docxRes.wmfFallbackCount > 0) formulaParts.push(`${docxRes.wmfFallbackCount} ảnh công thức WMF/SVG inline`);
        if (docxRes.imageCount > 0) formulaParts.push(`${docxRes.imageCount} hình ảnh nhúng`);
        setStatusMessage({
          type: 'ok',
          text: `Đã đọc file Word "${file.name}": ${docxRes.questions.length} câu hỏi${formulaParts.length > 0 ? ` (${formulaParts.join(', ')})` : ''}.`,
        });
        return;
      }

      const text = await file.text();
      if (lowerName.endsWith('.json')) {
        const res = parseExamJsonFile(text);
        if (!res.ok) {
          setUploadError(res.error);
          return;
        }
        setTitle(res.exam.title);
        setDescription(res.exam.description);
        setGrade(res.exam.grade);
        setDurationMinutes(res.exam.durationMinutes);
        setAssignedClasses(res.exam.assignedClasses ?? []);
        setQuestions(res.exam.questions);
        setStatusMessage({
          type: 'ok',
          text: `Đã tải lên thành công "${res.exam.title}" (${res.exam.questions.length} câu hỏi).`,
        });
      } else {
        const res = parseExamText(text, grade === 'all' ? undefined : grade);
        setParseWarnings(res.warnings);
        if (res.questions.length === 0) {
          setUploadError(res.warnings[0] || 'Không phân tích được câu hỏi từ file văn bản.');
          return;
        }
        if (!editingExam) {
          setTitle(file.name.replace(/\.[^.]+$/, ''));
        }
        setQuestions(res.questions);
        setStatusMessage({
          type: 'ok',
          text: `Đã phân tích ${res.questions.length} câu hỏi từ file ${file.name}.`,
        });
      }
    } catch {
      setUploadError('Không thể đọc tệp được chọn.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddManualQuestion = () => {
    if (!mPrompt.trim()) {
      setStatusMessage({ type: 'err', text: 'Vui lòng nhập nội dung câu hỏi.' });
      return;
    }
    const id = `man_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const exp = mExplanation.trim() || 'Chưa có lời giải chi tiết.';
    const meta = {
      grade: mGrade,
      topic: mTopic,
      cognitiveLevel: mCognitiveLevel,
    };

    const commitNewQuestion = (q: Question, successMsg: string) => {
      setQuestions((prev) => [...prev, q]);
      if (mAlsoSaveToBank) {
        onSaveQuestionsToBank([q]);
      }
      setStatusMessage({
        type: 'ok',
        text: mAlsoSaveToBank ? `${successMsg} (Đã lưu vào Ngân hàng câu hỏi)` : successMsg,
      });
    };

    if (qType === 'single_choice') {
      if (mOptions.some((o) => !o.trim())) {
        setStatusMessage({ type: 'err', text: 'Vui lòng nhập đủ cả 4 phương án A, B, C, D.' });
        return;
      }
      commitNewQuestion(
        {
          id,
          type: 'single_choice',
          prompt: mPrompt.trim(),
          options: [mOptions[0].trim(), mOptions[1].trim(), mOptions[2].trim(), mOptions[3].trim()],
          correctIndex: mCorrectIdx,
          explanation: exp,
          ...meta,
        },
        'Đã thêm câu Trắc nghiệm 4 lựa chọn vào đề.',
      );
      setMPrompt('');
      setMOptions(['', '', '', '']);
      setMExplanation('');
      return;
    }

    if (qType === 'true_false') {
      if (mTfStatements.some((s) => !s.text.trim())) {
        setStatusMessage({ type: 'err', text: 'Vui lòng nhập đủ cả 4 mệnh đề a, b, c, d.' });
        return;
      }
      commitNewQuestion(
        {
          id,
          type: 'true_false',
          prompt: mPrompt.trim(),
          statements: mTfStatements.map((s) => ({ ...s, text: s.text.trim() })) as [
            TrueFalseStatement,
            TrueFalseStatement,
            TrueFalseStatement,
            TrueFalseStatement,
          ],
          explanation: exp,
          ...meta,
        },
        'Đã thêm câu Đúng/Sai 4 ý vào đề.',
      );
      setMPrompt('');
      setMTfStatements([
        { id: 'a', text: '', isTrue: true },
        { id: 'b', text: '', isTrue: false },
        { id: 'c', text: '', isTrue: true },
        { id: 'd', text: '', isTrue: false },
      ]);
      setMExplanation('');
      return;
    }

    if (qType === 'short_answer') {
      const parsedVal = Number(mShortValue.replace(',', '.').trim());
      const parsedTol = Math.max(0, Number(mShortTol.replace(',', '.').trim()) || 0);
      if (!Number.isFinite(parsedVal)) {
        setStatusMessage({ type: 'err', text: 'Đáp số trả lời ngắn phải là một giá trị số hợp lệ.' });
        return;
      }
      commitNewQuestion(
        {
          id,
          type: 'short_answer',
          prompt: mPrompt.trim(),
          correctValue: parsedVal,
          tolerance: parsedTol,
          toleranceType: mShortTolType,
          unit: mShortUnit.trim() || undefined,
          explanation: exp,
          ...meta,
        },
        'Đã thêm câu Trả lời ngắn vào đề.',
      );
      setMPrompt('');
      setMShortValue('');
      setMShortUnit('');
      setMExplanation('');
      return;
    }

    // essay
    const parsedPts = Number(mEssayPoints.replace(',', '.').trim());
    const maxPoints = Number.isFinite(parsedPts) && parsedPts > 0 ? parsedPts : 2;
    const sample = mEssaySample.trim() || exp;
    commitNewQuestion(
      {
        id,
        type: 'essay',
        prompt: mPrompt.trim(),
        maxPoints,
        sampleAnswer: sample,
        explanation: mExplanation.trim() || sample,
        ...meta,
      },
      `Đã thêm câu Tự luận (${maxPoints} điểm) vào đề.`,
    );
    setMPrompt('');
    setMEssaySample('');
    setMExplanation('');
  };

  const buildExamObject = (): Exam | null => {
    if (!title.trim()) {
      setStatusMessage({ type: 'err', text: 'Vui lòng nhập tên bộ đề thi.' });
      return null;
    }
    if (questions.length === 0) {
      setStatusMessage({ type: 'err', text: 'Bộ đề cần có ít nhất 1 câu hỏi trước khi lưu.' });
      return null;
    }
    return {
      id: editingExam?.id || `custom_${Date.now()}`,
      title: title.trim(),
      description:
        description.trim() || `Bộ đề do giáo viên tạo gồm ${questions.length} câu hỏi.`,
      grade,
      durationMinutes: Math.max(5, Math.min(180, Number(durationMinutes) || 30)),
      assignedClasses,
      security,
      contest,
      questions,
      isCustom: true,
      createdAt: editingExam?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  };

  const handleSave = (andStart: boolean) => {
    const exam = buildExamObject();
    if (!exam) return;
    if (andStart) {
      onSaveAndStart(exam);
    } else {
      onSaveExam(exam);
      setStatusMessage({
        type: 'ok',
        text: `Đã lưu bộ đề "${exam.title}" thành công! Đề đã sẵn sàng giao cho ${
          assignedClasses.length === 0 ? 'tất cả các lớp' : `lớp ${assignedClasses.join(', ')}`
        }.`,
      });
    }
  };

  const handleExportCurrent = () => {
    const exam = buildExamObject();
    if (!exam) return;
    downloadTextFile('de-thi-vat-li-tu-tao.json', JSON.stringify(exam, null, 2), 'application/json');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {editingExam ? 'Chỉnh sửa bộ đề thi' : 'Up đề & Tạo đề thi tự động (Giáo viên)'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Hỗ trợ đủ 4 dạng: Trắc nghiệm, Đúng/Sai, Trả lời ngắn và <strong>Tự luận</strong>. Giao đề theo từng lớp cụ thể.
          </p>
        </div>

        {editingExam && (
          <button
            type="button"
            onClick={() => {
              onClearEditing();
              setTitle('Đề kiểm tra Vật lí tự tạo');
              setDescription('');
              setAssignedClasses([]);
              setQuestions([]);
            }}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Hủy sửa · Tạo đề mới
          </button>
        )}
      </div>

      {/* Exam Metadata + Class Assignment Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
              Tên bộ đề thi *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ví dụ: Đề kiểm tra 45 phút chương Khí lí tưởng"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
              Khối lớp
            </label>
            <select
              value={String(grade)}
              onChange={(e) =>
                setGrade(e.target.value === 'all' ? 'all' : (Number(e.target.value) as Grade))
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            >
              <option value="10">Vật lí 10</option>
              <option value="11">Vật lí 11</option>
              <option value="12">Vật lí 12</option>
              <option value="all">Tổng hợp THPT</option>
            </select>
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
              Thời gian làm bài (phút)
            </label>
            <input
              type="number"
              min={5}
              max={180}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
            Mô tả ngắn (không bắt buộc)
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ví dụ: Đề kiểm tra 1 tiết có 2 câu tự luận chấm tay..."
            className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>

        {/* Assign to Classes */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label className="text-xs font-bold text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-indigo-500" />
              Giao đề cho lớp (không chọn = giao cho TẤT CẢ các lớp):
            </label>
            <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
              {assignedClasses.length === 0 ? 'Đang giao: Tất cả lớp' : `Đang giao: ${assignedClasses.join(', ')}`}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {allClassChoices.map((cls) => {
              const active = assignedClasses.includes(cls);
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => toggleAssignedClass(cls)}
                  className={`px-3 py-1 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-400'
                  }`}
                >
                  Lớp {cls}
                </button>
              );
            })}
            <div className="inline-flex items-center gap-1">
              <input
                type="text"
                value={newClassTag}
                onChange={(e) => setNewClassTag(e.target.value.toUpperCase())}
                placeholder="Thêm lớp (VD: 11A2)"
                className="w-32 px-2.5 py-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs uppercase"
              />
              <button
                type="button"
                onClick={() => {
                  const c = newClassTag.trim().toUpperCase();
                  if (c && !assignedClasses.includes(c)) {
                    setAssignedClasses((prev) => [...prev, c]);
                  }
                  setNewClassTag('');
                }}
                className="px-2.5 py-1 rounded-xl bg-slate-200 dark:bg-slate-800 text-xs font-bold cursor-pointer"
              >
                +
              </button>
            </div>
          </div>
        </div>
        {/* Online Judge Security & Anti-Cheating Config */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700 dark:text-slate-200">
            <ShieldAlert className="w-4 h-4 text-rose-500" />
            <span>Cài đặt Phòng thi Online Judge &amp; Chống gian lận</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
            <label className="md:col-span-5 flex items-start gap-2 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 cursor-pointer">
              <input
                type="checkbox"
                checked={security.strictMode}
                onChange={(e) => setSecurity((prev) => ({ ...prev, strictMode: e.target.checked }))}
                className="mt-0.5 rounded text-indigo-600"
              />
              <span>
                <strong className="text-slate-900 dark:text-white">Chế độ thi nghiêm ngặt</strong>
                <span className="block text-slate-500 mt-0.5">
                  Bắt buộc Toàn màn hình, chặn copy/chuột phải, ghi nhật ký rời tab &amp; tự thu bài.
                </span>
              </span>
            </label>

            <div className="md:col-span-3 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40">
              <label className="block font-bold text-slate-700 dark:text-slate-300 mb-1">
                Giới hạn vi phạm tự thu bài
              </label>
              <input
                type="number"
                min={1}
                max={10}
                value={security.maxViolations}
                onChange={(e) =>
                  setSecurity((prev) => ({
                    ...prev,
                    maxViolations: Math.max(1, Math.min(10, Number(e.target.value) || 3)),
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono font-bold"
              />
            </div>

            <div className="md:col-span-4 p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-2">
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={security.shuffleQuestions}
                  onChange={(e) =>
                    setSecurity((prev) => ({ ...prev, shuffleQuestions: e.target.checked }))
                  }
                  className="rounded text-indigo-600"
                />
                Xáo trộn thứ tự câu hỏi (theo mã HS)
              </label>
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={security.shuffleOptions}
                  onChange={(e) =>
                    setSecurity((prev) => ({ ...prev, shuffleOptions: e.target.checked }))
                  }
                  className="rounded text-indigo-600"
                />
                Xáo trộn phương án A, B, C, D
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs items-end">
            <div className="sm:col-span-6">
              <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">
                Thời điểm mở xem đáp án &amp; lời giải chi tiết
              </label>
              <select
                value={security.resultReleasePolicy}
                onChange={(e) =>
                  setSecurity((prev) => ({
                    ...prev,
                    resultReleasePolicy: e.target.value as ResultReleasePolicy,
                  }))
                }
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
              >
                <option value="after_submit">Mở ngay sau khi học sinh nộp bài</option>
                <option value="after_exam_end">Chỉ mở sau giờ đóng phòng thi (chống lộ đề)</option>
              </select>
            </div>

            {security.resultReleasePolicy === 'after_exam_end' && (
              <div className="sm:col-span-6">
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Giờ mở đáp án (kết thúc toàn phòng thi)
                </label>
                <input
                  type="datetime-local"
                  value={security.examEndTime ? security.examEndTime.slice(0, 16) : ''}
                  onChange={(e) =>
                    setSecurity((prev) => ({
                      ...prev,
                      examEndTime: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
            )}
          </div>
        </div>

        {/* Contest Mode & Room Code Config */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700 dark:text-slate-200">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Chế độ phát hành &amp; Kỳ thi tập trung (Contest Mode)</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-slate-500 font-semibold">Mã phòng:</span>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 font-mono font-extrabold text-indigo-700 dark:text-indigo-300 tracking-wider">
                {contest.roomCode}
              </span>
              <button
                type="button"
                onClick={() => setContest((prev) => ({ ...prev, roomCode: generateRoomCode(6) }))}
                title="Sinh mã phòng 6 ký tự mới"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(contest.roomCode);
                  setStatusMessage({ type: 'ok', text: `Đã sao chép mã phòng thi: ${contest.roomCode}` });
                }}
                title="Sao chép mã phòng"
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(buildContestJoinLink(contest.roomCode));
                  setStatusMessage({ type: 'ok', text: 'Đã sao chép link vào thẳng phòng thi!' });
                }}
                title="Sao chép link vào thẳng phòng thi"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
              >
                <Link2 className="w-3 h-3" />
                Copy link
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
            {(
              [
                {
                  id: 'practice',
                  title: 'Luyện tập tự do (Practice)',
                  sub: 'Học sinh vào làm bất cứ lúc nào trong tuần.',
                },
                {
                  id: 'contest',
                  title: 'Kỳ thi tập trung (Contest Mode)',
                  sub: 'Giới hạn giờ mở/đóng đề & đóng băng BXH cuối giờ.',
                },
              ] as Array<{ id: ExamReleaseMode; title: string; sub: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setContest((prev) => ({ ...prev, releaseMode: opt.id }))}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  contest.releaseMode === opt.id
                    ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-800/40'
                }`}
              >
                <div className="font-bold text-slate-900 dark:text-white">{opt.title}</div>
                <div className="text-slate-500 mt-0.5">{opt.sub}</div>
              </button>
            ))}
          </div>

          {contest.releaseMode === 'contest' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3 text-xs items-end">
              <div className="md:col-span-4">
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Thời gian mở đề (startTime)
                </label>
                <input
                  type="datetime-local"
                  value={contest.startTime ? contest.startTime.slice(0, 16) : ''}
                  onChange={(e) =>
                    setContest((prev) => ({
                      ...prev,
                      startTime: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div className="md:col-span-4">
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Thời gian đóng đề (endTime)
                </label>
                <input
                  type="datetime-local"
                  value={contest.endTime ? contest.endTime.slice(0, 16) : ''}
                  onChange={(e) =>
                    setContest((prev) => ({
                      ...prev,
                      endTime: e.target.value ? new Date(e.target.value).toISOString() : undefined,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono"
                />
              </div>
              <div className="md:col-span-4 p-2.5 rounded-xl border border-sky-200 dark:border-sky-500/30 bg-sky-50/60 dark:bg-sky-500/10 flex items-center justify-between gap-2">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-sky-900 dark:text-sky-200">
                  <input
                    type="checkbox"
                    checked={contest.freezeEnabled}
                    onChange={(e) =>
                      setContest((prev) => ({ ...prev, freezeEnabled: e.target.checked }))
                    }
                    className="rounded text-sky-600"
                  />
                  <Snowflake className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                  <span>Đóng băng BXH</span>
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={contest.freezeLastMinutes}
                    onChange={(e) =>
                      setContest((prev) => ({
                        ...prev,
                        freezeLastMinutes: Math.max(0, Math.min(60, Number(e.target.value) || 0)),
                      }))
                    }
                    className="w-12 px-1.5 py-1 rounded-lg border border-sky-300 dark:border-sky-700 bg-white dark:bg-slate-950 font-mono font-bold text-center"
                  />
                  <span className="text-[11px] text-sky-700 dark:text-sky-300">p cuối</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
        {(
          [
            { id: 'matrix', title: 'Sinh đề Ma trận', sub: 'Chuẩn THPT · NB/TH/VD/VDC', icon: Grid2x2 },
            { id: 'bank', title: `Ngân hàng (${unifiedBankPool.length})`, sub: 'Lọc lớp · chuyên đề · thẻ', icon: Database },
            { id: 'manual', title: 'Soạn thủ công', sub: 'Thanh ký hiệu Vật lí + LaTeX', icon: Plus },
            { id: 'smart', title: 'Nhập nhanh', sub: 'Smart Parser 4 dạng', icon: Wand2 },
            { id: 'upload', title: 'Tải .docx / .txt / .json', sub: 'Word OMML + Ảnh + Đáp án', icon: Upload },
            { id: 'vision', title: 'Quét từ Ảnh / PDF', sub: 'Gemini Vision + pdfjs', icon: ScanLine },
            { id: 'ai', title: 'AI theo chủ đề', sub: 'Gemini sinh nhanh', icon: Sparkles },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`p-3 rounded-2xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                active
                  ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-500/15 ring-1 ring-indigo-500/30'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-400'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  active
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">{tab.title}</div>
                <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">{tab.sub}</div>
              </div>
            </button>
          );
        })}
      </div>

      {statusMessage && (
        <div
          className={`p-3.5 rounded-xl border text-sm font-medium flex items-center gap-2 ${
            statusMessage.type === 'ok'
              ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-500/10 border-rose-200 dark:border-rose-500/30 text-rose-800 dark:text-rose-300'
          }`}
        >
          {statusMessage.type === 'ok' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* TAB 0A: MATRIX EXAM GENERATOR */}
      {activeTab === 'matrix' && (
        <MatrixGeneratorPanel
          questionBankPool={unifiedBankPool}
          geminiConfig={geminiConfig}
          onOpenAiSettings={onOpenAiSettings}
          onApplyQuestions={(incoming, mode, suggestedTitle, suggestedGrade) => {
            setQuestions((prev) => (mode === 'replace' ? incoming : [...prev, ...incoming]));
            if (suggestedTitle && !editingExam) {
              setTitle(suggestedTitle);
            }
            if (suggestedGrade) {
              setGrade(suggestedGrade);
            }
            setStatusMessage({
              type: 'ok',
              text: `Đã đưa ${incoming.length} câu hỏi chuẩn ma trận vào bộ đề! Kiểm tra danh sách bên dưới rồi bấm "Lưu vào kho đề".`,
            });
          }}
          onSaveToBank={(qs) => {
            onSaveQuestionsToBank(qs);
            setStatusMessage({
              type: 'ok',
              text: `Đã lưu ${qs.length} câu hỏi vào Ngân hàng câu hỏi chuẩn Ma trận!`,
            });
          }}
        />
      )}

      {/* TAB 0B: QUESTION BANK BROWSER */}
      {activeTab === 'bank' && (
        <QuestionBankPanel
          bankPool={unifiedBankPool}
          currentDraftQuestions={questions}
          onAddQuestionToExam={(q) => {
            setQuestions((prev) => [...prev, q]);
            setStatusMessage({ type: 'ok', text: `Đã thêm câu hỏi chuyên đề "${q.topic || 'Vật lí'}" vào bộ đề.` });
          }}
          onSaveQuestionToBank={(qs) => {
            onSaveQuestionsToBank(qs);
            setStatusMessage({
              type: 'ok',
              text: `Đã cập nhật / lưu ${qs.length} câu hỏi vào Ngân hàng câu hỏi!`,
            });
          }}
          onDeleteFromTeacherBank={(qid) => {
            onDeleteBankQuestion(qid);
            setStatusMessage({ type: 'ok', text: 'Đã xóa câu hỏi khỏi Ngân hàng giáo viên.' });
          }}
        />
      )}

      {/* TAB 1: SMART TEXT PARSER */}
      {activeTab === 'smart' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Dán nội dung đề thi vào đây
              </h2>
              <button
                type="button"
                onClick={() => setSmartText(SAMPLE_SMART_TEXT)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                Chèn văn bản mẫu (đủ 4 dạng gồm Tự luận)
              </button>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3 space-y-1">
              <div>
                • <strong>Trắc nghiệm:</strong> <code>Câu 1:</code> + <code>A.</code> <code>*B.</code> (<code>*</code> là đáp án đúng).
              </div>
              <div>
                • <strong>Đúng/Sai:</strong> <code>*a)</code> đúng, <code>b)</code> sai.
              </div>
              <div>
                • <strong>Trả lời ngắn:</strong> Dòng <code>Đáp án: 9,8 ± 0,05 | m/s²</code> hoặc sai số phần trăm <code>Đáp án: 9,8 ± 1% | m/s²</code>.
              </div>
              <div>
                • <strong>Tự luận:</strong> Thêm <code>[Tự luận - 2 điểm]</code> sau <code>Câu 4:</code> kèm <code>Gợi ý chấm:</code>.
              </div>
              <div>
                • <strong>Gắn thẻ ma trận (tùy chọn):</strong> Thêm <code>[Vật lí nhiệt | Thông hiểu]</code> hoặc <code>[NB]</code>/<code>[TH]</code>/<code>[VD]</code>/<code>[VDC]</code> ngay sau <code>Câu 1:</code>.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block font-bold text-slate-500 mb-1">Chuyên đề mặc định khi phân tích</label>
                <select
                  value={smartDefaultTopic}
                  onChange={(e) => setSmartDefaultTopic(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                >
                  <option value="">Tự nhận diện theo nội dung câu hỏi</option>
                  {PHYSICS_TOPICS.map((t) => (
                    <option key={t.id} value={t.name}>
                      Lớp {t.grade} · {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-500 mb-1">Mức độ nhận thức mặc định</label>
                <select
                  value={smartDefaultLevel}
                  onChange={(e) => setSmartDefaultLevel(e.target.value as CognitiveLevel)}
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                >
                  {COGNITIVE_LEVELS.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      {lvl.label} ({lvl.shortLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <PhysicsMathToolbar onInsert={insertSymbolIntoSmartText} compact />

            <textarea
              ref={smartTextareaRef}
              rows={13}
              value={smartText}
              onChange={(e) => setSmartText(e.target.value)}
              placeholder={`Câu 1: [Động lực học | Nhận biết] Đơn vị của lực trong hệ SI là gì?\nA. Jun (J)\n*B. Newton (N)\nC. Watt (W)\nD. Pascal (Pa)\nLời giải: Trong hệ SI, lực có đơn vị là Newton (N).`}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs sm:text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleApplySmartParse('replace')}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                <Wand2 className="w-4 h-4" />
                Phân tích &amp; Đưa vào đề ({liveSmartParse.questions.length} câu)
              </button>
              {questions.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleApplySmartParse('append')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold hover:bg-indigo-50 dark:hover:bg-indigo-500/10 cursor-pointer"
                >
                  + Nối thêm vào đề hiện tại
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-between">
              <span>Xem trước phân tích trực tiếp</span>
              <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                {liveSmartParse.questions.length} câu hợp lệ
              </span>
            </h2>

            {(liveSmartParse.warnings.length > 0 || parseWarnings.length > 0) && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 text-xs text-amber-800 dark:text-amber-300 space-y-1">
                {(liveSmartParse.warnings.length > 0 ? liveSmartParse.warnings : parseWarnings).map(
                  (w, i) => (
                    <div key={i}>• {w}</div>
                  ),
                )}
              </div>
            )}

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              {liveSmartParse.questions.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">
                  Bắt đầu gõ hoặc bấm "Chèn văn bản mẫu" để thấy kết quả phân tích LaTeX tức thì.
                </p>
              ) : (
                liveSmartParse.questions.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        Câu {idx + 1} ·{' '}
                        {q.type === 'single_choice'
                          ? 'Trắc nghiệm 4 chọn'
                          : q.type === 'true_false'
                            ? 'Đúng/Sai 4 ý'
                            : q.type === 'short_answer'
                              ? 'Trả lời ngắn'
                              : `Tự luận (${q.maxPoints}đ)`}
                      </span>
                      <QuestionTagsBadge
                        grade={q.grade}
                        topic={q.topic}
                        cognitiveLevel={q.cognitiveLevel}
                        compact
                      />
                    </div>
                    <div className="text-slate-800 dark:text-slate-100">
                      <MathRenderer text={q.prompt} />
                    </div>
                    {q.type === 'single_choice' && (
                      <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Đáp án đúng: {['A', 'B', 'C', 'D'][q.correctIndex]}.{' '}
                        <MathRenderer text={q.options[q.correctIndex]} />
                      </div>
                    )}
                    {q.type === 'true_false' && (
                      <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Đáp án: {q.statements.map((s) => `${s.id}-${s.isTrue ? 'Đ' : 'S'}`).join(' · ')}
                      </div>
                    )}
                    {q.type === 'short_answer' && (
                      <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Đáp số: {q.correctValue} {q.unit || ''} (±{q.tolerance})
                      </div>
                    )}
                    {q.type === 'essay' && (
                      <div className="text-indigo-700 dark:text-indigo-300 font-semibold">
                        Học sinh nhập lời giải · Giáo viên chấm tối đa {q.maxPoints} điểm
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FILE UPLOAD */}
      {activeTab === 'upload' && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5">
          <div className="rounded-2xl border-2 border-dashed border-indigo-300 dark:border-indigo-500/40 bg-indigo-50/40 dark:bg-indigo-950/20 p-8 text-center">
            <Upload className="w-10 h-10 text-indigo-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              Chọn file đề thi Word (.docx), .txt hoặc .json từ thiết bị
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Hỗ trợ giải nén trực tiếp file Word (.docx): tự trích xuất hình vẽ &amp; ảnh công thức, chuyển Word Equation (OMML) sang LaTeX KaTeX, nhận diện cả <code>Câu 1:</code> / <code>Bài 1.</code> và tự gắn bảng <code>ĐÁP ÁN</code> cuối file.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".docx,.txt,.json,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Chọn tệp từ thiết bị
            </button>
            {uploadError && (
              <p className="mt-3 text-xs font-semibold text-rose-600 dark:text-rose-400">
                {uploadError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
              Tải về 2 file mẫu chuẩn (đã bao gồm câu Tự luận) để tham khảo:
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => downloadTextFile('de-thi-mau-vat-li.txt', SAMPLE_SMART_TEXT)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileText className="w-4 h-4 text-sky-500" />
                Tải file mẫu .txt
              </button>
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(
                    'de-thi-mau-vat-li.json',
                    SAMPLE_JSON_TEMPLATE,
                    'application/json;charset=utf-8',
                  )
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                <FileCode2 className="w-4 h-4 text-emerald-500" />
                Tải file mẫu .json
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2B: GEMINI VISION EXAM DIGITIZER (IMAGE / PDF) */}
      {activeTab === 'vision' && (
        <VisionExamDigitizerPanel
          geminiConfig={geminiConfig}
          defaultGrade={grade === 'all' ? 12 : grade}
          onOpenAiSettings={onOpenAiSettings}
          onImportToExam={(incoming) => {
            setQuestions((prev) => [...prev, ...incoming]);
            setStatusMessage({
              type: 'ok',
              text: `Đã nạp ${incoming.length} câu hỏi quét từ Ảnh/PDF vào đề thi hiện tại!`,
            });
          }}
          onImportToBank={(incoming) => {
            onSaveQuestionsToBank(incoming);
            setStatusMessage({
              type: 'ok',
              text: `Đã lưu ${incoming.length} câu hỏi quét từ Ảnh/PDF vào Ngân hàng câu hỏi!`,
            });
          }}
        />
      )}

      {/* TAB 3: MANUAL BUILDER WITH LIVE LATEX PREVIEW */}
      {activeTab === 'manual' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Soạn câu hỏi mới
              </h2>
              <div className="flex flex-wrap items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                {(
                  [
                    { id: 'single_choice', label: 'Trắc nghiệm' },
                    { id: 'true_false', label: 'Đúng/Sai' },
                    { id: 'short_answer', label: 'Trả lời ngắn' },
                    { id: 'essay', label: 'Tự luận' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setQType(t.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      qType === t.id
                        ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Question Classification Tags (Grade, Topic, Cognitive Level) */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Khối lớp
                </label>
                <select
                  value={mGrade}
                  onChange={(e) => {
                    const g = Number(e.target.value) as Grade;
                    setMGrade(g);
                    const first = getTopicsByGrade(g)[0]?.name;
                    if (first) setMTopic(first);
                  }}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                >
                  <option value={10}>Vật lí 10</option>
                  <option value={11}>Vật lí 11</option>
                  <option value={12}>Vật lí 12</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Chuyên đề Vật lí
                </label>
                <select
                  value={mTopic}
                  onChange={(e) => setMTopic(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                >
                  {getTopicsByGrade(mGrade).map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Mức độ nhận thức
                </label>
                <select
                  value={mCognitiveLevel}
                  onChange={(e) => setMCognitiveLevel(e.target.value as CognitiveLevel)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-semibold"
                >
                  {COGNITIVE_LEVELS.map((lvl) => (
                    <option key={lvl.id} value={lvl.id}>
                      {lvl.label} ({lvl.shortLabel})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <PhysicsMathToolbar
              onInsert={insertSymbolIntoManualField}
              label="Chèn nhanh ký hiệu Vật lí (vào ô đang gõ):"
            />

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Nội dung câu hỏi (dùng $...$ cho công thức inline, $$...$$ cho công thức khối) *
              </label>
              <textarea
                ref={(el) => {
                  manualFieldElRefs.current.prompt = el;
                }}
                onFocus={() => {
                  activeManualFieldRef.current = 'prompt';
                }}
                rows={3}
                value={mPrompt}
                onChange={(e) => setMPrompt(e.target.value)}
                placeholder="Ví dụ: Tính chu kì con lắc đơn chiều dài $\ell = 1\text{ m}$ tại nơi có $g = \pi^2\text{ m/s}^2$."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>

            {qType === 'single_choice' && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400">
                  4 phương án lựa chọn (bấm chữ cái để chọn đáp án đúng)
                </label>
                {(['A', 'B', 'C', 'D'] as const).map((letter, idx) => (
                  <div key={letter} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMCorrectIdx(idx)}
                      className={`w-8 h-8 rounded-lg font-extrabold text-xs shrink-0 border cursor-pointer ${
                        mCorrectIdx === idx
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {letter}
                    </button>
                    <input
                      ref={(el) => {
                        manualFieldElRefs.current[`opt-${idx}` as ManualFieldKey] = el;
                      }}
                      onFocus={() => {
                        activeManualFieldRef.current = `opt-${idx}` as ManualFieldKey;
                      }}
                      type="text"
                      value={mOptions[idx]}
                      onChange={(e) => {
                        const next = [...mOptions] as [string, string, string, string];
                        next[idx] = e.target.value;
                        setMOptions(next);
                      }}
                      placeholder={`Nội dung đáp án ${letter}...`}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                    />
                  </div>
                ))}
              </div>
            )}

            {qType === 'true_false' && (
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400">
                  4 mệnh đề a, b, c, d và đáp án Đúng/Sai
                </label>
                {mTfStatements.map((stmt, idx) => (
                  <div key={stmt.id} className="flex items-center gap-2">
                    <span className="w-6 text-center text-xs font-extrabold text-indigo-600">
                      {stmt.id})
                    </span>
                    <input
                      ref={(el) => {
                        manualFieldElRefs.current[`tf-${idx}` as ManualFieldKey] = el;
                      }}
                      onFocus={() => {
                        activeManualFieldRef.current = `tf-${idx}` as ManualFieldKey;
                      }}
                      type="text"
                      value={stmt.text}
                      onChange={(e) => {
                        const next = [...mTfStatements] as typeof mTfStatements;
                        next[idx] = { ...stmt, text: e.target.value };
                        setMTfStatements(next);
                      }}
                      placeholder={`Mệnh đề ${stmt.id}...`}
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...mTfStatements] as typeof mTfStatements;
                        next[idx] = { ...stmt, isTrue: !stmt.isTrue };
                        setMTfStatements(next);
                      }}
                      className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 cursor-pointer ${
                        stmt.isTrue ? 'bg-emerald-600 text-white' : 'bg-rose-600 text-white'
                      }`}
                    >
                      {stmt.isTrue ? 'Đúng' : 'Sai'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {qType === 'short_answer' && (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Đáp số chuẩn *
                  </label>
                  <input
                    type="text"
                    value={mShortValue}
                    onChange={(e) => setMShortValue(e.target.value)}
                    placeholder="VD: 9,8"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Loại sai số
                  </label>
                  <select
                    value={mShortTolType}
                    onChange={(e) => setMShortTolType(e.target.value as ToleranceType)}
                    className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                  >
                    <option value="absolute">Tuyệt đối (±)</option>
                    <option value="percent">Tương đối (%)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Biên độ ({mShortTolType === 'percent' ? '%' : '±'})
                  </label>
                  <input
                    type="text"
                    value={mShortTol}
                    onChange={(e) => setMShortTol(e.target.value)}
                    placeholder={mShortTolType === 'percent' ? 'VD: 1' : 'VD: 0.05'}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Đơn vị
                  </label>
                  <input
                    type="text"
                    value={mShortUnit}
                    onChange={(e) => setMShortUnit(e.target.value)}
                    placeholder="m/s², J, °C"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>
            )}

            {qType === 'essay' && (
              <div className="space-y-3">
                <div className="max-w-xs">
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Trọng số điểm câu tự luận (ví dụ: 1.5 hoặc 2)
                  </label>
                  <input
                    type="text"
                    value={mEssayPoints}
                    onChange={(e) => setMEssayPoints(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Đáp án mẫu / Biểu điểm gợi ý cho Giáo viên
                  </label>
                  <textarea
                    ref={(el) => {
                      manualFieldElRefs.current.essaySample = el;
                    }}
                    onFocus={() => {
                      activeManualFieldRef.current = 'essaySample';
                    }}
                    rows={3}
                    value={mEssaySample}
                    onChange={(e) => setMEssaySample(e.target.value)}
                    placeholder="Ghi các ý cần đạt và thang điểm từng bước..."
                    className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                Lời giải chi tiết (hỗ trợ LaTeX)
              </label>
              <textarea
                ref={(el) => {
                  manualFieldElRefs.current.explanation = el;
                }}
                onFocus={() => {
                  activeManualFieldRef.current = 'explanation';
                }}
                rows={2}
                value={mExplanation}
                onChange={(e) => setMExplanation(e.target.value)}
                placeholder="Trình bày các bước giải..."
                className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mAlsoSaveToBank}
                  onChange={(e) => setMAlsoSaveToBank(e.target.checked)}
                  className="rounded text-indigo-600"
                />
                Đồng thời lưu câu này vào Ngân hàng câu hỏi
              </label>

              <button
                type="button"
                onClick={handleAddManualQuestion}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Thêm câu hỏi vào đề
              </button>
            </div>
          </div>

          {/* Live KaTeX Preview Box */}
          <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Xem trước công thức LaTeX theo thời gian thực
            </h2>
            <div className="rounded-xl border border-indigo-100 dark:border-indigo-900/50 bg-indigo-50/40 dark:bg-indigo-950/20 p-4 space-y-3 min-h-[220px]">
              <div className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                {mPrompt.trim() ? (
                  <MathRenderer text={mPrompt} />
                ) : (
                  <span className="text-slate-400 italic">
                    Nội dung câu hỏi sẽ hiển thị sắc nét tại đây...
                  </span>
                )}
              </div>

              {qType === 'single_choice' && (
                <div className="space-y-1.5 text-xs">
                  {(['A', 'B', 'C', 'D'] as const).map((letter, idx) => (
                    <div
                      key={letter}
                      className={`p-2 rounded-lg border ${
                        mCorrectIdx === idx
                          ? 'border-emerald-400 bg-emerald-50/70 dark:bg-emerald-500/15 font-semibold'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                      }`}
                    >
                      <strong className="mr-1.5">{letter}.</strong>
                      <MathRenderer text={mOptions[idx] || '...'} />
                    </div>
                  ))}
                </div>
              )}

              {qType === 'true_false' && (
                <div className="space-y-1.5 text-xs">
                  {mTfStatements.map((s) => (
                    <div
                      key={s.id}
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between gap-2"
                    >
                      <span>
                        <strong>{s.id})</strong> <MathRenderer text={s.text || '...'} />
                      </span>
                      <span className={s.isTrue ? 'text-emerald-600 font-bold' : 'text-rose-600 font-bold'}>
                        {s.isTrue ? 'Đúng' : 'Sai'}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {qType === 'essay' && (
                <div className="rounded-lg border border-dashed border-indigo-300 dark:border-indigo-700 bg-white/80 dark:bg-slate-900/70 p-3 text-xs text-slate-500">
                  [Khung học sinh nhập lời giải tự luận · Trọng số {mEssayPoints || '2'} điểm]
                </div>
              )}

              {(mExplanation.trim() || mEssaySample.trim()) && (
                <div className="pt-2 border-t border-indigo-200/60 dark:border-indigo-900/60 text-xs text-slate-700 dark:text-slate-300">
                  <strong className="text-indigo-700 dark:text-indigo-300">
                    {qType === 'essay' ? 'Đáp án mẫu / Biểu điểm: ' : 'Lời giải: '}
                  </strong>
                  <MathRenderer text={mExplanation.trim() || mEssaySample.trim()} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AI QUESTION GENERATOR */}
      {activeTab === 'ai' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                Tạo câu hỏi Vật lí tự động bằng Gemini AI
              </h2>
              <button
                type="button"
                onClick={onOpenAiSettings}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <Settings className="w-3.5 h-3.5" />
                {geminiConfig.apiKey ? geminiConfig.model : 'Cài đặt API Key'}
              </button>
            </div>

            {!geminiConfig.apiKey && (
              <div className="rounded-xl bg-amber-50 dark:bg-amber-500/10 border border-amber-200 dark:border-amber-500/30 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-semibold">
                  <KeyRound className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Chưa cấu hình Gemini API Key để sinh câu hỏi bằng AI.</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenAiSettings}
                  className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white font-bold cursor-pointer"
                >
                  Nhập Key ngay
                </button>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                Chủ đề / Nội dung kiến thức *
              </label>
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder="VD: Định luật Boyle và Charles khí lí tưởng, Sóng dừng trên dây..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Khối lớp
                </label>
                <select
                  value={aiGrade}
                  onChange={(e) => setAiGrade(Number(e.target.value) as Grade)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm font-semibold"
                >
                  <option value={10}>Vật lí 10</option>
                  <option value={11}>Vật lí 11</option>
                  <option value={12}>Vật lí 12</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Số câu hỏi (1–10)
                </label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={aiCount}
                  onChange={(e) => setAiCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Mức độ
                </label>
                <select
                  value={aiDifficulty}
                  onChange={(e) => setAiDifficulty(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs font-semibold"
                >
                  <option value="Tổng hợp (Nhận biết, Thông hiểu, Vận dụng)">Tổng hợp nhiều mức</option>
                  <option value="Nhận biết">Nhận biết</option>
                  <option value="Thông hiểu">Thông hiểu</option>
                  <option value="Vận dụng">Vận dụng</option>
                  <option value="Vận dụng cao (Nâng cao / HSG)">Vận dụng cao</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1.5">
                Dạng câu hỏi muốn AI sinh:
              </label>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'single_choice', label: 'Trắc nghiệm 4 chọn' },
                    { id: 'true_false', label: 'Đúng/Sai 4 ý' },
                    { id: 'short_answer', label: 'Trả lời ngắn' },
                    { id: 'essay', label: 'Tự luận' },
                  ] as const
                ).map((item) => {
                  const active = aiSelectedTypes.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => toggleAiType(item.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {aiError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-xs font-semibold text-rose-700 dark:text-rose-300">
                {aiError}
              </div>
            )}

            <button
              type="button"
              disabled={aiLoading}
              onClick={() => void handleGenerateWithAi()}
              className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-blue-600 hover:opacity-95 text-white text-sm font-bold shadow-md shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
            >
              {aiLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Gemini AI đang soạn câu hỏi chuẩn LaTeX...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Tạo {aiCount} câu hỏi bằng AI
                </>
              )}
            </button>
          </div>

          {/* AI Generated Questions Preview */}
          <div className="lg:col-span-6 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                Duyệt câu hỏi AI vừa tạo ({aiGeneratedPreview.length})
              </h2>
              {aiGeneratedPreview.length > 0 && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleLoadAiQuestions('append')}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold cursor-pointer"
                  >
                    + Nạp vào bộ đề
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLoadAiQuestions('replace')}
                    className="px-3 py-1.5 rounded-xl border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-bold cursor-pointer"
                  >
                    Thay bộ đề hiện tại
                  </button>
                </div>
              )}
            </div>

            {aiGeneratedPreview.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
                Nhập chủ đề ở khung bên trái rồi bấm <strong>Tạo câu hỏi bằng AI</strong>. Các câu hỏi kèm công thức LaTeX &amp; lời giải sẽ xuất hiện tại đây để bạn kiểm duyệt trước khi nạp vào đề.
              </div>
            ) : (
              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {aiGeneratedPreview.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 text-xs space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">
                          Câu {idx + 1} ·{' '}
                          {q.type === 'single_choice'
                            ? 'Trắc nghiệm 4 chọn'
                            : q.type === 'true_false'
                              ? 'Đúng/Sai 4 ý'
                              : q.type === 'short_answer'
                                ? 'Trả lời ngắn'
                                : `Tự luận (${q.maxPoints}đ)`}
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
                          setAiGeneratedPreview((prev) => prev.filter((item) => item.id !== q.id))
                        }
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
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
                        Đáp án: {q.statements.map((s) => `${s.id}-${s.isTrue ? 'Đ' : 'S'}`).join(' · ')}
                      </div>
                    )}
                    {q.type === 'short_answer' && (
                      <div className="text-emerald-700 dark:text-emerald-400 font-semibold">
                        Đáp số: {q.correctValue} {q.unit || ''}
                      </div>
                    )}
                    <div className="text-slate-600 dark:text-slate-400 pt-1 border-t border-slate-200/70 dark:border-slate-700/70">
                      <strong>Lời giải: </strong>
                      <MathRenderer text={q.explanation} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Current Draft Questions List & Save Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Danh sách câu hỏi trong đề ({questions.length} câu)
            </h2>
            <p className="text-xs text-slate-500">
              Kiểm tra kỹ công thức và đáp án trước khi lưu hoặc giao đề.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {inlineFormulaImageCount > 0 && (
              <button
                type="button"
                disabled={convertingFormulaImgs}
                onClick={() => void handleConvertFormulaImagesWithAi()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-95 text-white text-xs sm:text-sm font-bold shadow-xs disabled:opacity-50 cursor-pointer"
                title={
                  geminiConfig.apiKey
                    ? 'Dùng Gemini Vision chuyển các ảnh công thức WMF/SVG dự phòng sang LaTeX'
                    : 'Nhập Gemini API Key để chuyển công thức ảnh sang LaTeX tự động'
                }
              >
                {convertingFormulaImgs ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                {convertingFormulaImgs
                  ? 'Đang chuyển công thức ảnh...'
                  : `Chuyển công thức ảnh sang LaTeX bằng AI (${inlineFormulaImageCount})`}
              </button>
            )}
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={handleExportCurrent}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Xuất .json
            </button>
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={() => handleSave(false)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold hover:bg-indigo-100 disabled:opacity-40 cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Lưu vào kho đề
            </button>
            <button
              type="button"
              disabled={questions.length === 0}
              onClick={() => handleSave(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              Lưu &amp; Xem thử đề
            </button>
          </div>
        </div>

        {questions.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500 border border-dashed border-slate-200 dark:border-slate-800 rounded-xl">
            Chưa có câu hỏi nào. Hãy dùng 1 trong 3 cách ở trên để thêm câu hỏi vào đề.
          </div>
        ) : (
          <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex items-start justify-between gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1 text-sm">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-md bg-indigo-100 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-xs font-bold">
                      Câu {idx + 1}
                    </span>
                    <span className="text-xs text-slate-500">
                      {q.type === 'single_choice'
                        ? 'Trắc nghiệm 4 lựa chọn'
                        : q.type === 'true_false'
                          ? 'Đúng/Sai 4 ý'
                          : q.type === 'short_answer'
                            ? 'Trả lời ngắn'
                            : `Tự luận (${q.maxPoints}đ)`}
                    </span>
                    <QuestionTagsBadge
                      grade={q.grade}
                      topic={q.topic}
                      cognitiveLevel={q.cognitiveLevel}
                      compact
                    />
                  </div>
                  <div className="text-slate-900 dark:text-slate-100">
                    <MathRenderer text={q.prompt} />
                  </div>
                  {q.type === 'single_choice' && Array.isArray(q.options) && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-xs">
                      {q.options.map((opt, oIdx) => (
                        <div
                          key={oIdx}
                          className={`px-2.5 py-1.5 rounded-lg border ${
                            q.correctIndex === oIdx
                              ? 'border-emerald-300 dark:border-emerald-500/40 bg-emerald-50/70 dark:bg-emerald-500/10 text-emerald-900 dark:text-emerald-200 font-semibold'
                              : 'border-slate-200/80 dark:border-slate-700/80 bg-white dark:bg-slate-900/70 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="font-bold mr-1">{['A', 'B', 'C', 'D'][oIdx]}.</span>
                          <MathRenderer text={opt} />
                        </div>
                      ))}
                    </div>
                  )}
                  {q.type === 'essay' && q.sampleAnswer && q.sampleAnswer !== 'Chưa có lời giải chi tiết.' && (
                    <div className="mt-1.5 p-2 rounded-lg bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 text-xs text-slate-700 dark:text-slate-300">
                      <strong className="text-indigo-700 dark:text-indigo-300">Đáp án mẫu: </strong>
                      <MathRenderer text={q.sampleAnswer} />
                    </div>
                  )}
                  {q.images && q.images.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {q.images.map((src, imgIdx) => (
                        <img
                          key={imgIdx}
                          src={src}
                          alt={`Hình câu ${idx + 1}-${imgIdx + 1}`}
                          className="max-h-28 rounded-lg border border-slate-200 dark:border-slate-700 bg-white p-0.5 object-contain"
                        />
                      ))}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setQuestions((prev) => prev.filter((item) => item.id !== q.id))}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/15 cursor-pointer shrink-0"
                  title="Xóa câu này"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
