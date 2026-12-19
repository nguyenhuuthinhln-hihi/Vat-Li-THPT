import type { CognitiveLevel, Exam, Grade, Question, QuestionType } from '../types';

export interface PhysicsTopicInfo {
  id: string;
  name: string;
  grade: Grade;
  keywords: string[];
}

/**
 * Danh mục Chuyên đề Vật lí THPT chuẩn chương trình GDPT mới (Lớp 10, 11, 12)
 */
export const PHYSICS_TOPICS: PhysicsTopicInfo[] = [
  // LỚP 10
  {
    id: 'g10-dong-hoc',
    name: 'Động học',
    grade: 10,
    keywords: ['động học', 'rơi tự do', 'chuyển động', 'biến đổi đều', 'vận tốc', 'gia tốc', 'ném ngang'],
  },
  {
    id: 'g10-dong-luc-hoc',
    name: 'Động lực học',
    grade: 10,
    keywords: ['động lực học', 'newton', 'lực ma sát', 'hợp lực', 'lực đàn hồi', 'lực căng', 'trọng lực'],
  },
  {
    id: 'g10-cong-nang-luong',
    name: 'Công – Năng lượng – Công suất',
    grade: 10,
    keywords: ['công', 'công suất', 'động năng', 'thế năng', 'cơ năng', 'bảo toàn cơ năng', 'hiệu suất'],
  },
  {
    id: 'g10-dong-luong',
    name: 'Động lượng',
    grade: 10,
    keywords: ['động lượng', 'xung lượng', 'va chạm', 'bảo toàn động lượng'],
  },
  // LỚP 11
  {
    id: 'g11-dao-dong-co',
    name: 'Dao động cơ',
    grade: 11,
    keywords: ['dao động', 'điều hòa', 'con lắc lò xo', 'con lắc đơn', 'cộng hưởng', 'tắt dần'],
  },
  {
    id: 'g11-song-co',
    name: 'Sóng cơ',
    grade: 11,
    keywords: ['sóng cơ', 'giao thoa', 'sóng dừng', 'bước sóng', 'sóng âm', 'sóng điện từ'],
  },
  {
    id: 'g11-dien-truong',
    name: 'Điện trường',
    grade: 11,
    keywords: ['điện trường', 'coulomb', 'cu-lông', 'tụ điện', 'điện thế', 'hiệu điện thế', 'điện tích'],
  },
  {
    id: 'g11-dong-dien-khong-doi',
    name: 'Dòng điện không đổi',
    grade: 11,
    keywords: ['dòng điện không đổi', 'định luật ôm', 'định luật ohm', 'suất điện động', 'điện năng', 'công suất điện', 'toàn mạch'],
  },
  // LỚP 12
  {
    id: 'g12-vat-li-nhiet',
    name: 'Vật lí nhiệt',
    grade: 12,
    keywords: ['vật lí nhiệt', 'nội năng', 'nhiệt lượng', 'nhiệt dung riêng', 'nóng chảy', 'hóa hơi', 'nhiệt động lực học', 'cân bằng nhiệt'],
  },
  {
    id: 'g12-khi-li-tuong',
    name: 'Khí lí tưởng',
    grade: 12,
    keywords: ['khí lí tưởng', 'boyle', 'charles', 'clapeyron', 'đẳng nhiệt', 'đẳng áp', 'đẳng tích', 'áp suất khí', 'động học phân tử'],
  },
  {
    id: 'g12-tu-truong',
    name: 'Từ trường',
    grade: 12,
    keywords: ['từ trường', 'cảm ứng từ', 'lực từ', 'từ thông', 'cảm ứng điện từ', 'faraday', 'lenz', 'lorentz'],
  },
  {
    id: 'g12-dong-dien-xoay-chieu',
    name: 'Dòng điện xoay chiều',
    grade: 12,
    keywords: ['xoay chiều', 'máy biến áp', 'tổng trở', 'cộng hưởng điện', 'công suất xoay chiều', 'cảm kháng', 'dung kháng'],
  },
  {
    id: 'g12-vat-li-hat-nhan',
    name: 'Vật lí hạt nhân',
    grade: 12,
    keywords: ['hạt nhân', 'phóng xạ', 'độ hụt khối', 'năng lượng liên kết', 'phân hạch', 'nhiệt hạch', 'chu kì bán rã'],
  },
];

export interface CognitiveLevelInfo {
  id: CognitiveLevel;
  label: string;
  shortLabel: string;
  description: string;
  badgeClass: string;
}

export const COGNITIVE_LEVELS: CognitiveLevelInfo[] = [
  {
    id: 'nhan-biet',
    label: 'Nhận biết',
    shortLabel: 'NB',
    description: 'Nhắc lại khái niệm, đơn vị SI, công thức cơ bản',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  {
    id: 'thong-hieu',
    label: 'Thông hiểu',
    shortLabel: 'TH',
    description: 'Áp dụng công thức trực tiếp, đổi đơn vị, đọc đồ thị đơn giản',
    badgeClass:
      'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  },
  {
    id: 'van-dung',
    label: 'Vận dụng',
    shortLabel: 'VD',
    description: 'Kết hợp nhiều công thức, giải bài toán thực tiễn & đồ thị',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  {
    id: 'van-dung-cao',
    label: 'Vận dụng cao',
    shortLabel: 'VDC',
    description: 'Phân tích sâu, cực trị, bài toán tổng hợp phân loại điểm 9–10',
    badgeClass:
      'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
];

export const COGNITIVE_LEVEL_MAP: Record<CognitiveLevel, CognitiveLevelInfo> = {
  'nhan-biet': COGNITIVE_LEVELS[0],
  'thong-hieu': COGNITIVE_LEVELS[1],
  'van-dung': COGNITIVE_LEVELS[2],
  'van-dung-cao': COGNITIVE_LEVELS[3],
};

export interface MatrixRatioPreset {
  id: string;
  label: string;
  ratios: Record<CognitiveLevel, number>;
}

export const MATRIX_RATIO_PRESETS: MatrixRatioPreset[] = [
  {
    id: 'thpt-standard',
    label: 'Chuẩn Tốt nghiệp THPT (40% NB · 30% TH · 20% VD · 10% VDC)',
    ratios: { 'nhan-biet': 40, 'thong-hieu': 30, 'van-dung': 20, 'van-dung-cao': 10 },
  },
  {
    id: 'basic-review',
    label: 'Ôn tập nền tảng (50% NB · 35% TH · 15% VD · 0% VDC)',
    ratios: { 'nhan-biet': 50, 'thong-hieu': 35, 'van-dung': 15, 'van-dung-cao': 0 },
  },
  {
    id: 'advanced-hsg',
    label: 'Luyện điểm 9–10 / HSG (10% NB · 20% TH · 40% VD · 30% VDC)',
    ratios: { 'nhan-biet': 10, 'thong-hieu': 20, 'van-dung': 40, 'van-dung-cao': 30 },
  },
];

export function getTopicsByGrade(grade: Grade | 'all'): PhysicsTopicInfo[] {
  if (grade === 'all') return PHYSICS_TOPICS;
  return PHYSICS_TOPICS.filter((t) => t.grade === grade);
}

/**
 * Chuẩn hóa tên chuyên đề cũ / tự do về tên Chuyên đề chuẩn trong ma trận THPT
 */
export function normalizePhysicsTopic(rawTopic?: string, grade?: Grade, promptText?: string): string {
  const hay = `${rawTopic || ''} ${promptText || ''}`.toLowerCase();
  const candidates = grade ? PHYSICS_TOPICS.filter((t) => t.grade === grade) : PHYSICS_TOPICS;

  // Khớp chính xác tên chuyên đề trước
  if (rawTopic) {
    const exact = PHYSICS_TOPICS.find((t) => t.name.toLowerCase() === rawTopic.trim().toLowerCase());
    if (exact) return exact.name;
  }

  // Khớp theo từ khóa ưu tiên cùng khối lớp
  for (const t of candidates) {
    if (t.keywords.some((kw) => hay.includes(kw))) {
      return t.name;
    }
  }
  // Fallback toàn THPT
  for (const t of PHYSICS_TOPICS) {
    if (t.keywords.some((kw) => hay.includes(kw))) {
      return t.name;
    }
  }
  if (rawTopic && rawTopic.trim()) return rawTopic.trim();
  return candidates[0]?.name || 'Dao động cơ';
}

export function inferGradeFromTopic(topicName?: string, fallback: Grade = 12): Grade {
  if (!topicName) return fallback;
  const found = PHYSICS_TOPICS.find((t) => t.name.toLowerCase() === topicName.trim().toLowerCase());
  return found?.grade ?? fallback;
}

export function parseCognitiveLevelText(raw?: string): CognitiveLevel | undefined {
  if (!raw) return undefined;
  const norm = raw
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');

  if (norm === 'vdc' || norm.includes('van dung cao') || norm.includes('van-dung-cao') || norm.includes('nang cao')) {
    return 'van-dung-cao';
  }
  if (norm === 'vd' || norm.includes('van dung') || norm.includes('van-dung')) {
    return 'van-dung';
  }
  if (norm === 'th' || norm.includes('thong hieu') || norm.includes('thong-hieu')) {
    return 'thong-hieu';
  }
  if (norm === 'nb' || norm.includes('nhan biet') || norm.includes('nhan-biet') || norm.includes('co ban')) {
    return 'nhan-biet';
  }
  return undefined;
}

export function inferCognitiveLevel(question: Question): CognitiveLevel {
  if (question.cognitiveLevel) return question.cognitiveLevel;
  if (question.type === 'essay') return 'van-dung';
  if (question.type === 'short_answer') return 'van-dung';
  if (question.type === 'true_false') return 'thong-hieu';
  const prompt = question.prompt.toLowerCase();
  if (prompt.includes('tính') || prompt.includes('bao nhiêu') || prompt.includes('tìm')) {
    return 'thong-hieu';
  }
  return 'nhan-biet';
}

export function enrichQuestionMetadata(question: Question, fallbackGrade?: Grade): Question {
  const grade =
    question.grade ??
    (question.topic ? inferGradeFromTopic(question.topic, fallbackGrade ?? 12) : fallbackGrade ?? 12);
  const topic = normalizePhysicsTopic(question.topic, grade, question.prompt);
  const cognitiveLevel = inferCognitiveLevel(question);
  return {
    ...question,
    grade,
    topic,
    cognitiveLevel,
  };
}

/**
 * Tổng hợp toàn bộ ngân hàng câu hỏi (Ngân hàng có sẵn + Câu hỏi GV lưu + Câu hỏi trong các bộ đề),
 * loại trùng theo nội dung đề bài chuẩn hóa.
 */
export function buildUnifiedQuestionBank(
  builtInBank: Question[],
  teacherBank: Question[],
  allExams: Exam[],
): Array<Question & { source: 'teacher_bank' | 'builtin_bank' | 'exam'; sourceLabel: string }> {
  const seenPrompts = new Set<string>();
  const result: Array<
    Question & { source: 'teacher_bank' | 'builtin_bank' | 'exam'; sourceLabel: string }
  > = [];

  const pushUnique = (
    q: Question,
    source: 'teacher_bank' | 'builtin_bank' | 'exam',
    sourceLabel: string,
    fallbackGrade?: Grade,
  ) => {
    const key = q.prompt.trim().toLowerCase().replace(/\s+/g, ' ');
    if (!key || seenPrompts.has(key)) return;
    seenPrompts.add(key);
    const enriched = enrichQuestionMetadata(q, fallbackGrade);
    result.push({ ...enriched, source, sourceLabel });
  };

  teacherBank.forEach((q) => pushUnique(q, 'teacher_bank', 'Ngân hàng giáo viên'));
  builtInBank.forEach((q) => pushUnique(q, 'builtin_bank', 'Ngân hàng chuẩn THPT'));
  allExams.forEach((ex) => {
    const g = ex.grade === 'all' ? undefined : ex.grade;
    ex.questions.forEach((q) => pushUnique(q, 'exam', ex.title, g));
  });

  return result;
}

export interface MatrixSlotRequest {
  topic: string;
  grade: Grade;
  cognitiveLevel: CognitiveLevel;
  type: QuestionType;
  count: number;
}

export interface MatrixGenerationInput {
  topicCounts: Record<string, number>; // topicName -> số câu mong muốn
  levelRatios: Record<CognitiveLevel, number>; // % (VD: 40, 30, 20, 10)
  typeCounts: Record<QuestionType, number>; // số lượng theo dạng câu hỏi
}

/**
 * Phân bổ số nguyên theo tỷ lệ phần trăm sao cho tổng khớp chính xác totalCount
 * (phương pháp Largest Remainder / Hamilton).
 */
export function distributeByRatio<K extends string>(
  totalCount: number,
  ratios: Record<K, number>,
  keys: K[],
): Record<K, number> {
  const result = {} as Record<K, number>;
  keys.forEach((k) => {
    result[k] = 0;
  });
  if (totalCount <= 0) return result;

  const weightSum = keys.reduce((s, k) => s + Math.max(0, ratios[k] || 0), 0);
  if (weightSum <= 0) {
    result[keys[0]] = totalCount;
    return result;
  }

  const exact = keys.map((k) => {
    const val = (totalCount * Math.max(0, ratios[k] || 0)) / weightSum;
    return { key: k, floor: Math.floor(val), rem: val - Math.floor(val) };
  });

  let assigned = 0;
  exact.forEach((e) => {
    result[e.key] = e.floor;
    assigned += e.floor;
  });

  exact.sort((a, b) => b.rem - a.rem);
  for (let i = 0; i < totalCount - assigned; i++) {
    result[exact[i % exact.length].key] += 1;
  }

  return result;
}

/**
 * Xây dựng danh sách ô ma trận (Chuyên đề × Mức độ × Dạng câu hỏi)
 */
export function buildMatrixSlots(input: MatrixGenerationInput): {
  totalQuestions: number;
  levelTargets: Record<CognitiveLevel, number>;
  slots: MatrixSlotRequest[];
} {
  const activeTopics = Object.entries(input.topicCounts)
    .filter(([, cnt]) => cnt > 0)
    .map(([topic, count]) => ({
      topic,
      grade: inferGradeFromTopic(topic, 12),
      count: Math.round(count),
    }));

  const totalQuestions = activeTopics.reduce((s, t) => s + t.count, 0);
  const levelKeys: CognitiveLevel[] = ['nhan-biet', 'thong-hieu', 'van-dung', 'van-dung-cao'];
  const levelTargets = distributeByRatio(totalQuestions, input.levelRatios, levelKeys);

  // Chuẩn hóa danh sách dạng câu hỏi theo tổng totalQuestions
  const typeKeys: QuestionType[] = ['single_choice', 'true_false', 'short_answer', 'essay'];
  const typeQueue: QuestionType[] = [];
  const rawTypeSum = typeKeys.reduce((s, k) => s + Math.max(0, Math.round(input.typeCounts[k] || 0)), 0);

  if (rawTypeSum === totalQuestions && totalQuestions > 0) {
    typeKeys.forEach((k) => {
      for (let i = 0; i < Math.round(input.typeCounts[k] || 0); i++) {
        typeQueue.push(k);
      }
    });
  } else if (totalQuestions > 0) {
    // Tự chia theo tỷ lệ các dạng câu đã chọn
    const distributedTypes = distributeByRatio(
      totalQuestions,
      rawTypeSum > 0
        ? input.typeCounts
        : { single_choice: 70, true_false: 15, short_answer: 15, essay: 0 },
      typeKeys,
    );
    typeKeys.forEach((k) => {
      for (let i = 0; i < distributedTypes[k]; i++) {
        typeQueue.push(k);
      }
    });
  }

  // Tạo hàng đợi mức độ nhận thức
  const levelQueue: CognitiveLevel[] = [];
  levelKeys.forEach((lvl) => {
    for (let i = 0; i < levelTargets[lvl]; i++) {
      levelQueue.push(lvl);
    }
  });

  // Phân bổ xen kẽ để các chuyên đề đều nhận được sự kết hợp cân đối giữa mức độ & dạng câu
  const slotMap = new Map<string, MatrixSlotRequest>();
  let cursor = 0;

  // Ưu tiên trải đều chuyên đề theo vòng tròn
  const remainingByTopic = activeTopics.map((t) => ({ ...t }));
  while (cursor < totalQuestions) {
    let progressed = false;
    for (const t of remainingByTopic) {
      if (t.count <= 0) continue;
      const lvl = levelQueue[cursor] ?? 'thong-hieu';
      const qType = typeQueue[cursor] ?? 'single_choice';
      const key = `${t.topic}__${lvl}__${qType}`;
      const existing = slotMap.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        slotMap.set(key, {
          topic: t.topic,
          grade: t.grade,
          cognitiveLevel: lvl,
          type: qType,
          count: 1,
        });
      }
      t.count -= 1;
      cursor += 1;
      progressed = true;
      if (cursor >= totalQuestions) break;
    }
    if (!progressed) break;
  }

  return {
    totalQuestions,
    levelTargets,
    slots: Array.from(slotMap.values()),
  };
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Bốc ngẫu nhiên câu hỏi từ Ngân hàng theo đúng Ma trận (ưu tiên khớp chính xác Topic + Level + Type,
 * sau đó nới lỏng dần nếu bật allowRelaxedFallback, và báo rõ các ô còn thiếu để có thể gọi Gemini AI bù).
 */
export function sampleMatrixExamFromBank(
  pool: Question[],
  slots: MatrixSlotRequest[],
  allowRelaxedFallback: boolean,
): {
  selected: Question[];
  missingSlots: MatrixSlotRequest[];
  exactMatchCount: number;
  relaxedMatchCount: number;
} {
  const usedIds = new Set<string>();
  const selected: Question[] = [];
  const missingSlots: MatrixSlotRequest[] = [];
  let exactMatchCount = 0;
  let relaxedMatchCount = 0;

  const shuffledPool = shuffleArray(pool).map((q) => enrichQuestionMetadata(q));

  for (const slot of slots) {
    let needed = slot.count;

    // 1. Khớp chính xác: Chuyên đề + Mức độ + Dạng câu hỏi
    const exactCandidates = shuffledPool.filter(
      (q) =>
        !usedIds.has(q.id) &&
        q.topic === slot.topic &&
        q.cognitiveLevel === slot.cognitiveLevel &&
        q.type === slot.type,
    );
    for (const q of exactCandidates) {
      if (needed <= 0) break;
      usedIds.add(q.id);
      selected.push({ ...q, id: `mtx_${Date.now()}_${selected.length}_${Math.random().toString(36).slice(2, 5)}` });
      exactMatchCount += 1;
      needed -= 1;
    }

    // 2. Nếu cho phép bù linh hoạt trong ngân hàng: khớp Chuyên đề + Mức độ (bất kỳ dạng) hoặc Chuyên đề + Dạng
    if (needed > 0 && allowRelaxedFallback) {
      const sameTopicAndLevel = shuffledPool.filter(
        (q) => !usedIds.has(q.id) && q.topic === slot.topic && q.cognitiveLevel === slot.cognitiveLevel,
      );
      for (const q of sameTopicAndLevel) {
        if (needed <= 0) break;
        usedIds.add(q.id);
        selected.push({ ...q, id: `mtx_${Date.now()}_${selected.length}_${Math.random().toString(36).slice(2, 5)}` });
        relaxedMatchCount += 1;
        needed -= 1;
      }
    }

    if (needed > 0 && allowRelaxedFallback) {
      const sameTopicAnyLevel = shuffledPool.filter(
        (q) => !usedIds.has(q.id) && q.topic === slot.topic && q.type === slot.type,
      );
      for (const q of sameTopicAnyLevel) {
        if (needed <= 0) break;
        usedIds.add(q.id);
        selected.push({ ...q, id: `mtx_${Date.now()}_${selected.length}_${Math.random().toString(36).slice(2, 5)}` });
        relaxedMatchCount += 1;
        needed -= 1;
      }
    }

    if (needed > 0 && allowRelaxedFallback) {
      const sameTopicAny = shuffledPool.filter((q) => !usedIds.has(q.id) && q.topic === slot.topic);
      for (const q of sameTopicAny) {
        if (needed <= 0) break;
        usedIds.add(q.id);
        selected.push({ ...q, id: `mtx_${Date.now()}_${selected.length}_${Math.random().toString(36).slice(2, 5)}` });
        relaxedMatchCount += 1;
        needed -= 1;
      }
    }

    if (needed > 0) {
      missingSlots.push({ ...slot, count: needed });
    }
  }

  // Sắp xếp lại đúng thứ tự chuẩn đề thi tốt nghiệp THPT: Phần I (TN) -> Phần II (Đ/S) -> Phần III (TLN) -> Phần IV (Tự luận)
  const typeOrder: Record<QuestionType, number> = {
    single_choice: 1,
    true_false: 2,
    short_answer: 3,
    essay: 4,
  };
  selected.sort((a, b) => typeOrder[a.type] - typeOrder[b.type]);

  return { selected, missingSlots, exactMatchCount, relaxedMatchCount };
}
