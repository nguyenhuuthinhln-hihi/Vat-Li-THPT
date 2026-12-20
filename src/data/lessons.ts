import type { Lesson, PhysicsDomainId } from '../types';

const THPT_LESSON_META: Record<
  string,
  { domainId: PhysicsDomainId; relatedTopic: string; applicableConditions: string[] }
> = {
  'l10-c1-dong-hoc': {
    domainId: 'classical-mechanics',
    relatedTopic: 'Động học',
    applicableConditions: [
      'Các công thức $v = v_0 + at$, $d = v_0 t + \\frac{1}{2}at^2$ chỉ đúng khi gia tốc $\\vec{a} = \\text{const}$ (chuyển động thẳng biến đổi đều).',
      'Sự rơi tự do lí tưởng bỏ qua lực cản không khí và độ cao rơi nhỏ hơn nhiều so với bán kính Trái Đất ($h \\ll R_{\\text{TĐ}}$) để $g \\approx \\text{const}$.',
      'Vận tốc vật nhỏ hơn rất nhiều tốc độ ánh sáng ($v \\ll c$), thuộc giới hạn cơ học cổ điển.',
    ],
  },
  'l10-c2-dong-luc-hoc': {
    domainId: 'classical-mechanics',
    relatedTopic: 'Động lực học',
    applicableConditions: [
      'Định luật I và II Newton chỉ nghiệm đúng trực tiếp trong hệ quy chiếu quán tính; trong hệ quy chiếu phi quán tính phải bổ sung lực quán tính $\\vec{F}_{\\text{qt}} = -m\\vec{a}_0$.',
      'Dạng $\\vec{F} = m\\vec{a}$ áp dụng cho chất điểm hoặc khối tâm vật rắn có khối lượng $m$ không đổi ($v \\ll c$).',
      'Định luật Hooke $F_{\\text{đh}} = k|\\Delta\\ell|$ chỉ đúng trong giới hạn đàn hồi của lò xo.',
    ],
  },
  'l10-c3-nang-luong': {
    domainId: 'classical-mechanics',
    relatedTopic: 'Công – Năng lượng – Công suất',
    applicableConditions: [
      'Định luật bảo toàn cơ năng $W = W_{\\text{đ}} + W_t = \\text{const}$ chỉ áp dụng cho hệ kín không chịu tác dụng của lực không thế (như lực ma sát, lực cản không khí).',
      'Biểu thức thế năng trọng trường $W_t = mgh$ đúng gần mặt đất ($h \\ll R_{\\text{TĐ}}$); ở quy mô thiên văn phải dùng $W_t = -G\\frac{Mm}{r}$.',
    ],
  },
  'l11-c1-dao-dong-dieu-hoa': {
    domainId: 'oscillations-waves',
    relatedTopic: 'Dao động cơ',
    applicableConditions: [
      'Con lắc lò xo dao động điều hòa khi bỏ qua ma sát, lò xo nhẹ và biến dạng nằm trong giới hạn đàn hồi.',
      'Con lắc đơn chỉ dao động điều hòa gần đúng khi góc lệch nhỏ ($\\alpha_0 \\le 10\\degree$, $\\sin\\alpha \\approx \\alpha$) và bỏ qua lực cản môi trường.',
    ],
  },
  'l11-c2-song-co': {
    domainId: 'oscillations-waves',
    relatedTopic: 'Sóng cơ',
    applicableConditions: [
      'Sóng cơ chỉ truyền được trong môi trường vật chất đàn hồi (rắn, lỏng, khí), không truyền được trong chân không.',
      'Điều kiện giao thoa ổn định: hai nguồn kết hợp phải có cùng tần số và hiệu số pha không đổi theo thời gian.',
    ],
  },
  'l11-c3-dien-truong': {
    domainId: 'electromagnetism',
    relatedTopic: 'Điện trường',
    applicableConditions: [
      'Định luật Coulomb áp dụng cho hai điện tích điểm đứng yên trong chân không hoặc điện môi đồng chất, đẳng hướng, vô hạn.',
      'Hệ thức $U = E \\cdot d$ chỉ áp dụng cho điện trường đều ($\\vec{E} = \\text{const}$).',
    ],
  },
  'l11-c4-dong-dien': {
    domainId: 'electromagnetism',
    relatedTopic: 'Dòng điện không đổi',
    applicableConditions: [
      'Định luật Ohm cho đoạn mạch $I = U/R$ chỉ nghiệm đúng với vật dẫn tuyến tính (kim loại ở nhiệt độ không đổi); không áp dụng cho điốt bán dẫn hay chất khí.',
      'Định luật Ohm toàn mạch $I = \\frac{\\mathcal{E}}{R+r}$ áp dụng cho mạch điện một chiều không đổi chỉ chứa điện trở thuần.',
    ],
  },
  'l12-c1-vat-li-nhiet': {
    domainId: 'thermodynamics-statmech',
    relatedTopic: 'Vật lí nhiệt',
    applicableConditions: [
      'Công thức $Q = mc\\Delta t$ chỉ áp dụng trong một pha duy nhất (không có sự chuyển thể) và nhiệt dung riêng $c$ coi là hằng số trong khoảng nhiệt độ xét.',
      'Phương trình cân bằng nhiệt $Q_{\\text{tỏa}} = Q_{\\text{thu}}$ yêu cầu hệ cô lập nhiệt với môi trường bên ngoài.',
    ],
  },
  'l12-c2-khi-li-tuong': {
    domainId: 'thermodynamics-statmech',
    relatedTopic: 'Khí lí tưởng',
    applicableConditions: [
      'Mô hình khí lí tưởng đúng gần đúng cho khí thực ở áp suất thấp và nhiệt độ cao (mật độ loãng, kích thước phân tử và lực hút Van der Waals không đáng kể).',
      'Khi mật độ lớn hoặc gần điểm hóa lỏng phải dùng phương trình Van der Waals $\\left(p + \\frac{a n^2}{V^2}\\right)(V - nb) = nRT$.',
    ],
  },
  'l12-c3-tu-truong': {
    domainId: 'electromagnetism',
    relatedTopic: 'Từ trường',
    applicableConditions: [
      'Công thức lực từ $F = BI\\ell\\sin\\alpha$ áp dụng cho đoạn dây dẫn thẳng đặt trong từ trường đều.',
      'Định luật cảm ứng điện từ Faraday $e_c = -N\\dv{\\Phi}{t}$ đúng tổng quát cho mọi mạch kín đứng yên hoặc chuyển động trong từ trường biến thiên.',
    ],
  },
};

const RAW_SAMPLE_LESSONS: Lesson[] = [
  // ===================== LỚP 10 =====================
  {
    id: 'l10-c1-dong-hoc',
    grade: 10,
    chapterId: 'l10-c1',
    chapterTitle: 'Chương 1: Động học',
    title: 'Chuyển động thẳng biến đổi đều & Sự rơi tự do',
    summary:
      'Chuyển động thẳng biến đổi đều có quỹ đạo là đường thẳng và gia tốc $\\vec{a}$ không đổi theo thời gian. Sự rơi tự do là trường hợp đặc biệt của chuyển động thẳng nhanh dần đều theo phương thẳng đứng hướng xuống với gia tốc trọng trường $g \\approx 9,8\\text{ m/s}^2$.',
    keyPoints: [
      'Độ dịch chuyển $d$ là đại lượng vectơ nối vị trí đầu và vị trí cuối; khi vật đi thẳng không đổi chiều thì $d = s$.',
      'Vật chuyển động nhanh dần đều khi $\\vec{a}$ cùng chiều $\\vec{v}$ ($a \\cdot v > 0$); chậm dần đều khi $\\vec{a}$ ngược chiều $\\vec{v}$ ($a \\cdot v < 0$).',
      'Đồ thị vận tốc – thời gian $(v - t)$ là đường thẳng có hệ số góc bằng gia tốc $a$; diện tích hình phẳng giới hạn bởi đồ thị và trục $t$ bằng độ dịch chuyển $d$.',
      'Sự rơi tự do chỉ chịu tác dụng của trọng lực (bỏ qua sức cản không khí), vận tốc ban đầu $v_0 = 0$.',
    ],
    formulas: [
      {
        id: 'f10-1-1',
        name: 'Vận tốc tức thời',
        latex: 'v = v_0 + a t',
        variables: [
          { symbol: 'v, v_0', meaning: 'Vận tốc tại thời điểm $t$ và vận tốc ban đầu', unit: 'm/s' },
          { symbol: 'a', meaning: 'Gia tốc chuyển động', unit: 'm/s²' },
          { symbol: 't', meaning: 'Thời gian chuyển động', unit: 's' },
        ],
      },
      {
        id: 'f10-1-2',
        name: 'Độ dịch chuyển',
        latex: 'd = v_0 t + \\frac{1}{2} a t^2',
        variables: [
          { symbol: 'd', meaning: 'Độ dịch chuyển của vật', unit: 'm' },
          { symbol: 'v_0', meaning: 'Vận tốc ban đầu', unit: 'm/s' },
          { symbol: 'a', meaning: 'Gia tốc không đổi', unit: 'm/s²' },
        ],
      },
      {
        id: 'f10-1-3',
        name: 'Công thức độc lập với thời gian',
        latex: 'v^2 - v_0^2 = 2 a d',
        note: 'Rất hữu ích khi bài toán không cho hoặc không hỏi thời gian $t$.',
        variables: [
          { symbol: 'v, v_0', meaning: 'Vận tốc cuối và vận tốc đầu', unit: 'm/s' },
          { symbol: 'a', meaning: 'Gia tốc', unit: 'm/s²' },
          { symbol: 'd', meaning: 'Độ dịch chuyển', unit: 'm' },
        ],
      },
      {
        id: 'f10-1-4',
        name: 'Sự rơi tự do từ độ cao h',
        latex: 'h = \\frac{1}{2} g t^2 \\quad ; \\quad v = g t = \\sqrt{2gh}',
        variables: [
          { symbol: 'h', meaning: 'Độ cao thả vật', unit: 'm' },
          { symbol: 'g', meaning: 'Gia tốc rơi tự do ($\\approx 9,8$ hoặc $10$)', unit: 'm/s²' },
          { symbol: 't', meaning: 'Thời gian rơi', unit: 's' },
        ],
      },
    ],
    pitfalls: [
      'Nhầm lẫn dấu của gia tốc: $a < 0$ KHÔNG đồng nghĩa với chậm dần đều nếu $v < 0$. Phải xét dấu tích $a \\cdot v$.',
      'Quên đổi đơn vị vận tốc từ $\\text{km/h}$ sang $\\text{m/s}$ (chia cho $3,6$).',
      'Khi vật chuyển động chậm dần đều rồi dừng lại, không thay $t$ lớn hơn thời gian dừng $t_{\\text{dừng}} = -v_0 / a$ vào công thức $d = v_0 t + \\frac{1}{2}at^2$.',
    ],
    examples: [
      {
        id: 'ex10-1-1',
        title: 'Ô tô hãm phanh chậm dần đều',
        problem:
          'Một ô tô đang chạy với vận tốc $54\\text{ km/h}$ thì hãm phanh chuyển động thẳng chậm dần đều với gia tốc có độ lớn $2,5\\text{ m/s}^2$. Tính quãng đường ô tô đi được từ lúc hãm phanh đến khi dừng hẳn.',
        solution:
          'Chọn chiều dương là chiều chuyển động ban đầu của ô tô.\nĐổi vận tốc đầu: $v_0 = \\frac{54}{3,6} = 15\\text{ m/s}$.\nDo chuyển động chậm dần đều nên $a = -2,5\\text{ m/s}^2$. Khi dừng hẳn: $v = 0$.\nÁp dụng công thức độc lập thời gian:\n$$v^2 - v_0^2 = 2 a s \\Rightarrow s = \\frac{0^2 - 15^2}{2 \\cdot (-2,5)} = \\frac{-225}{-5} = 45\\text{ m}.$$',
        answer: '$s = 45\\text{ m}$',
      },
    ],
    tags: ['động học', 'biến đổi đều', 'rơi tự do', 'vận tốc', 'gia tốc', 'lớp 10'],
  },
  {
    id: 'l10-c2-dong-luc-hoc',
    grade: 10,
    chapterId: 'l10-c2',
    chapterTitle: 'Chương 2: Động lực học',
    title: 'Ba định luật Newton & Các lực cơ học',
    summary:
      'Động lực học giải thích nguyên nhân làm thay đổi trạng thái chuyển động của vật thông qua khái niệm lực, khối lượng và ba định luật Newton, kết hợp các lực thường gặp: trọng lực, lực ma sát, lực căng dây và phản lực pháp tuyến.',
    keyPoints: [
      'Định luật I Newton (Quán tính): Nếu hợp lực tác dụng lên vật bằng $\\vec{0}$, vật đứng yên sẽ tiếp tục đứng yên, vật đang chuyển động sẽ tiếp tục chuyển động thẳng đều.',
      'Định luật II Newton: Gia tốc của vật cùng hướng với hợp lực, tỉ lệ thuận với độ lớn hợp lực và tỉ lệ nghịch với khối lượng của vật.',
      'Định luật III Newton: Lực và phản lực xuất hiện theo cặp, cùng phương, ngược chiều, cùng độ lớn nhưng đặt lên HAI vật khác nhau nên không triệt tiêu nhau.',
      'Lực ma sát trượt ngược chiều chuyển động tương đối và tỉ lệ với áp lực pháp tuyến $N$, không phụ thuộc vào diện tích tiếp xúc.',
    ],
    formulas: [
      {
        id: 'f10-2-1',
        name: 'Định luật II Newton',
        latex: '\\vec{F}_{\\text{hl}} = m \\vec{a} \\quad \\Longleftrightarrow \\quad \\vec{a} = \\frac{\\vec{F}_{\\text{hl}}}{m}',
        variables: [
          { symbol: '\\vec{F}_{\\text{hl}}', meaning: 'Hợp lực tác dụng lên vật', unit: 'N' },
          { symbol: 'm', meaning: 'Khối lượng của vật', unit: 'kg' },
          { symbol: '\\vec{a}', meaning: 'Gia tốc của vật', unit: 'm/s²' },
        ],
      },
      {
        id: 'f10-2-2',
        name: 'Trọng lực & Định luật III Newton',
        latex: '\\vec{P} = m\\vec{g} \\quad ; \\quad \\vec{F}_{AB} = -\\vec{F}_{BA}',
        variables: [
          { symbol: 'P', meaning: 'Trọng lượng (độ lớn trọng lực)', unit: 'N' },
          { symbol: 'g', meaning: 'Gia tốc rơi tự do', unit: 'm/s²' },
        ],
      },
      {
        id: 'f10-2-3',
        name: 'Lực ma sát trượt',
        latex: 'F_{\\text{mst}} = \\mu_t N',
        note: 'Trên mặt phẳng nghiêng góc $\\alpha$ (không có lực ép thêm): $N = mg\\cos\\alpha$.',
        variables: [
          { symbol: 'F_{\\text{mst}}', meaning: 'Độ lớn lực ma sát trượt', unit: 'N' },
          { symbol: '\\mu_t', meaning: 'Hệ số ma sát trượt (không thứ nguyên)', unit: '—' },
          { symbol: 'N', meaning: 'Độ lớn áp lực vuông góc mặt tiếp xúc', unit: 'N' },
        ],
      },
    ],
    pitfalls: [
      'Luôn cho rằng $N = mg$ là SAI khi vật nằm trên mặt phẳng nghiêng hoặc có lực kéo xiên góc $\\theta$ (lúc đó $N = mg - F\\sin\\theta$).',
      'Nhầm cặp lực–phản lực (đặt vào 2 vật khác nhau) với hai lực cân bằng (đặt vào cùng 1 vật).',
      'Không chiếu đầy đủ các vectơ lực lên hai trục $Ox, Oy$ trước khi thay số.',
    ],
    examples: [
      {
        id: 'ex10-2-1',
        title: 'Kéo vật trên mặt phẳng ngang có ma sát',
        problem:
          'Một khối gỗ khối lượng $m = 4\\text{ kg}$ nằm trên sàn ngang có hệ số ma sát trượt $\\mu = 0,25$. Tác dụng lực kéo ngang $F = 18\\text{ N}$. Lấy $g = 10\\text{ m/s}^2$. Tính gia tốc của khối gỗ.',
        solution:
          'Trên phương thẳng đứng $Oy$: $N = P = mg = 4 \\cdot 10 = 40\\text{ N}$.\nĐộ lớn lực ma sát trượt: $F_{\\text{mst}} = \\mu N = 0,25 \\cdot 40 = 10\\text{ N}$.\nChiếu phương trình định luật II Newton lên phương ngang $Ox$ theo chiều chuyển động:\n$$F - F_{\\text{mst}} = ma \\Rightarrow a = \\frac{18 - 10}{4} = 2\\text{ m/s}^2.$$',
        answer: '$a = 2\\text{ m/s}^2$',
      },
    ],
    tags: ['động lực học', 'newton', 'lực ma sát', 'hợp lực', 'trọng lực', 'lớp 10'],
  },
  {
    id: 'l10-c3-nang-luong',
    grade: 10,
    chapterId: 'l10-c3',
    chapterTitle: 'Chương 3: Năng lượng, Công, Công suất',
    title: 'Công, Động năng, Thế năng & Định luật bảo toàn cơ năng',
    summary:
      'Năng lượng có thể truyền từ vật này sang vật khác hoặc chuyển hóa giữa các dạng thông qua việc thực hiện công. Trong trường trọng lực không có ma sát hay lực cản, cơ năng của vật được bảo toàn.',
    keyPoints: [
      'Công cơ học $A$ là đại lượng vô hướng, có thể dương (lực phát động), âm (lực cản) hoặc bằng $0$ (lực vuông góc với độ dịch chuyển).',
      'Độ biến thiên động năng của vật bằng tổng công của tất cả các ngoại lực tác dụng lên vật (Định lí động năng).',
      'Thế năng trọng trường phụ thuộc vào vị trí chọn mốc thế năng ($h = 0$), nhưng độ biến thiên thế năng không phụ thuộc mốc.',
      'Khi có lực ma sát hay lực cản, độ giảm cơ năng bằng độ lớn công của lực cản: $W_2 - W_1 = A_{\\text{cản}}$.',
    ],
    formulas: [
      {
        id: 'f10-3-1',
        name: 'Công cơ học & Công suất',
        latex: 'A = F \\cdot d \\cdot \\cos\\alpha \\quad ; \\quad \\mathcal{P} = \\frac{A}{t} = F \\cdot v \\cdot \\cos\\alpha',
        variables: [
          { symbol: 'A', meaning: 'Công của lực không đổi $F$', unit: 'J' },
          { symbol: '\\alpha', meaning: 'Góc hợp bởi $\\vec{F}$ và vectơ dịch chuyển $\\vec{d}$', unit: 'rad / °' },
          { symbol: '\\mathcal{P}', meaning: 'Công suất', unit: 'W' },
        ],
      },
      {
        id: 'f10-3-2',
        name: 'Động năng & Định lí động năng',
        latex: 'W_{\\text{đ}} = \\frac{1}{2} m v^2 \\quad ; \\quad \\Delta W_{\\text{đ}} = W_{\\text{đ}2} - W_{\\text{đ}1} = A_{\\text{ngoại lực}}',
        variables: [
          { symbol: 'W_{\\text{đ}}', meaning: 'Động năng của vật', unit: 'J' },
          { symbol: 'm', meaning: 'Khối lượng vật', unit: 'kg' },
          { symbol: 'v', meaning: 'Tốc độ vật', unit: 'm/s' },
        ],
      },
      {
        id: 'f10-3-3',
        name: 'Thế năng trọng trường & Bảo toàn cơ năng',
        latex: 'W_t = m g h \\quad ; \\quad W = W_{\\text{đ}} + W_t = \\frac{1}{2}mv^2 + mgh = \\text{hằng số}',
        variables: [
          { symbol: 'W_t', meaning: 'Thế năng trọng trường', unit: 'J' },
          { symbol: 'h', meaning: 'Độ cao so với mốc thế năng', unit: 'm' },
          { symbol: 'W', meaning: 'Cơ năng toàn phần', unit: 'J' },
        ],
      },
    ],
    pitfalls: [
      'Áp dụng bảo toàn cơ năng trong bài toán CÓ ma sát là sai; phải dùng $W_2 - W_1 = A_{F_{\\text{ms}}}$ (với $A_{F_{\\text{ms}}} < 0$).',
      'Quên đổi đơn vị công suất từ $\\text{kW}$ sang $\\text{W}$ hoặc quên hiệu suất $H = \\frac{\\mathcal{P}_{\\text{ích}}}{\\mathcal{P}_{\\text{toàn phần}}}$.',
    ],
    examples: [
      {
        id: 'ex10-3-1',
        title: 'Ném vật thẳng đứng lên cao',
        problem:
          'Từ mặt đất, ném một quả bóng khối lượng $m = 0,5\\text{ kg}$ thẳng đứng lên cao với vận tốc ban đầu $v_0 = 10\\text{ m/s}$. Bỏ qua sức cản không khí, lấy $g = 10\\text{ m/s}^2$. Tìm độ cao cực đại và vị trí mà động năng bằng thế năng.',
        solution:
          'Chọn mốc thế năng tại mặt đất ($h = 0$).\nCơ năng ban đầu: $W = \\frac{1}{2}mv_0^2 = \\frac{1}{2}\\cdot 0,5 \\cdot 10^2 = 25\\text{ J}$.\nTại độ cao cực đại $h_{\\max}$ ($v = 0$): $mgh_{\\max} = W \\Rightarrow h_{\\max} = \\frac{25}{0,5 \\cdot 10} = 5\\text{ m}$.\nKhi $W_{\\text{đ}} = W_t \\Rightarrow W = 2W_t = 2mgh \\Rightarrow h = \\frac{h_{\\max}}{2} = 2,5\\text{ m}$.',
        answer: '$h_{\\max} = 5\\text{ m}$ và $h = 2,5\\text{ m}$',
      },
    ],
    tags: ['công', 'công suất', 'động năng', 'thế năng', 'cơ năng', 'bảo toàn', 'lớp 10'],
  },

  // ===================== LỚP 11 =====================
  {
    id: 'l11-c1-dao-dong-dieu-hoa',
    grade: 11,
    chapterId: 'l11-c1',
    chapterTitle: 'Chương 1: Dao động',
    title: 'Dao động điều hòa & Năng lượng trong dao động',
    summary:
      'Dao động điều hòa là dao động mà li độ của vật là một hàm côsin (hoặc sin) theo thời gian. Vận tốc sớm pha $\\frac{\\pi}{2}$ so với li độ, gia tốc ngược pha với li độ và luôn hướng về vị trí cân bằng.',
    keyPoints: [
      'Biên độ $A > 0$, tần số góc $\\omega > 0$, pha ban đầu $\\varphi$ xác định trạng thái dao động tại $t = 0$.',
      'Tại vị trí cân bằng ($x = 0$): tốc độ đạt cực đại $v_{\\max} = \\omega A$, gia tốc $a = 0$, động năng cực đại.',
      'Tại vị trí biên ($x = \\pm A$): vận tốc $v = 0$, độ lớn gia tốc cực đại $a_{\\max} = \\omega^2 A$, thế năng cực đại.',
      'Động năng và thế năng biến thiên tuần hoàn với tần số góc $2\\omega$ (chu kì $T/2$), còn cơ năng $W$ không đổi.',
    ],
    formulas: [
      {
        id: 'f11-1-1',
        name: 'Phương trình li độ, vận tốc, gia tốc',
        latex: 'x = A\\cos(\\omega t + \\varphi) \\quad ; \\quad v = -\\omega A\\sin(\\omega t + \\varphi) \\quad ; \\quad a = -\\omega^2 x',
        variables: [
          { symbol: 'x, A', meaning: 'Li độ và biên độ dao động', unit: 'm (hoặc cm)' },
          { symbol: '\\omega', meaning: 'Tần số góc ($\\omega = 2\\pi f = 2\\pi/T$)', unit: 'rad/s' },
          { symbol: '\\varphi', meaning: 'Pha ban đầu', unit: 'rad' },
        ],
      },
      {
        id: 'f11-1-2',
        name: 'Hệ thức độc lập thời gian',
        latex: 'A^2 = x^2 + \\frac{v^2}{\\omega^2} \\quad ; \\quad \\left(\\frac{v}{v_{\\max}}\\right)^2 + \\left(\\frac{a}{a_{\\max}}\\right)^2 = 1',
        variables: [
          { symbol: 'v_{\\max}', meaning: 'Tốc độ cực đại ($\\omega A$)', unit: 'm/s' },
          { symbol: 'a_{\\max}', meaning: 'Gia tốc cực đại ($\\omega^2 A$)', unit: 'm/s²' },
        ],
      },
      {
        id: 'f11-1-3',
        name: 'Cơ năng & Con lắc lò xo, Con lắc đơn',
        latex: 'W = \\frac{1}{2} m \\omega^2 A^2 = \\frac{1}{2} k A^2 \\quad ; \\quad T_{\\text{lx}} = 2\\pi\\sqrt{\\frac{m}{k}} \\quad ; \\quad T_{\\text{đơn}} = 2\\pi\\sqrt{\\frac{\\ell}{g}}',
        variables: [
          { symbol: 'W', meaning: 'Cơ năng dao động điều hòa', unit: 'J' },
          { symbol: 'k', meaning: 'Độ cứng lò xo', unit: 'N/m' },
          { symbol: '\\ell', meaning: 'Chiều dài dây treo con lắc đơn', unit: 'm' },
        ],
      },
    ],
    pitfalls: [
      'Khi tính cơ năng $W = \\frac{1}{2}m\\omega^2 A^2$ theo đơn vị Jun (J), BẮT BUỘC đổi biên độ $A$ sang mét (m) và khối lượng $m$ sang kg.',
      'Dễ nhầm dấu pha ban đầu $\\varphi$: vật đi theo chiều dương ($v > 0$) thì $\\sin(\\omega t + \\varphi) < 0 \\Rightarrow \\varphi < 0$; đi theo chiều âm ($v < 0$) thì $\\varphi > 0$.',
    ],
    examples: [
      {
        id: 'ex11-1-1',
        title: 'Tìm biên độ và cơ năng dao động',
        problem:
          'Một con lắc lò xo gồm vật nhỏ khối lượng $m = 200\\text{ g}$ dao động điều hòa với tần số góc $\\omega = 10\\text{ rad/s}$. Khi vật có li độ $x = 3\\text{ cm}$ thì vận tốc của nó là $v = 40\\text{ cm/s}$. Tính biên độ $A$ và cơ năng $W$.',
        solution:
          'Áp dụng hệ thức độc lập thời gian:\n$$A = \\sqrt{x^2 + \\frac{v^2}{\\omega^2}} = \\sqrt{3^2 + \\frac{40^2}{10^2}} = \\sqrt{9 + 16} = 5\\text{ cm} = 0,05\\text{ m}.$$\nĐổi $m = 0,2\\text{ kg}$. Cơ năng của con lắc:\n$$W = \\frac{1}{2} m \\omega^2 A^2 = \\frac{1}{2} \\cdot 0,2 \\cdot 10^2 \\cdot (0,05)^2 = 0,025\\text{ J} = 25\\text{ mJ}.$$',
        answer: '$A = 5\\text{ cm}$, $W = 0,025\\text{ J}$',
      },
    ],
    tags: ['dao động điều hòa', 'con lắc lò xo', 'con lắc đơn', 'li độ', 'cơ năng', 'lớp 11'],
  },
  {
    id: 'l11-c2-song-co',
    grade: 11,
    chapterId: 'l11-c2',
    chapterTitle: 'Chương 2: Sóng',
    title: 'Sóng cơ, Giao thoa sóng & Sóng dừng',
    summary:
      'Sóng cơ là sự lan truyền dao động cơ trong môi trường vật chất đàn hồi (rắn, lỏng, khí). Khi hai sóng kết hợp gặp nhau tạo ra hiện tượng giao thoa; khi sóng tới và sóng phản xạ giao thoa trên cùng phương truyền tạo thành sóng dừng.',
    keyPoints: [
      'Quá trình truyền sóng là quá trình truyền pha dao động và truyền năng lượng; các phần tử môi trường chỉ dao động tại chỗ.',
      'Bước sóng $\\lambda$ là quãng đường sóng truyền đi trong một chu kì, đồng thời là khoảng cách giữa hai điểm gần nhau nhất trên cùng phương truyền dao động cùng pha.',
      'Trong giao thoa hai nguồn cùng pha: khoảng cách giữa hai cực đại (hoặc hai cực tiểu) liên tiếp trên đoạn nối hai nguồn là $\\frac{\\lambda}{2}$.',
      'Trong sóng dừng: khoảng cách giữa hai nút liên tiếp hoặc hai bụng liên tiếp bằng $\\frac{\\lambda}{2}$; khoảng cách từ nút đến bụng gần nhất bằng $\\frac{\\lambda}{4}$.',
    ],
    formulas: [
      {
        id: 'f11-2-1',
        name: 'Bước sóng & Độ lệch pha',
        latex: '\\lambda = v T = \\frac{v}{f} \\quad ; \\quad \\Delta\\varphi = \\frac{2\\pi d}{\\lambda}',
        variables: [
          { symbol: '\\lambda', meaning: 'Bước sóng', unit: 'm' },
          { symbol: 'v', meaning: 'Tốc độ truyền sóng trong môi trường', unit: 'm/s' },
          { symbol: 'd', meaning: 'Khoảng cách giữa hai điểm trên cùng phương truyền', unit: 'm' },
        ],
      },
      {
        id: 'f11-2-2',
        name: 'Điều kiện giao thoa hai nguồn cùng pha',
        latex: 'd_2 - d_1 = k\\lambda \\text{ (cực đại)} \\quad ; \\quad d_2 - d_1 = \\left(k + \\frac{1}{2}\\right)\\lambda \\text{ (cực tiểu)}',
        variables: [
          { symbol: 'd_1, d_2', meaning: 'Khoảng cách từ điểm xét đến 2 nguồn kết hợp', unit: 'm' },
          { symbol: 'k', meaning: 'Số nguyên ($k \\in \\mathbb{Z}$)', unit: '—' },
        ],
      },
      {
        id: 'f11-2-3',
        name: 'Điều kiện sóng dừng trên dây dài ℓ',
        latex: '\\ell = k\\frac{\\lambda}{2} \\text{ (2 đầu cố định)} \\quad ; \\quad \\ell = (2k + 1)\\frac{\\lambda}{4} \\text{ (1 cố định, 1 tự do)}',
        variables: [
          { symbol: '\\ell', meaning: 'Chiều dài sợi dây', unit: 'm' },
          { symbol: 'k', meaning: 'Số bó sóng ($k \\ge 1$ với 2 đầu cố định)', unit: '—' },
        ],
      },
    ],
    pitfalls: [
      'Nhầm khoảng cách giữa 2 bụng (hoặc 2 cực đại giao thoa) liên tiếp là $\\lambda$ — thực tế chỉ là $\\frac{\\lambda}{2}$!',
      'Đếm sai số nút sóng dừng: với 2 đầu cố định có $k$ bó sóng thì số bụng là $k$ nhưng số nút là $k + 1$.',
    ],
    examples: [
      {
        id: 'ex11-2-1',
        title: 'Sóng dừng trên dây có hai đầu cố định',
        problem:
          'Một sợi dây đàn hồi dài $\\ell = 1,2\\text{ m}$ có hai đầu cố định. Khi rung với tần số $f = 50\\text{ Hz}$ thì trên dây xuất hiện sóng dừng với 4 bụng sóng. Tính tốc độ truyền sóng trên dây.',
        solution:
          'Dây hai đầu cố định có 4 bụng sóng nên $k = 4$.\nTa có $\\ell = k\\frac{\\lambda}{2} \\Rightarrow \\lambda = \\frac{2\\ell}{k} = \\frac{2 \\cdot 1,2}{4} = 0,6\\text{ m}$.\nTốc độ truyền sóng trên dây:\n$$v = \\lambda f = 0,6 \\cdot 50 = 30\\text{ m/s}.$$',
        answer: '$v = 30\\text{ m/s}$',
      },
    ],
    tags: ['sóng cơ', 'bước sóng', 'giao thoa', 'sóng dừng', 'tần số', 'lớp 11'],
  },
  {
    id: 'l11-c3-dien-truong',
    grade: 11,
    chapterId: 'l11-c3',
    chapterTitle: 'Chương 3: Điện trường',
    title: 'Định luật Coulomb, Cường độ điện trường & Tụ điện',
    summary:
      'Xung quanh mỗi điện tích tồn tại điện trường tác dụng lực điện lên điện tích khác đặt trong nó. Tụ điện là linh kiện dùng để tích và phóng điện tích, dự trữ năng lượng điện trường.',
    keyPoints: [
      'Lực tương tác tĩnh điện tỉ lệ thuận với tích độ lớn hai điện tích và tỉ lệ nghịch với bình phương khoảng cách giữa chúng.',
      'Vectơ cường độ điện trường $\\vec{E}$ hướng RA XA điện tích nguồn dương ($Q > 0$) và hướng VÀO điện tích nguồn âm ($Q < 0$).',
      'Công của lực điện dịch chuyển điện tích $q$ trong điện trường đều chỉ phụ thuộc vị trí đầu và cuối, không phụ thuộc hình dạng đường đi.',
      'Điện dung $C$ của tụ điện đặc trưng cho khả năng tích điện ở một hiệu điện thế xác định, không phụ thuộc vào $Q$ hay $U$.',
    ],
    formulas: [
      {
        id: 'f11-3-1',
        name: 'Định luật Coulomb',
        latex: 'F = k\\frac{|q_1 q_2|}{\\varepsilon r^2} \\quad \\left(k = 9\\times 10^9\\text{ N}\\cdot\\text{m}^2/\\text{C}^2\\right)',
        variables: [
          { symbol: 'q_1, q_2', meaning: 'Độ lớn các điện tích điểm', unit: 'C' },
          { symbol: 'r', meaning: 'Khoảng cách giữa hai điện tích', unit: 'm' },
          { symbol: '\\varepsilon', meaning: 'Hằng số điện môi ($\\varepsilon = 1$ trong chân không)', unit: '—' },
        ],
      },
      {
        id: 'f11-3-2',
        name: 'Cường độ điện trường & Liên hệ với hiệu điện thế',
        latex: 'E = \\frac{F}{|q|} = k\\frac{|Q|}{\\varepsilon r^2} \\quad ; \\quad U = E \\cdot d \\quad ; \\quad A_{MN} = q E d = q U_{MN}',
        variables: [
          { symbol: 'E', meaning: 'Cường độ điện trường', unit: 'V/m' },
          { symbol: 'd', meaning: 'Hình chiếu độ dịch chuyển lên phương đường sức', unit: 'm' },
          { symbol: 'U_{MN}', meaning: 'Hiệu điện thế giữa M và N ($V_M - V_N$)', unit: 'V' },
        ],
      },
      {
        id: 'f11-3-3',
        name: 'Điện dung & Năng lượng tụ điện',
        latex: 'Q = C U \\quad ; \\quad W = \\frac{1}{2} C U^2 = \\frac{1}{2} Q U = \\frac{Q^2}{2C}',
        variables: [
          { symbol: 'C', meaning: 'Điện dung của tụ điện', unit: 'F' },
          { symbol: 'Q', meaning: 'Điện tích của tụ', unit: 'C' },
          { symbol: 'W', meaning: 'Năng lượng điện trường trong tụ', unit: 'J' },
        ],
      },
    ],
    pitfalls: [
      'Quên đổi đơn vị điện tích/điện dung: $1\\text{ }\\mu\\text{C} = 10^{-6}\\text{ C}$, $1\\text{ nC} = 10^{-9}\\text{ C}$, $1\\text{ pF} = 10^{-12}\\text{ F}$.',
      'Trong công thức $A = qEd$, đại lượng $d$ là hình chiếu CÓ DẤU trên phương đường sức (âm nếu đi ngược chiều đường sức), KHÔNG phải độ dài đoạn đường đi.',
    ],
    examples: [
      {
        id: 'ex11-3-1',
        title: 'Năng lượng và điện tích của tụ điện',
        problem:
          'Một tụ điện có điện dung $C = 20\\text{ }\\mu\\text{F}$ được tích điện dưới hiệu điện thế $U = 100\\text{ V}$. Tính điện tích $Q$ và năng lượng $W$ tích trữ trong tụ.',
        solution:
          'Đổi $C = 20\\times 10^{-6}\\text{ F}$.\nĐiện tích của tụ: $Q = C U = 20\\times 10^{-6} \\cdot 100 = 2\\times 10^{-3}\\text{ C} = 2\\text{ mC}$.\nNăng lượng điện trường trong tụ:\n$$W = \\frac{1}{2} C U^2 = \\frac{1}{2} \\cdot 20\\times 10^{-6} \\cdot 100^2 = 0,1\\text{ J}.$$',
        answer: '$Q = 2\\text{ mC}$, $W = 0,1\\text{ J}$',
      },
    ],
    tags: ['điện trường', 'coulomb', 'tụ điện', 'hiệu điện thế', 'điện tích', 'lớp 11'],
  },
  {
    id: 'l11-c4-dong-dien',
    grade: 11,
    chapterId: 'l11-c4',
    chapterTitle: 'Chương 4: Dòng điện, mạch điện',
    title: 'Dòng điện không đổi, Định luật Ohm toàn mạch & Công suất điện',
    summary:
      'Dòng điện không đổi có chiều và cường độ không đổi theo thời gian. Suất điện động $\\mathcal{E}$ của nguồn điện duy trì hiệu điện thế mạch ngoài, tuân theo định luật Ohm cho toàn mạch.',
    keyPoints: [
      'Chiều quy ước của dòng điện là chiều dịch chuyển của các điện tích dương (ngược chiều chuyển động của electron tự do trong kim loại).',
      'Hiệu điện thế hai cực nguồn khi mạch kín luôn nhỏ hơn suất điện động: $U_N = \\mathcal{E} - I r$.',
      'Khi xảy ra đoản mạch ($R_N \\to 0$), dòng điện đạt giá trị rất lớn $I_{\\text{đm}} = \\frac{\\mathcal{E}}{r}$, dễ gây cháy nổ.',
      'Công suất tiêu thụ mạch ngoài đạt cực đại khi $R_N = r$, lúc đó $\\mathcal{P}_{\\max} = \\frac{\\mathcal{E}^2}{4r}$.',
    ],
    formulas: [
      {
        id: 'f11-4-1',
        name: 'Cường độ dòng điện & Điện trở dây dẫn',
        latex: 'I = \\frac{\\Delta q}{\\Delta t} = n S v e \\quad ; \\quad R = \\rho\\frac{\\ell}{S}',
        variables: [
          { symbol: 'I', meaning: 'Cường độ dòng điện', unit: 'A' },
          { symbol: 'R', meaning: 'Điện trở của vật dẫn', unit: 'Ω' },
          { symbol: '\\rho', meaning: 'Điện trở suất của vật liệu', unit: 'Ω·m' },
        ],
      },
      {
        id: 'f11-4-2',
        name: 'Định luật Ohm cho toàn mạch',
        latex: 'I = \\frac{\\mathcal{E}}{R_N + r} \\quad ; \\quad U_N = I R_N = \\mathcal{E} - I r',
        variables: [
          { symbol: '\\mathcal{E}', meaning: 'Suất điện động của nguồn điện', unit: 'V' },
          { symbol: 'R_N', meaning: 'Điện trở tương đương mạch ngoài', unit: 'Ω' },
          { symbol: 'r', meaning: 'Điện trở trong của nguồn', unit: 'Ω' },
        ],
      },
      {
        id: 'f11-4-3',
        name: 'Công suất & Hiệu suất nguồn điện',
        latex: '\\mathcal{P}_N = U_N I = I^2 R_N \\quad ; \\quad \\mathcal{P}_{\\text{ng}} = \\mathcal{E} I \\quad ; \\quad H = \\frac{U_N}{\\mathcal{E}} = \\frac{R_N}{R_N + r}',
        variables: [
          { symbol: '\\mathcal{P}_N', meaning: 'Công suất tỏa nhiệt mạch ngoài', unit: 'W' },
          { symbol: 'H', meaning: 'Hiệu suất của nguồn điện', unit: '% (hoặc không đơn vị)' },
        ],
      },
    ],
    pitfalls: [
      'Nhầm lẫn giữa điện trở nối tiếp ($R_{\\text{nt}} = R_1 + R_2$) và song song ($\\frac{1}{R_{//}} = \\frac{1}{R_1} + \\frac{1}{R_2}$).',
      'Quên cộng điện trở trong $r$ của nguồn khi tính cường độ dòng điện mạch chính.',
    ],
    examples: [
      {
        id: 'ex11-4-1',
        title: 'Mạch điện kín có nguồn điện',
        problem:
          'Một nguồn điện có suất điện động $\\mathcal{E} = 12\\text{ V}$, điện trở trong $r = 1\\text{ }\\Omega$ mắc với mạch ngoài gồm hai điện trở $R_1 = 6\\text{ }\\Omega$ và $R_2 = 12\\text{ }\\Omega$ mắc song song. Tính cường độ dòng điện mạch chính và hiệu suất của nguồn.',
        solution:
          'Điện trở tương đương mạch ngoài:\n$$R_N = \\frac{R_1 R_2}{R_1 + R_2} = \\frac{6 \\cdot 12}{6 + 12} = 4\\text{ }\\Omega.$$\nCường độ dòng điện mạch chính:\n$$I = \\frac{\\mathcal{E}}{R_N + r} = \\frac{12}{4 + 1} = 2,4\\text{ A}.$$\nHiệu suất của nguồn điện:\n$$H = \\frac{R_N}{R_N + r} = \\frac{4}{5} = 0,8 = 80\\%.$$',
        answer: '$I = 2,4\\text{ A}$, $H = 80\\%$',
      },
    ],
    tags: ['dòng điện không đổi', 'định luật ohm', 'toàn mạch', 'công suất', 'suất điện động', 'lớp 11'],
  },

  // ===================== LỚP 12 =====================
  {
    id: 'l12-c1-vat-li-nhiet',
    grade: 12,
    chapterId: 'l12-c1',
    chapterTitle: 'Chương 1: Vật lí nhiệt',
    title: 'Nội năng, Định luật I Nhiệt động lực học & Nhiệt chuyển thể',
    summary:
      'Nội năng của một vật là tổng động năng và thế năng của các phân tử cấu tạo nên vật. Định luật I Nhiệt động lực học là sự phát biểu của định luật bảo toàn năng lượng cho các quá trình nhiệt.',
    keyPoints: [
      'Nội năng phụ thuộc vào nhiệt độ $T$ và thể tích $V$ của vật; có hai cách làm thay đổi nội năng: thực hiện công và truyền nhiệt.',
      'Quy ước dấu trong $\\Delta U = A + Q$: $Q > 0$ (nhận nhiệt), $Q < 0$ (truyền nhiệt); $A > 0$ (nhận công), $A < 0$ (thực hiện công).',
      'Thang nhiệt độ tuyệt đối Kelvin liên hệ với thang Celsius theo hệ thức: $T(\\text{K}) = t(^\\circ\\text{C}) + 273,15$ (thường lấy gần đúng $+ 273$).',
      'Trong suốt quá trình nóng chảy hay sôi của chất kết tinh nguyên chất, nhiệt độ giữ KHÔNG ĐỔI dù vật vẫn tiếp tục nhận nhiệt.',
    ],
    formulas: [
      {
        id: 'f12-1-1',
        name: 'Định luật I Nhiệt động lực học',
        latex: '\\Delta U = A + Q',
        variables: [
          { symbol: '\\Delta U', meaning: 'Độ biến thiên nội năng', unit: 'J' },
          { symbol: 'A', meaning: 'Công vật nhận được (hoặc thực hiện nếu âm)', unit: 'J' },
          { symbol: 'Q', meaning: 'Nhiệt lượng vật nhận được (hoặc tỏa ra nếu âm)', unit: 'J' },
        ],
      },
      {
        id: 'f12-1-2',
        name: 'Nhiệt lượng thu vào / tỏa ra khi đổi nhiệt độ',
        latex: 'Q = m c \\Delta T = m c (t_2 - t_1)',
        variables: [
          { symbol: 'm', meaning: 'Khối lượng của vật', unit: 'kg' },
          { symbol: 'c', meaning: 'Nhiệt dung riêng của chất', unit: 'J/(kg·K)' },
          { symbol: '\\Delta T', meaning: 'Độ biến thiên nhiệt độ ($\\Delta T(\\text{K}) = \\Delta t(^\\circ\\text{C})$)', unit: 'K' },
        ],
      },
      {
        id: 'f12-1-3',
        name: 'Nhiệt nóng chảy & Nhiệt hóa hơi riêng',
        latex: 'Q_{\\text{nc}} = \\lambda m \\quad ; \\quad Q_{\\text{hh}} = L m',
        variables: [
          { symbol: '\\lambda', meaning: 'Nhiệt nóng chảy riêng', unit: 'J/kg' },
          { symbol: 'L', meaning: 'Nhiệt hóa hơi riêng', unit: 'J/kg' },
        ],
      },
    ],
    pitfalls: [
      'Sai dấu $A$ và $Q$ trong Định luật I NĐLH: khi chất khí DÃN NỞ đẩy pít-tông tức là khí THỰC HIỆN CÔNG $\\Rightarrow A < 0$.',
      'Quên tính phần nhiệt lượng chuyển thể (nóng chảy ở $0^\\circ\\text{C}$ hoặc hóa hơi ở $100^\\circ\\text{C}$) khi bài toán cho nước đá chuyển thành nước sôi.',
    ],
    examples: [
      {
        id: 'ex12-1-1',
        title: 'Làm nóng chảy hoàn toàn nước đá',
        problem:
          'Tính nhiệt lượng tối thiểu cần cung cấp để biến $0,5\\text{ kg}$ nước đá ở $0^\\circ\\text{C}$ thành nước lỏng ở $40^\\circ\\text{C}$. Cho nhiệt nóng chảy riêng của nước đá $\\lambda = 3,34\\times 10^5\\text{ J/kg}$ và nhiệt dung riêng của nước $c = 4200\\text{ J/(kg.K)}$.',
        solution:
          'Quá trình gồm 2 giai đoạn:\n1) Làm nóng chảy hoàn toàn nước đá ở $0^\\circ\\text{C}$:\n$$Q_1 = \\lambda m = 3,34\\times 10^5 \\cdot 0,5 = 167\\,000\\text{ J}.$$\n2) Đun nước từ $0^\\circ\\text{C}$ lên $40^\\circ\\text{C}$:\n$$Q_2 = m c \\Delta t = 0,5 \\cdot 4200 \\cdot (40 - 0) = 84\\,000\\text{ J}.$$\nTổng nhiệt lượng cần cung cấp: $Q = Q_1 + Q_2 = 251\\,000\\text{ J} = 251\\text{ kJ}$.',
        answer: '$Q = 251\\text{ kJ}$',
      },
    ],
    tags: ['vật lí nhiệt', 'nội năng', 'định luật 1', 'nhiệt dung riêng', 'nóng chảy', 'hóa hơi', 'lớp 12'],
  },
  {
    id: 'l12-c2-khi-li-tuong',
    grade: 12,
    chapterId: 'l12-c2',
    chapterTitle: 'Chương 2: Khí lí tưởng',
    title: 'Các đẳng quá trình, Phương trình trạng thái & Động học phân tử',
    summary:
      'Khí lí tưởng là mô hình chất khí trong đó các phân tử được coi là chất điểm và chỉ tương tác khi va chạm đàn hồi. Trạng thái của một lượng khí xác định được mô tả bởi bộ ba thông số $(p, V, T)$.',
    keyPoints: [
      'Định luật Boyle (Đẳng nhiệt, $T = \\text{const}$): $p_1 V_1 = p_2 V_2$.',
      'Định luật Charles (Đẳng áp, $p = \\text{const}$): $\\frac{V_1}{T_1} = \\frac{V_2}{T_2}$.',
      'Quá trình đẳng tích ($V = \\text{const}$): $\\frac{p_1}{T_1} = \\frac{p_2}{T_2}$.',
      'Động năng tịnh tiến trung bình của phân tử khí lí tưởng chỉ phụ thuộc vào nhiệt độ tuyệt đối $T$: $\\bar{E}_{\\text{đ}} = \\frac{3}{2} k_B T$.',
    ],
    formulas: [
      {
        id: 'f12-2-1',
        name: 'Phương trình trạng thái khí lí tưởng & Clapeyron',
        latex: '\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2} \\quad ; \\quad p V = n R T',
        note: 'Hằng số khí lí tưởng $R = 8,31\\text{ J/(mol.K)}$ khi $p$ tính theo $\\text{Pa}$ và $V$ theo $\\text{m}^3$.',
        variables: [
          { symbol: 'p', meaning: 'Áp suất khí', unit: 'Pa (N/m²)' },
          { symbol: 'V', meaning: 'Thể tích khí', unit: 'm³' },
          { symbol: 'T', meaning: 'Nhiệt độ tuyệt đối ($t + 273$)', unit: 'K' },
          { symbol: 'n', meaning: 'Số mol khí ($n = m/M$)', unit: 'mol' },
        ],
      },
      {
        id: 'f12-2-2',
        name: 'Áp suất khí theo mô hình động học phân tử',
        latex: 'p = \\frac{1}{3} \\mu m \\overline{v^2} = \\frac{2}{3} \\mu \\bar{E}_{\\text{đ}}',
        variables: [
          { symbol: '\\mu', meaning: 'Mật độ phân tử khí ($N/V$)', unit: 'm⁻³' },
          { symbol: '\\overline{v^2}', meaning: 'Trung bình của bình phương tốc độ phân tử', unit: 'm²/s²' },
        ],
      },
      {
        id: 'f12-2-3',
        name: 'Động năng trung bình phân tử',
        latex: '\\bar{E}_{\\text{đ}} = \\frac{3}{2} k_B T \\quad \\left(k_B = 1,38\\times 10^{-23}\\text{ J/K}\\right)',
        variables: [
          { symbol: '\\bar{E}_{\\text{đ}}', meaning: 'Động năng tịnh tiến trung bình mỗi phân tử', unit: 'J' },
          { symbol: 'k_B', meaning: 'Hằng số Boltzmann', unit: 'J/K' },
        ],
      },
    ],
    pitfalls: [
      'LỖI PHỔ BIẾN NHẤT: Quên đổi nhiệt độ từ độ Celsius ($^\\circ\\text{C}$) sang Kelvin ($T = t + 273$) trước khi thay vào định luật Charles hay phương trình trạng thái!',
      'Nhầm đổi đơn vị thể tích và áp suất trong $pV = nRT$: $1\\text{ lít} = 10^{-3}\\text{ m}^3$, $1\\text{ atm} \\approx 1,013\\times 10^5\\text{ Pa}$.',
    ],
    examples: [
      {
        id: 'ex12-2-1',
        title: 'Nén khí đồng thời tăng nhiệt độ',
        problem:
          'Một lượng khí lí tưởng có thể tích $V_1 = 6\\text{ lít}$ ở áp suất $p_1 = 1\\text{ atm}$ và nhiệt độ $t_1 = 27^\\circ\\text{C}$. Người ta nén khí xuống thể tích $V_2 = 2\\text{ lít}$ đồng thời làm nhiệt độ tăng lên $t_2 = 127^\\circ\\text{C}$. Tính áp suất mới $p_2$.',
        solution:
          'Đổi nhiệt độ sang thang Kelvin:\n$T_1 = 27 + 273 = 300\\text{ K}$; $T_2 = 127 + 273 = 400\\text{ K}$.\nÁp dụng phương trình trạng thái khí lí tưởng:\n$$\\frac{p_1 V_1}{T_1} = \\frac{p_2 V_2}{T_2} \\Rightarrow p_2 = p_1 \\cdot \\frac{V_1}{V_2} \\cdot \\frac{T_2}{T_1} = 1 \\cdot \\frac{6}{2} \\cdot \\frac{400}{300} = 4\\text{ atm}.$$',
        answer: '$p_2 = 4\\text{ atm}$',
      },
    ],
    tags: ['khí lí tưởng', 'boyle', 'charles', 'clapeyron', 'nhiệt độ kelvin', 'áp suất', 'lớp 12'],
  },
  {
    id: 'l12-c3-tu-truong',
    grade: 12,
    chapterId: 'l12-c3',
    chapterTitle: 'Chương 3: Từ trường',
    title: 'Lực từ, Cảm ứng từ & Hiện tượng cảm ứng điện từ',
    summary:
      'Từ trường tác dụng lực từ lên nam châm và dòng điện đặt trong nó. Khi từ thông gửi qua một mạch kín biến thiên theo thời gian, trong mạch xuất hiện suất điện động cảm ứng và dòng điện cảm ứng.',
    keyPoints: [
      'Hướng của lực từ tác dụng lên đoạn dây dẫn mang dòng điện xác định theo quy tắc bàn tay trái.',
      'Từ thông $\\Phi$ qua diện tích $S$ phụ thuộc góc $\\alpha$ hợp bởi vectơ pháp tuyến $\\vec{n}$ của mặt phẳng khung dây và vectơ cảm ứng từ $\\vec{B}$.',
      'Định luật Lenz: Dòng điện cảm ứng có chiều sao cho từ trường do nó sinh ra chống lại sự biến thiên của từ thông ban đầu.',
      'Suất điện động cảm ứng tỉ lệ với tốc độ biến thiên từ thông qua mạch (Định luật Faraday).',
    ],
    formulas: [
      {
        id: 'f12-3-1',
        name: 'Lực từ tác dụng lên đoạn dây dẫn mang dòng điện',
        latex: 'F = B I \\ell \\sin\\theta',
        variables: [
          { symbol: 'F', meaning: 'Độ lớn lực từ', unit: 'N' },
          { symbol: 'B', meaning: 'Độ lớn cảm ứng từ', unit: 'T (Tesla)' },
          { symbol: 'I, \\ell', meaning: 'Cường độ dòng điện và chiều dài đoạn dây', unit: 'A, m' },
          { symbol: '\\theta', meaning: 'Góc giữa vectơ dòng điện và $\\vec{B}$', unit: 'rad / °' },
        ],
      },
      {
        id: 'f12-3-2',
        name: 'Từ thông qua khung dây N vòng',
        latex: '\\Phi = N B S \\cos\\alpha',
        variables: [
          { symbol: '\\Phi', meaning: 'Từ thông qua khung dây', unit: 'Wb (Weber)' },
          { symbol: 'S', meaning: 'Diện tích mỗi vòng dây', unit: 'm²' },
          { symbol: '\\alpha', meaning: 'Góc giữa pháp tuyến $\\vec{n}$ và $\\vec{B}$', unit: 'rad / °' },
        ],
      },
      {
        id: 'f12-3-3',
        name: 'Định luật Faraday về cảm ứng điện từ',
        latex: 'e_c = -\\frac{\\Delta\\Phi}{\\Delta t} \\quad ; \\quad |e_c| = N\\left|\\frac{\\Delta(BS\\cos\\alpha)}{\\Delta t}\\right|',
        variables: [
          { symbol: 'e_c', meaning: 'Suất điện động cảm ứng', unit: 'V' },
          { symbol: '\\Delta t', meaning: 'Khoảng thời gian từ thông biến thiên', unit: 's' },
        ],
      },
    ],
    pitfalls: [
      'Nhầm góc $\\alpha$ trong $\\Phi = NBS\\cos\\alpha$: đề hay cho góc hợp bởi $\\vec{B}$ và MẶT PHẲNG khung dây ($\\beta$), khi đó $\\alpha = 90^\\circ - \\beta$ nên $\\cos\\alpha = \\sin\\beta$.',
      'Quên đổi diện tích từ $\\text{cm}^2$ sang $\\text{m}^2$ ($1\\text{ cm}^2 = 10^{-4}\\text{ m}^2$).',
    ],
    examples: [
      {
        id: 'ex12-3-1',
        title: 'Tính suất điện động cảm ứng trong khung dây',
        problem:
          'Một khung dây phẳng gồm $N = 100$ vòng, diện tích mỗi vòng $S = 20\\text{ cm}^2$ đặt vuông góc với các đường sức của một từ trường đều. Trong thời gian $\\Delta t = 0,04\\text{ s}$, cảm ứng từ tăng đều từ $0,1\\text{ T}$ lên $0,5\\text{ T}$. Tính độ lớn suất điện động cảm ứng xuất hiện trong khung.',
        solution:
          'Đổi $S = 20\\times 10^{-4}\\text{ m}^2 = 2\\times 10^{-3}\\text{ m}^2$.\nMặt phẳng khung vuông góc $\\vec{B} \\Rightarrow \\alpha = 0^\\circ \\Rightarrow \\cos\\alpha = 1$.\nĐộ lớn suất điện động cảm ứng:\n$$|e_c| = N S \\frac{|\\Delta B|}{\\Delta t} = 100 \\cdot 2\\times 10^{-3} \\cdot \\frac{0,5 - 0,1}{0,04} = 2\\text{ V}.$$',
        answer: '$|e_c| = 2\\text{ V}$',
      },
    ],
    tags: ['từ trường', 'lực từ', 'cảm ứng từ', 'từ thông', 'faraday', 'lenz', 'lớp 12'],
  },
];

export const SAMPLE_LESSONS: Lesson[] = RAW_SAMPLE_LESSONS.map((lesson) => {
  const meta = THPT_LESSON_META[lesson.id];
  return {
    ...lesson,
    domainId: meta?.domainId ?? 'classical-mechanics',
    level: 'thpt',
    relatedTopic: meta?.relatedTopic,
    applicableConditions: meta?.applicableConditions ?? [],
  };
});
