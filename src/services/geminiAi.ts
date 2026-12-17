import type {
  AiChatMessage,
  AiExplainRequest,
  EssayQuestion,
  ExamAttempt,
  GeminiConfig,
  Grade,
  Question,
  QuestionType,
  TrueFalseStatement,
} from '../types';

const GEMINI_CONFIG_KEY = 'vatli_thpt_gemini_config_v1';

export const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash';

export const GEMINI_MODEL_OPTIONS = [
  { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Khuyên dùng · Nhanh & Chính xác)' },
  { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (Suy luận Vật lí nâng cao)' },
  { id: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash-Lite (Siêu nhanh · Tiết kiệm quota)' },
  { id: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (Ổn định)' },
];

export const geminiConfigStorage = {
  load(): GeminiConfig {
    try {
      const raw = localStorage.getItem(GEMINI_CONFIG_KEY);
      if (!raw) return { apiKey: '', model: DEFAULT_GEMINI_MODEL };
      const parsed = JSON.parse(raw) as Partial<GeminiConfig>;
      return {
        apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey.trim() : '',
        model:
          typeof parsed.model === 'string' && parsed.model.trim()
            ? parsed.model.trim()
            : DEFAULT_GEMINI_MODEL,
      };
    } catch {
      return { apiKey: '', model: DEFAULT_GEMINI_MODEL };
    }
  },

  save(config: GeminiConfig): GeminiConfig {
    const clean: GeminiConfig = {
      apiKey: config.apiKey.trim(),
      model: config.model.trim() || DEFAULT_GEMINI_MODEL,
    };
    localStorage.setItem(GEMINI_CONFIG_KEY, JSON.stringify(clean));
    return clean;
  },

  clear(): GeminiConfig {
    localStorage.removeItem(GEMINI_CONFIG_KEY);
    return { apiKey: '', model: DEFAULT_GEMINI_MODEL };
  },
};

interface GeminiApiContent {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

interface GeminiGenerateOptions {
  config: GeminiConfig;
  systemInstruction?: string;
  contents: GeminiApiContent[];
  responseMimeType?: 'text/plain' | 'application/json';
  temperature?: number;
}

async function callGeminiApi(options: GeminiGenerateOptions): Promise<string> {
  const apiKey = options.config.apiKey.trim();
  const model = options.config.model.trim() || DEFAULT_GEMINI_MODEL;

  if (!apiKey) {
    throw new Error('Chưa cấu hình Gemini API Key. Vui lòng nhập API Key trong phần Cài đặt AI.');
  }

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
    if (response.status === 400 || response.status === 401 || response.status === 403) {
      throw new Error(`API Key không hợp lệ hoặc chưa được cấp quyền (${apiMsg}).`);
    }
    if (response.status === 404) {
      throw new Error(
        `Model "${model}" không khả dụng với API Key hiện tại. Hãy thử chuyển sang gemini-2.5-flash.`,
      );
    }
    if (response.status === 429) {
      throw new Error('Đã chạm giới hạn lượt gọi miễn phí của Gemini API. Hãy đợi vài giây rồi thử lại.');
    }
    throw new Error(apiMsg);
  }

  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text || '')
    .join('')
    .trim();

  if (!text) {
    throw new Error('Gemini không trả về nội dung phản hồi. Vui lòng thử lại.');
  }

  return text;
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
  async testConnection(config: GeminiConfig): Promise<{ ok: true; reply: string } | { ok: false; error: string }> {
    try {
      const reply = await callGeminiApi({
        config,
        contents: [{ role: 'user', parts: [{ text: 'Trả lời ngắn 1 câu: Xin chào! Kết nối Gemini thành công.' }] }],
        temperature: 0.1,
      });
      return { ok: true, reply };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Lỗi kết nối Gemini.' };
    }
  },

  async chatTutor(
    config: GeminiConfig,
    history: AiChatMessage[],
    newUserMessage: string,
    roleLabel: string,
  ): Promise<string> {
    const recent = history.slice(-10).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));

    return callGeminiApi({
      config,
      systemInstruction: `${TUTOR_SYSTEM_PROMPT}\nNgười đang trò chuyện với bạn là: ${roleLabel}.`,
      contents: [...recent, { role: 'user', parts: [{ text: newUserMessage }] }],
      temperature: 0.45,
    });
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
  ): Promise<Question[]> {
    const safeCount = Math.max(1, Math.min(10, Math.round(params.count)));
    const allowedTypes = params.types.length > 0 ? params.types : (['single_choice'] as QuestionType[]);

    const prompt = `Bạn là giáo viên Vật lí THPT xuất sắc biên soạn đề thi theo chương trình GDPT 2018 (Việt Nam).
Hãy tạo chính xác ${safeCount} câu hỏi Vật lí lớp ${params.grade} về chủ đề: "${params.topic}".
Mức độ yêu cầu: ${params.difficulty}.
Các dạng câu hỏi được phép sử dụng (phân bổ hợp lý theo danh sách này): ${allowedTypes.join(', ')}.

YÊU CẦU KỸ THUẬT BẮT BUỘC:
- Trả về DUY NHẤT một JSON Object có cấu trúc: { "questions": [ ... ] }
- Mọi công thức Toán - Vật lí dùng chuẩn KaTeX trong $...$ (nhớ escape dấu gạch chéo ngược \\\\ trong chuỗi JSON).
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

    const raw = await callGeminiApi({
      config,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      responseMimeType: 'application/json',
      temperature: 0.4,
    });

    let parsed: { questions?: unknown[] } | unknown[];
    try {
      parsed = JSON.parse(extractJsonString(raw));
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

      if (item.type === 'single_choice' && Array.isArray(item.options) && item.options.length >= 4) {
        const opts = item.options.slice(0, 4).map((o) => String(o)) as [string, string, string, string];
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
          grade: params.grade,
          topic: params.topic,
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
        }) as [TrueFalseStatement, TrueFalseStatement, TrueFalseStatement, TrueFalseStatement];
        sanitized.push({
          id,
          type: 'true_false',
          prompt: promptText,
          statements,
          explanation,
          grade: params.grade,
          topic: params.topic,
        });
      } else if (item.type === 'short_answer' && typeof item.correctValue === 'number') {
        sanitized.push({
          id,
          type: 'short_answer',
          prompt: promptText,
          correctValue: item.correctValue,
          tolerance:
            typeof item.tolerance === 'number' && item.tolerance >= 0 ? item.tolerance : 0.05,
          unit: typeof item.unit === 'string' && item.unit.trim() ? item.unit.trim() : undefined,
          explanation,
          grade: params.grade,
          topic: params.topic,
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
          topic: params.topic,
        });
      }
    });

    if (sanitized.length === 0) {
      throw new Error('AI không tạo được câu hỏi hợp lệ. Hãy thử lại với mô tả chủ đề rõ hơn.');
    }

    return sanitized;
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
    essaySuggestions: Array<{ questionId: string; suggestedScore: number; note: string }>;
    overallComment: string;
  }> {
    const { attempt, essayItems } = params;

    const essayPayload = essayItems.map((e, i) => ({
      index: i + 1,
      questionId: e.questionId,
      maxPoints: e.maxPoints,
      prompt: e.question?.prompt || '(Không rõ đề bài)',
      sampleAnswer: e.question?.sampleAnswer || e.question?.explanation || '',
      studentAnswer: e.studentAnswer || '(Học sinh bỏ trống)',
    }));

    const prompt = `Bạn là trợ lý chấm bài Vật lí THPT hỗ trợ Giáo viên đánh giá công tâm, khích lệ và chính xác.
Thông tin bài làm:
- Học sinh: ${attempt.studentName} (Lớp ${attempt.studentClass})
- Đề thi: ${attempt.examTitle}
- Kết quả phần chấm tự động: ${attempt.objectiveScore.toFixed(2)} đ (Đúng trọn: ${attempt.fullyCorrectCount}, Đúng 1 phần: ${attempt.partialCount}, Sai: ${attempt.wrongCount})
- Danh sách câu Tự luận cần gợi ý chấm:
${JSON.stringify(essayPayload, null, 2)}

Hãy trả về DUY NHẤT một JSON Object có cấu trúc:
{
  "essaySuggestions": [
    {
      "questionId": "<đúng questionId>",
      "suggestedScore": 2.25,
      "note": "Nhận xét ngắn gọn điểm mạnh & chỗ trừ điểm cho câu này"
    }
  ],
  "overallComment": "Nhận xét tổng quát (2-4 câu) bằng tiếng Việt ấm áp, mang tính xây dựng để giáo viên gửi cho học sinh."
}
Lưu ý: suggestedScore BẮT BUỘC nằm trong đoạn [0, maxPoints] tương ứng của từng câu, làm tròn đến 0.25 hoặc 2 chữ số thập phân. Nếu bài không có câu tự luận, essaySuggestions là mảng rỗng [].`;

    const raw = await callGeminiApi({
      config,
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      responseMimeType: 'application/json',
      temperature: 0.25,
    });

    let parsed: {
      essaySuggestions?: Array<{ questionId?: string; suggestedScore?: number; note?: string }>;
      overallComment?: string;
    };
    try {
      parsed = JSON.parse(extractJsonString(raw));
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
      };
    });

    const overallComment =
      typeof parsed.overallComment === 'string' && parsed.overallComment.trim()
        ? parsed.overallComment.trim()
        : 'Em đã hoàn thành bài làm. Hãy xem lại các câu sai và ôn tập thêm phần lý thuyết trọng tâm.';

    return { essaySuggestions, overallComment };
  },
};
