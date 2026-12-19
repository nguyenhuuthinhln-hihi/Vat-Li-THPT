import type { CognitiveLevel, Exam } from '../types';
import { normalizePhysicsTopic } from '../utils/physicsTaxonomy';

const SAMPLE_COGNITIVE_LEVELS: Record<string, CognitiveLevel> = {
  // Đề 10
  'e10-q1': 'thong-hieu',
  'e10-q2': 'thong-hieu',
  'e10-q3': 'thong-hieu',
  'e10-q4': 'nhan-biet',
  'e10-q5': 'thong-hieu',
  'e10-q6': 'thong-hieu',
  'e10-q7': 'nhan-biet',
  'e10-q8': 'thong-hieu',
  'e10-q9': 'van-dung',
  'e10-q10': 'van-dung',
  'e10-q11': 'van-dung',
  'e10-q12': 'van-dung-cao',
  // Đề 11
  'e11-q1': 'nhan-biet',
  'e11-q2': 'thong-hieu',
  'e11-q3': 'nhan-biet',
  'e11-q4': 'nhan-biet',
  'e11-q5': 'nhan-biet',
  'e11-q6': 'thong-hieu',
  'e11-q7': 'thong-hieu',
  'e11-q8': 'thong-hieu',
  'e11-q9': 'van-dung',
  'e11-q10': 'van-dung',
  'e11-q11': 'van-dung',
  'e11-q12': 'van-dung',
  // Đề 12 minh họa
  'e12-q1': 'nhan-biet',
  'e12-q2': 'thong-hieu',
  'e12-q3': 'nhan-biet',
  'e12-q4': 'thong-hieu',
  'e12-q5': 'nhan-biet',
  'e12-q6': 'thong-hieu',
  'e12-q7': 'nhan-biet',
  'e12-q8': 'thong-hieu',
  'e12-q9': 'van-dung',
  'e12-q10': 'van-dung',
  'e12-q11': 'van-dung',
  'e12-q12': 'van-dung-cao',
  'e12-q13': 'thong-hieu',
  'e12-q14': 'van-dung',
  // Đề 12 giữa kì tự luận
  'e12tl-q1': 'nhan-biet',
  'e12tl-q2': 'nhan-biet',
  'e12tl-q3': 'nhan-biet',
  'e12tl-q4': 'nhan-biet',
  'e12tl-q5': 'thong-hieu',
  'e12tl-q6': 'van-dung',
  'e12tl-q7': 'van-dung',
  'e12tl-q8': 'van-dung',
};

const RAW_SAMPLE_EXAMS: Exam[] = [
  // ===================== ĐỀ 1: LỚP 10 =====================
  {
    id: 'exam-10-tong-hop',
    title: 'Đề kiểm tra Vật lí 10 — Động học, Động lực học & Năng lượng',
    description:
      'Bộ đề 12 câu chuẩn cấu trúc GDPT mới (8 câu Trắc nghiệm 4 lựa chọn, 2 câu Đúng/Sai, 2 câu Trả lời ngắn) ôn tập trọng tâm học kì I & II lớp 10.',
    grade: 10,
    durationMinutes: 30,
    createdAt: '2026-01-10T08:00:00.000Z',
    questions: [
      {
        id: 'e10-q1',
        type: 'single_choice',
        grade: 10,
        topic: 'Động học',
        prompt:
          'Một xe máy đang chạy với tốc độ $36\\text{ km/h}$ thì tăng tốc đều với gia tốc $2\\text{ m/s}^2$. Sau $5\\text{ s}$, vận tốc của xe máy là bao nhiêu?',
        options: ['$15\\text{ m/s}$', '$20\\text{ m/s}$', '$46\\text{ m/s}$', '$10\\text{ m/s}$'],
        correctIndex: 1,
        explanation:
          'Đổi $v_0 = 36\\text{ km/h} = 10\\text{ m/s}$. Áp dụng công thức $v = v_0 + at = 10 + 2 \\cdot 5 = 20\\text{ m/s}$.',
      },
      {
        id: 'e10-q2',
        type: 'single_choice',
        grade: 10,
        topic: 'Rơi tự do',
        prompt:
          'Thả một hòn đá rơi tự do không vận tốc đầu từ độ cao $h = 45\\text{ m}$ xuống mặt đất. Lấy $g = 10\\text{ m/s}^2$. Thời gian hòn đá rơi chạm đất là:',
        options: ['$2,0\\text{ s}$', '$3,0\\text{ s}$', '$4,5\\text{ s}$', '$9,0\\text{ s}$'],
        correctIndex: 1,
        explanation:
          'Từ $h = \\frac{1}{2}gt^2 \\Rightarrow t = \\sqrt{\\frac{2h}{g}} = \\sqrt{\\frac{2 \\cdot 45}{10}} = \\sqrt{9} = 3\\text{ s}$.',
      },
      {
        id: 'e10-q3',
        type: 'single_choice',
        grade: 10,
        topic: 'Động lực học',
        prompt:
          'Hợp lực của hai lực đồng quy có độ lớn $F_1 = 6\\text{ N}$ và $F_2 = 8\\text{ N}$ hợp với nhau một góc $90^\\circ$ có độ lớn bằng:',
        options: ['$2\\text{ N}$', '$10\\text{ N}$', '$14\\text{ N}$', '$48\\text{ N}$'],
        correctIndex: 1,
        explanation:
          'Vì $\\vec{F}_1 \\perp \\vec{F}_2$ nên $F = \\sqrt{F_1^2 + F_2^2} = \\sqrt{6^2 + 8^2} = 10\\text{ N}$.',
      },
      {
        id: 'e10-q4',
        type: 'single_choice',
        grade: 10,
        topic: 'Định luật Newton',
        prompt:
          'Theo định luật III Newton, lực và phản lực KHÔNG có đặc điểm nào sau đây?',
        options: [
          'Xuất hiện và mất đi đồng thời.',
          'Có cùng phương, ngược chiều và cùng độ lớn.',
          'Đặt lên hai vật tương tác khác nhau.',
          'Là hai lực cân bằng triệt tiêu nhau.',
        ],
        correctIndex: 3,
        explanation:
          'Lực và phản lực đặt lên HAI vật khác nhau nên KHÔNG bao giờ là hai lực cân bằng và không triệt tiêu nhau.',
      },
      {
        id: 'e10-q5',
        type: 'single_choice',
        grade: 10,
        topic: 'Lực ma sát',
        prompt:
          'Một vật khối lượng $m = 5\\text{ kg}$ trượt trên sàn ngang có hệ số ma sát trượt $\\mu = 0,2$. Lấy $g = 10\\text{ m/s}^2$. Độ lớn lực ma sát trượt tác dụng lên vật là:',
        options: ['$1\\text{ N}$', '$5\\text{ N}$', '$10\\text{ N}$', '$50\\text{ N}$'],
        correctIndex: 2,
        explanation:
          'Trên sàn ngang không có lực ép thêm theo phương đứng: $N = mg = 50\\text{ N} \\Rightarrow F_{\\text{mst}} = \\mu N = 0,2 \\cdot 50 = 10\\text{ N}$.',
      },
      {
        id: 'e10-q6',
        type: 'single_choice',
        grade: 10,
        topic: 'Công cơ học',
        prompt:
          'Một người kéo thùng hàng bằng lực $F = 100\\text{ N}$ hợp với phương dịch chuyển ngang góc $60^\\circ$ đi được quãng đường $d = 4\\text{ m}$. Công của lực kéo thực hiện là:',
        options: ['$200\\text{ J}$', '$400\\text{ J}$', '$200\\sqrt{3}\\text{ J}$', '$100\\text{ J}$'],
        correctIndex: 0,
        explanation:
          'Áp dụng công thức $A = F \\cdot d \\cdot \\cos\\alpha = 100 \\cdot 4 \\cdot \\cos 60^\\circ = 400 \\cdot 0,5 = 200\\text{ J}$.',
      },
      {
        id: 'e10-q7',
        type: 'single_choice',
        grade: 10,
        topic: 'Động năng',
        prompt:
          'Nếu khối lượng của một vật giữ nguyên nhưng tốc độ tăng gấp 3 lần thì động năng của vật sẽ:',
        options: ['Tăng gấp 3 lần.', 'Tăng gấp 6 lần.', 'Tăng gấp 9 lần.', 'Giảm đi 3 lần.'],
        correctIndex: 2,
        explanation:
          'Động năng $W_{\\text{đ}} = \\frac{1}{2}mv^2$ tỉ lệ thuận với bình phương tốc độ nên khi $v$ tăng 3 lần thì $W_{\\text{đ}}$ tăng $3^2 = 9$ lần.',
      },
      {
        id: 'e10-q8',
        type: 'single_choice',
        grade: 10,
        topic: 'Công suất',
        prompt:
          'Một cần cẩu nâng đều kiện hàng trọng lượng $P = 2000\\text{ N}$ lên độ cao $12\\text{ m}$ trong thời gian $8\\text{ s}$. Công suất trung bình của cần cẩu là:',
        options: ['$1,5\\text{ kW}$', '$3,0\\text{ kW}$', '$6,0\\text{ kW}$', '$24\\text{ kW}$'],
        correctIndex: 1,
        explanation:
          'Công nâng vật: $A = P \\cdot h = 2000 \\cdot 12 = 24\\,000\\text{ J}$. Công suất: $\\mathcal{P} = \\frac{A}{t} = \\frac{24\\,000}{8} = 3000\\text{ W} = 3,0\\text{ kW}$.',
      },
      {
        id: 'e10-q9',
        type: 'true_false',
        grade: 10,
        topic: 'Chuyển động biến đổi đều',
        prompt:
          'Một ô tô bắt đầu khởi hành (từ trạng thái nghỉ) chuyển động thẳng nhanh dần đều trên đường thẳng với gia tốc $a = 2\\text{ m/s}^2$. Xét các nhận định sau:',
        statements: [
          { id: 'a', text: 'Vận tốc của ô tô sau $4\\text{ s}$ là $8\\text{ m/s}$.', isTrue: true },
          { id: 'b', text: 'Quãng đường ô tô đi được trong $4\\text{ s}$ đầu là $32\\text{ m}$.', isTrue: false },
          { id: 'c', text: 'Quãng đường ô tô đi được trong giây thứ 4 là $7\\text{ m}$.', isTrue: true },
          { id: 'd', text: 'Đồ thị $(v - t)$ là đường thẳng đi qua gốc tọa độ với độ dốc bằng $2$.', isTrue: true },
        ],
        explanation:
          'a) Đúng: $v = at = 2 \\cdot 4 = 8\\text{ m/s}$.\nb) Sai: $s_4 = \\frac{1}{2}at^2 = \\frac{1}{2} \\cdot 2 \\cdot 4^2 = 16\\text{ m}$.\nc) Đúng: $\\Delta s_4 = s_4 - s_3 = 16 - \\frac{1}{2}\\cdot 2\\cdot 3^2 = 16 - 9 = 7\\text{ m}$.\nd) Đúng: $v = 2t$ là đường thẳng qua $(0,0)$ có hệ số góc $a = 2$.',
      },
      {
        id: 'e10-q10',
        type: 'true_false',
        grade: 10,
        topic: 'Bảo toàn cơ năng',
        prompt:
          'Thả một vật nhỏ khối lượng $m = 1\\text{ kg}$ rơi tự do từ độ cao $h = 20\\text{ m}$ so với mặt đất (chọn mốc thế năng tại mặt đất, lấy $g = 10\\text{ m/s}^2$, bỏ qua sức cản không khí).',
        statements: [
          { id: 'a', text: 'Cơ năng của vật tại vị trí thả là $200\\text{ J}$.', isTrue: true },
          { id: 'b', text: 'Trong quá trình rơi, thế năng giảm dần còn cơ năng tăng dần.', isTrue: false },
          { id: 'c', text: 'Tại độ cao $10\\text{ m}$, động năng của vật bằng thế năng của nó.', isTrue: true },
          { id: 'd', text: 'Tốc độ của vật ngay trước khi chạm đất là $20\\text{ m/s}$.', isTrue: true },
        ],
        explanation:
          'a) Đúng: $W = mgh = 1 \\cdot 10 \\cdot 20 = 200\\text{ J}$.\nb) Sai: Cơ năng bảo toàn (không đổi).\nc) Đúng: Tại $h/2 = 10\\text{ m}$, $W_t = 100\\text{ J} = W_{\\text{đ}}$.\nd) Đúng: $v = \\sqrt{2gh} = \\sqrt{2 \\cdot 10 \\cdot 20} = 20\\text{ m/s}$.',
      },
      {
        id: 'e10-q11',
        type: 'short_answer',
        grade: 10,
        topic: 'Động lực học',
        prompt:
          'Một vật có khối lượng $m = 2,5\\text{ kg}$ chuyển động trên mặt phẳng ngang không ma sát dưới tác dụng của lực kéo ngang không đổi $F = 10\\text{ N}$ từ trạng thái nghỉ. Tính quãng đường vật đi được sau $3\\text{ s}$ (đơn vị mét).',
        correctValue: 18,
        tolerance: 0.05,
        unit: 'm',
        explanation:
          'Gia tốc: $a = \\frac{F}{m} = \\frac{10}{2,5} = 4\\text{ m/s}^2$. Quãng đường sau $3\\text{ s}$: $s = \\frac{1}{2}at^2 = \\frac{1}{2} \\cdot 4 \\cdot 3^2 = 18\\text{ m}$.',
      },
      {
        id: 'e10-q12',
        type: 'short_answer',
        grade: 10,
        topic: 'Định lí động năng',
        prompt:
          'Một viên đạn khối lượng $m = 20\\text{ g}$ bay ngang với vận tốc $v_1 = 300\\text{ m/s}$ xuyên qua một tấm gỗ dày $d = 10\\text{ cm}$. Khi ra khỏi tấm gỗ, vận tốc đạn còn $v_2 = 100\\text{ m/s}$. Tính độ lớn lực cản trung bình của tấm gỗ (đơn vị kN).',
        correctValue: 8,
        tolerance: 0.05,
        unit: 'kN',
        explanation:
          'Đổi $m = 0,02\\text{ kg}$, $d = 0,1\\text{ m}$. Áp dụng định lí động năng:\n$$-F_c \\cdot d = \\frac{1}{2}m(v_2^2 - v_1^2) \\Rightarrow F_c = \\frac{0,02(300^2 - 100^2)}{2 \\cdot 0,1} = \\frac{0,02 \\cdot 80\\,000}{0,2} = 8000\\text{ N} = 8\\text{ kN}.$$',
      },
    ],
  },

  // ===================== ĐỀ 2: LỚP 11 =====================
  {
    id: 'exam-11-tong-hop',
    title: 'Đề kiểm tra Vật lí 11 — Dao động, Sóng & Điện học',
    description:
      'Bộ đề 12 câu chuẩn cấu trúc mới (8 Trắc nghiệm, 2 Đúng/Sai, 2 Trả lời ngắn) bao phủ toàn bộ 4 chương cốt lõi của Vật lí 11.',
    grade: 11,
    durationMinutes: 35,
    createdAt: '2026-01-12T08:00:00.000Z',
    questions: [
      {
        id: 'e11-q1',
        type: 'single_choice',
        grade: 11,
        topic: 'Dao động điều hòa',
        prompt:
          'Một chất điểm dao động điều hòa có phương trình $x = 8\\cos\\left(5\\pi t + \\frac{\\pi}{6}\\right)\\text{ (cm)}$. Tốc độ cực đại của chất điểm là:',
        options: ['$8\\pi\\text{ cm/s}$', '$40\\pi\\text{ cm/s}$', '$200\\pi^2\\text{ cm/s}$', '$40\\text{ cm/s}$'],
        correctIndex: 1,
        explanation:
          'Ta có $A = 8\\text{ cm}$, $\\omega = 5\\pi\\text{ rad/s}$. Tốc độ cực đại: $v_{\\max} = \\omega A = 5\\pi \\cdot 8 = 40\\pi\\text{ cm/s}$.',
      },
      {
        id: 'e11-q2',
        type: 'single_choice',
        grade: 11,
        topic: 'Con lắc đơn',
        prompt:
          'Tại nơi có $g = \\pi^2\\text{ m/s}^2$, một con lắc đơn chiều dài $\\ell = 1\\text{ m}$ dao động điều hòa với chu kì bằng:',
        options: ['$0,5\\text{ s}$', '$1,0\\text{ s}$', '$2,0\\text{ s}$', '$4,0\\text{ s}$'],
        correctIndex: 2,
        explanation:
          'Chu kì con lắc đơn: $T = 2\\pi\\sqrt{\\frac{\\ell}{g}} = 2\\pi\\sqrt{\\frac{1}{\\pi^2}} = 2\\text{ s}$.',
      },
      {
        id: 'e11-q3',
        type: 'single_choice',
        grade: 11,
        topic: 'Sóng cơ',
        prompt:
          'Một sóng cơ có tần số $f = 25\\text{ Hz}$ truyền trong môi trường với tốc độ $v = 10\\text{ m/s}$. Bước sóng của sóng này là:',
        options: ['$0,4\\text{ m}$', '$2,5\\text{ m}$', '$250\\text{ m}$', '$0,25\\text{ m}$'],
        correctIndex: 0,
        explanation:
          'Bước sóng $\\lambda = \\frac{v}{f} = \\frac{10}{25} = 0,4\\text{ m}$.',
      },
      {
        id: 'e11-q4',
        type: 'single_choice',
        grade: 11,
        topic: 'Giao thoa sóng',
        prompt:
          'Trong thí nghiệm giao thoa sóng mặt nước với hai nguồn kết hợp cùng pha, khoảng cách giữa hai cực đại giao thoa liên tiếp nằm trên đoạn thẳng nối hai nguồn bằng:',
        options: ['Một bước sóng $\\lambda$.', 'Nửa bước sóng $\\frac{\\lambda}{2}$.', 'Một phần tư bước sóng $\\frac{\\lambda}{4}$.', 'Hai bước sóng $2\\lambda$.'],
        correctIndex: 1,
        explanation:
          'Trên đoạn nối hai nguồn kết hợp cùng pha, khoảng cách giữa hai cực đại (hoặc hai cực tiểu) liên tiếp bằng $\\frac{\\lambda}{2}$.',
      },
      {
        id: 'e11-q5',
        type: 'single_choice',
        grade: 11,
        topic: 'Định luật Coulomb',
        prompt:
          'Hai điện tích điểm $q_1, q_2$ đặt cách nhau khoảng $r$ trong chân không thì đẩy nhau với lực $F$. Nếu tăng khoảng cách giữa chúng lên $2r$ và giữ nguyên độ lớn điện tích thì lực tương tác mới là:',
        options: ['$F/2$', '$F/4$', '$2F$', '$4F$'],
        correctIndex: 1,
        explanation:
          'Theo định luật Coulomb $F \\propto \\frac{1}{r^2}$. Khi $r$ tăng 2 lần thì lực giảm $2^2 = 4$ lần, còn $F/4$.',
      },
      {
        id: 'e11-q6',
        type: 'single_choice',
        grade: 11,
        topic: 'Điện trường đều',
        prompt:
          'Trong điện trường đều có cường độ $E = 2000\\text{ V/m}$, hai điểm $M, N$ nằm trên cùng một đường sức điện cách nhau $5\\text{ cm}$ ($M$ nằm trước $N$ theo chiều đường sức). Hiệu điện thế $U_{MN}$ bằng:',
        options: ['$100\\text{ V}$', '$400\\text{ V}$', '$10\\,000\\text{ V}$', '$40\\text{ V}$'],
        correctIndex: 0,
        explanation:
          'Đổi $d = 5\\text{ cm} = 0,05\\text{ m}$. Hiệu điện thế $U_{MN} = E \\cdot d = 2000 \\cdot 0,05 = 100\\text{ V}$.',
      },
      {
        id: 'e11-q7',
        type: 'single_choice',
        grade: 11,
        topic: 'Dòng điện không đổi',
        prompt:
          'Một mạch điện kín gồm nguồn có suất điện động $\\mathcal{E} = 9\\text{ V}$, điện trở trong $r = 1\\text{ }\\Omega$ nối với điện trở ngoài $R = 8\\text{ }\\Omega$. Hiệu điện thế hai đầu mạch ngoài là:',
        options: ['$1\\text{ V}$', '$8\\text{ V}$', '$9\\text{ V}$', '$7,2\\text{ V}$'],
        correctIndex: 1,
        explanation:
          'Cường độ dòng điện $I = \\frac{\\mathcal{E}}{R+r} = \\frac{9}{8+1} = 1\\text{ A}$. Hiệu điện thế mạch ngoài $U_N = IR = 1 \\cdot 8 = 8\\text{ V}$.',
      },
      {
        id: 'e11-q8',
        type: 'single_choice',
        grade: 11,
        topic: 'Công suất điện',
        prompt:
          'Một bóng đèn ghi $220\\text{ V} - 110\\text{ W}$ hoạt động bình thường. Điện trở của bóng đèn khi đó là:',
        options: ['$220\\text{ }\\Omega$', '$440\\text{ }\\Omega$', '$110\\text{ }\\Omega$', '$880\\text{ }\\Omega$'],
        correctIndex: 1,
        explanation:
          'Áp dụng $\\mathcal{P} = \\frac{U^2}{R} \\Rightarrow R = \\frac{U^2}{\\mathcal{P}} = \\frac{220^2}{110} = 440\\text{ }\\Omega$.',
      },
      {
        id: 'e11-q9',
        type: 'true_false',
        grade: 11,
        topic: 'Dao động điều hòa',
        prompt:
          'Một con lắc lò xo gồm vật khối lượng $m = 0,4\\text{ kg}$ và lò xo độ cứng $k = 100\\text{ N/m}$ dao động điều hòa với biên độ $A = 4\\text{ cm}$.',
        statements: [
          { id: 'a', text: 'Tần số góc của con lắc là $\\omega = 10\\text{ rad/s}$.', isTrue: false },
          { id: 'b', text: 'Cơ năng dao động của con lắc là $0,08\\text{ J}$.', isTrue: true },
          { id: 'c', text: 'Khi vật ở li độ $x = 2\\text{ cm}$, thế năng bằng $\\frac{1}{4}$ cơ năng.', isTrue: true },
          { id: 'd', text: 'Độ lớn lực kéo về cực đại tác dụng lên vật là $4\\text{ N}$.', isTrue: true },
        ],
        explanation:
          'a) Sai: $\\omega = \\sqrt{\\frac{k}{m}} = \\sqrt{\\frac{100}{0,4}} = \\sqrt{250} = 5\\sqrt{10} \\approx 15,8\\text{ rad/s}$.\nb) Đúng: $W = \\frac{1}{2}kA^2 = \\frac{1}{2} \\cdot 100 \\cdot (0,04)^2 = 0,08\\text{ J}$.\nc) Đúng: $\\frac{W_t}{W} = \\left(\\frac{x}{A}\\right)^2 = \\left(\\frac{2}{4}\\right)^2 = \\frac{1}{4}$.\nd) Đúng: $F_{\\max} = kA = 100 \\cdot 0,04 = 4\\text{ N}$.',
      },
      {
        id: 'e11-q10',
        type: 'true_false',
        grade: 11,
        topic: 'Dòng điện toàn mạch',
        prompt:
          'Mắc biến trở $R$ vào hai cực của nguồn điện có $\\mathcal{E} = 12\\text{ V}$, $r = 2\\text{ }\\Omega$. Xét các nhận định:',
        statements: [
          { id: 'a', text: 'Khi $R = 4\\text{ }\\Omega$, cường độ dòng điện trong mạch là $2\\text{ A}$.', isTrue: true },
          { id: 'b', text: 'Khi $R = 4\\text{ }\\Omega$, hiệu suất của nguồn là $50\\%$.', isTrue: false },
          { id: 'c', text: 'Công suất mạch ngoài đạt cực đại khi $R = 2\\text{ }\\Omega$.', isTrue: true },
          { id: 'd', text: 'Giá trị công suất mạch ngoài cực đại là $18\\text{ W}$.', isTrue: true },
        ],
        explanation:
          'a) Đúng: $I = 12/(4+2) = 2\\text{ A}$.\nb) Sai: $H = R/(R+r) = 4/6 \\approx 66,7\\%$.\nc) Đúng: $\\mathcal{P}_{\\max}$ khi $R = r = 2\\text{ }\\Omega$.\nd) Đúng: $\\mathcal{P}_{\\max} = \\frac{\\mathcal{E}^2}{4r} = \\frac{144}{8} = 18\\text{ W}$.',
      },
      {
        id: 'e11-q11',
        type: 'short_answer',
        grade: 11,
        topic: 'Sóng dừng',
        prompt:
          'Sóng dừng trên một sợi dây dài $\\ell = 90\\text{ cm}$ hai đầu cố định có tốc độ truyền sóng $v = 12\\text{ m/s}$ và tần số $f = 20\\text{ Hz}$. Hỏi trên dây có bao nhiêu bụng sóng?',
        correctValue: 3,
        tolerance: 0,
        unit: 'bụng',
        explanation:
          'Bước sóng $\\lambda = \\frac{v}{f} = \\frac{12}{20} = 0,6\\text{ m} = 60\\text{ cm}$.\nSố bó sóng (số bụng): $k = \\frac{2\\ell}{\\lambda} = \\frac{2 \\cdot 90}{60} = 3$ bụng sóng.',
      },
      {
        id: 'e11-q12',
        type: 'short_answer',
        grade: 11,
        topic: 'Tụ điện',
        prompt:
          'Một tụ điện phẳng có điện dung $C = 50\\text{ }\\mu\\text{F}$ được nạp điện đến hiệu điện thế $U = 200\\text{ V}$. Tính năng lượng điện trường tích trữ trong tụ (đơn vị Jun).',
        correctValue: 1,
        tolerance: 0.01,
        unit: 'J',
        explanation:
          'Năng lượng của tụ điện: $W = \\frac{1}{2}CU^2 = \\frac{1}{2} \\cdot 50\\times 10^{-6} \\cdot 200^2 = 1\\text{ J}$.',
      },
    ],
  },

  // ===================== ĐỀ 3: LỚP 12 (ĐỀ THI THỬ TN THPT) =====================
  {
    id: 'exam-12-minh-hoa',
    title: 'Đề thi thử Tốt nghiệp THPT Vật lí 12 — Chuẩn cấu trúc 2025',
    description:
      'Đề thi thử chuẩn định dạng mới của Bộ GD&ĐT gồm 14 câu (8 Trắc nghiệm, 3 Đúng/Sai, 3 Trả lời ngắn) trọng tâm Vật lí nhiệt, Khí lí tưởng và Từ trường.',
    grade: 12,
    durationMinutes: 45,
    createdAt: '2026-01-15T08:00:00.000Z',
    questions: [
      {
        id: 'e12-q1',
        type: 'single_choice',
        grade: 12,
        topic: 'Vật lí nhiệt',
        prompt:
          'Nhiệt độ của một vật tăng từ $20^\\circ\\text{C}$ lên $50^\\circ\\text{C}$. Độ tăng nhiệt độ của vật tính theo thang Kelvin là:',
        options: ['$30\\text{ K}$', '$303\\text{ K}$', '$323\\text{ K}$', '$243\\text{ K}$'],
        correctIndex: 0,
        explanation:
          'Độ biến thiên nhiệt độ ở hai thang đo là như nhau: $\\Delta T(\\text{K}) = \\Delta t(^\\circ\\text{C}) = 50 - 20 = 30\\text{ K}$.',
      },
      {
        id: 'e12-q2',
        type: 'single_choice',
        grade: 12,
        topic: 'Định luật I NĐLH',
        prompt:
          'Người ta truyền cho khối khí trong xi-lanh nhiệt lượng $Q = 150\\text{ J}$. Khí nở ra thực hiện công $90\\text{ J}$ đẩy pít-tông lên. Độ biến thiên nội năng $\\Delta U$ của khí là:',
        options: ['$240\\text{ J}$', '$60\\text{ J}$', '$-60\\text{ J}$', '$-240\\text{ J}$'],
        correctIndex: 1,
        explanation:
          'Khí nhận nhiệt nên $Q = +150\\text{ J}$; khí thực hiện công nên $A = -90\\text{ J}$. Suy ra $\\Delta U = A + Q = -90 + 150 = +60\\text{ J}$.',
      },
      {
        id: 'e12-q3',
        type: 'single_choice',
        grade: 12,
        topic: 'Chuyển thể',
        prompt:
          'Trong quá trình nước tinh khiết đang sôi ở áp suất tiêu chuẩn $1\\text{ atm}$, nhiệt độ của nước:',
        options: [
          'Tăng đều theo thời gian đun.',
          'Giảm nhẹ do mất năng lượng bay hơi.',
          'Giữ không đổi ở $100^\\circ\\text{C}$.',
          'Dao động quanh $100^\\circ\\text{C}$.',
        ],
        correctIndex: 2,
        explanation:
          'Khi chất lỏng tinh khiết sôi ở áp suất không đổi, toàn bộ nhiệt lượng nhận vào dùng để phá vỡ liên kết chuyển thể nên nhiệt độ không đổi ($100^\\circ\\text{C}$ với nước ở $1\\text{ atm}$).',
      },
      {
        id: 'e12-q4',
        type: 'single_choice',
        grade: 12,
        topic: 'Định luật Boyle',
        prompt:
          'Nén đẳng nhiệt một khối khí lí tưởng từ thể tích $12\\text{ lít}$ xuống còn $4\\text{ lít}$. Nếu áp suất ban đầu là $1,5\\text{ atm}$ thì áp suất sau khi nén là:',
        options: ['$0,5\\text{ atm}$', '$3,0\\text{ atm}$', '$4,5\\text{ atm}$', '$6,0\\text{ atm}$'],
        correctIndex: 2,
        explanation:
          'Theo định luật Boyle: $p_1 V_1 = p_2 V_2 \\Rightarrow p_2 = \\frac{1,5 \\cdot 12}{4} = 4,5\\text{ atm}$.',
      },
      {
        id: 'e12-q5',
        type: 'single_choice',
        grade: 12,
        topic: 'Động học phân tử',
        prompt:
          'Động năng tịnh tiến trung bình của phân tử khí lí tưởng ở nhiệt độ tuyệt đối $T$ được tính bởi biểu thức:',
        options: [
          '$\\bar{E}_{\\text{đ}} = \\frac{1}{2} k_B T$',
          '$\\bar{E}_{\\text{đ}} = \\frac{3}{2} k_B T$',
          '$\\bar{E}_{\\text{đ}} = \\frac{2}{3} k_B T$',
          '$\\bar{E}_{\\text{đ}} = 3 k_B T$',
        ],
        correctIndex: 1,
        explanation:
          'Theo thuyết động học phân tử chất khí, động năng tịnh tiến trung bình của mỗi phân tử khí lí tưởng là $\\bar{E}_{\\text{đ}} = \\frac{3}{2}k_B T$.',
      },
      {
        id: 'e12-q6',
        type: 'single_choice',
        grade: 12,
        topic: 'Lực từ',
        prompt:
          'Một đoạn dây dẫn thẳng dài $\\ell = 0,5\\text{ m}$ mang dòng điện $I = 4\\text{ A}$ đặt vuông góc với đường sức của một từ trường đều có $B = 0,2\\text{ T}$. Lực từ tác dụng lên đoạn dây có độ lớn là:',
        options: ['$0,2\\text{ N}$', '$0,4\\text{ N}$', '$0,8\\text{ N}$', '$4,0\\text{ N}$'],
        correctIndex: 1,
        explanation:
          'Đoạn dây vuông góc với $\\vec{B}$ nên $\\sin 90^\\circ = 1$. Độ lớn lực từ: $F = B I \\ell = 0,2 \\cdot 4 \\cdot 0,5 = 0,4\\text{ N}$.',
      },
      {
        id: 'e12-q7',
        type: 'single_choice',
        grade: 12,
        topic: 'Từ thông',
        prompt:
          'Đơn vị chuẩn SI của từ thông $\\Phi$ là:',
        options: ['Tesla (T)', 'Weber (Wb)', 'Henry (H)', 'Volt (V)'],
        correctIndex: 1,
        explanation:
          'Trong hệ SI, cảm ứng từ $B$ đo bằng Tesla (T), còn từ thông $\\Phi = BS\\cos\\alpha$ đo bằng Weber (Wb), với $1\\text{ Wb} = 1\\text{ T}\\cdot\\text{m}^2$.',
      },
      {
        id: 'e12-q8',
        type: 'single_choice',
        grade: 12,
        topic: 'Cảm ứng điện từ',
        prompt:
          'Từ thông qua một vòng dây dẫn kín giảm đều từ $0,8\\text{ Wb}$ xuống $0,2\\text{ Wb}$ trong thời gian $0,3\\text{ s}$. Độ lớn suất điện động cảm ứng trong vòng dây là:',
        options: ['$0,2\\text{ V}$', '$2,0\\text{ V}$', '$3,3\\text{ V}$', '$0,6\\text{ V}$'],
        correctIndex: 1,
        explanation:
          'Theo định luật Faraday: $|e_c| = \\left|\\frac{\\Delta\\Phi}{\\Delta t}\\right| = \\frac{|0,2 - 0,8|}{0,3} = \\frac{0,6}{0,3} = 2,0\\text{ V}$.',
      },
      {
        id: 'e12-q9',
        type: 'true_false',
        grade: 12,
        topic: 'Vật lí nhiệt',
        prompt:
          'Một ấm đun siêu tốc có công suất $2000\\text{ W}$, hiệu suất $84\\%$ dùng để đun $1,5\\text{ kg}$ nước từ $20^\\circ\\text{C}$ đến $100^\\circ\\text{C}$. Cho nhiệt dung riêng của nước $c = 4200\\text{ J/(kg.K)}$.',
        statements: [
          { id: 'a', text: 'Nhiệt lượng có ích cần để đun sôi lượng nước là $504\\text{ kJ}$.', isTrue: true },
          { id: 'b', text: 'Công suất tỏa nhiệt có ích truyền cho nước là $1680\\text{ W}$.', isTrue: true },
          { id: 'c', text: 'Thời gian đun sôi nước là $252\\text{ s}$.', isTrue: false },
          { id: 'd', text: 'Điện năng toàn phần ấm đã tiêu thụ là $600\\text{ kJ}$.', isTrue: true },
        ],
        explanation:
          'a) Đúng: $Q_{\\text{ích}} = mc\\Delta t = 1,5 \\cdot 4200 \\cdot 80 = 504\\,000\\text{ J} = 504\\text{ kJ}$.\nb) Đúng: $\\mathcal{P}_{\\text{ích}} = 0,84 \\cdot 2000 = 1680\\text{ W}$.\nc) Sai: $t = \\frac{Q_{\\text{ích}}}{\\mathcal{P}_{\\text{ích}}} = \\frac{504\\,000}{1680} = 300\\text{ s}$ (5 phút).\nd) Đúng: $A_{\\text{tp}} = \\mathcal{P} \\cdot t = 2000 \\cdot 300 = 600\\,000\\text{ J} = 600\\text{ kJ}$.',
      },
      {
        id: 'e12-q10',
        type: 'true_false',
        grade: 12,
        topic: 'Khí lí tưởng',
        prompt:
          'Một bình kín dung tích cố định $V = 8,31\\text{ lít}$ chứa $n = 2\\text{ mol}$ khí lí tưởng ở nhiệt độ $t_1 = 27^\\circ\\text{C}$. Lấy $R = 8,31\\text{ J/(mol.K)}$.',
        statements: [
          { id: 'a', text: 'Nhiệt độ tuyệt đối ban đầu của khí là $300\\text{ K}$.', isTrue: true },
          { id: 'b', text: 'Áp suất ban đầu của khí trong bình là $6\\times 10^5\\text{ Pa}$.', isTrue: true },
          { id: 'c', text: 'Khi nung nóng bình lên $327^\\circ\\text{C}$, áp suất khí tăng gấp 2 lần.', isTrue: true },
          { id: 'd', text: 'Quá trình nung nóng bình kín làm khối lượng riêng của khí giảm đi một nửa.', isTrue: false },
        ],
        explanation:
          'a) Đúng: $T_1 = 27 + 273 = 300\\text{ K}$.\nb) Đúng: $p_1 = \\frac{nRT_1}{V} = \\frac{2 \\cdot 8,31 \\cdot 300}{8,31\\times 10^{-3}} = 6\\times 10^5\\text{ Pa}$.\nc) Đúng: $T_2 = 327 + 273 = 600\\text{ K} = 2T_1$, đẳng tích nên $p_2 = 2p_1$.\nd) Sai: Bình kín nên $m$ và $V$ đều không đổi $\\Rightarrow$ khối lượng riêng $\\rho = m/V$ không đổi.',
      },
      {
        id: 'e12-q11',
        type: 'true_false',
        grade: 12,
        topic: 'Cảm ứng điện từ',
        prompt:
          'Một khung dây tròn gồm $N = 50$ vòng, diện tích mỗi vòng $S = 40\\text{ cm}^2$, điện trở toàn khung $R = 2\\text{ }\\Omega$, đặt trong từ trường đều sao cho pháp tuyến $\\vec{n}$ hợp với $\\vec{B}$ góc $0^\\circ$. Cảm ứng từ giảm đều từ $0,6\\text{ T}$ về $0,1\\text{ T}$ trong $0,1\\text{ s}$.',
        statements: [
          { id: 'a', text: 'Từ thông ban đầu qua khung là $0,12\\text{ Wb}$.', isTrue: true },
          { id: 'b', text: 'Độ biến thiên từ thông qua khung có độ lớn là $0,10\\text{ Wb}$.', isTrue: true },
          { id: 'c', text: 'Độ lớn suất điện động cảm ứng xuất hiện trong khung là $10\\text{ V}$.', isTrue: false },
          { id: 'd', text: 'Cường độ dòng điện cảm ứng chạy trong khung là $0,5\\text{ A}$.', isTrue: true },
        ],
        explanation:
          'Đổi $S = 40\\times 10^{-4}\\text{ m}^2 = 4\\times 10^{-3}\\text{ m}^2$.\na) Đúng: $\\Phi_1 = N B_1 S = 50 \\cdot 0,6 \\cdot 4\\times 10^{-3} = 0,12\\text{ Wb}$.\nb) Đúng: $|\\Delta\\Phi| = 50 \\cdot (0,6 - 0,1) \\cdot 4\\times 10^{-3} = 0,10\\text{ Wb}$.\nc) Sai: $|e_c| = \\frac{|\\Delta\\Phi|}{\\Delta t} = \\frac{0,10}{0,1} = 1,0\\text{ V}$.\nd) Đúng: $I_c = \\frac{|e_c|}{R} = \\frac{1,0}{2} = 0,5\\text{ A}$.',
      },
      {
        id: 'e12-q12',
        type: 'short_answer',
        grade: 12,
        topic: 'Cân bằng nhiệt',
        prompt:
          'Thả một miếng đồng khối lượng $0,5\\text{ kg}$ ở nhiệt độ $100^\\circ\\text{C}$ vào $0,5\\text{ kg}$ nước ở $20^\\circ\\text{C}$. Bỏ qua sự trao đổi nhiệt với bình và môi trường. Biết $c_{\\text{đồng}} = 380\\text{ J/(kg.K)}$ và $c_{\\text{nước}} = 4200\\text{ J/(kg.K)}$. Tính nhiệt độ cân bằng của hệ (làm tròn đến 1 chữ số thập phân, đơn vị $^\\circ\\text{C}$).',
        correctValue: 26.6,
        tolerance: 0.15,
        unit: '°C',
        explanation:
          'Phương trình cân bằng nhiệt: $m_1 c_1 (100 - t) = m_2 c_2 (t - 20)$.\nDo $m_1 = m_2$: $380(100 - t) = 4200(t - 20) \\Rightarrow 38\\,000 + 84\\,000 = 4580 t \\Rightarrow t = \\frac{122\\,000}{4580} \\approx 26,64^\\circ\\text{C} \\approx 26,6^\\circ\\text{C}$.',
      },
      {
        id: 'e12-q13',
        type: 'short_answer',
        grade: 12,
        topic: 'Khí lí tưởng',
        prompt:
          'Một lượng khí lí tưởng dãn đẳng áp từ thể tích $V_1 = 4\\text{ lít}$ ở nhiệt độ $t_1 = 27^\\circ\\text{C}$ đến nhiệt độ $t_2 = 177^\\circ\\text{C}$. Tính thể tích $V_2$ của khối khí sau khi dãn (đơn vị lít).',
        correctValue: 6,
        tolerance: 0.05,
        unit: 'lít',
        explanation:
          'Đổi nhiệt độ: $T_1 = 300\\text{ K}$, $T_2 = 177 + 273 = 450\\text{ K}$.\nTheo định luật Charles: $V_2 = V_1 \\frac{T_2}{T_1} = 4 \\cdot \\frac{450}{300} = 6\\text{ lít}$.',
      },
      {
        id: 'e12-q14',
        type: 'short_answer',
        grade: 12,
        topic: 'Lực từ',
        prompt:
          'Một thanh dẫn điện thẳng dài $\\ell = 25\\text{ cm}$, khối lượng $m = 10\\text{ g}$ đặt nằm ngang vuông góc với từ trường đều nằm ngang có cảm ứng từ $B = 0,2\\text{ T}$. Lấy $g = 10\\text{ m/s}^2$. Cần cho dòng điện cường độ bằng bao nhiêu Ampe chạy qua thanh để lực từ hướng lên cân bằng với trọng lực của thanh?',
        correctValue: 2,
        tolerance: 0.02,
        unit: 'A',
        explanation:
          'Đổi $\\ell = 0,25\\text{ m}$, $m = 0,01\\text{ kg}$. Điều kiện cân bằng lực từ và trọng lực:\n$$B I \\ell = m g \\Rightarrow I = \\frac{m g}{B \\ell} = \\frac{0,01 \\cdot 10}{0,2 \\cdot 0,25} = \\frac{0,1}{0,05} = 2\\text{ A}.$$',
      },
    ],
  },

  // ===================== ĐỀ 4: ĐỀ KIỂM TRA CÓ TỰ LUẬN =====================
  {
    id: 'exam-12-giua-ki-tu-luan',
    title: 'Đề kiểm tra giữa kì Vật lí 12 — Trắc nghiệm & Tự luận',
    description:
      'Đề kiểm tra kết hợp 4 dạng câu hỏi (4 Trắc nghiệm, 1 Đúng/Sai, 1 Trả lời ngắn và 2 Tự luận) dùng cho kiểm tra trên lớp có giáo viên chấm điểm & nhận xét.',
    grade: 12,
    durationMinutes: 45,
    assignedClasses: [],
    createdAt: '2026-01-18T08:00:00.000Z',
    questions: [
      {
        id: 'e12tl-q1',
        type: 'single_choice',
        grade: 12,
        topic: 'Vật lí nhiệt',
        prompt: 'Hệ thức nào sau đây diễn tả đúng Định luật I Nhiệt động lực học?',
        options: ['$\\Delta U = A - Q$', '$\\Delta U = A + Q$', '$\\Delta U = Q - A$', '$\\Delta U = A \\cdot Q$'],
        correctIndex: 1,
        explanation: 'Theo quy ước chương trình GDPT mới: $\\Delta U = A + Q$ ($Q > 0$ nhận nhiệt, $A > 0$ nhận công).',
      },
      {
        id: 'e12tl-q2',
        type: 'single_choice',
        grade: 12,
        topic: 'Khí lí tưởng',
        prompt: 'Trong hệ tọa độ $(p, T)$, đường đẳng tích của một lượng khí lí tưởng xác định có dạng là:',
        options: [
          'Đường thẳng kéo dài qua gốc tọa độ $O$.',
          'Đường hypebol.',
          'Đường thẳng song song trục $OT$.',
          'Đường parabol.',
        ],
        correctIndex: 0,
        explanation: 'Quá trình đẳng tích: $\\frac{p}{T} = \\text{const} \\Rightarrow p$ tỉ lệ thuận với $T$, nên đồ thị là đường thẳng kéo dài đi qua gốc tọa độ.',
      },
      {
        id: 'e12tl-q3',
        type: 'single_choice',
        grade: 12,
        topic: 'Từ trường',
        prompt: 'Đơn vị của cảm ứng từ $B$ trong hệ SI là:',
        options: ['Weber (Wb)', 'Tesla (T)', 'Ampe (A)', 'Volt (V)'],
        correctIndex: 1,
        explanation: 'Cảm ứng từ $B$ có đơn vị chuẩn SI là Tesla (kí hiệu T).',
      },
      {
        id: 'e12tl-q4',
        type: 'single_choice',
        grade: 12,
        topic: 'Khí lí tưởng',
        prompt: 'Ở nhiệt độ $27^\\circ\\text{C}$, nhiệt độ tuyệt đối tương ứng trên thang Kelvin (lấy $T = t + 273$) là:',
        options: ['$246\\text{ K}$', '$273\\text{ K}$', '$300\\text{ K}$', '$327\\text{ K}$'],
        correctIndex: 2,
        explanation: '$T = 27 + 273 = 300\\text{ K}$.',
      },
      {
        id: 'e12tl-q5',
        type: 'true_false',
        grade: 12,
        topic: 'Nhiệt chuyển thể',
        prompt: 'Đun nóng đều một khối nước đá có khối lượng $m = 1\\text{ kg}$ từ $-10^\\circ\\text{C}$ đến $100^\\circ\\text{C}$ ở áp suất chuẩn $1\\text{ atm}$:',
        statements: [
          { id: 'a', text: 'Trong giai đoạn nước đá đang nóng chảy ở $0^\\circ\\text{C}$, nhiệt độ không đổi.', isTrue: true },
          { id: 'b', text: 'Nội năng của nước đá không thay đổi trong quá trình nóng chảy.', isTrue: false },
          { id: 'c', text: 'Nhiệt lượng cần để đun $1\\text{ kg}$ nước lỏng từ $0^\\circ\\text{C}$ lên $100^\\circ\\text{C}$ là $420\\text{ kJ}$ (biết $c = 4200\\text{ J/(kg.K)}$).', isTrue: true },
          { id: 'd', text: 'Khi nước sôi ở $100^\\circ\\text{C}$, tiếp tục cung cấp nhiệt sẽ làm nước hóa hơi ở nhiệt độ không đổi.', isTrue: true },
        ],
        explanation:
          'a) Đúng. b) Sai: nước đá vẫn nhận nhiệt nên thế năng tương tác phân tử tăng $\\Rightarrow$ nội năng tăng. c) Đúng: $Q = 1 \\cdot 4200 \\cdot 100 = 420\\text{ kJ}$. d) Đúng.',
      },
      {
        id: 'e12tl-q6',
        type: 'short_answer',
        grade: 12,
        topic: 'Phương trình trạng thái',
        prompt: 'Một lượng khí lí tưởng có thể tích $V_1 = 5\\text{ lít}$ ở $p_1 = 2\\text{ atm}$ và $T_1 = 300\\text{ K}$. Nếu nén khí xuống $V_2 = 2\\text{ lít}$ ở $T_2 = 360\\text{ K}$ thì áp suất $p_2$ bằng bao nhiêu atm?',
        correctValue: 6,
        tolerance: 0.05,
        unit: 'atm',
        explanation: '$p_2 = p_1 \\frac{V_1}{V_2} \\frac{T_2}{T_1} = 2 \\cdot \\frac{5}{2} \\cdot \\frac{360}{300} = 6\\text{ atm}$.',
      },
      {
        id: 'e12tl-q7',
        type: 'essay',
        grade: 12,
        topic: 'Định luật I NĐLH',
        maxPoints: 1.5,
        prompt:
          'Một khối khí trong xi-lanh nhận nhiệt lượng $Q = 500\\text{ J}$ đồng thời bị ngoại lực nén vào thực hiện công $200\\text{ J}$ lên khối khí. Hãy xác định dấu của $Q$ và $A$, tính độ biến thiên nội năng $\\Delta U$ và giải thích nhiệt độ khối khí tăng hay giảm.',
        sampleAnswer:
          'Khí nhận nhiệt $\\Rightarrow Q = +500\\text{ J}$. Khí nhận công (bị nén) $\\Rightarrow A = +200\\text{ J}$. Theo Định luật I NĐLH: $\\Delta U = A + Q = 200 + 500 = +700\\text{ J} > 0$. Do nội năng tăng nên động năng trung bình phân tử tăng, nhiệt độ khí tăng.',
        explanation:
          'Biểu điểm gợi ý: Xác định đúng dấu $Q = +500\\text{ J}$ và $A = +200\\text{ J}$ (0,5đ); Tính đúng $\\Delta U = +700\\text{ J}$ (0,5đ); Giải thích đúng nội năng tăng dẫn đến nhiệt độ tăng (0,5đ).',
      },
      {
        id: 'e12tl-q8',
        type: 'essay',
        grade: 12,
        topic: 'Cảm ứng điện từ',
        maxPoints: 1.5,
        prompt:
          'Một khung dây phẳng gồm $N = 200$ vòng, diện tích mỗi vòng $S = 25\\text{ cm}^2$ đặt vuông góc với từ trường đều. Cảm ứng từ tăng đều từ $0,2\\text{ T}$ lên $0,8\\text{ T}$ trong thời gian $0,05\\text{ s}$. Trình bày đầy đủ các bước tính độ lớn suất điện động cảm ứng xuất hiện trong khung và cho biết dòng điện cảm ứng chạy qua khung nếu điện trở khung là $R = 3\\text{ }\\Omega$.',
        sampleAnswer:
          'Đổi $S = 25\\times 10^{-4}\\text{ m}^2 = 2,5\\times 10^{-3}\\text{ m}^2$, $\\alpha = 0^\\circ \\Rightarrow \\cos\\alpha = 1$. Độ lớn suất điện động cảm ứng: $|e_c| = N S \\frac{|\\Delta B|}{\\Delta t} = 200 \\cdot 2,5\\times 10^{-3} \\cdot \\frac{0,8 - 0,2}{0,05} = 6\\text{ V}$. Cường độ dòng điện cảm ứng: $I_c = \\frac{|e_c|}{R} = \\frac{6}{3} = 2\\text{ A}$.',
        explanation:
          'Biểu điểm gợi ý: Đổi đúng đơn vị $S$ (0,25đ); Viết đúng công thức Faraday (0,25đ); Tính đúng $|e_c| = 6\\text{ V}$ (0,5đ); Tính đúng $I_c = 2\\text{ A}$ (0,5đ).',
      },
    ],
  },
];

export const SAMPLE_EXAMS: Exam[] = RAW_SAMPLE_EXAMS.map((exam) => ({
  ...exam,
  questions: exam.questions.map((q) => ({
    ...q,
    topic: normalizePhysicsTopic(q.topic, q.grade, q.prompt),
    cognitiveLevel: q.cognitiveLevel ?? SAMPLE_COGNITIVE_LEVELS[q.id] ?? 'thong-hieu',
  })),
}));
