import type {
  Exam,
  Grade,
  Question,
  ShortAnswerQuestion,
  SingleChoiceQuestion,
  TrueFalseQuestion,
  TrueFalseStatement,
} from '../types';
import { parseVietnameseNumber } from './scoring';

export interface ParseResult {
  questions: Question[];
  warnings: string[];
}

function makeId(prefix: string, idx: number): string {
  return `${prefix}_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Smart Parser hỗ trợ đồng thời 3 dạng câu hỏi chuẩn GDPT mới từ văn bản dán vào:
 * 1) Trắc nghiệm 4 lựa chọn:
 *    Câu 1: Nội dung...
 *    A. ...
 *    *B. ...  (dấu * đánh dấu đáp án đúng, hoặc dùng dòng "Đáp án: B")
 *    C. ...
 *    D. ...
 *    Lời giải: ...
 *
 * 2) Trắc nghiệm Đúng/Sai (4 ý a, b, c, d):
 *    Câu 2: Nội dung...
 *    *a) Khẳng định đúng (dấu * hoặc (Đ)/(Đúng) ở cuối)
 *    b) Khẳng định sai (hoặc (S)/(Sai))
 *    *c) ...
 *    d) ...
 *    Lời giải: ...
 *
 * 3) Trả lời ngắn:
 *    Câu 3: Tính gia tốc rơi tự do...
 *    Đáp án: 9,8 (hoặc Đáp án: 9.8 ± 0.1 | m/s^2)
 *    Lời giải: ...
 */
export function parseExamText(rawText: string, defaultGrade?: Grade): ParseResult {
  const warnings: string[] = [];
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return { questions: [], warnings: ['Chưa có nội dung văn bản để phân tích.'] };
  }

  // Split by lines starting with "Câu <n>:" / "Câu <n>." / "Bài <n>:"
  const blockStarts: number[] = [];
  const lines = normalized.split('\n');
  const headerRegex = /^\s*(?:Câu|Bài)\s+\d+\s*[:.)\-]\s*/i;

  lines.forEach((line, idx) => {
    if (headerRegex.test(line)) {
      blockStarts.push(idx);
    }
  });

  if (blockStarts.length === 0) {
    return {
      questions: [],
      warnings: ['Không tìm thấy tiêu đề câu hỏi dạng "Câu 1:", "Câu 2:"... Vui lòng xem mẫu định dạng.'],
    };
  }

  const questions: Question[] = [];

  for (let b = 0; b < blockStarts.length; b++) {
    const startIdx = blockStarts[b];
    const endIdx = b + 1 < blockStarts.length ? blockStarts[b + 1] : lines.length;
    const blockLines = lines.slice(startIdx, endIdx);
    const questionNo = b + 1;

    // Extract explanation (Lời giải: / Hướng dẫn:)
    let explanationLines: string[] = [];
    let bodyLines: string[] = [];
    let inExplanation = false;

    for (const line of blockLines) {
      const expMatch = line.match(/^\s*(?:Lời giải|Hướng dẫn|Giải thích|Giải)\s*[:.]\s*(.*)$/i);
      if (expMatch) {
        inExplanation = true;
        if (expMatch[1].trim()) explanationLines.push(expMatch[1].trim());
        continue;
      }
      if (inExplanation) {
        explanationLines.push(line.trim());
      } else {
        bodyLines.push(line);
      }
    }

    const explanation = explanationLines.filter(Boolean).join('\n') || 'Chưa có lời giải chi tiết.';

    // Detect explicit answer line "Đáp án: ..."
    let explicitAnswerLine = '';
    const filteredBody: string[] = [];
    for (const line of bodyLines) {
      const ansMatch = line.match(/^\s*(?:Đáp án|ĐA|Trả lời ngắn|Kết quả)\s*[:.]\s*(.+)$/i);
      if (ansMatch) {
        explicitAnswerLine = ansMatch[1].trim();
      } else {
        filteredBody.push(line);
      }
    }

    // Separate prompt lines vs option lines
    const mcOptionRegex = /^\s*(\*?)\s*([A-D])\s*[.)]\s*(.+)$/;
    const tfOptionRegex = /^\s*(\*?)\s*([a-d])\s*[.)]\s*(.+)$/;

    const mcMatches: Array<{ letter: string; isStarred: boolean; text: string }> = [];
    const tfMatches: Array<{ letter: 'a' | 'b' | 'c' | 'd'; isStarred: boolean; text: string }> = [];
    const promptLines: string[] = [];

    for (let i = 0; i < filteredBody.length; i++) {
      let line = filteredBody[i];
      if (i === 0) {
        line = line.replace(headerRegex, '').trim();
        if (line) promptLines.push(line);
        continue;
      }

      const mcM = line.match(mcOptionRegex);
      if (mcM && tfMatches.length === 0) {
        mcMatches.push({
          isStarred: mcM[1] === '*',
          letter: mcM[2],
          text: mcM[3].trim(),
        });
        continue;
      }

      const tfM = line.match(tfOptionRegex);
      if (tfM && mcMatches.length === 0) {
        tfMatches.push({
          isStarred: tfM[1] === '*',
          letter: tfM[2] as 'a' | 'b' | 'c' | 'd',
          text: tfM[3].trim(),
        });
        continue;
      }

      if (line.trim()) {
        // Append multi-line content to last option if already parsing options, else prompt
        if (mcMatches.length > 0) {
          mcMatches[mcMatches.length - 1].text += ' ' + line.trim();
        } else if (tfMatches.length > 0) {
          tfMatches[tfMatches.length - 1].text += ' ' + line.trim();
        } else {
          promptLines.push(line.trim());
        }
      }
    }

    const prompt = promptLines.join('\n').trim();
    if (!prompt) {
      warnings.push(`Câu ${questionNo}: Thiếu nội dung câu hỏi, đã bỏ qua.`);
      continue;
    }

    // 1. Single Choice
    if (mcMatches.length >= 2) {
      const letters = ['A', 'B', 'C', 'D'];
      const options: [string, string, string, string] = ['', '', '', ''];
      let correctIndex = -1;

      for (const m of mcMatches) {
        const idx = letters.indexOf(m.letter);
        if (idx >= 0) {
          let cleanText = m.text;
          let isRight = m.isStarred;
          if (/\((?:đúng|đ)\)\s*$/i.test(cleanText)) {
            isRight = true;
            cleanText = cleanText.replace(/\((?:đúng|đ)\)\s*$/i, '').trim();
          }
          options[idx] = cleanText;
          if (isRight) correctIndex = idx;
        }
      }

      if (correctIndex === -1 && explicitAnswerLine) {
        const letterMatch = explicitAnswerLine.toUpperCase().match(/[A-D]/);
        if (letterMatch) {
          correctIndex = letters.indexOf(letterMatch[0]);
        }
      }

      if (options.some((opt) => !opt)) {
        warnings.push(`Câu ${questionNo}: Chưa đủ 4 đáp án A, B, C, D (đã tự điền chỗ trống để bạn sửa).`);
        for (let k = 0; k < 4; k++) {
          if (!options[k]) options[k] = `(Chưa nhập đáp án ${letters[k]})`;
        }
      }

      if (correctIndex === -1) {
        correctIndex = 0;
        warnings.push(`Câu ${questionNo}: Chưa đánh dấu đáp án đúng (*A., *B., ... hoặc "Đáp án: ..."), tạm chọn A.`);
      }

      const q: SingleChoiceQuestion = {
        id: makeId('mc', questionNo),
        type: 'single_choice',
        prompt,
        options,
        correctIndex,
        explanation,
        grade: defaultGrade,
      };
      questions.push(q);
      continue;
    }

    // 2. True/False (4 statements a, b, c, d)
    if (tfMatches.length >= 2) {
      const ids: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
      // Optional explicit answer pattern like "Đ-S-Đ-S" or "a-Đ, b-S, c-Đ, d-Đ"
      const explicitFlags: Partial<Record<'a' | 'b' | 'c' | 'd', boolean>> = {};
      if (explicitAnswerLine) {
        const tokens = explicitAnswerLine
          .toUpperCase()
          .match(/(?:ĐÚNG|SAI|Đ|S|TRUE|FALSE|T|F)/g);
        if (tokens && tokens.length >= 4) {
          ids.forEach((id, i) => {
            const tok = tokens[i];
            explicitFlags[id] = tok === 'Đ' || tok === 'ĐÚNG' || tok === 'T' || tok === 'TRUE';
          });
        }
      }

      const stmts = ids.map((id): TrueFalseStatement => {
        const found = tfMatches.find((m) => m.letter === id);
        if (!found) {
          return { id, text: `(Chưa nhập mệnh đề ${id})`, isTrue: false };
        }
        let text = found.text;
        let isTrue = found.isStarred;
        if (/\((?:đúng|đ|true)\)\s*$/i.test(text)) {
          isTrue = true;
          text = text.replace(/\((?:đúng|đ|true)\)\s*$/i, '').trim();
        } else if (/\((?:sai|s|false)\)\s*$/i.test(text)) {
          isTrue = false;
          text = text.replace(/\((?:sai|s|false)\)\s*$/i, '').trim();
        } else if (typeof explicitFlags[id] === 'boolean') {
          isTrue = explicitFlags[id] as boolean;
        }
        return { id, text, isTrue };
      }) as [TrueFalseStatement, TrueFalseStatement, TrueFalseStatement, TrueFalseStatement];

      if (tfMatches.length < 4) {
        warnings.push(`Câu ${questionNo}: Dạng Đúng/Sai chưa đủ 4 ý a, b, c, d.`);
      }

      const q: TrueFalseQuestion = {
        id: makeId('tf', questionNo),
        type: 'true_false',
        prompt,
        statements: stmts,
        explanation,
        grade: defaultGrade,
      };
      questions.push(q);
      continue;
    }

    // 3. Short Answer
    if (explicitAnswerLine) {
      // Support formats: "2,5" | "2.5 ± 0.05" | "2,5 | m/s" | "2,5 +- 0,1 | cm"
      let numPart = explicitAnswerLine;
      let unit: string | undefined;
      if (explicitAnswerLine.includes('|')) {
        const [left, right] = explicitAnswerLine.split('|');
        numPart = left.trim();
        unit = right.trim() || undefined;
      }

      let tolerance = 0.01;
      const tolMatch = numPart.match(/(?:±|\+\-|\+\/-)\s*([0-9.,]+)/);
      if (tolMatch) {
        const parsedTol = parseVietnameseNumber(tolMatch[1]);
        if (parsedTol !== null && parsedTol >= 0) tolerance = parsedTol;
        numPart = numPart.slice(0, tolMatch.index).trim();
      }

      const val = parseVietnameseNumber(numPart);
      if (val !== null) {
        const q: ShortAnswerQuestion = {
          id: makeId('sa', questionNo),
          type: 'short_answer',
          prompt,
          correctValue: val,
          tolerance,
          unit,
          explanation,
          grade: defaultGrade,
        };
        questions.push(q);
        continue;
      }
    }

    warnings.push(
      `Câu ${questionNo}: Không nhận diện được dạng câu hỏi (cần đáp án A/B/C/D, ý a/b/c/d hoặc dòng "Đáp án: <số>").`,
    );
  }

  return { questions, warnings };
}

export function parseExamJsonFile(
  jsonText: string,
): { ok: true; exam: Omit<Exam, 'id' | 'createdAt' | 'isCustom'> } | { ok: false; error: string } {
  try {
    const raw = JSON.parse(jsonText);
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: 'File JSON không chứa đối tượng đề thi hợp lệ.' };
    }
    const title = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Đề thi nhập từ JSON';
    const description = typeof raw.description === 'string' ? raw.description.trim() : '';
    const grade = raw.grade === 10 || raw.grade === 11 || raw.grade === 12 ? raw.grade : 'all';
    const durationMinutes =
      typeof raw.durationMinutes === 'number' && raw.durationMinutes > 0
        ? Math.min(180, Math.round(raw.durationMinutes))
        : 30;

    if (!Array.isArray(raw.questions) || raw.questions.length === 0) {
      return { ok: false, error: 'Đề thi JSON phải có mảng "questions" chứa ít nhất 1 câu hỏi.' };
    }

    const validQuestions: Question[] = [];
    raw.questions.forEach((item: Record<string, unknown>, idx: number) => {
      if (!item || typeof item !== 'object' || typeof item.prompt !== 'string') return;
      const explanation =
        typeof item.explanation === 'string' && item.explanation.trim()
          ? item.explanation
          : 'Chưa có lời giải chi tiết.';
      const id = typeof item.id === 'string' && item.id ? item.id : makeId('imp', idx + 1);

      if (item.type === 'single_choice' && Array.isArray(item.options) && item.options.length === 4) {
        validQuestions.push({
          id,
          type: 'single_choice',
          prompt: item.prompt,
          options: item.options.map((o) => String(o)) as [string, string, string, string],
          correctIndex:
            typeof item.correctIndex === 'number' && item.correctIndex >= 0 && item.correctIndex <= 3
              ? item.correctIndex
              : 0,
          explanation,
        });
      } else if (item.type === 'true_false' && Array.isArray(item.statements) && item.statements.length === 4) {
        const rawStatements = item.statements;
        const ids: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
        const statements = ids.map((sid, i) => {
          const st = rawStatements[i] as Record<string, unknown>;
          return {
            id: sid,
            text: typeof st?.text === 'string' ? st.text : '',
            isTrue: Boolean(st?.isTrue),
          };
        }) as [TrueFalseStatement, TrueFalseStatement, TrueFalseStatement, TrueFalseStatement];
        validQuestions.push({
          id,
          type: 'true_false',
          prompt: item.prompt,
          statements,
          explanation,
        });
      } else if (item.type === 'short_answer' && typeof item.correctValue === 'number') {
        validQuestions.push({
          id,
          type: 'short_answer',
          prompt: item.prompt,
          correctValue: item.correctValue,
          tolerance: typeof item.tolerance === 'number' && item.tolerance >= 0 ? item.tolerance : 0.01,
          unit: typeof item.unit === 'string' ? item.unit : undefined,
          explanation,
        });
      }
    });

    if (validQuestions.length === 0) {
      return { ok: false, error: 'Không có câu hỏi nào đúng cấu trúc trong tệp JSON.' };
    }

    return {
      ok: true,
      exam: {
        title,
        description,
        grade,
        durationMinutes,
        questions: validQuestions,
      },
    };
  } catch {
    return { ok: false, error: 'File JSON bị lỗi cú pháp, không thể phân tích.' };
  }
}

export const SAMPLE_SMART_TEXT = `Câu 1: Một vật dao động điều hòa theo phương trình $x = 6\\cos(4\\pi t - \\frac{\\pi}{3})\\text{ (cm)}$. Chu kì dao động của vật là bao nhiêu?
A. $0,25\\text{ s}$
*B. $0,5\\text{ s}$
C. $1,0\\text{ s}$
D. $2,0\\text{ s}$
Lời giải: Từ phương trình ta có tần số góc $\\omega = 4\\pi\\text{ rad/s}$. Chu kì dao động: $T = \\frac{2\\pi}{\\omega} = \\frac{2\\pi}{4\\pi} = 0,5\\text{ s}$.

Câu 2: Một vật khối lượng $m = 2\\text{ kg}$ trượt không ma sát trên mặt phẳng ngang dưới tác dụng của lực kéo không đổi $F = 6\\text{ N}$ song song mặt ngang, bắt đầu từ trạng thái nghỉ. Xét các nhận định sau:
*a) Gia tốc của vật có độ lớn bằng $3\\text{ m/s}^2$.
b) Sau $2\\text{ s}$, vận tốc của vật đạt $4\\text{ m/s}$.
*c) Quãng đường vật đi được trong $2\\text{ s}$ đầu là $6\\text{ m}$.
d) Động năng của vật tại thời điểm $t = 2\\text{ s}$ là $18\\text{ J}$.
Lời giải: Theo định luật II Newton: $a = \\frac{F}{m} = \\frac{6}{2} = 3\\text{ m/s}^2$ (a đúng). Sau $2\\text{ s}$: $v = at = 6\\text{ m/s}$ (b sai), $s = \\frac{1}{2}at^2 = 6\\text{ m}$ (c đúng), $W_đ = \\frac{1}{2}mv^2 = 36\\text{ J}$ (d sai).

Câu 3: Một ấm điện cung cấp nhiệt lượng $Q = 420\\text{ kJ}$ làm nóng $2\\text{ kg}$ nước từ $25^\\circ\\text{C}$ lên nhiệt độ cuối $t\\text{ }(^\\circ\\text{C})$. Biết nhiệt dung riêng của nước là $c = 4200\\text{ J/(kg.K)}$ và bỏ qua hao phí nhiệt. Tính nhiệt độ cuối $t$ (theo $^\\circ\\text{C}$).
Đáp án: 75 ± 0,1 | °C
Lời giải: Áp dụng công thức $Q = m c \\Delta t \\Rightarrow \\Delta t = \\frac{420000}{2 \\cdot 4200} = 50^\\circ\\text{C}$. Suy ra $t = 25 + 50 = 75^\\circ\\text{C}$.`;

export const SAMPLE_JSON_TEMPLATE = JSON.stringify(
  {
    title: 'Đề luyện tập mẫu — Vật lí THPT (File JSON)',
    description: 'Bộ đề mẫu chuẩn cấu trúc 3 phần: Trắc nghiệm 4 lựa chọn, Đúng/Sai và Trả lời ngắn.',
    grade: 12,
    durationMinutes: 20,
    questions: [
      {
        id: 'sample_q1',
        type: 'single_choice',
        prompt:
          'Trong hệ SI, đơn vị của nhiệt dung riêng $c$ là gì?',
        options: [
          '$\\text{J/kg}$',
          '$\\text{J/(kg.K)}$',
          '$\\text{J/K}$',
          '$\\text{W/(m.K)}$',
        ],
        correctIndex: 1,
        explanation:
          'Từ công thức $Q = m c \\Delta T \\Rightarrow c = \\frac{Q}{m\\Delta T}$, đơn vị chuẩn SI là $\\text{J/(kg.K)}$.',
      },
      {
        id: 'sample_q2',
        type: 'true_false',
        prompt:
          'Xét một lượng khí lí tưởng xác định thực hiện quá trình đẳng nhiệt ở nhiệt độ $T = 300\\text{ K}$:',
        statements: [
          { id: 'a', text: 'Tích $pV$ giữ không đổi trong suốt quá trình.', isTrue: true },
          { id: 'b', text: 'Nếu thể tích giảm đi một nửa thì áp suất giảm đi một nửa.', isTrue: false },
          { id: 'c', text: 'Đường đẳng nhiệt trong hệ tọa độ $(p, V)$ là một đường hypebol.', isTrue: true },
          { id: 'd', text: 'Nội năng của khí lí tưởng không thay đổi trong quá trình đẳng nhiệt.', isTrue: true },
        ],
        explanation:
          'Theo định luật Boyle, $pV = \\text{hằng số}$ nên áp suất tỉ lệ nghịch với thể tích (b sai), đồ thị $(p, V)$ là hypebol (c đúng) và vì $T = \\text{const}$ nên nội năng khí lí tưởng không đổi (d đúng).',
      },
      {
        id: 'sample_q3',
        type: 'short_answer',
        prompt:
          'Một mạch điện kín gồm nguồn có suất điện động $\\mathcal{E} = 12\\text{ V}$, điện trở trong $r = 1\\text{ }\\Omega$ nối với điện trở ngoài $R = 5\\text{ }\\Omega$. Tính cường độ dòng điện trong mạch (đơn vị Ampe).',
        correctValue: 2,
        tolerance: 0.01,
        unit: 'A',
        explanation:
          'Theo định luật Ohm cho toàn mạch: $I = \\frac{\\mathcal{E}}{R + r} = \\frac{12}{5 + 1} = 2\\text{ A}$.',
      },
    ],
  },
  null,
  2,
);
