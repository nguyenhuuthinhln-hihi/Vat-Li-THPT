import type {
  CognitiveLevel,
  EssayQuestion,
  Exam,
  Grade,
  Question,
  ShortAnswerQuestion,
  SingleChoiceQuestion,
  TrueFalseQuestion,
  TrueFalseStatement,
} from '../types';
import {
  normalizePhysicsTopic,
  parseCognitiveLevelText,
} from './physicsTaxonomy';
import { parseVietnameseNumber } from './scoring';

export interface ParseResult {
  questions: Question[];
  warnings: string[];
}

function makeId(prefix: string, idx: number): string {
  return `${prefix}_${Date.now()}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Tách phần bảng ĐÁP ÁN ở cuối file đề Word/TXT (nếu có) thành:
 * - mcAnswerKey: map { số câu trắc nghiệm -> 0|1|2|3 }
 * - essayAnswerKey: map { số bài tự luận -> nội dung hướng dẫn chấm / đáp án mẫu }
 * Hỗ trợ cả bảng Word dạng `1 | 2 | 3` + `A | B | C`, danh sách `1.A 2.B 3-C`, và bảng Đáp án Tự luận `Bài 1 | ...`.
 */
function extractTrailingAnswerKey(lines: string[]): {
  contentLines: string[];
  mcAnswerKey: Map<number, number>;
  essayAnswerKey: Map<number, string>;
} {
  const mcAnswerKey = new Map<number, number>();
  const essayAnswerKey = new Map<number, string>();
  const letters = ['A', 'B', 'C', 'D'];

  let keyStartIdx = -1;
  for (let i = Math.floor(lines.length * 0.25); i < lines.length; i++) {
    if (
      /^\s*(?:BẢNG\s+ĐÁP\s+ÁN|ĐÁP\s+ÁN(?:\s+VÀ\s+BIỂU\s+ĐIỂM|\s+VÀ\s+HƯỚNG\s+DẪN\s+CHẤM|\s+TRẮC\s+NGHIỆM|\s+THAM\s+KHẢO|\s+CHI\s+TIẾT)?|HƯỚNG\s+DẪN\s+CHẤM|BIỂU\s+ĐIỂM|KEY)\s*[:.\-–]?\s*$/i.test(
        lines[i],
      )
    ) {
      keyStartIdx = i;
      break;
    }
  }

  if (keyStartIdx < 0) {
    return { contentLines: lines, mcAnswerKey, essayAnswerKey };
  }

  const keyLines = lines.slice(keyStartIdx + 1);
  const contentLines = lines.slice(0, keyStartIdx);

  // 1) Parse MC answer table + Essay rubric/answer table
  let pendingNumbers: number[] = [];
  let inEssayAnswerSection = false;
  let activeEssayNum: number | null = null;
  const essayBuffers = new Map<number, string[]>();

  const pushEssayLine = (num: number, text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const arr = essayBuffers.get(num) ?? [];
    arr.push(clean);
    essayBuffers.set(num, arr);
  };

  for (const rawLine of keyLines) {
    const line = rawLine.trim();
    if (!line) continue;

    // Detect start of Essay answer section inside ĐÁP ÁN
    if (/(?:PHẦN\s*(?:II|2|B|IV)|TỰ\s+LUẬN)/i.test(line) && line.length < 90) {
      inEssayAnswerSection = true;
      pendingNumbers = [];
      continue;
    }

    // Check explicit Essay rubric row: "Bài 1 | Nội dung | Điểm" or "Bài 1: ..."
    const essayHeaderMatch = line.match(/^\s*(?:Bài|Câu)\s*(\d+)\s*(?:[|:.)\-–]\s*(.*))?$/i);
    if (
      essayHeaderMatch &&
      (inEssayAnswerSection || /^\s*Bài\s+\d+/i.test(line)) &&
      !/^\s*(?:Câu\s*)?\d+\s*[:.\-–)]\s*[A-D]\s*$/i.test(line)
    ) {
      inEssayAnswerSection = true;
      activeEssayNum = Number(essayHeaderMatch[1]);
      pendingNumbers = [];
      const rest = (essayHeaderMatch[2] || '')
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean)
        .join(' — ');
      if (rest) pushEssayLine(activeEssayNum, rest);
      continue;
    }

    if (inEssayAnswerSection && activeEssayNum !== null) {
      // Skip pure table header row like "Câu | Nội dung | Điểm"
      if (/^(?:Bài|Câu|Ý)\s*\|\s*(?:Nội dung|Đáp án|Hướng dẫn)/i.test(line)) continue;
      // Clean pipe separators into readable rubric lines
      const cleanedRow = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean)
        .join(' — ');
      if (cleanedRow) pushEssayLine(activeEssayNum, cleanedRow);
      continue;
    }

    // Inline pairs like "1.A 2.B 3-C" or "Câu 1: A"
    const inlinePairs = Array.from(
      line.matchAll(/(?:Câu\s*)?(\d{1,3})\s*[:.\-–)]\s*([A-D])\b/gi),
    );
    if (inlinePairs.length > 0) {
      for (const m of inlinePairs) {
        const qNum = Number(m[1]);
        const idx = letters.indexOf(m[2].toUpperCase());
        if (qNum > 0 && idx >= 0) mcAnswerKey.set(qNum, idx);
      }
      pendingNumbers = [];
      continue;
    }

    // Pipe/tab/space separated table rows
    const cells = line
      .split(/[|\t]+/)
      .map((c) => c.trim())
      .filter((c) => c && !/^(?:Câu|Đáp án|STT)$/i.test(c));
    if (cells.length >= 1) {
      const nums = cells.map((c) => (/^\d{1,3}$/.test(c) ? Number(c) : NaN));
      const lets = cells.map((c) => (/^[A-D]$/i.test(c) ? letters.indexOf(c.toUpperCase()) : -1));
      if (nums.every((n) => Number.isFinite(n))) {
        pendingNumbers = nums;
        continue;
      }
      if (lets.every((l) => l >= 0) && pendingNumbers.length === lets.length) {
        pendingNumbers.forEach((qNum, idx) => {
          mcAnswerKey.set(qNum, lets[idx]);
        });
        pendingNumbers = [];
        continue;
      }
    }
  }

  for (const [num, buf] of essayBuffers.entries()) {
    const joined = buf.join('\n').trim();
    if (joined) essayAnswerKey.set(num, joined);
  }

  return { contentLines, mcAnswerKey, essayAnswerKey };
}

function splitInlineMcOptions(line: string): string[] {
  // Hỗ trợ cả dòng chuẩn ("A. ... B. ... C. ... D. ...") lẫn dòng bảng Word ("A. ... | B. ...", "C. ... | D. ...")
  if (!/^\s*\|?\s*\*?\s*[A-D]\s*[.)]\s+/.test(line)) return [line];

  // Nếu dòng có dấu phân cách bảng `|` giữa các phương án
  if (/\|\s*\*?\s*[A-D]\s*[.)]\s+/.test(line)) {
    return line
      .split(/\s*\|\s*(?=\*?\s*[A-D]\s*[.)]\s+)/)
      .map((s) => s.replace(/^\|\s*|\s*\|$/g, '').trim())
      .filter(Boolean);
  }

  // Tách dòng dạng "A. 10 m/s    B. 20 m/s    C. 30 m/s    D. 40 m/s" hoặc "C. ...    D. ..."
  if (!/\s+\*?\s*[B-D]\s*[.)]\s+/.test(line)) return [line];
  return line
    .replace(/\s+(?=\*?\s*[B-D]\s*[.)]\s+)/g, '\n')
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

function resolveEmbeddedImages(
  text: string,
  imageRegistry?: Record<string, string>,
): { cleanText: string; images: string[] } {
  if (!imageRegistry) return { cleanText: text, images: [] };
  const found: string[] = [];
  const cleanText = text
    // Giữ nguyên ảnh công thức dự phòng inline dạng ![eq](data:image/...) ngay tại chỗ
    .replace(/\[\[EQIMG_\d+\]\]/g, (tok) => {
      const url = imageRegistry[tok];
      return url ? `![eq](${url})` : '';
    })
    // Tách hình minh họa lớn ra mảng question.images[]
    .replace(/\[\[IMG_\d+\]\]/g, (tok) => {
      const url = imageRegistry[tok];
      if (url && !found.includes(url)) found.push(url);
      return '';
    })
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
  return { cleanText, images: found };
}

/**
 * Smart Parser hỗ trợ đồng thời 4 dạng câu hỏi từ văn bản dán vào hoặc file Word (.docx):
 * 1) Trắc nghiệm 4 lựa chọn (A., B., *C., D.) — tự gắn đáp án từ bảng ĐÁP ÁN cuối file
 * 2) Trắc nghiệm Đúng/Sai 4 ý (*a), b), *c), d))
 * 3) Trả lời ngắn (Đáp án: 75 ± 0,1 | °C)
 * 4) Tự luận: `BÀI 1.` / `Bài 1:` hoặc `[Tự luận]` / `Tự luận: 2 điểm`
 */
export function parseExamText(
  rawText: string,
  defaultGrade?: Grade,
  defaultTopic?: string,
  defaultCognitiveLevel?: CognitiveLevel,
  imageRegistry?: Record<string, string>,
): ParseResult {
  const warnings: string[] = [];
  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized) {
    return { questions: [], warnings: ['Chưa có nội dung văn bản để phân tích.'] };
  }

  const rawLines = normalized.split('\n');
  const { contentLines: lines, mcAnswerKey, essayAnswerKey } = extractTrailingAnswerKey(rawLines);

  const blockStarts: Array<{ lineIdx: number; headerKind: 'cau' | 'bai'; explicitNum: number }> = [];
  const headerRegex = /^\s*(Câu|Bài)\s+(\d+)\s*[:.)\-]\s*/i;

  lines.forEach((line, idx) => {
    const m = line.match(headerRegex);
    if (m) {
      blockStarts.push({
        lineIdx: idx,
        headerKind: m[1].toLowerCase() === 'bài' ? 'bai' : 'cau',
        explicitNum: Number(m[2]) || blockStarts.length + 1,
      });
    }
  });

  if (blockStarts.length === 0) {
    return {
      questions: [],
      warnings: ['Không tìm thấy tiêu đề câu hỏi dạng "Câu 1:", "Bài 1:"... Vui lòng xem mẫu định dạng.'],
    };
  }

  const questions: Question[] = [];

  for (let b = 0; b < blockStarts.length; b++) {
    const startMeta = blockStarts[b];
    const startIdx = startMeta.lineIdx;
    const endIdx = b + 1 < blockStarts.length ? blockStarts[b + 1].lineIdx : lines.length;
    const blockLines = lines.slice(startIdx, endIdx).flatMap(splitInlineMcOptions);
    const questionNo = startMeta.explicitNum;

    // Extract explanation / sample answer
    const explanationLines: string[] = [];
    const bodyLines: string[] = [];
    let inExplanation = false;

    for (const line of blockLines) {
      const expMatch = line.match(
        /^\s*(?:Lời giải|Hướng dẫn|Giải thích|Giải|Gợi ý chấm|Đáp án mẫu)\s*[:.]\s*(.*)$/i,
      );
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

    // Detect explicit answer line, inline metadata tags or explicit essay marker
    let explicitAnswerLine = '';
    let isExplicitEssay = false;
    let essayPoints = 2;
    let questionTopic: string | undefined = defaultTopic;
    let questionLevel: CognitiveLevel | undefined = defaultCognitiveLevel;
    const filteredBody: string[] = [];

    for (const line of bodyLines) {
      const essayLineMatch = line.match(
        /^\s*(?:\[?\s*Tự luận\s*\]?)\s*[:\-]?\s*(?:(\d+(?:[.,]\d+)?)\s*(?:đ|điểm|pt)?)?\s*$/i,
      );
      if (essayLineMatch) {
        isExplicitEssay = true;
        if (essayLineMatch[1]) {
          const pts = parseVietnameseNumber(essayLineMatch[1]);
          if (pts !== null && pts > 0) essayPoints = pts;
        }
        continue;
      }

      const ansMatch = line.match(/^\s*(?:Đáp án|ĐA|Trả lời ngắn|Kết quả)\s*[:.]\s*(.+)$/i);
      if (ansMatch) {
        explicitAnswerLine = ansMatch[1].trim();
      } else {
        filteredBody.push(line);
      }
    }

    const mcOptionRegex = /^\s*(\*?)\s*([A-D])\s*[.)]\s*(.+)$/;
    const tfOptionRegex = /^\s*(\*?)\s*([a-d])\s*[.)]\s*(.+)$/;

    const mcMatches: Array<{ letter: string; isStarred: boolean; text: string }> = [];
    const tfMatches: Array<{ letter: 'a' | 'b' | 'c' | 'd'; isStarred: boolean; text: string }> = [];
    const promptLines: string[] = [];

    for (let i = 0; i < filteredBody.length; i++) {
      let line = filteredBody[i];
      if (i === 0) {
        line = line.replace(headerRegex, '').trim();
        // Check inline [Tự luận] or [Tự luận - 2 điểm]
        const inlineEssay = line.match(/\[\s*Tự luận(?:\s*[-–:]\s*(\d+(?:[.,]\d+)?)\s*(?:đ|điểm)?)?\s*\]/i);
        if (inlineEssay) {
          isExplicitEssay = true;
          if (inlineEssay[1]) {
            const pts = parseVietnameseNumber(inlineEssay[1]);
            if (pts !== null && pts > 0) essayPoints = pts;
          }
          line = line.replace(inlineEssay[0], '').trim();
        }
        // Check inline level/topic tag: [NB], [TH], [VD], [VDC] hoặc [Vật lí nhiệt | Thông hiểu]
        const inlineMetaMatches = Array.from(line.matchAll(/\[([^\]]+)\]/g));
        for (const mm of inlineMetaMatches) {
          const inner = mm[1].trim();
          const parts = inner.split('|').map((p) => p.trim()).filter(Boolean);
          let consumed = false;
          for (const part of parts) {
            const parsedLvl = parseCognitiveLevelText(part);
            if (parsedLvl) {
              questionLevel = parsedLvl;
              consumed = true;
            } else if (part.length >= 3 && !/^tự luận/i.test(part)) {
              questionTopic = normalizePhysicsTopic(part, defaultGrade);
              consumed = true;
            }
          }
          if (consumed) {
            line = line.replace(mm[0], '').trim();
          }
        }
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
        if (mcMatches.length > 0) {
          mcMatches[mcMatches.length - 1].text += ' ' + line.trim();
        } else if (tfMatches.length > 0) {
          tfMatches[tfMatches.length - 1].text += ' ' + line.trim();
        } else {
          promptLines.push(line.trim());
        }
      }
    }

    const rawPrompt = promptLines.join('\n').trim();
    const { cleanText: prompt, images: promptImages } = resolveEmbeddedImages(rawPrompt, imageRegistry);
    const { cleanText: cleanExplanation, images: expImages } = resolveEmbeddedImages(explanation, imageRegistry);
    const questionImages = Array.from(new Set([...promptImages, ...expImages]));

    if (!prompt && questionImages.length === 0) {
      warnings.push(`Câu ${questionNo}: Thiếu nội dung câu hỏi, đã bỏ qua.`);
      continue;
    }

    // Tự động trích xuất điểm dạng "(2,0 điểm)" / "(1.5đ)" cho câu "Bài 1."
    if (startMeta.headerKind === 'bai' && mcMatches.length < 2 && tfMatches.length < 2 && !explicitAnswerLine) {
      isExplicitEssay = true;
      const ptsMatch = prompt.match(/\(\s*(\d+(?:[.,]\d+)?)\s*(?:đ|điểm)\s*\)/i);
      if (ptsMatch) {
        const pts = parseVietnameseNumber(ptsMatch[1]);
        if (pts !== null && pts > 0) essayPoints = pts;
      }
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
          const resolvedOpt = resolveEmbeddedImages(cleanText, imageRegistry);
          resolvedOpt.images.forEach((img) => {
            if (!questionImages.includes(img)) questionImages.push(img);
          });
          options[idx] = resolvedOpt.cleanText || '(Xem hình đính kèm)';
          if (isRight) correctIndex = idx;
        }
      }

      if (correctIndex === -1 && explicitAnswerLine) {
        const letterMatch = explicitAnswerLine.toUpperCase().match(/[A-D]/);
        if (letterMatch) {
          correctIndex = letters.indexOf(letterMatch[0]);
        }
      }

      // Tự động tra bảng ĐÁP ÁN ở cuối file nếu câu chưa đánh dấu đáp án đúng
      if (correctIndex === -1 && mcAnswerKey.has(questionNo)) {
        correctIndex = mcAnswerKey.get(questionNo)!;
      }

      if (options.some((opt) => !opt)) {
        warnings.push(`Câu ${questionNo}: Chưa đủ 4 đáp án A, B, C, D (đã tự điền chỗ trống để bạn sửa).`);
        for (let k = 0; k < 4; k++) {
          if (!options[k]) options[k] = `(Chưa nhập đáp án ${letters[k]})`;
        }
      }

      if (correctIndex === -1) {
        correctIndex = 0;
        warnings.push(`Câu ${questionNo}: Chưa đánh dấu đáp án đúng (*A., *B., ...), tạm chọn A.`);
      }

      const q: SingleChoiceQuestion = {
        id: makeId('mc', questionNo),
        type: 'single_choice',
        prompt: prompt || '(Xem hình ảnh đề bài đính kèm)',
        ...(questionImages.length > 0 ? { images: questionImages } : {}),
        options,
        correctIndex,
        explanation: cleanExplanation || 'Chưa có lời giải chi tiết.',
        grade: defaultGrade,
        topic: normalizePhysicsTopic(questionTopic, defaultGrade, prompt),
        cognitiveLevel: questionLevel ?? 'thong-hieu',
      };
      questions.push(q);
      continue;
    }

    // 2. True/False
    if (tfMatches.length >= 2) {
      const ids: Array<'a' | 'b' | 'c' | 'd'> = ['a', 'b', 'c', 'd'];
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
        const resolvedSt = resolveEmbeddedImages(text, imageRegistry);
        resolvedSt.images.forEach((img) => {
          if (!questionImages.includes(img)) questionImages.push(img);
        });
        return { id, text: resolvedSt.cleanText, isTrue };
      }) as [TrueFalseStatement, TrueFalseStatement, TrueFalseStatement, TrueFalseStatement];

      if (tfMatches.length < 4) {
        warnings.push(`Câu ${questionNo}: Dạng Đúng/Sai chưa đủ 4 ý a, b, c, d.`);
      }

      const q: TrueFalseQuestion = {
        id: makeId('tf', questionNo),
        type: 'true_false',
        prompt: prompt || '(Xem hình ảnh đề bài đính kèm)',
        ...(questionImages.length > 0 ? { images: questionImages } : {}),
        statements: stmts,
        explanation: cleanExplanation || 'Chưa có lời giải chi tiết.',
        grade: defaultGrade,
        topic: normalizePhysicsTopic(questionTopic, defaultGrade, prompt),
        cognitiveLevel: questionLevel ?? 'thong-hieu',
      };
      questions.push(q);
      continue;
    }

    // 3. Explicit Essay Question
    if (isExplicitEssay) {
      const keySolutionRaw = essayAnswerKey.get(questionNo) || '';
      const resolvedKeySol = keySolutionRaw
        ? resolveEmbeddedImages(keySolutionRaw, imageRegistry)
        : { cleanText: '', images: [] };
      resolvedKeySol.images.forEach((img) => {
        if (!questionImages.includes(img)) questionImages.push(img);
      });
      const finalSample =
        (cleanExplanation && cleanExplanation !== 'Chưa có lời giải chi tiết.'
          ? cleanExplanation
          : resolvedKeySol.cleanText) || 'Chưa có lời giải chi tiết.';

      const q: EssayQuestion = {
        id: makeId('es', questionNo),
        type: 'essay',
        prompt: prompt || '(Xem hình ảnh đề bài đính kèm)',
        ...(questionImages.length > 0 ? { images: questionImages } : {}),
        maxPoints: essayPoints,
        sampleAnswer: finalSample,
        explanation: finalSample,
        grade: defaultGrade,
        topic: normalizePhysicsTopic(questionTopic, defaultGrade, prompt),
        cognitiveLevel: questionLevel ?? 'van-dung',
      };
      questions.push(q);
      continue;
    }

    // 4. Short Answer
    if (explicitAnswerLine) {
      let numPart = explicitAnswerLine;
      let unit: string | undefined;
      if (explicitAnswerLine.includes('|')) {
        const [left, right] = explicitAnswerLine.split('|');
        numPart = left.trim();
        unit = right.trim() || undefined;
      }

      let tolerance = 0.01;
      let toleranceType: 'absolute' | 'percent' = 'absolute';
      const tolMatch = numPart.match(/(?:±|\+\-|\+\/-)\s*([0-9.,]+)\s*(%?)/);
      if (tolMatch) {
        const parsedTol = parseVietnameseNumber(tolMatch[1]);
        if (parsedTol !== null && parsedTol >= 0) {
          tolerance = parsedTol;
          if (tolMatch[2] === '%') toleranceType = 'percent';
        }
        numPart = numPart.slice(0, tolMatch.index).trim();
      }

      const val = parseVietnameseNumber(numPart);
      if (val !== null) {
        const q: ShortAnswerQuestion = {
          id: makeId('sa', questionNo),
          type: 'short_answer',
          prompt: prompt || '(Xem hình ảnh đề bài đính kèm)',
          ...(questionImages.length > 0 ? { images: questionImages } : {}),
          correctValue: val,
          tolerance,
          toleranceType,
          unit,
          explanation: cleanExplanation || 'Chưa có lời giải chi tiết.',
          grade: defaultGrade,
          topic: normalizePhysicsTopic(questionTopic, defaultGrade, prompt),
          cognitiveLevel: questionLevel ?? 'van-dung',
        };
        questions.push(q);
        continue;
      }
    }

    warnings.push(
      `Câu ${questionNo}: Không nhận diện được dạng câu hỏi (cần đáp án A/B/C/D, ý a/b/c/d, dòng "Đáp án: <số>" hoặc thẻ "[Tự luận]").`,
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
    const assignedClasses = Array.isArray(raw.assignedClasses)
      ? raw.assignedClasses.filter((c: unknown): c is string => typeof c === 'string')
      : [];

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
          toleranceType: item.toleranceType === 'percent' ? 'percent' : 'absolute',
          unit: typeof item.unit === 'string' ? item.unit : undefined,
          explanation,
        });
      } else if (item.type === 'essay') {
        validQuestions.push({
          id,
          type: 'essay',
          prompt: item.prompt,
          maxPoints: typeof item.maxPoints === 'number' && item.maxPoints > 0 ? item.maxPoints : 2,
          sampleAnswer: typeof item.sampleAnswer === 'string' ? item.sampleAnswer : explanation,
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
        assignedClasses,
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
Lời giải: Theo định luật II Newton: $a = \\frac{F}{m} = \\frac{6}{2} = 3\\text{ m/s}^2$ (a đúng). Sau $2\\text{ s}$: $v = at = 6\\text{ m/s}$ (b sai), $s = \\frac{1}{2}at^2 = 6\\text{ m}$ (c đúng), $W_{\\text{đ}} = \\frac{1}{2}mv^2 = 36\\text{ J}$ (d sai).

Câu 3: Một ấm điện cung cấp nhiệt lượng $Q = 420\\text{ kJ}$ làm nóng $2\\text{ kg}$ nước từ $25^\\circ\\text{C}$ lên nhiệt độ cuối $t\\text{ }(^\\circ\\text{C})$. Biết nhiệt dung riêng của nước là $c = 4200\\text{ J/(kg.K)}$ và bỏ qua hao phí nhiệt. Tính nhiệt độ cuối $t$ (theo $^\\circ\\text{C}$).
Đáp án: 75 ± 0,1 | °C
Lời giải: Áp dụng công thức $Q = m c \\Delta t \\Rightarrow \\Delta t = \\frac{420000}{2 \\cdot 4200} = 50^\\circ\\text{C}$. Suy ra $t = 25 + 50 = 75^\\circ\\text{C}$.

Câu 4: [Tự luận - 2 điểm] Một lượng khí lí tưởng có thể tích $V_1 = 6\\text{ lít}$ ở áp suất $p_1 = 1\\text{ atm}$ và nhiệt độ $t_1 = 27^\\circ\\text{C}$. Người ta nén khí xuống còn $2\\text{ lít}$ đồng thời làm nhiệt độ tăng lên $127^\\circ\\text{C}$. Hãy trình bày chi tiết các bước tính áp suất mới $p_2$ và giải thích vì sao áp suất tăng mạnh.
Gợi ý chấm: 1) Đổi nhiệt độ sang Kelvin: $T_1 = 300\\text{ K}, T_2 = 400\\text{ K}$ (0,5đ). 2) Viết đúng phương trình trạng thái $\\frac{p_1V_1}{T_1} = \\frac{p_2V_2}{T_2}$ (0,5đ). 3) Thay số đúng ra $p_2 = 4\\text{ atm}$ (0,5đ). 4) Giải thích mật độ phân tử tăng 3 lần và động năng trung bình tăng $4/3$ lần nên số va chạm và xung lực tăng (0,5đ).`;

export const SAMPLE_JSON_TEMPLATE = JSON.stringify(
  {
    title: 'Đề kiểm tra mẫu đủ 4 dạng câu hỏi (có Tự luận)',
    description: 'Bộ đề mẫu chuẩn cấu trúc 3 phần trắc nghiệm kèm câu Tự luận chấm tay.',
    grade: 12,
    durationMinutes: 30,
    assignedClasses: ['12A1'],
    questions: [
      {
        id: 'sample_q1',
        type: 'single_choice',
        prompt: 'Trong hệ SI, đơn vị của nhiệt dung riêng $c$ là gì?',
        options: ['$\\text{J/kg}$', '$\\text{J/(kg.K)}$', '$\\text{J/K}$', '$\\text{W/(m.K)}$'],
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
          'Theo định luật Boyle, $pV = \\text{hằng số}$ nên áp suất tỉ lệ nghịch với thể tích (b sai).',
      },
      {
        id: 'sample_q3',
        type: 'short_answer',
        prompt:
          'Một mạch điện kín gồm nguồn có suất điện động $\\mathcal{E} = 12\\text{ V}$, điện trở trong $r = 1\\text{ }\\Omega$ nối với điện trở ngoài $R = 5\\text{ }\\Omega$. Tính cường độ dòng điện trong mạch (đơn vị Ampe).',
        correctValue: 2,
        tolerance: 0.01,
        unit: 'A',
        explanation: 'Theo định luật Ohm cho toàn mạch: $I = \\frac{\\mathcal{E}}{R + r} = \\frac{12}{5 + 1} = 2\\text{ A}$.',
      },
      {
        id: 'sample_q4',
        type: 'essay',
        prompt:
          'Trình bày định luật I Nhiệt động lực học, quy ước dấu của $A$ và $Q$, rồi tính độ biến thiên nội năng của khối khí khi nó nhận nhiệt lượng $200\\text{ J}$ và nở ra thực hiện công $80\\text{ J}$.',
        maxPoints: 2,
        sampleAnswer:
          '$\\Delta U = A + Q$. Khí nhận nhiệt $Q = +200\\text{ J}$, khí thực hiện công $A = -80\\text{ J} \\Rightarrow \\Delta U = 120\\text{ J}$.',
        explanation:
          'Phát biểu đúng công thức & quy ước dấu (1,0đ); thay đúng dấu $A = -80\\text{ J}, Q = +200\\text{ J}$ và kết luận $\\Delta U = +120\\text{ J}$ (1,0đ).',
      },
    ],
  },
  null,
  2,
);
