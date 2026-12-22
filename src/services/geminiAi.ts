import type {
  AiChatMessage,
  AiExpansionMode,
  AiExplainRequest,
  AiLessonExpansionEntry,
  CognitiveLevel,
  EssayQuestion,
  EssayRubricBreakdown,
  Exam,
  ExamAttempt,
  GeminiConfig,
  GeminiModelOption,
  Grade,
  Lesson,
  Question,
  QuestionType,
  TrueFalseStatement,
} from '../types';
import {
  COGNITIVE_LEVEL_MAP,
  normalizePhysicsTopic,
  parseCognitiveLevelText,
  type MatrixSlotRequest,
} from '../utils/physicsTaxonomy';
import { dataUrlToInlineData, parseEssayAnswerPayload } from '../utils/visionUtils';

const GEMINI_CONFIG_KEY = 'vatli_thpt_gemini_config_v1';
const GEMINI_CONFIG_SCHEMA_VERSION = 2;

export const DEFAULT_GEMINI_MODEL = 'gemini-4-hydrogen';

export const GEMINI_MODEL_OPTIONS: GeminiModelOption[] = [
  {
    id: 'gemini-4-hydrogen',
    label: 'Gemini 4 Hydrogen (Khuyên dùng - Trợ giúp hằng ngày, nhanh & chuẩn xác)',
  },
  {
    id: 'gemini-3.8-flash',
    label: 'Gemini 3.8 Flash (Tốc độ cao, tối ưu hạn mức miễn phí)',
  },
  {
    id: 'gemini-4-neon',
    label: 'Gemini 4 Neon (Phân tích sâu, giải bài tập Vật lí nâng cao & tạo đề khó)',
  },
  {
    id: 'gemini-3.5-flash-lite',
    label: 'Gemini 3.5 Flash-Lite (Siêu nhẹ, phản hồi tức thì)',
  },
];

const LEGACY_MODEL_MIGRATION_MAP: Record<string, string> = {
  'gemini-2.5-flash': 'gemini-4-hydrogen',
  'gemini-2.5-pro': 'gemini-4-neon',
  'gemini-2.5-flash-lite': 'gemini-4-hydrogen',
  'gemini-2.0-flash': 'gemini-4-hydrogen',
};

export function migrateLegacyGeminiModel(model: string | undefined, schemaVersion?: number): {
  model: string;
  migrated: boolean;
} {
  const cleaned = typeof model === 'string' ? model.trim() : '';
  if (!cleaned) {
    return { model: DEFAULT_GEMINI_MODEL, migrated: true };
  }
  // Tự động quy đổi các mã model đời cũ sang thế hệ mới khi khởi chạy từ cấu hình cũ
  if ((schemaVersion ?? 1) < GEMINI_CONFIG_SCHEMA_VERSION && cleaned in LEGACY_MODEL_MIGRATION_MAP) {
    return { model: LEGACY_MODEL_MIGRATION_MAP[cleaned], migrated: true };
  }
  return { model: cleaned, migrated: (schemaVersion ?? 1) < GEMINI_CONFIG_SCHEMA_VERSION };
}

export const geminiConfigStorage = {
  load(): GeminiConfig {
    try {
      const raw = localStorage.getItem(GEMINI_CONFIG_KEY);
      if (!raw) {
        return {
          apiKey: '',
          model: DEFAULT_GEMINI_MODEL,
          schemaVersion: GEMINI_CONFIG_SCHEMA_VERSION,
          discoveredModels: [],
        };
      }
      const parsed = JSON.parse(raw) as Partial<GeminiConfig>;
      const { model, migrated } = migrateLegacyGeminiModel(parsed.model, parsed.schemaVersion);
      const clean: GeminiConfig = {
        apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
        model,
        schemaVersion: GEMINI_CONFIG_SCHEMA_VERSION,
        discoveredModels: Array.isArray(parsed.discoveredModels) ? parsed.discoveredModels : [],
      };
      if (migrated) {
        localStorage.setItem(GEMINI_CONFIG_KEY, JSON.stringify(clean));
      }
      return clean;
    } catch {
      return {
        apiKey: '',
        model: DEFAULT_GEMINI_MODEL,
        schemaVersion: GEMINI_CONFIG_SCHEMA_VERSION,
        discoveredModels: [],
      };
    }
  },

  save(config: GeminiConfig): GeminiConfig {
    const clean: GeminiConfig = {
      apiKey: config.apiKey.trim(),
      model: config.model.trim() || DEFAULT_GEMINI_MODEL,
      schemaVersion: GEMINI_CONFIG_SCHEMA_VERSION,
      discoveredModels: Array.isArray(config.discoveredModels) ? config.discoveredModels : [],
    };
    localStorage.setItem(GEMINI_CONFIG_KEY, JSON.stringify(clean));
    return clean;
  },

  clear(): GeminiConfig {
    localStorage.removeItem(GEMINI_CONFIG_KEY);
    return {
      apiKey: '',
      model: DEFAULT_GEMINI_MODEL,
      schemaVersion: GEMINI_CONFIG_SCHEMA_VERSION,
      discoveredModels: [],
    };
  },
};

export function mergeModelDropdownOptions(discovered?: GeminiModelOption[]): GeminiModelOption[] {
  const knownIds = new Set(GEMINI_MODEL_OPTIONS.map((m) => m.id));
  const extras = (discovered || []).filter((m) => m && m.id && !knownIds.has(m.id));
  return [...GEMINI_MODEL_OPTIONS, ...extras];
}

function rankModelForFallback(modelId: string): number {
  const id = modelId.toLowerCase();
  if (id === 'gemini-4-hydrogen') return 1;
  if (id.startsWith('gemini-4')) return 2;
  if (id === 'gemini-3.8-flash') return 3;
  if (id.startsWith('gemini-3.8')) return 4;
  if (id.startsWith('gemini-3.5')) return 5;
  if (id.startsWith('gemini-3')) return 6;
  if (id.includes('flash') && !id.includes('lite') && !id.includes('8b')) return 7;
  if (id.includes('pro')) return 8;
  if (id.includes('flash')) return 9;
  return 10;
}

export function pickPreferredFallbackModel(availableModels: GeminiModelOption[]): string | null {
  if (availableModels.length === 0) return null;
  const sorted = [...availableModels].sort((a, b) => {
    const diff = rankModelForFallback(a.id) - rankModelForFallback(b.id);
    return diff !== 0 ? diff : a.id.localeCompare(b.id);
  });
  return sorted[0]?.id ?? null;
}

interface RawGeminiModelItem {
  name?: string;
  displayName?: string;
  supportedGenerationMethods?: string[];
}

export async function fetchAvailableGeminiModels(
  apiKey: string,
): Promise<{ ok: true; models: GeminiModelOption[] } | { ok: false; error: string }> {
  const cleanedKey = apiKey.trim();
  if (!cleanedKey) {
    return { ok: false, error: 'Vui lòng nhập Gemini API Key trước khi tải danh sách model.' };
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(
    cleanedKey,
  )}`;

  let response: Response;
  try {
    response = await fetch(endpoint, { method: 'GET' });
  } catch {
    return {
      ok: false,
      error: 'Không thể kết nối tới Google Gemini API. Vui lòng kiểm tra kết nối mạng.',
    };
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const apiMsg = data?.error?.message || `HTTP ${response.status}`;
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      return { ok: false, error: `API Key không hợp lệ hoặc chưa được cấp quyền (${apiMsg}).` };
    }
    return { ok: false, error: `Không thể lấy danh sách model từ Google API (${apiMsg}).` };
  }

  const rawList: RawGeminiModelItem[] = Array.isArray(data?.models) ? data.models : [];
  const filtered: GeminiModelOption[] = rawList
    .filter((item) => {
      const methods = Array.isArray(item.supportedGenerationMethods)
        ? item.supportedGenerationMethods
        : [];
      const id = (item.name || '').replace(/^models\//, '').toLowerCase();
      return (
        methods.includes('generateContent') &&
        id.startsWith('gemini') &&
        !id.includes('embedding') &&
        !id.includes('aqa') &&
        !id.includes('imagen') &&
        !id.includes('tts')
      );
    })
    .map((item) => {
      const id = (item.name || '').replace(/^models\//, '').trim();
      const preset = GEMINI_MODEL_OPTIONS.find((p) => p.id === id);
      const display = preset
        ? preset.label
        : `${item.displayName || id} (${id} · Từ API Key)`;
      return {
        id,
        label: display,
        isFromApi: true,
      };
    })
    .sort((a, b) => {
      const diff = rankModelForFallback(a.id) - rankModelForFallback(b.id);
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });

  return { ok: true, models: filtered };
}

type GeminiApiPart =
  | { text: string }
  | { inline_data: { mime_type: string; data: string } };

interface GeminiApiContent {
  role: 'user' | 'model';
  parts: GeminiApiPart[];
}

interface GeminiGenerateOptions {
  config: GeminiConfig;
  systemInstruction?: string;
  contents: GeminiApiContent[];
  responseMimeType?: 'text/plain' | 'application/json';
  temperature?: number;
}

export interface GeminiCallResult {
  text: string;
  modelUsed: string;
  fallbackFrom?: string;
  discoveredModels?: GeminiModelOption[];
}

async function postGenerateContent(
  apiKey: string,
  model: string,
  options: GeminiGenerateOptions,
): Promise<{ ok: true; text: string } | { ok: false; status: number; message: string }> {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model,
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const payload: Record<string, unknown> = {
    contents: options.contents,
    generationConfig: {
      temperature: options.temperature ?? 0.4,
      ...(options.responseMimeType ? { responseMimeType: options.responseMimeType } : {}),
    },
  };

  if (options.systemInstruction) {
    payload.systemInstruction = {
      parts: [{ text: options.systemInstruction }],
    };
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Không thể kết nối tới máy chủ Google Gemini. Vui lòng kiểm tra kết nối mạng.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const apiMsg =
      data?.error?.message || `Lỗi HTTP ${response.status} khi gọi Google Gemini API.`;
    return { ok: false, status: response.status, message: apiMsg };
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text || '')
    .join('')
    .trim();

  if (!text) {
    throw new Error('Gemini không trả về nội dung phản hồi. Vui lòng thử lại.');
  }

  return { ok: true, text };
}

function isModelUnavailableError(status: number, message: string): boolean {
  if (status === 404 || status === 503 || status === 429 || status === 500 || status === 502 || status === 504) {
    return true;
  }
  const lower = message.toLowerCase();
  return (
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('unavailable') ||
    lower.includes('resource exhausted') ||
    lower.includes('capacity') ||
    lower.includes('try again') ||
    (status === 400 &&
      (lower.includes('model') ||
        lower.includes('not found') ||
        lower.includes('not supported') ||
        lower.includes('deprecated'))) ||
    lower.includes('is not found for api version')
  );
}

async function callGeminiApiWithFallback(options: GeminiGenerateOptions): Promise<GeminiCallResult> {
  const apiKey = options.config.apiKey.trim();
  const requestedModel = options.config.model.trim() || DEFAULT_GEMINI_MODEL;

  if (!apiKey) {
    throw new Error('Chưa cấu hình Gemini API Key. Vui lòng nhập API Key trong phần Cài đặt AI.');
  }

  const primary = await postGenerateContent(apiKey, requestedModel, options);
  if (primary.ok) {
    return { text: primary.text, modelUsed: requestedModel };
  }

  if (primary.status === 401 || primary.status === 403) {
    throw new Error(`API Key không hợp lệ hoặc chưa được cấp quyền (${primary.message}).`);
  }

  // Nếu gặp 503 / high demand / 429 / 404 / quá tải → tự động lấy danh sách model khả dụng từ API Key và thử tuần tự từng model
  if (isModelUnavailableError(primary.status, primary.message)) {
    const listRes = await fetchAvailableGeminiModels(apiKey);
    const discovered = listRes.ok ? listRes.models : (options.config.discoveredModels ?? []);
    const mergedPool: GeminiModelOption[] = [];
    const seen = new Set<string>([requestedModel]);

    for (const m of [...discovered, ...GEMINI_MODEL_OPTIONS]) {
      if (m && m.id && !seen.has(m.id)) {
        seen.add(m.id);
        mergedPool.push(m);
      }
    }

    const sortedCandidates = [...mergedPool].sort((a, b) => {
      const diff = rankModelForFallback(a.id) - rankModelForFallback(b.id);
      return diff !== 0 ? diff : a.id.localeCompare(b.id);
    });

    const triedErrors: string[] = [`${requestedModel}: ${primary.message}`];
    // Thử tuần tự tối đa 6 model dự phòng khả dụng nhất
    for (const cand of sortedCandidates.slice(0, 6)) {
      const retry = await postGenerateContent(apiKey, cand.id, options);
      if (retry.ok) {
        return {
          text: retry.text,
          modelUsed: cand.id,
          fallbackFrom: requestedModel,
          discoveredModels: discovered.length > 0 ? discovered : undefined,
        };
      }
      if (retry.status === 401 || retry.status === 403) {
        throw new Error(`API Key không hợp lệ hoặc chưa được cấp quyền (${retry.message}).`);
      }
      triedErrors.push(`${cand.id}: ${retry.message}`);
    }

    throw new Error(
      `Model "${requestedModel}" đang quá tải hoặc chưa khả dụng và đã tự động thử ${Math.min(6, sortedCandidates.length)} model dự phòng nhưng chưa thành công (${triedErrors[triedErrors.length - 1]}). Hãy thử lại sau vài giây.`,
    );
  }

  throw new Error(primary.message);
}

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced && fenced[1]) {
    return fenced[1].trim();
  }
  const firstObj = trimmed.indexOf('{');
  const firstArr = trimmed.indexOf('[');
  const startCandidates = [firstObj, firstArr].filter((i) => i !== -1);
  if (startCandidates.length === 0) return trimmed;
  const start = Math.min(...startCandidates);
  const isArr = trimmed[start] === '[';
  const end = trimmed.lastIndexOf(isArr ? ']' : '}');
  return end > start ? trimmed.slice(start, end + 1) : trimmed;
}

const TUTOR_SYSTEM_PROMPT = `Bạn là "Gia sư AI Vật lí THPT" tận tâm, chính xác, am hiểu sâu chương trình Vật lí lớp 10, 11, 12 theo GDPT 2018 (Việt Nam).
Quy tắc trình bày bắt buộc:
1. Trả lời bằng tiếng Việt tự nhiên, súc tích, dễ hiểu, có cấu trúc từng bước rõ ràng.
2. MỌI công thức Toán - Vật lí bắt buộc đặt trong dấu đô la chuẩn KaTeX: công thức trong dòng dùng $...$ (ví dụ: $v = v_0 + at$, $T = 2\\pi\\sqrt{\\frac{\\ell}{g}}$), công thức tách dòng dùng $$...$$.
3. Không đặt ký tự mũ/ký hiệu toán học bên trong \\text{...} (ví dụ: viết $25^\\circ\\text{C}$, KHÔNG viết $\\text{25^\\circ C}$).
4. Luôn nêu rõ đơn vị chuẩn SI khi thay số tính toán và cảnh báo lỗi sai phổ biến của học sinh nếu có.`;

export const geminiAiService = {
  fetchAvailableModels: fetchAvailableGeminiModels,

  async testConnection(
    config: GeminiConfig,
  ): Promise<
    | {
        ok: true;
        reply: string;
        modelUsed: string;
        fallbackFrom?: string;
        availableModels: GeminiModelOption[];
      }
    | { ok: false; error: string }
  > {
    const listRes = await fetchAvailableGeminiModels(config.apiKey);
    if (!listRes.ok) {
      return { ok: false, error: listRes.error };
    }

    const requestedModel = config.model.trim() || DEFAULT_GEMINI_MODEL;
    const isRequestedAvailable = listRes.models.some((m) => m.id === requestedModel);
    const targetModel = isRequestedAvailable
      ? requestedModel
      : pickPreferredFallbackModel(listRes.models) || requestedModel;

    try {
      const res = await callGeminiApiWithFallback({
        config: { ...config, model: targetModel },
        contents: [
          {
            role: 'user',
            parts: [{ text: 'Trả lời ngắn 1 câu: Xin chào! Kết nối Gemini thành công.' }],
          },
        ],
        temperature: 0.1,
      });

      const fallbackFrom =
        res.modelUsed !== requestedModel ? requestedModel : res.fallbackFrom;

      return {
        ok: true,
        reply: res.text,
        modelUsed: res.modelUsed,
        fallbackFrom,
        availableModels: listRes.models,
      };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Lỗi kết nối Gemini.' };
    }
  },

  async chatTutor(
    config: GeminiConfig,
    history: AiChatMessage[],
    newUserMessage: string,
    roleLabel: string,
  ): Promise<{ text: string; modelUsed: string; fallbackFrom?: string }> {
    const recent = history.slice(-10).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    const res = await callGeminiApiWithFallback({
      config,
      systemInstruction: `${TUTOR_SYSTEM_PROMPT}\nNgười đang trò chuyện với bạn là: ${roleLabel}.`,
      contents: [...recent, { role: 'user', parts: [{ text: newUserMessage }] }],
      temperature: 0.45,
    });

    return {
      text: res.text,
      modelUsed: res.modelUsed,
      fallbackFrom: res.fallbackFrom,
    };
  },

  buildExplainPrompt(req: AiExplainRequest): string {
    const { question, userAnswerText, correctAnswerText } = req;
    const typeName =
      question.type === 'single_choice'
        ? 'Trắc nghiệm 4 lựa chọn'
        : question.type === 'true_false'
          ? 'Trắc nghiệm Đúng/Sai 4 ý'
          : question.type === 'short_answer'
            ? 'Trả lời ngắn'
            : 'Tự luận';

    let optionsBlock = '';
    if (question.type === 'single_choice') {
      const letters = ['A', 'B', 'C', 'D'];
      optionsBlock =
        '\nCác lựa chọn:\n' +
        question.options.map((opt, idx) => `${letters[idx]}. ${opt}`).join('\n');
    } else if (question.type === 'true_false') {
      optionsBlock =
        '\nCác mệnh đề:\n' +
        question.statements.map((s) => `${s.id}) ${s.text}`).join('\n');
    }

    return [
      `Hãy giải thích chi tiết câu hỏi Vật lí THPT (${typeName}) sau đây:`,
      `Đề bài: ${question.prompt}${optionsBlock}`,
      userAnswerText ? `Đáp án học sinh đã chọn/làm: ${userAnswerText}` : '',
      `Đáp án đúng: ${correctAnswerText}`,
      '',
      'Vui lòng trình bày ngắn gọn, rõ ràng theo 3 phần:',
      '1) Phân tích lỗi sai / chỗ dễ nhầm lẫn (dựa trên đáp án học sinh nếu có).',
      '2) Kiến thức & công thức áp dụng (viết bằng LaTeX $...$).',
      '3) Các bước giải chi tiết ra đáp số chuẩn kèm đơn vị SI.',
    ]
      .filter(Boolean)
      .join('\n');
  },

  async generateQuestions(
    config: GeminiConfig,
    params: {
      topic: string;
      grade: Grade;
      count: number;
      difficulty: string;
      types: QuestionType[];
    },
  ): Promise<{ questions: Question[]; modelUsed: string; fallbackFrom?: string }> {
    const safeCount = Math.max(1, Math.min(10, Math.round(params.count)));
    const allowedTypes =
      params.types.length > 0 ? params.types : (['single_choice'] as QuestionType[]);

    const prompt = `Bạn là giáo viên Vật lí THPT xuất sắc biên soạn đề thi theo chương trình GDPT 2018 (Việt Nam).
Hãy tạo chính xác ${safeCount} câu hỏi Vật lí lớp ${params.grade} về chủ đề: "${params.topic}".
Mức độ yêu cầu: ${params.difficulty}.
Các dạng câu hỏi được phép sử dụng (phân bổ hợp lý theo danh sách này): ${allowedTypes.join(', ')}.

YÊU CẦU KỸ THUẬT BẮT BUỘC:
- Trả về DUY NHẤT một JSON Object có cấu trúc: { "questions": [ ... ] }
- Mọi công thức Toán - Vật lí dùng chuẩn KaTeX trong $...$ (nhớ escape dấu gạch chéo ngược \\\\ trong chuỗi JSON).
- Mỗi câu hỏi PHẢI có thêm 2 trường gắn thẻ ma trận:
  + "topic": tên chuyên đề chuẩn (ví dụ: "${params.topic}")
  + "cognitiveLevel": một trong 4 giá trị "nhan-biet" | "thong-hieu" | "van-dung" | "van-dung-cao"
- Kiểm tra thật kỹ tính chính xác của các phép tính vật lí và đáp án trước khi trả về.

Cấu trúc từng loại câu hỏi trong mảng "questions":
1) "single_choice":
{
  "type": "single_choice",
  "prompt": "...",
  "options": ["...", "...", "...", "..."],
  "correctIndex": 0,
  "explanation": "Lời giải chi tiết từng bước..."
}
2) "true_false":
{
  "type": "true_false",
  "prompt": "...",
  "statements": [
    { "id": "a", "text": "...", "isTrue": true },
    { "id": "b", "text": "...", "isTrue": false },
    { "id": "c", "text": "...", "isTrue": true },
    { "id": "d", "text": "...", "isTrue": false }
  ],
  "explanation": "Giải thích rõ từng ý a, b, c, d..."
}
3) "short_answer":
{
  "type": "short_answer",
  "prompt": "...",
  "correctValue": 2.5,
  "tolerance": 0.05,
  "unit": "m/s",
  "explanation": "Lời giải chi tiết..."
}
4) "essay":
{
  "type": "essay",
  "prompt": "...",
  "maxPoints": 2,
  "sampleAnswer": "Đáp án mẫu ngắn gọn...",
  "explanation": "Biểu điểm chấm chi tiết từng ý..."
}`;

    const apiRes = await callGeminiApiWithFallback({
      config,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      responseMimeType: 'application/json',
      temperature: 0.4,
    });

    let parsed: { questions?: unknown[] } | unknown[];
    try {
      parsed = JSON.parse(extractJsonString(apiRes.text));
    } catch {
      throw new Error('AI trả về định dạng JSON chưa hợp lệ. Hãy bấm tạo lại lần nữa.');
    }

    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.questions)
        ? parsed.questions
        : [];

    const sanitized: Question[] = [];
    const stamp = Date.now();

    list.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const item = rawItem as Record<string, unknown>;
      const promptText = typeof item.prompt === 'string' ? item.prompt.trim() : '';
      if (!promptText) return;
      const explanation =
        typeof item.explanation === 'string' && item.explanation.trim()
          ? item.explanation.trim()
          : 'Chưa có lời giải chi tiết.';
      const id = `ai_${stamp}_${idx}_${Math.random().toString(36).slice(2, 5)}`;
      const qTopic = normalizePhysicsTopic(
        typeof item.topic === 'string' ? item.topic : params.topic,
        params.grade,
        promptText,
      );
      const qLevel: CognitiveLevel =
        parseCognitiveLevelText(
          typeof item.cognitiveLevel === 'string' ? item.cognitiveLevel : params.difficulty,
        ) ?? 'thong-hieu';

      if (item.type === 'single_choice' && Array.isArray(item.options) && item.options.length >= 4) {
        const opts = item.options.slice(0, 4).map((o) => String(o)) as [
          string,
          string,
          string,
          string,
        ];
        const ci =
          typeof item.correctIndex === 'number' &&
          item.correctIndex >= 0 &&
          item.correctIndex <= 3
            ? Math.floor(item.correctIndex)
            : 0;
        sanitized.push({
          id,
          type: 'single_choice',
          prompt: promptText,
          options: opts,
          correctIndex: ci,
          explanation,
          grade: params.grade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      } else if (
        item.type === 'true_false' &&
        Array.isArray(item.statements) &&
        item.statements.length >= 4
      ) {
        const ids: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
        const rawStatements = item.statements;
        const statements = ids.map((sid, i) => {
          const st = rawStatements[i] as Record<string, unknown>;
          return {
            id: sid,
            text: typeof st?.text === 'string' ? st.text.trim() : `Mệnh đề ${sid}`,
            isTrue: Boolean(st?.isTrue),
          };
        }) as [
          TrueFalseStatement,
          TrueFalseStatement,
          TrueFalseStatement,
          TrueFalseStatement,
        ];
        sanitized.push({
          id,
          type: 'true_false',
          prompt: promptText,
          statements,
          explanation,
          grade: params.grade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      } else if (item.type === 'short_answer' && typeof item.correctValue === 'number') {
        sanitized.push({
          id,
          type: 'short_answer',
          prompt: promptText,
          correctValue: item.correctValue,
          tolerance:
            typeof item.tolerance === 'number' && item.tolerance >= 0 ? item.tolerance : 0.05,
          unit:
            typeof item.unit === 'string' && item.unit.trim() ? item.unit.trim() : undefined,
          explanation,
          grade: params.grade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      } else if (item.type === 'essay') {
        const maxPts =
          typeof item.maxPoints === 'number' && item.maxPoints > 0 ? item.maxPoints : 2;
        const sample =
          typeof item.sampleAnswer === 'string' && item.sampleAnswer.trim()
            ? item.sampleAnswer.trim()
            : explanation;
        sanitized.push({
          id,
          type: 'essay',
          prompt: promptText,
          maxPoints: maxPts,
          sampleAnswer: sample,
          explanation,
          grade: params.grade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      }
    });

    if (sanitized.length === 0) {
      throw new Error('AI không tạo được câu hỏi hợp lệ. Hãy thử lại với mô tả chủ đề rõ hơn.');
    }

    return {
      questions: sanitized,
      modelUsed: apiRes.modelUsed,
      fallbackFrom: apiRes.fallbackFrom,
    };
  },

  /**
   * Sinh đề thi Vật lí THPT tự động theo bảng Ma trận (Chuyên đề × Mức độ nhận thức × Dạng câu hỏi)
   */
  async generateMatrixExam(
    config: GeminiConfig,
    slots: MatrixSlotRequest[],
  ): Promise<{ questions: Question[]; modelUsed: string; fallbackFrom?: string }> {
    const safeSlots = slots.filter((s) => s.count > 0);
    const totalCount = safeSlots.reduce((sum, s) => sum + s.count, 0);
    if (totalCount === 0) {
      throw new Error('Ma trận chưa có câu hỏi nào để sinh.');
    }

    const typeLabels: Record<QuestionType, string> = {
      single_choice: 'single_choice (Trắc nghiệm 4 lựa chọn)',
      true_false: 'true_false (Đúng/Sai 4 ý a,b,c,d)',
      short_answer: 'short_answer (Trả lời ngắn có đáp số & sai số)',
      essay: 'essay (Tự luận có biểu điểm)',
    };

    const matrixLines = safeSlots
      .map(
        (s, idx) =>
          `${idx + 1}. ${s.count} câu | Lớp ${s.grade} | Chuyên đề: "${s.topic}" | Mức độ: "${s.cognitiveLevel}" (${COGNITIVE_LEVEL_MAP[s.cognitiveLevel].label}) | Dạng: ${typeLabels[s.type]}`,
      )
      .join('\n');

    const prompt = `Bạn là chuyên gia ra đề thi Tốt nghiệp THPT môn Vật lí theo chương trình GDPT 2018 (Việt Nam).
Hãy biên soạn chính xác ${totalCount} câu hỏi Vật lí mới hoàn toàn theo BẢNG MA TRẬN sau đây:
${matrixLines}

YÊU CẦU KỸ THUẬT BẮT BUỘC:
- Trả về DUY NHẤT một JSON Object có cấu trúc: { "questions": [ ... ] }
- Số lượng, chuyên đề ("topic"), khối lớp ("grade": 10|11|12), mức độ ("cognitiveLevel": "nhan-biet"|"thong-hieu"|"van-dung"|"van-dung-cao") và dạng câu ("type") phải KHỚP ĐÚNG bảng ma trận trên.
- Mọi công thức Toán - Vật lí viết bằng LaTeX chuẩn KaTeX đặt trong $...$ (nhớ escape \\\\ trong JSON).
- Các phép tính số học, đổi đơn vị SI và đáp án phải CHÍNH XÁC TUYỆT ĐỐI.

Cấu trúc từng dạng trong mảng "questions":
- "single_choice": { "type": "single_choice", "grade": 12, "topic": "...", "cognitiveLevel": "nhan-biet", "prompt": "...", "options": ["...", "...", "...", "..."], "correctIndex": 0, "explanation": "..." }
- "true_false": { "type": "true_false", "grade": 12, "topic": "...", "cognitiveLevel": "thong-hieu", "prompt": "...", "statements": [{"id":"a","text":"...","isTrue":true},{"id":"b","text":"...","isTrue":false},{"id":"c","text":"...","isTrue":true},{"id":"d","text":"...","isTrue":false}], "explanation": "..." }
- "short_answer": { "type": "short_answer", "grade": 12, "topic": "...", "cognitiveLevel": "van-dung", "prompt": "...", "correctValue": 2.5, "tolerance": 0.05, "unit": "m/s", "explanation": "..." }
- "essay": { "type": "essay", "grade": 12, "topic": "...", "cognitiveLevel": "van-dung-cao", "prompt": "...", "maxPoints": 2, "sampleAnswer": "...", "explanation": "..." }`;

    const apiRes = await callGeminiApiWithFallback({
      config,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      responseMimeType: 'application/json',
      temperature: 0.4,
    });

    let parsed: { questions?: unknown[] } | unknown[];
    try {
      parsed = JSON.parse(extractJsonString(apiRes.text));
    } catch {
      throw new Error('Gemini AI trả về JSON chưa hợp lệ khi sinh đề theo ma trận. Hãy thử bấm sinh lại.');
    }

    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.questions)
        ? parsed.questions
        : [];

    const sanitized: Question[] = [];
    const stamp = Date.now();
    const fallbackSlot = safeSlots[0];

    list.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const item = rawItem as Record<string, unknown>;
      const promptText = typeof item.prompt === 'string' ? item.prompt.trim() : '';
      if (!promptText) return;
      const explanation =
        typeof item.explanation === 'string' && item.explanation.trim()
          ? item.explanation.trim()
          : 'Chưa có lời giải chi tiết.';
      const rawGrade = Number(item.grade);
      const qGrade: Grade =
        rawGrade === 10 || rawGrade === 11 || rawGrade === 12
          ? rawGrade
          : (fallbackSlot?.grade ?? 12);
      const qTopic = normalizePhysicsTopic(
        typeof item.topic === 'string' ? item.topic : fallbackSlot?.topic,
        qGrade,
        promptText,
      );
      const qLevel: CognitiveLevel =
        parseCognitiveLevelText(typeof item.cognitiveLevel === 'string' ? item.cognitiveLevel : '') ??
        fallbackSlot?.cognitiveLevel ??
        'thong-hieu';
      const id = `aimtx_${stamp}_${idx}_${Math.random().toString(36).slice(2, 5)}`;

      if (item.type === 'single_choice' && Array.isArray(item.options) && item.options.length >= 4) {
        const opts = item.options.slice(0, 4).map((o) => String(o)) as [
          string,
          string,
          string,
          string,
        ];
        const ci =
          typeof item.correctIndex === 'number' && item.correctIndex >= 0 && item.correctIndex <= 3
            ? Math.floor(item.correctIndex)
            : 0;
        sanitized.push({
          id,
          type: 'single_choice',
          prompt: promptText,
          options: opts,
          correctIndex: ci,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      } else if (
        item.type === 'true_false' &&
        Array.isArray(item.statements) &&
        item.statements.length >= 4
      ) {
        const ids: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
        const rawStatements = item.statements;
        const statements = ids.map((sid, i) => {
          const st = rawStatements[i] as Record<string, unknown>;
          return {
            id: sid,
            text: typeof st?.text === 'string' ? st.text.trim() : `Mệnh đề ${sid}`,
            isTrue: Boolean(st?.isTrue),
          };
        }) as [
          TrueFalseStatement,
          TrueFalseStatement,
          TrueFalseStatement,
          TrueFalseStatement,
        ];
        sanitized.push({
          id,
          type: 'true_false',
          prompt: promptText,
          statements,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      } else if (item.type === 'short_answer' && typeof item.correctValue === 'number') {
        sanitized.push({
          id,
          type: 'short_answer',
          prompt: promptText,
          correctValue: item.correctValue,
          tolerance:
            typeof item.tolerance === 'number' && item.tolerance >= 0 ? item.tolerance : 0.05,
          unit:
            typeof item.unit === 'string' && item.unit.trim() ? item.unit.trim() : undefined,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      } else if (item.type === 'essay') {
        const maxPts =
          typeof item.maxPoints === 'number' && item.maxPoints > 0 ? item.maxPoints : 2;
        const sample =
          typeof item.sampleAnswer === 'string' && item.sampleAnswer.trim()
            ? item.sampleAnswer.trim()
            : explanation;
        sanitized.push({
          id,
          type: 'essay',
          prompt: promptText,
          maxPoints: maxPts,
          sampleAnswer: sample,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
        });
      }
    });

    if (sanitized.length === 0) {
      throw new Error('Gemini AI chưa trả về được câu hỏi hợp lệ theo ma trận. Hãy thử lại.');
    }

    return {
      questions: sanitized,
      modelUsed: apiRes.modelUsed,
      fallbackFrom: apiRes.fallbackFrom,
    };
  },

  async suggestGrading(
    config: GeminiConfig,
    params: {
      attempt: ExamAttempt;
      essayItems: Array<{
        questionId: string;
        maxPoints: number;
        question?: EssayQuestion;
        studentAnswer: string;
      }>;
    },
  ): Promise<{
    essaySuggestions: Array<{
      questionId: string;
      suggestedScore: number;
      note: string;
      transcribedLatex?: string;
      mistakeHighlight?: string;
    }>;
    overallComment: string;
    modelUsed: string;
    fallbackFrom?: string;
  }> {
    const { attempt, essayItems } = params;

    const parts: GeminiApiPart[] = [];
    const essayPayload = essayItems.map((e, i) => {
      const parsedAns = parseEssayAnswerPayload(e.studentAnswer);
      return {
        index: i + 1,
        questionId: e.questionId,
        maxPoints: e.maxPoints,
        prompt: e.question?.prompt || '(Không rõ đề bài)',
        sampleAnswer: e.question?.sampleAnswer || e.question?.explanation || '',
        studentText: parsedAns.text.trim() || (parsedAns.imageDataUrl ? '(Xem ảnh vở viết tay đính kèm)' : '(Học sinh bỏ trống)'),
        hasHandwrittenPhoto: Boolean(parsedAns.imageDataUrl),
      };
    });

    const prompt = `Bạn là trợ lý chấm bài Vật lí THPT đa phương thức (Gemini Vision) hỗ trợ Giáo viên đánh giá công tâm, chính xác.
Thông tin bài làm:
- Học sinh: ${attempt.studentName} (Lớp ${attempt.studentClass})
- Đề thi: ${attempt.examTitle}
- Kết quả phần chấm tự động: ${attempt.objectiveScore.toFixed(2)} đ (Đúng trọn: ${attempt.fullyCorrectCount}, Đúng 1 phần: ${attempt.partialCount}, Sai: ${attempt.wrongCount})
- Danh sách câu Tự luận cần gợi ý chấm:
${JSON.stringify(essayPayload, null, 2)}

Nếu câu nào có đính kèm ảnh chụp vở viết tay bên dưới:
1. Đọc kỹ chữ viết tay trên ảnh, phiên âm lại toàn bộ các bước giải sang chuẩn LaTeX ($...$) vào trường "transcribedLatex".
2. Đối chiếu chặt chẽ với biểu điểm/đáp án mẫu, đề xuất điểm từng ý (tổng nằm trong [0, maxPoints]).
3. Chỉ rõ dòng/bước học sinh biến đổi sai (nếu có) vào trường "mistakeHighlight".

Trả về DUY NHẤT một JSON Object:
{
  "essaySuggestions": [
    {
      "questionId": "<đúng questionId>",
      "suggestedScore": 2.25,
      "transcribedLatex": "Các bước giải đọc được từ ảnh viết tay (để rỗng nếu không có ảnh)",
      "mistakeHighlight": "Chỉ rõ dòng biến đổi sai cụ thể (hoặc 'Không phát hiện lỗi sai biến đổi')",
      "note": "Nhận xét ngắn gọn điểm từng ý & chỗ trừ điểm"
    }
  ],
  "overallComment": "Nhận xét tổng quát (2-4 câu) bằng tiếng Việt ấm áp, mang tính xây dựng để giáo viên gửi cho học sinh."
}`;

    parts.push({ text: prompt });

    essayItems.forEach((e, i) => {
      const parsedAns = parseEssayAnswerPayload(e.studentAnswer);
      if (parsedAns.imageDataUrl) {
        const inline = dataUrlToInlineData(parsedAns.imageDataUrl);
        if (inline) {
          parts.push({ text: `[Ảnh bài giải viết tay của học sinh cho Câu tự luận #${i + 1} (questionId: ${e.questionId})]` });
          parts.push({ inline_data: inline });
        }
      }
    });

    const apiRes = await callGeminiApiWithFallback({
      config,
      contents: [{ role: 'user', parts }],
      responseMimeType: 'application/json',
      temperature: 0.25,
    });

    let parsed: {
      essaySuggestions?: Array<{
        questionId?: string;
        suggestedScore?: number;
        note?: string;
        transcribedLatex?: string;
        mistakeHighlight?: string;
      }>;
      overallComment?: string;
    };
    try {
      parsed = JSON.parse(extractJsonString(apiRes.text));
    } catch {
      throw new Error('AI trả về định dạng gợi ý chấm chưa đúng JSON. Hãy thử bấm lại.');
    }

    const essaySuggestions = essayItems.map((item) => {
      const match = parsed.essaySuggestions?.find((s) => s.questionId === item.questionId);
      const rawScore = typeof match?.suggestedScore === 'number' ? match.suggestedScore : 0;
      const clamped = Math.max(0, Math.min(item.maxPoints, Math.round(rawScore * 100) / 100));
      return {
        questionId: item.questionId,
        suggestedScore: clamped,
        note: typeof match?.note === 'string' ? match.note.trim() : '',
        transcribedLatex:
          typeof match?.transcribedLatex === 'string' && match.transcribedLatex.trim()
            ? match.transcribedLatex.trim()
            : undefined,
        mistakeHighlight:
          typeof match?.mistakeHighlight === 'string' && match.mistakeHighlight.trim()
            ? match.mistakeHighlight.trim()
            : undefined,
      };
    });

    const overallComment =
      typeof parsed.overallComment === 'string' && parsed.overallComment.trim()
        ? parsed.overallComment.trim()
        : 'Em đã hoàn thành bài làm. Hãy xem lại các câu sai và ôn tập thêm phần lý thuyết trọng tâm.';

    return {
      essaySuggestions,
      overallComment,
      modelUsed: apiRes.modelUsed,
      fallbackFrom: apiRes.fallbackFrom,
    };
  },

  /**
   * Tự động chấm Tự luận từng bước bằng Gemini AI / Gemini Vision ngay khi học sinh nộp bài:
   * Đọc cả bài gõ LaTeX lẫn ảnh chụp vở viết tay, phiên âm LaTeX, đối chiếu biểu điểm và chỉ rõ bước biến đổi sai.
   */
  async autoJudgeEssays(
    config: GeminiConfig,
    params: {
      attempt: ExamAttempt;
      exam: Exam;
    },
  ): Promise<{
    essayJudgments: Array<{
      questionId: string;
      score: number;
      feedback: string;
      criteria: EssayRubricBreakdown;
    }>;
    overallComment: string;
    modelUsed: string;
    fallbackFrom?: string;
  }> {
    const { attempt, exam } = params;
    const answeredEssays = attempt.results
      .filter((r) => r.questionType === 'essay' && r.isAnswered)
      .map((r, i) => {
        const qObj = exam.questions.find((q) => q.id === r.questionId) as
          | EssayQuestion
          | undefined;
        const parsedAns = parseEssayAnswerPayload(r.userAnswer);
        return {
          index: i + 1,
          questionId: r.questionId,
          maxPoints: r.maxPoints,
          prompt: qObj?.prompt || '',
          rubricAndSampleAnswer: [qObj?.sampleAnswer, qObj?.explanation].filter(Boolean).join('\n'),
          studentAnswer: parsedAns.text.trim() || (parsedAns.imageDataUrl ? '(Học sinh nộp ảnh chụp bài giải viết tay đính kèm)' : ''),
          imageDataUrl: parsedAns.imageDataUrl,
        };
      });

    if (answeredEssays.length === 0) {
      return {
        essayJudgments: [],
        overallComment: 'Học sinh bỏ trống phần tự luận.',
        modelUsed: config.model || DEFAULT_GEMINI_MODEL,
      };
    }

    const promptPayload = answeredEssays.map(({ imageDataUrl, ...rest }) => ({
      ...rest,
      hasHandwrittenPhoto: Boolean(imageDataUrl),
    }));

    const prompt = `Bạn là hệ thống Judge AI đa phương thức (Gemini Vision) chấm Tự luận môn Vật lí THPT cực kỳ chính xác và công tâm.
Dữ liệu cần chấm:
- Học sinh: ${attempt.studentName} (Lớp ${attempt.studentClass})
- Đề thi: ${attempt.examTitle}
- Điểm phần tự động (MCQ/Đúng-Sai/TLN): ${attempt.objectiveScore.toFixed(2)} đ
- Danh sách câu Tự luận đã làm:
${JSON.stringify(promptPayload, null, 2)}

Với câu có ảnh chụp vở viết tay đính kèm bên dưới, hãy đọc chữ viết tay từ ảnh, phiên âm lại từng bước sang LaTeX ($...$) vào "transcribedLatex", đối chiếu biểu điểm và chỉ rõ dòng/bước học sinh biến đổi sai vào "mistakeHighlight".

Trả về DUY NHẤT JSON Object:
{
  "essayJudgments": [
    {
      "questionId": "<đúng questionId>",
      "score": 2.25,
      "criteria": {
        "formula": "Đạt / Thiếu / Sai — nhận xét ngắn về công thức vật lí",
        "substitution": "Đạt / Thiếu / Sai — nhận xét về đổi đơn vị SI và thay số",
        "result": "Đạt / Sai — nhận xét kết quả cuối cùng",
        "units": "Đạt / Thiếu — nhận xét đơn vị đo và trình bày",
        "transcribedLatex": "Phiên âm LaTeX các bước giải từ ảnh viết tay (để rỗng nếu học sinh chỉ gõ chữ)",
        "mistakeHighlight": "Chỉ rõ dòng biến đổi sai cụ thể (nếu có)"
      },
      "feedback": "Phân tích ngắn gọn từng ý, đề xuất điểm từng ý và chỉ rõ lỗi sai (nếu có) bằng tiếng Việt, công thức đặt trong $...$."
    }
  ],
  "overallComment": "Nhận xét tổng quát (2-3 câu) về bài làm để học sinh rút kinh nghiệm."
}
YÊU CẦU: score BẮT BUỘC nằm trong [0, maxPoints] tương ứng của từng câu, làm tròn đến 2 chữ số thập phân.`;

    const parts: GeminiApiPart[] = [{ text: prompt }];
    answeredEssays.forEach((item) => {
      if (item.imageDataUrl) {
        const inline = dataUrlToInlineData(item.imageDataUrl);
        if (inline) {
          parts.push({ text: `[Ảnh bài giải viết tay của học sinh cho Câu #${item.index} (questionId: ${item.questionId})]` });
          parts.push({ inline_data: inline });
        }
      }
    });

    const apiRes = await callGeminiApiWithFallback({
      config,
      contents: [{ role: 'user', parts }],
      responseMimeType: 'application/json',
      temperature: 0.2,
    });

    let parsed: {
      essayJudgments?: Array<{
        questionId?: string;
        score?: number;
        feedback?: string;
        criteria?: Partial<EssayRubricBreakdown>;
      }>;
      overallComment?: string;
    };
    try {
      parsed = JSON.parse(extractJsonString(apiRes.text));
    } catch {
      throw new Error('Judge AI trả về định dạng JSON chưa hợp lệ khi chấm tự luận.');
    }

    const essayJudgments = answeredEssays.map((item) => {
      const match = parsed.essayJudgments?.find((j) => j.questionId === item.questionId);
      const rawScore = typeof match?.score === 'number' ? match.score : 0;
      const clamped = Math.max(0, Math.min(item.maxPoints, Math.round(rawScore * 100) / 100));
      return {
        questionId: item.questionId,
        score: clamped,
        feedback:
          typeof match?.feedback === 'string' && match.feedback.trim()
            ? match.feedback.trim()
            : 'Đã chấm theo biểu điểm chuẩn.',
        criteria: {
          formula: match?.criteria?.formula || 'Đã kiểm tra',
          substitution: match?.criteria?.substitution || 'Đã kiểm tra',
          result: match?.criteria?.result || 'Đã kiểm tra',
          units: match?.criteria?.units || 'Đã kiểm tra',
          transcribedLatex:
            typeof match?.criteria?.transcribedLatex === 'string' &&
            match.criteria.transcribedLatex.trim()
              ? match.criteria.transcribedLatex.trim()
              : undefined,
          mistakeHighlight:
            typeof match?.criteria?.mistakeHighlight === 'string' &&
            match.criteria.mistakeHighlight.trim()
              ? match.criteria.mistakeHighlight.trim()
              : undefined,
        },
      };
    });

    return {
      essayJudgments,
      overallComment:
        typeof parsed.overallComment === 'string' && parsed.overallComment.trim()
          ? parsed.overallComment.trim()
          : 'Hệ thống Judge AI đã chấm sơ bộ phần tự luận. Giáo viên sẽ xem xét và chốt điểm chính thức.',
      modelUsed: apiRes.modelUsed,
      fallbackFrom: apiRes.fallbackFrom,
    };
  },

  /**
   * Smart Exam Digitizer (Gemini Vision):
   * Quét nhiều ảnh đề thi hoặc trang PDF đã render sang ảnh -> trích xuất đầy đủ 4 dạng câu hỏi,
   * chuyển toàn bộ công thức sang LaTeX ($...$), gợi ý chuyên đề/mức độ/đáp án và lời giải.
   */
  async digitizeExamImages(
    config: GeminiConfig,
    params: {
      pages: Array<{ label: string; dataUrl: string }>;
      defaultGrade: Grade;
    },
  ): Promise<{ questions: Question[]; modelUsed: string; fallbackFrom?: string }> {
    const { pages, defaultGrade } = params;
    if (pages.length === 0) {
      throw new Error('Vui lòng tải lên ít nhất 1 ảnh hoặc trang PDF đề thi.');
    }

    const prompt = `Bạn là chuyên gia số hóa đề thi Vật lí THPT (Smart Exam Digitizer) dùng Gemini Vision.
Hãy đọc toàn bộ ${pages.length} trang ảnh đề thi đính kèm bên dưới và trích xuất CHÍNH XÁC từng câu hỏi sang JSON chuẩn.

YÊU CẦU BẮT BUỘC:
1. Nhận diện đúng 4 dạng câu hỏi:
   - "single_choice": Trắc nghiệm 4 phương án A, B, C, D.
   - "true_false": Câu hỏi Đúng/Sai gồm 4 mệnh đề a, b, c, d.
   - "short_answer": Trả lời ngắn điền số (trích xuất correctValue là số thực, tolerance mặc định 0.05, unit nếu có).
   - "essay": Tự luận (maxPoints mặc định 2, sampleAnswer là lời giải gợi ý).
2. CHUYỂN TOÀN BỘ công thức Toán – Vật lí, phân số, căn thức, ký hiệu Hy Lạp, vectơ sang chuẩn LaTeX đặt trong $...$ (nhớ escape dấu gạch chéo ngược thành \\\\ trong JSON). Tuyệt đối không đặt chữ tiếng Việt có dấu trực tiếp trong math mode (dùng \\text{...}).
3. Với mỗi câu hỏi, tự động giải nhanh để xác định ĐÁP ÁN ĐÚNG, viết lời giải ngắn gọn ("explanation"), phân loại "grade" (10|11|12, mặc định ${defaultGrade}), "topic" (chuyên đề Vật lí tiếng Việt), "cognitiveLevel" ("nhan-biet"|"thong-hieu"|"van-dung"|"van-dung-cao") và "tags" (mảng từ khóa ngắn).
4. Trả về DUY NHẤT JSON Object có cấu trúc:
{
  "questions": [
    {
      "type": "single_choice",
      "grade": ${defaultGrade},
      "topic": "Vật lí nhiệt",
      "cognitiveLevel": "thong-hieu",
      "tags": ["nhiệt dung riêng", "trắc nghiệm"],
      "prompt": "Nội dung câu hỏi với $...$",
      "options": ["Phương án A", "Phương án B", "Phương án C", "Phương án D"],
      "correctIndex": 0,
      "explanation": "Lời giải chi tiết..."
    }
  ]
}`;

    const parts: GeminiApiPart[] = [{ text: prompt }];
    pages.forEach((p, idx) => {
      const inline = dataUrlToInlineData(p.dataUrl);
      if (inline) {
        parts.push({ text: `[Trang ${idx + 1}: ${p.label}]` });
        parts.push({ inline_data: inline });
      }
    });

    const apiRes = await callGeminiApiWithFallback({
      config,
      contents: [{ role: 'user', parts }],
      responseMimeType: 'application/json',
      temperature: 0.2,
    });

    let parsed: { questions?: unknown[] } | unknown[];
    try {
      parsed = JSON.parse(extractJsonString(apiRes.text));
    } catch {
      throw new Error('Gemini Vision trả về JSON chưa hợp lệ. Hãy thử quét ít trang hơn hoặc ảnh rõ nét hơn.');
    }

    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.questions)
        ? parsed.questions
        : [];

    const sanitized: Question[] = [];
    const stamp = Date.now();

    list.forEach((rawItem, idx) => {
      if (!rawItem || typeof rawItem !== 'object') return;
      const item = rawItem as Record<string, unknown>;
      const promptText = typeof item.prompt === 'string' ? item.prompt.trim() : '';
      if (!promptText) return;

      const explanation =
        typeof item.explanation === 'string' && item.explanation.trim()
          ? item.explanation.trim()
          : 'Chưa có lời giải chi tiết.';
      const rawGrade = Number(item.grade);
      const qGrade: Grade =
        rawGrade === 10 || rawGrade === 11 || rawGrade === 12 ? rawGrade : defaultGrade;
      const qTopic = normalizePhysicsTopic(
        typeof item.topic === 'string' ? item.topic : undefined,
        qGrade,
        promptText,
      );
      const qLevel: CognitiveLevel =
        parseCognitiveLevelText(typeof item.cognitiveLevel === 'string' ? item.cognitiveLevel : '') ??
        'thong-hieu';
      const qTags = Array.isArray(item.tags)
        ? item.tags.map((t) => String(t).trim()).filter(Boolean)
        : undefined;
      const id = `vision_${stamp}_${idx}_${Math.random().toString(36).slice(2, 5)}`;

      if (item.type === 'single_choice' && Array.isArray(item.options) && item.options.length >= 4) {
        const opts = item.options.slice(0, 4).map((o) => String(o)) as [
          string,
          string,
          string,
          string,
        ];
        const ci =
          typeof item.correctIndex === 'number' && item.correctIndex >= 0 && item.correctIndex <= 3
            ? Math.floor(item.correctIndex)
            : 0;
        sanitized.push({
          id,
          type: 'single_choice',
          prompt: promptText,
          options: opts,
          correctIndex: ci,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
          tags: qTags,
        });
      } else if (
        item.type === 'true_false' &&
        Array.isArray(item.statements) &&
        item.statements.length >= 4
      ) {
        const ids: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
        const rawStatements = item.statements;
        const statements = ids.map((sid, i) => {
          const st = rawStatements[i] as Record<string, unknown>;
          return {
            id: sid,
            text: typeof st?.text === 'string' ? st.text.trim() : `Mệnh đề ${sid}`,
            isTrue: Boolean(st?.isTrue),
          };
        }) as [
          TrueFalseStatement,
          TrueFalseStatement,
          TrueFalseStatement,
          TrueFalseStatement,
        ];
        sanitized.push({
          id,
          type: 'true_false',
          prompt: promptText,
          statements,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
          tags: qTags,
        });
      } else if (item.type === 'short_answer' && typeof item.correctValue === 'number') {
        sanitized.push({
          id,
          type: 'short_answer',
          prompt: promptText,
          correctValue: item.correctValue,
          tolerance:
            typeof item.tolerance === 'number' && item.tolerance >= 0 ? item.tolerance : 0.05,
          unit:
            typeof item.unit === 'string' && item.unit.trim() ? item.unit.trim() : undefined,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
          tags: qTags,
        });
      } else if (item.type === 'essay') {
        const maxPts =
          typeof item.maxPoints === 'number' && item.maxPoints > 0 ? item.maxPoints : 2;
        const sample =
          typeof item.sampleAnswer === 'string' && item.sampleAnswer.trim()
            ? item.sampleAnswer.trim()
            : explanation;
        sanitized.push({
          id,
          type: 'essay',
          prompt: promptText,
          maxPoints: maxPts,
          sampleAnswer: sample,
          explanation,
          grade: qGrade,
          topic: qTopic,
          cognitiveLevel: qLevel,
          tags: qTags,
        });
      }
    });

    if (sanitized.length === 0) {
      throw new Error('Gemini Vision chưa trích xuất được câu hỏi hợp lệ nào từ ảnh. Hãy thử ảnh rõ nét hơn.');
    }

    return {
      questions: sanitized,
      modelUsed: apiRes.modelUsed,
      fallbackFrom: apiRes.fallbackFrom,
    };
  },

  /**
   * AI Biên soạn mở rộng bài học trong Bách khoa Toàn thư Vật lí:
   * - 'proof'      : Chứng minh chi tiết công thức từ nguyên lí đầu tiên
   * - 'ipho'       : Kiến thức & kỹ thuật giải bài nâng cao HSG / IPhO / AP Physics
   * - 'university' : Mở rộng lên góc nhìn Đại học & Vật lí hiện đại
   */
  async expandLesson(
    config: GeminiConfig,
    lesson: Lesson,
    mode: AiExpansionMode,
  ): Promise<{ entry: AiLessonExpansionEntry; fallbackFrom?: string }> {
    const modePrompt =
      mode === 'proof'
        ? 'Hãy trình bày CHỨNG MINH CHẶT CHẼ từng bước các công thức trọng tâm của bài học từ các nguyên lí vật lí đầu tiên (có giải tích vi tích phân nếu cần), chỉ rõ giả thiết và điều kiện biên.'
        : mode === 'ipho'
          ? 'Hãy biên soạn chuyên đề mở rộng dành cho học sinh giỏi Quốc gia / IPhO / AP Physics C: các hệ quả nâng cao, kỹ thuật giải nhanh tinh tế, các tình huống giới hạn và 1 bài toán mẫu chuẩn HSG có lời giải chi tiết.'
          : 'Hãy mở rộng chủ đề này lên trình độ Đại học & Vật lí hiện đại: mối liên hệ với vật lí lý thuyết hiện đại, giới hạn của mô hình cổ điển và ứng dụng công nghệ mũi nhọn thế kỷ XXI.';

    const formulasSummary = lesson.formulas
      .map((f) => `- ${f.name}: $${f.latex}$`)
      .join('\n');

    const prompt = `Bạn là Giáo sư Vật lí biên soạn Bách khoa Toàn thư Vật lí tiếng Việt chuẩn học thuật quốc tế.
Chủ đề bài học: "${lesson.title}" (${lesson.chapterTitle})
Tóm tắt: ${lesson.summary}
Các công thức chính:
${formulasSummary}

YÊU CẦU:
${modePrompt}

QUY TẮC TRÌNH BÀY BẮT BUỘC:
- Trình bày bằng tiếng Việt học thuật rõ ràng, chia mục bằng **tiêu đề in đậm** và gạch đầu dòng mạch lạc.
- MỌI công thức Toán – Vật lí bắt buộc đặt trong $...$ (inline) hoặc $$...$$ (công thức khối).
- TUYỆT ĐỐI không đặt chữ tiếng Việt có dấu trực tiếp trong math mode (luôn bọc trong \\text{...}).
- Kiểm tra tính chính xác tuyệt đối về mặt vật lí, thứ nguyên và đơn vị SI.`;

    const apiRes = await callGeminiApiWithFallback({
      config,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      temperature: 0.35,
    });

    const entry: AiLessonExpansionEntry = {
      lessonId: lesson.id,
      mode,
      content: apiRes.text.trim(),
      modelUsed: apiRes.modelUsed,
      createdAt: new Date().toISOString(),
    };

    aiLessonExpansionCache.save(entry);
    return { entry, fallbackFrom: apiRes.fallbackFrom };
  },

  /**
   * Chuyển một ảnh công thức Toán – Vật lí (PNG/JPEG từ MathType WMF/EMF dự phòng)
   * sang chuỗi LaTeX chuẩn KaTeX (chỉ trả về phần biểu thức bên trong $...$).
   */
  async convertFormulaImageToLatex(
    config: GeminiConfig,
    pngDataUrl: string,
  ): Promise<{ latex: string; modelUsed: string }> {
    const inlineData = dataUrlToInlineData(pngDataUrl);
    if (!inlineData) {
      throw new Error('Ảnh công thức không hợp lệ.');
    }
    const prompt =
      'Đây là ảnh một công thức Toán/Vật lí trích từ đề thi Word (MathType). Hãy chuyển CHÍNH XÁC sang mã LaTeX chuẩn KaTeX (VD: \\vec{F} = m\\vec{a}, \\frac{v^2 - v_0^2}{2s}). CHỈ trả về duy nhất chuỗi LaTeX, KHÔNG bọc trong dấu $, KHÔNG dùng markdown ```, KHÔNG giải thích thêm.';

    const apiRes = await callGeminiApiWithFallback({
      config,
      contents: [
        {
          role: 'user',
          parts: [{ text: prompt }, { inline_data: inlineData }],
        },
      ],
      temperature: 0.1,
    });

    const cleaned = apiRes.text
      .trim()
      .replace(/^```(?:latex|tex)?\s*/i, '')
      .replace(/\s*```$/, '')
      .replace(/^\$\$?/, '')
      .replace(/\$\$?$/, '')
      .trim();

    return { latex: cleaned, modelUsed: apiRes.modelUsed };
  },
};

const AI_EXPANSION_CACHE_KEY = 'vatli_thpt_ai_encyclopedia_cache_v1';

export const aiLessonExpansionCache = {
  loadAll(): Record<string, AiLessonExpansionEntry> {
    try {
      const raw = localStorage.getItem(AI_EXPANSION_CACHE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, AiLessonExpansionEntry>) : {};
    } catch {
      return {};
    }
  },

  makeKey(lessonId: string, mode: AiExpansionMode): string {
    return `${lessonId}__${mode}`;
  },

  get(lessonId: string, mode: AiExpansionMode): AiLessonExpansionEntry | null {
    const all = this.loadAll();
    return all[this.makeKey(lessonId, mode)] ?? null;
  },

  save(entry: AiLessonExpansionEntry): void {
    try {
      const all = this.loadAll();
      all[this.makeKey(entry.lessonId, entry.mode)] = entry;
      localStorage.setItem(AI_EXPANSION_CACHE_KEY, JSON.stringify(all));
    } catch {
      // Ignore quota errors
    }
  },

  remove(lessonId: string, mode: AiExpansionMode): void {
    try {
      const all = this.loadAll();
      delete all[this.makeKey(lessonId, mode)];
      localStorage.setItem(AI_EXPANSION_CACHE_KEY, JSON.stringify(all));
    } catch {
      // Ignore
    }
  },
};
