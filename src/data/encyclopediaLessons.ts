import type { Lesson } from '../types';

/**
 * Bách khoa Toàn thư Vật lí Thế giới — 12 Đại chuyên ngành Vật lí
 * Phân tầng học thuật:
 *  - 'thpt'     : Chương trình GDPT 2018 & Luyện thi Tốt nghiệp THPT
 *  - 'olympiad' : Bồi dưỡng HSG Quốc gia, IPhO & AP Physics C
 *  - 'modern'   : Đại học & Vật lí hiện đại thế kỷ XX–XXI
 */
export const ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // 1. CƠ HỌC CỔ ĐIỂN & GIẢI TÍCH
  // =========================================================================
  {
    id: 'enc-1-co-hoc-vat-ran-luu-chat',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'olympiad',
    chapterId: 'enc-c1-rigid-fluid',
    chapterTitle: 'Cơ học Vật rắn, Thiên thể & Cơ lưu chất',
    title: 'Động lực học Vật rắn quay, Định luật Kepler & Phương trình Bernoulli',
    summary:
      'Mở rộng cơ học chất điểm sang chuyển động quay của vật rắn quanh trục, chuyển động hành tinh trong trường hấp dẫn Newton và dòng chảy lí tưởng của chất lưu.',
    keyPoints: [
      'Phương trình cơ bản động lực học vật rắn quay quanh trục cố định: tổng mômen ngoại lực bằng tích mômen quán tính và gia tốc góc ($M = I\\gamma$).',
      'Khi tổng mômen ngoại lực bằng 0, mômen động lượng $L = I\\omega$ được bảo toàn.',
      'Định luật vạn vật hấp dẫn Newton giải thích 3 định luật Kepler về quỹ đạo elip của hành tinh và vệ tinh.',
      'Phương trình Bernoulli thể hiện định luật bảo toàn cơ năng trên một đơn vị thể tích dọc theo đường dòng của chất lưu lí tưởng.',
    ],
    formulas: [
      {
        id: 'f-enc-1-1',
        name: 'Động lực học vật rắn quay & Định lí Huygens–Steiner',
        latex: 'M = I\\gamma = \\dv{L}{t} \\quad ; \\quad I = I_G + m d^2 \\quad ; \\quad W_{\\text{đ, quay}} = \\frac{1}{2}I\\omega^2',
        note: 'Mômen quán tính đĩa đặc đồng chất: $I = \\frac{1}{2}mR^2$; quả cầu đặc: $I = \\frac{2}{5}mR^2$; thanh mảnh qua tâm: $I = \\frac{1}{12}m\\ell^2$.',
        variables: [
          { symbol: 'M', meaning: 'Mômen lực đối với trục quay ($\\vec{M} = \\vec{r}\\times\\vec{F}$)', unit: 'N·m' },
          { symbol: 'I', meaning: 'Mômen quán tính của vật rắn', unit: 'kg·m²' },
          { symbol: '\\gamma', meaning: 'Gia tốc góc ($\\gamma = \\dv{\\omega}{t}$)', unit: 'rad/s²' },
          { symbol: 'L', meaning: 'Mômen động lượng ($L = I\\omega$)', unit: 'kg·m²/s' },
        ],
      },
      {
        id: 'f-enc-1-2',
        name: 'Hấp dẫn Newton & Định luật III Kepler',
        latex: 'F = G\\frac{Mm}{r^2} \\quad ; \\quad W_t = -G\\frac{Mm}{r} \\quad ; \\quad \\frac{T^2}{a^3} = \\frac{4\\pi^2}{GM}',
        variables: [
          { symbol: 'G', meaning: 'Hằng số hấp dẫn ($6,674\\times 10^{-11}$)', unit: 'N·m²/kg²' },
          { symbol: 'a', meaning: 'Bán trục lớn của quỹ đạo elip', unit: 'm' },
          { symbol: 'T', meaning: 'Chu kì quay của hành tinh/vệ tinh', unit: 's' },
        ],
      },
      {
        id: 'f-enc-1-3',
        name: 'Phương trình liên tục & Phương trình Bernoulli',
        latex: 'S_1 v_1 = S_2 v_2 \\quad ; \\quad p + \\frac{1}{2}\\rho v^2 + \\rho g z = \\text{const}',
        variables: [
          { symbol: 'p', meaning: 'Áp suất tĩnh của chất lưu', unit: 'Pa' },
          { symbol: '\\rho', meaning: 'Khối lượng riêng chất lưu', unit: 'kg/m³' },
          { symbol: 'v', meaning: 'Tốc độ dòng chảy tại tiết diện $S$', unit: 'm/s' },
        ],
      },
    ],
    applicableConditions: [
      'Phương trình $M = I\\gamma$ áp dụng cho vật rắn tuyệt đối quay quanh trục cố định hoặc trục đối xứng chính đi qua khối tâm.',
      'Phương trình Bernoulli chỉ đúng cho chất lưu lí tưởng: không nén được ($\\rho = \\text{const}$), không có độ nhớt (bỏ qua ma sát nội) và dòng chảy dừng (ổn định).',
      'Định luật hấp dẫn Newton chính xác khi trường hấp dẫn yếu ($\\frac{GM}{rc^2} \\ll 1$) và $v \\ll c$; ở gần lỗ đen phải dùng Thuyết tương đối rộng.',
    ],
    pitfalls: [
      'Khi tính động năng của vật lăn không trượt phải cộng CẢ động năng tịnh tiến khối tâm và động năng quay: $W_{\\text{đ}} = \\frac{1}{2}mv_G^2 + \\frac{1}{2}I_G\\omega^2$.',
      'Quên rằng vận tốc tại điểm tiếp xúc đất của bánh xe lăn không trượt bằng $0$, còn đỉnh bánh xe có tốc độ $2v_G$.',
    ],
    examples: [
      {
        id: 'ex-enc-1-1',
        title: 'Hình trụ đặc lăn không trượt xuống mặt phẳng nghiêng',
        problem:
          'Thả một hình trụ đặc đồng chất khối lượng $m$, bán kính $R$ ($I_G = \\frac{1}{2}mR^2$) lăn không trượt không vận tốc đầu từ độ cao $h = 3\\unit{m}$. Lấy $g = 10\\unit{m/s^2}$. Tính tốc độ khối tâm khi xuống chân dốc.',
        solution:
          'Áp dụng bảo toàn cơ năng (lực ma sát nghỉ không sinh công khi lăn không trượt):\n$$mgh = \\frac{1}{2}mv^2 + \\frac{1}{2}I_G\\omega^2 = \\frac{1}{2}mv^2 + \\frac{1}{2}\\left(\\frac{1}{2}mR^2\\right)\\left(\\frac{v}{R}\\right)^2 = \\frac{3}{4}mv^2$$\nSuy ra $v = \\sqrt{\\frac{4}{3}gh} = \\sqrt{\\frac{4}{3}\\cdot 10 \\cdot 3} = \\sqrt{40} \\approx 6,32\\unit{m/s}$.',
        answer: '$v \\approx 6,32\\unit{m/s}$',
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['vật rắn', 'mômen quán tính', 'kepler', 'bernoulli', 'ipho', 'lưu chất'],
  },
  {
    id: 'enc-1-lagrange-hamilton',
    grade: 10,
    domainId: 'classical-mechanics',
    level: 'modern',
    chapterId: 'enc-c1-analytical',
    chapterTitle: 'Cơ học Giải tích',
    title: 'Nguyên lí Tác dụng Tối thiểu, Phương trình Euler–Lagrange & Hamilton',
    summary:
      'Tái cấu trúc toàn bộ cơ học cổ điển bằng năng lượng vô hướng và tọa độ suy rộng, mở đường trực tiếp sang Cơ học lượng tử và Lý thuyết trường lượng tử.',
    keyPoints: [
      'Hàm Lagrange $\\mathcal{L} = T - V$ mã hóa toàn bộ động lực học của hệ cơ mà không cần tính lực liên kết.',
      'Nguyên lí Hamilton: quỹ đạo thực của hệ làm dừng (cực trị hóa) phiếm hàm tác dụng $S = \\int_{t_1}^{t_2} \\mathcal{L}\\,\\mathrm{d}t$.',
      'Định lí Noether: mỗi đối xứng liên tục của $\\mathcal{L}$ tương ứng với một định luật bảo toàn (tịnh tiến thời gian $\\leftrightarrow$ năng lượng; tịnh tiến không gian $\\leftrightarrow$ động lượng; quay $\\leftrightarrow$ mômen động lượng).',
      'Biến đổi Legendre chuyển từ hàm Lagrange $\\mathcal{L}(q, \\dot{q}, t)$ sang hàm Hamilton $\\mathcal{H}(q, p, t)$.',
    ],
    formulas: [
      {
        id: 'f-enc-1-lh1',
        name: 'Hàm Lagrange & Phương trình Euler–Lagrange',
        latex: '\\mathcal{L}(q_i, \\dot{q}_i, t) = T - V \\quad ; \\quad \\dv{}{t}\\left(\\pdv{\\mathcal{L}}{\\dot{q}_i}\\right) - \\pdv{\\mathcal{L}}{q_i} = 0',
        variables: [
          { symbol: 'q_i, \\dot{q}_i', meaning: 'Tọa độ suy rộng và vận tốc suy rộng bậc $i$', unit: 'tùy hệ tọa độ' },
          { symbol: 'T, V', meaning: 'Tổng động năng và thế năng của hệ', unit: 'J' },
        ],
      },
      {
        id: 'f-enc-1-lh2',
        name: 'Hàm Hamilton & Hệ phương trình chính tắc Hamilton',
        latex: 'p_i = \\pdv{\\mathcal{L}}{\\dot{q}_i} \\quad ; \\quad \\mathcal{H} = \\sum_i p_i \\dot{q}_i - \\mathcal{L} \\quad ; \\quad \\dot{q}_i = \\pdv{\\mathcal{H}}{p_i}, \\quad \\dot{p}_i = -\\pdv{\\mathcal{H}}{q_i}',
        variables: [
          { symbol: 'p_i', meaning: 'Động lượng suy rộng liên hợp với $q_i$', unit: 'tùy hệ' },
          { symbol: '\\mathcal{H}', meaning: 'Hàm Hamilton (bằng tổng cơ năng $T+V$ với liên kết dừng)', unit: 'J' },
        ],
      },
    ],
    applicableConditions: [
      'Dạng phương trình Euler–Lagrange chuẩn áp dụng cho hệ có liên kết holonom (biểu diễn được bằng phương trình tọa độ) và lực thế bảo toàn (hoặc thế suy rộng phụ thuộc vận tốc như lực Lorentz).',
      'Khi có lực tiêu tán (ma sát), phải bổ sung lực suy rộng không thế $Q_i^{\\text{nc}}$ vào vế phải phương trình Euler–Lagrange.',
    ],
    pitfalls: [
      'Nhầm lẫn hàm Lagrange $\\mathcal{L} = T - V$ (hiệu động năng và thế năng) với cơ năng $E = T + V$.',
      'Khi chuyển sang hệ phương trình Hamilton, phải biểu diễn toàn bộ vận tốc $\\dot{q}_i$ theo $(q_i, p_i)$ trước khi lấy đạo hàm riêng.',
    ],
    examples: [
      {
        id: 'ex-enc-1-2',
        title: 'Thiết lập phương trình dao động con lắc đơn bằng Euler–Lagrange',
        problem:
          'Viết hàm Lagrange và suy ra phương trình chuyển động cho con lắc đơn chiều dài $\\ell$, khối lượng $m$, góc lệch $\\theta$.',
        solution:
          'Chọn tọa độ suy rộng $q = \\theta$. Ta có $T = \\frac{1}{2}m\\ell^2\\dot{\\theta}^2$ và $V = mg\\ell(1 - \\cos\\theta)$.\nHàm Lagrange: $\\mathcal{L} = \\frac{1}{2}m\\ell^2\\dot{\\theta}^2 - mg\\ell(1 - \\cos\\theta)$.\nTính đạo hàm: $\\pdv{\\mathcal{L}}{\\dot{\\theta}} = m\\ell^2\\dot{\\theta}$ và $\\pdv{\\mathcal{L}}{\\theta} = -mg\\ell\\sin\\theta$.\nThay vào Euler–Lagrange: $m\\ell^2\\ddot{\\theta} + mg\\ell\\sin\\theta = 0 \\Rightarrow \\ddot{\\theta} + \\frac{g}{\\ell}\\sin\\theta = 0$.',
        answer: '$\\ddot{\\theta} + \\frac{g}{\\ell}\\sin\\theta = 0$',
      },
    ],
    relatedTopic: 'Dao động cơ',
    tags: ['lagrange', 'hamilton', 'noether', 'cơ học giải tích', 'đại học'],
  },

  // =========================================================================
  // 2. DAO ĐỘNG, SÓNG CƠ & ÂM HỌC (MỞ RỘNG)
  // =========================================================================
  {
    id: 'enc-2-am-hoc-doppler',
    grade: 11,
    domainId: 'oscillations-waves',
    level: 'olympiad',
    chapterId: 'enc-c2-acoustics',
    chapterTitle: 'Dao động tắt dần, Cộng hưởng & Âm học',
    title: 'Dao động tắt dần, Cưỡng bức, Cường độ âm & Hiệu ứng Doppler',
    summary:
      'Phân tích phương trình vi phân dao động có lực cản, hiện tượng cộng hưởng biên độ, thang đo mức cường độ âm đề-xi-ben và sự dịch chuyển tần số Doppler trong âm học.',
    keyPoints: [
      'Dao động tắt dần dưới lực cản tỉ lệ vận tốc $\\vec{F}_c = -b\\vec{v}$ có biên độ giảm theo hàm mũ $A(t) = A_0 e^{-\\beta t}$.',
      'Cường độ âm giảm theo quy luật nghịch đảo bình phương khoảng cách từ nguồn điểm đẳng hướng: $I = \\frac{P}{4\\pi r^2}$.',
      'Hiệu ứng Doppler làm tần số thu được tăng khi nguồn và máy thu tiến lại gần nhau, giảm khi ra xa nhau.',
    ],
    formulas: [
      {
        id: 'f-enc-2-1',
        name: 'Phương trình dao động tắt dần & Cưỡng bức',
        latex: '\\ddot{x} + 2\\beta\\dot{x} + \\omega_0^2 x = \\frac{F_0}{m}\\cos(\\Omega t) \\quad ; \\quad A(\\Omega) = \\frac{F_0 / m}{\\sqrt{(\\omega_0^2 - \\Omega^2)^2 + 4\\beta^2\\Omega^2}}',
        variables: [
          { symbol: '\\beta', meaning: 'Hệ số tắt dần ($\\beta = b / 2m$)', unit: 's⁻¹' },
          { symbol: '\\omega_0', meaning: 'Tần số góc riêng của hệ', unit: 'rad/s' },
          { symbol: '\\Omega', meaning: 'Tần số góc ngoại lực cưỡng bức', unit: 'rad/s' },
        ],
      },
      {
        id: 'f-enc-2-2',
        name: 'Cường độ âm, Mức cường độ âm & Hiệu ứng Doppler',
        latex: 'I = \\frac{P}{4\\pi r^2} \\quad ; \\quad L(\\text{dB}) = 10\\log_{10}\\left(\\frac{I}{I_0}\\right) \\quad ; \\quad f\' = f\\frac{v \\pm v_o}{v \\mp v_s}',
        note: 'Ngưỡng nghe chuẩn $I_0 = 10^{-12}\\unit{W/m^2}$. Trong Doppler, dùng dấu trên khi lại gần và dấu dưới khi ra xa.',
        variables: [
          { symbol: 'I', meaning: 'Cường độ âm', unit: 'W/m²' },
          { symbol: 'L', meaning: 'Mức cường độ âm', unit: 'dB' },
          { symbol: 'v, v_o, v_s', meaning: 'Tốc độ truyền âm, máy thu (observer) và nguồn (source)', unit: 'm/s' },
        ],
      },
    ],
    applicableConditions: [
      'Công thức Doppler cổ điển chỉ áp dụng cho sóng cơ (có môi trường truyền dẫn xác định) khi $v_s < v$ (chuyển động cận âm).',
      'Khi nguồn chuyển động siêu thanh ($v_s > v$), hình thành sóng xung kích hình nón Mach với $\\sin\\theta = \\frac{v}{v_s}$.',
      'Biểu thức $I = \\frac{P}{4\\pi r^2}$ giả thiết nguồn âm điểm phát đẳng hướng và môi trường không hấp thụ năng lượng âm.',
    ],
    pitfalls: [
      'Mức cường độ âm tăng thêm $10\\unit{dB}$ nghĩa là cường độ âm $I$ tăng gấp $10$ lần, KHÔNG phải tăng thêm $10$ đơn vị.',
      'Đặt nhầm dấu $\\pm$ giữa tử số (máy thu) và mẫu số (nguồn) trong công thức Doppler.',
    ],
    examples: [
      {
        id: 'ex-enc-2-1',
        title: 'Xe cứu thương phát còi tiến lại gần người đứng yên',
        problem:
          'Một xe cứu thương chạy với tốc độ $v_s = 20\\unit{m/s}$ tiến thẳng về phía người đứng yên ($v_o = 0$) và phát còi tần số $f = 640\\unit{Hz}$. Biết tốc độ âm trong không khí $v = 340\\unit{m/s}$. Tính tần số người đó nghe thấy.',
        solution:
          'Nguồn tiến lại gần máy thu đứng yên nên dùng dấu trừ ở mẫu số:\n$$f\' = f\\frac{v}{v - v_s} = 640 \\cdot \\frac{340}{340 - 20} = 640 \\cdot \\frac{340}{320} = 680\\unit{Hz}.$$',
        answer: '$f\' = 680\\unit{Hz}$',
      },
    ],
    relatedTopic: 'Sóng cơ',
    tags: ['âm học', 'doppler', 'cộng hưởng', 'tắt dần', 'đề-xi-ben'],
  },

  // =========================================================================
  // 3. NHIỆT ĐỘNG LỰC HỌC & VẬT LÍ THỐNG KÊ
  // =========================================================================
  {
    id: 'enc-3-nhiet-thong-ke',
    grade: 12,
    domainId: 'thermodynamics-statmech',
    level: 'modern',
    chapterId: 'enc-c3-statmech',
    chapterTitle: 'Entropy, Chu trình Carnot & Vật lí Thống kê',
    title: 'Định luật II Nhiệt động lực học, Entropy & Phân bố Thống kê Lượng tử',
    summary:
      'Kết nối thế giới vi mô và vĩ mô thông qua khái niệm Entropy Boltzmann, giới hạn hiệu suất nhiệt động Carnot và ba hàm phân bố cơ bản: Maxwell–Boltzmann, Fermi–Dirac và Bose–Einstein.',
    keyPoints: [
      'Định luật II Nhiệt động lực học: trong hệ cô lập, tổng entropy không bao giờ giảm ($\\Delta S \\ge 0$), quy định chiều mũi tên thời gian.',
      'Hiệu suất tối đa của mọi động cơ nhiệt làm việc giữa hai nguồn $T_1, T_2$ bị chặn trên bởi hiệu suất chu trình Carnot thuận nghịch.',
      'Hạt cổ điển tuân theo phân bố Maxwell–Boltzmann; Fermion (spin bán nguyên như electron) tuân theo Fermi–Dirac (nguyên lí loại trừ Pauli); Boson (spin nguyên như photon) tuân theo Bose–Einstein.',
    ],
    formulas: [
      {
        id: 'f-enc-3-1',
        name: 'Entropy Boltzmann–Clausius & Hiệu suất Carnot',
        latex: 'S = k_B \\ln \\Omega \\quad ; \\quad \\mathrm{d}S = \\frac{\\delta Q_{\\text{rev}}}{T} \\quad ; \\quad \\eta_{\\text{Carnot}} = 1 - \\frac{T_2}{T_1}',
        variables: [
          { symbol: 'S', meaning: 'Entropy của hệ nhiệt động', unit: 'J/K' },
          { symbol: '\\Omega', meaning: 'Số trạng thái vi mô tương ứng với trạng thái vĩ mô', unit: 'không thứ nguyên' },
          { symbol: 'T_1, T_2', meaning: 'Nhiệt độ tuyệt đối nguồn nóng và nguồn lạnh', unit: 'K' },
        ],
      },
      {
        id: 'f-enc-3-2',
        name: 'Ba hàm phân bố thống kê cơ bản (MB, FD, BE)',
        latex: '\\bar{n}_i = \\frac{1}{e^{(E_i - \\mu)/(k_B T)} + a} \\quad \\begin{cases} a = 0 & (\\text{Maxwell–Boltzmann}) \\\\ a = +1 & (\\text{Fermi–Dirac}) \\\\ a = -1 & (\\text{Bose–Einstein}) \\end{cases}',
        variables: [
          { symbol: '\\bar{n}_i', meaning: 'Số hạt trung bình ở trạng thái năng lượng $E_i$', unit: 'không thứ nguyên' },
          { symbol: '\\mu', meaning: 'Thế hóa học (tại $T=0$ của khí electron là mức Fermi $E_F$)', unit: 'J hoặc eV' },
          { symbol: 'k_B', meaning: 'Hằng số Boltzmann ($1,380649\\times 10^{-23}$)', unit: 'J/K' },
        ],
      },
    ],
    applicableConditions: [
      'Phân bố Maxwell–Boltzmann là giới hạn cổ điển khi nhiệt độ cao và mật độ loãng sao cho bước sóng nhiệt de Broglie nhỏ hơn nhiều khoảng cách trung bình giữa các hạt.',
      'Động cơ nhiệt thực luôn có hiệu suất $\\eta < \\eta_{\\text{Carnot}}$ do tổn thất ma sát, dẫn nhiệt và các quá trình không thuận nghịch.',
    ],
    pitfalls: [
      'Quên đổi nhiệt độ $T_1, T_2$ sang thang Kelvin khi tính hiệu suất Carnot $\\eta = 1 - T_2/T_1$.',
      'Nhầm lẫn: entropy của một phần hệ có thể giảm (như tủ lạnh làm đóng băng nước) nhưng tổng entropy của hệ + môi trường luôn tăng.',
    ],
    examples: [
      {
        id: 'ex-enc-3-1',
        title: 'Hiệu suất lí thuyết tối đa của nhà máy nhiệt điện',
        problem:
          'Một tua-bin hơi nước làm việc giữa nguồn nóng ở $t_1 = 527\\degree\\text{C}$ và nguồn lạnh ở $t_2 = 27\\degree\\text{C}$. Tính hiệu suất tối đa có thể đạt được theo định lí Carnot.',
        solution:
          'Đổi sang thang Kelvin: $T_1 = 527 + 273 = 800\\unit{K}$, $T_2 = 27 + 273 = 300\\unit{K}$.\nHiệu suất Carnot cực đại:\n$$\\eta_{\\max} = 1 - \\frac{T_2}{T_1} = 1 - \\frac{300}{800} = 0,625 = 62,5\\%.$$',
        answer: '$\\eta_{\\max} = 62,5\\%$',
      },
    ],
    relatedTopic: 'Vật lí nhiệt',
    tags: ['entropy', 'carnot', 'boltzmann', 'fermi-dirac', 'bose-einstein', 'vật lí thống kê'],
  },

  // =========================================================================
  // 4. ĐIỆN TỪ HỌC (MẠCH ĐIỆN AC & MAXWELL & SÓNG ĐIỆN TỪ)
  // =========================================================================
  {
    id: 'enc-4-mach-dien-xoay-chieu',
    grade: 12,
    domainId: 'electromagnetism',
    level: 'olympiad',
    chapterId: 'enc-c4-ac-circuits',
    chapterTitle: 'Mạch điện Xoay chiều RLC & Máy biến áp',
    title: 'Dòng điện Xoay chiều, Mạch RLC nối tiếp, Cộng hưởng & Máy biến áp',
    summary:
      'Phân tích mạch điện xoay chiều hình sin bằng phương pháp giản đồ vectơ Fresnel và số phức: cảm kháng, dung kháng, tổng trở, hệ số công suất, cộng hưởng điện và nguyên lí truyền tải điện năng.',
    keyPoints: [
      'Cường độ dòng điện và điện áp xoay chiều biến thiên điều hòa theo thời gian với giá trị hiệu dụng $I = I_0 / \\sqrt{2}$, $U = U_0 / \\sqrt{2}$.',
      'Trong mạch RLC nối tiếp: $u_R$ cùng pha $i$, $u_L$ sớm pha $\\frac{\\pi}{2}$ so với $i$, $u_C$ trễ pha $\\frac{\\pi}{2}$ so với $i$.',
      'Khi $Z_L = Z_C$ (hay $\\omega = \\frac{1}{\\sqrt{LC}}$), xảy ra cộng hưởng điện: tổng trở nhỏ nhất $Z_{\\min} = R$, cường độ hiệu dụng và công suất tiêu thụ đạt cực đại, $u$ cùng pha $i$.',
      'Máy biến áp hoạt động dựa trên hiện tượng cảm ứng điện từ, biến đổi điện áp xoay chiều để giảm hao phí tỏa nhiệt $\\Delta P = \\frac{P^2 R}{U^2 \\cos^2\\varphi}$ trên đường dây tải điện.',
    ],
    formulas: [
      {
        id: 'f-enc-4-ac1',
        name: 'Cảm kháng, Dung kháng, Tổng trở & Độ lệch pha mạch RLC nối tiếp',
        latex: 'Z_L = \\omega L \\quad ; \\quad Z_C = \\frac{1}{\\omega C} \\quad ; \\quad Z = \\sqrt{R^2 + (Z_L - Z_C)^2} \\quad ; \\quad \\tan\\varphi = \\frac{Z_L - Z_C}{R}',
        note: 'Trong biểu diễn số phức (trình độ HSG/Đại học): $\\tilde{Z} = R + j\\left(\\omega L - \\frac{1}{\\omega C}\\right)$.',
        variables: [
          { symbol: 'Z_L, Z_C, Z', meaning: 'Cảm kháng, dung kháng và tổng trở toàn mạch', unit: 'Ω' },
          { symbol: 'L, C', meaning: 'Độ tự cảm cuộn dây thuần cảm và điện dung tụ điện', unit: 'H ; F' },
          { symbol: '\\varphi', meaning: 'Độ lệch pha của điện áp $u$ so với dòng điện $i$', unit: 'rad' },
        ],
      },
      {
        id: 'f-enc-4-ac2',
        name: 'Công suất xoay chiều, Cộng hưởng & Công thức Máy biến áp lí tưởng',
        latex: 'P = U I \\cos\\varphi = I^2 R \\quad ; \\quad f_0 = \\frac{1}{2\\pi\\sqrt{LC}} \\quad ; \\quad \\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}',
        variables: [
          { symbol: '\\cos\\varphi = R/Z', meaning: 'Hệ số công suất của đoạn mạch xoay chiều', unit: 'không thứ nguyên' },
          { symbol: 'f_0', meaning: 'Tần số cộng hưởng điện của mạch RLC', unit: 'Hz' },
          { symbol: 'N_1, N_2', meaning: 'Số vòng dây cuộn sơ cấp và cuộn thứ cấp máy biến áp', unit: 'vòng' },
        ],
      },
    ],
    applicableConditions: [
      'Các công thức $Z_L = \\omega L$, $Z_C = 1/(\\omega C)$ chỉ áp dụng cho dòng điện xoay chiều hình sin xác lập (chế độ dừng, bỏ qua quá trình quá độ lúc đóng/ngắt mạch) với các linh kiện tuyến tính.',
      'Hệ thức máy biến áp lí tưởng $\\frac{U_1}{U_2} = \\frac{N_1}{N_2} = \\frac{I_2}{I_1}$ bỏ qua điện trở dây quấn, từ thông rò và tổn hao dòng điện Foucault trong lõi thép.',
    ],
    pitfalls: [
      'Điện áp hiệu dụng toàn mạch KHÔNG bằng tổng đại số các điện áp thành phần: $U = \\sqrt{U_R^2 + (U_L - U_C)^2} \\neq U_R + U_L + U_C$.',
      'Khi cuộn dây có điện trở trong $r > 0$, phải cộng $r$ vào phần điện trở thuần: $Z = \\sqrt{(R+r)^2 + (Z_L - Z_C)^2}$ và $P = I^2(R+r)$.',
    ],
    examples: [
      {
        id: 'ex-enc-4-ac1',
        title: 'Tính tổng trở, dòng điện hiệu dụng và công suất mạch RLC',
        problem:
          'Đặt điện áp xoay chiều $u = 200\\sqrt{2}\\cos(100\\pi t)\\unit{V}$ vào hai đầu đoạn mạch RLC nối tiếp có $R = 60\\unit{\\Omega}$, $Z_L = 120\\unit{\\Omega}$, $Z_C = 40\\unit{\\Omega}$. Tính tổng trở $Z$, cường độ hiệu dụng $I$ và công suất tiêu thụ $P$.',
        solution:
          'Điện áp hiệu dụng: $U = \\frac{200\\sqrt{2}}{\\sqrt{2}} = 200\\unit{V}$.\nTổng trở mạch: $Z = \\sqrt{60^2 + (120 - 40)^2} = \\sqrt{60^2 + 80^2} = 100\\unit{\\Omega}$.\nCường độ hiệu dụng: $I = \\frac{U}{Z} = \\frac{200}{100} = 2\\unit{A}$.\nCông suất tiêu thụ: $P = I^2 R = 2^2 \\cdot 60 = 240\\unit{W}$.',
        answer: '$Z = 100\\unit{\\Omega}$, $I = 2\\unit{A}$, $P = 240\\unit{W}$',
      },
    ],
    relatedTopic: 'Từ trường',
    tags: ['mạch điện ac', 'xoay chiều', 'rlc', 'cộng hưởng', 'máy biến áp', 'điện từ học'],
  },
  {
    id: 'enc-4-maxwell-song-dien-tu',
    grade: 12,
    domainId: 'electromagnetism',
    level: 'modern',
    chapterId: 'enc-c4-maxwell',
    chapterTitle: 'Trường Điện từ & Hệ phương trình Maxwell',
    title: 'Hệ phương trình Maxwell, Dòng điện dịch & Sóng điện từ',
    summary:
      'Bốn phương trình thống nhất toàn bộ hiện tượng điện, từ và ánh sáng thành một trường điện từ duy nhất lan truyền trong chân không với tốc độ ánh sáng $c$.',
    keyPoints: [
      'Định luật Gauss cho điện trường khẳng định điện tích là nguồn của điện trường; định luật Gauss cho từ trường khẳng định không tồn tại đơn cực từ tự do.',
      'Maxwell bổ sung dòng điện dịch $\\varepsilon_0 \\pdv{\\vec{E}}{t}$ vào định luật Ampère, tiên đoán sự tồn tại của sóng điện từ ngang.',
      'Tốc độ sóng điện từ trong chân không được quyết định hoàn toàn bởi hai hằng số điện từ cơ bản: $c = \\frac{1}{\\sqrt{\\varepsilon_0 \\mu_0}}$.',
      'Mật độ thông lượng năng lượng điện từ truyền đi được mô tả bởi vectơ Poynting $\\vec{S} = \\frac{1}{\\mu_0}(\\vec{E}\\times\\vec{B})$.',
    ],
    formulas: [
      {
        id: 'f-enc-4-1',
        name: 'Hệ 4 phương trình Maxwell dạng vi phân (trong chân không)',
        latex: '\\nabla \\cdot \\vec{E} = \\frac{\\rho}{\\varepsilon_0} \\quad ; \\quad \\nabla \\cdot \\vec{B} = 0 \\quad ; \\quad \\nabla \\times \\vec{E} = -\\pdv{\\vec{B}}{t} \\quad ; \\quad \\nabla \\times \\vec{B} = \\mu_0 \\vec{J} + \\mu_0 \\varepsilon_0 \\pdv{\\vec{E}}{t}',
        variables: [
          { symbol: '\\rho', meaning: 'Mật độ điện tích khối', unit: 'C/m³' },
          { symbol: '\\vec{J}', meaning: 'Vectơ mật độ dòng điện', unit: 'A/m²' },
          { symbol: '\\varepsilon_0, \\mu_0', meaning: 'Hằng số điện và hằng số từ của chân không', unit: 'F/m ; H/m' },
        ],
      },
      {
        id: 'f-enc-4-2',
        name: 'Tốc độ ánh sáng, Liên hệ biên độ sóng phẳng & Vectơ Poynting',
        latex: 'c = \\frac{1}{\\sqrt{\\varepsilon_0 \\mu_0}} \\quad ; \\quad E_0 = c B_0 \\quad ; \\quad \\vec{S} = \\frac{1}{\\mu_0}(\\vec{E} \\times \\vec{B})',
        variables: [
          { symbol: 'c', meaning: 'Tốc độ sóng điện từ trong chân không ($299\\,792\\,458$)', unit: 'm/s' },
          { symbol: '\\vec{S}', meaning: 'Vectơ Poynting (công suất truyền qua 1 đơn vị diện tích)', unit: 'W/m²' },
        ],
      },
    ],
    applicableConditions: [
      'Hệ phương trình Maxwell cổ điển là chính xác ở mọi tốc độ (tự động bất biến Lorentz), nhưng không mô tả bản chất lượng tử hóa photon ở cường độ cực yếu hay thang năng lượng cao (cần Điện động lực học lượng tử QED).',
      'Trong môi trường vật chất tuyến tính đẳng hướng, thay $\\varepsilon_0 \\to \\varepsilon\\varepsilon_0$ và $\\mu_0 \\to \\mu\\mu_0$, tốc độ sóng giảm còn $v = c/n$ với chiết suất $n = \\sqrt{\\varepsilon\\mu}$.',
    ],
    pitfalls: [
      'Sóng điện từ là sóng NGANG với $\\vec{E} \\perp \\vec{B} \\perp \\vec{v}$ nhưng dao động của $\\vec{E}$ và $\\vec{B}$ luôn CÙNG PHA tại mọi điểm trong không gian tự do.',
    ],
    examples: [
      {
        id: 'ex-enc-4-1',
        title: 'Biên độ cảm ứng từ và cường độ sóng điện từ phẳng',
        problem:
          'Một sóng điện từ phẳng truyền trong chân không có biên độ cường độ điện trường $E_0 = 60\\unit{V/m}$. Tính biên độ cảm ứng từ $B_0$ và cường độ trung bình $I$ của sóng (lấy $c = 3\\times 10^8\\unit{m/s}$, $\\mu_0 = 4\\pi\\times 10^{-7}\\unit{H/m}$).',
        solution:
          '1) Biên độ cảm ứng từ: $B_0 = \\frac{E_0}{c} = \\frac{60}{3\\times 10^8} = 2\\times 10^{-7}\\unit{T}$.\n2) Cường độ trung bình (độ lớn trung bình vectơ Poynting):\n$$I = \\langle S \\rangle = \\frac{E_0 B_0}{2\\mu_0} = \\frac{60 \\cdot 2\\times 10^{-7}}{2 \\cdot 4\\pi\\times 10^{-7}} = \\frac{15}{\\pi} \\approx 4,77\\unit{W/m^2}.$$',
        answer: '$B_0 = 2\\times 10^{-7}\\unit{T}$, $I \\approx 4,77\\unit{W/m^2}$',
      },
    ],
    relatedTopic: 'Từ trường',
    tags: ['maxwell', 'sóng điện từ', 'poynting', 'dòng điện dịch', 'điện từ học'],
  },

  // =========================================================================
  // 5. QUANG HỌC & QUANG TỬ HỌC
  // =========================================================================
  {
    id: 'enc-5-quang-hinh',
    grade: 11,
    domainId: 'optics-photonics',
    level: 'thpt',
    chapterId: 'enc-c5-geometric',
    chapterTitle: 'Quang hình học',
    title: 'Khúc xạ ánh sáng, Phản xạ toàn phần, Lăng kính & Thấu kính mỏng',
    summary:
      'Xây dựng cơ sở của Quang hình học theo nguyên lí truyền thẳng và nguyên lí Fermat: định luật khúc xạ Snell–Descartes, điều kiện phản xạ toàn phần trong cáp quang và quy luật tạo ảnh qua thấu kính mỏng.',
    keyPoints: [
      'Khi ánh sáng truyền qua mặt phân cách hai môi trường trong suốt có chiết suất $n_1, n_2$, tia khúc xạ tuân theo định luật Snell: $n_1\\sin i = n_2\\sin r$.',
      'Phản xạ toàn phần xảy ra khi ánh sáng đi từ môi trường chiết quang hơn sang kém chiết quang hơn ($n_1 > n_2$) với góc tới $i \\ge i_{\\text{gh}}$ ($\\sin i_{\\text{gh}} = n_2/n_1$) — nguyên lí cốt lõi của sợi cáp quang.',
      'Thấu kính mỏng hội tụ ($f > 0$) và phân kì ($f < 0$) liên hệ vị trí vật–ảnh qua công thức Descartes và độ phóng đại tuyến tính $k = -d\'/d$.',
    ],
    formulas: [
      {
        id: 'f-enc-5-geo1',
        name: 'Định luật khúc xạ Snell & Góc giới hạn phản xạ toàn phần',
        latex: 'n_1\\sin i = n_2\\sin r \\quad ; \\quad \\sin i_{\\text{gh}} = \\frac{n_2}{n_1} \\ (n_1 > n_2) \\quad ; \\quad n = \\frac{c}{v}',
        variables: [
          { symbol: 'n_1, n_2', meaning: 'Chiết suất tuyệt đối của môi trường tới và môi trường khúc xạ', unit: 'không thứ nguyên' },
          { symbol: 'i_{\\text{gh}}', meaning: 'Góc giới hạn phản xạ toàn phần', unit: 'rad / °' },
        ],
      },
      {
        id: 'f-enc-5-geo2',
        name: 'Công thức Thấu kính mỏng, Độ tụ & Công thức nhà chế tạo thấu kính',
        latex: '\\frac{1}{f} = \\frac{1}{d} + \\frac{1}{d\'} \\quad ; \\quad k = -\\frac{d\'}{d} \\quad ; \\quad D = \\frac{1}{f} = (n - 1)\\left(\\frac{1}{R_1} + \\frac{1}{R_2}\\right)',
        note: 'Quy ước dấu: vật thật $d > 0$, ảnh thật $d\' > 0$ (ngược chiều, $k < 0$), ảnh ảo $d\' < 0$ (cùng chiều, $k > 0$).',
        variables: [
          { symbol: 'f, D', meaning: 'Tiêu cự (m) và độ tụ của thấu kính', unit: 'm ; dp (điốp)' },
          { symbol: 'd, d\'', meaning: 'Khoảng cách đại số từ vật và ảnh đến quang tâm', unit: 'm' },
          { symbol: 'k', meaning: 'Số phóng đại ảnh ($|k| = A\'B\'/AB$)', unit: 'không thứ nguyên' },
        ],
      },
    ],
    applicableConditions: [
      'Quang hình học chỉ đúng khi kích thước khe hở, thấu kính lớn hơn rất nhiều bước sóng ánh sáng ($a \\gg \\lambda$) để bỏ qua nhiễu xạ.',
      'Công thức thấu kính mỏng $\\frac{1}{f} = \\frac{1}{d} + \\frac{1}{d\'}$ áp dụng trong điều kiện tương điểm gần trục (chùm tia cận trục, góc nghiêng nhỏ) và bề dày thấu kính không đáng kể.',
    ],
    pitfalls: [
      'Khi tính độ tụ $D = 1/f$ bằng đơn vị điốp ($\\text{dp}$), bắt buộc đổi tiêu cự $f$ sang mét ($\\text{m}$).',
      'Quên đổi dấu $f < 0$ đối với thấu kính phân kì hoặc dấu $d\' < 0$ khi đề bài cho ảnh ảo.',
    ],
    examples: [
      {
        id: 'ex-enc-5-geo1',
        title: 'Xác định vị trí và tính chất ảnh qua thấu kính hội tụ',
        problem:
          'Đặt một vật sáng nhỏ $AB$ vuông góc trục chính trước thấu kính hội tụ tiêu cự $f = 20\\unit{cm}$, cách thấu kính $d = 30\\unit{cm}$. Xác định vị trí, tính chất và độ phóng đại của ảnh.',
        solution:
          'Áp dụng công thức thấu kính mỏng:\n$$\\frac{1}{d\'} = \\frac{1}{f} - \\frac{1}{d} = \\frac{1}{20} - \\frac{1}{30} = \\frac{1}{60} \\Rightarrow d\' = 60\\unit{cm} > 0 \\ (\\text{ảnh thật}).$$\nSố phóng đại: $k = -\\frac{d\'}{d} = -\\frac{60}{30} = -2$ (ảnh ngược chiều, cao gấp $2$ lần vật).',
        answer: 'Ảnh thật cách thấu kính $60\\unit{cm}$, ngược chiều và cao gấp $2$ lần vật',
      },
    ],
    relatedTopic: 'Sóng cơ',
    tags: ['quang hình', 'khúc xạ', 'phản xạ toàn phần', 'thấu kính', 'cáp quang', 'quang học'],
  },
  {
    id: 'enc-5-quang-hoc-laser',
    grade: 11,
    domainId: 'optics-photonics',
    level: 'olympiad',
    chapterId: 'enc-c5-optics',
    chapterTitle: 'Quang hình, Quang học sóng, Phân cực & Laser',
    title: 'Giao thoa Young, Nhiễu xạ cách tử, Phân cực ánh sáng & Nguyên lí Laser',
    summary:
      'Bao quát tính chất sóng và lượng tử của ánh sáng: từ định luật khúc xạ Snell, giao thoa khe Young, nhiễu xạ qua cách tử, phân cực Malus–Brewster đến khuếch đại ánh sáng bằng phát xạ cưỡng bức (Laser).',
    keyPoints: [
      'Thí nghiệm giao thoa khe Young chứng minh bản chất sóng của ánh sáng với khoảng vân $i = \\frac{\\lambda D}{a}$.',
      'Cách tử nhiễu xạ tách ánh sáng đa sắc thành các bậc quang phổ sắc nét theo điều kiện $d\\sin\\theta = k\\lambda$.',
      'Định luật Malus mô tả cường độ ánh sáng phân cực thẳng đi qua kính phân tích; góc Brewster tạo tia phản xạ phân cực toàn phần.',
      'Laser hoạt động nhờ hiện tượng phát xạ cưỡng bức (Einstein) trong môi trường có sự đảo lộn mật độ trạng thái (population inversion) và buồng cộng hưởng quang học.',
    ],
    formulas: [
      {
        id: 'f-enc-5-1',
        name: 'Khúc xạ Snell, Giao thoa Young & Nhiễu xạ cách tử',
        latex: 'n_1\\sin i = n_2\\sin r \\quad ; \\quad i = \\frac{\\lambda D}{a} \\quad ; \\quad d\\sin\\theta = k\\lambda',
        variables: [
          { symbol: 'i', meaning: 'Khoảng vân giao thoa trên màn (trong Young)', unit: 'm' },
          { symbol: 'a, D', meaning: 'Khoảng cách 2 khe và khoảng cách từ 2 khe đến màn', unit: 'm' },
          { symbol: 'd', meaning: 'Chu kì cách tử nhiễu xạ', unit: 'm' },
        ],
      },
      {
        id: 'f-enc-5-2',
        name: 'Phân cực Malus, Góc Brewster & Điều kiện cộng hưởng Laser',
        latex: 'I = I_0 \\cos^2\\alpha \\quad ; \\quad \\tan i_B = \\frac{n_2}{n_1} \\quad ; \\quad L = m\\frac{\\lambda}{2n}',
        variables: [
          { symbol: '\\alpha', meaning: 'Góc giữa phương phân cực ánh sáng tới và trục kính phân tích', unit: 'rad' },
          { symbol: 'i_B', meaning: 'Góc tới Brewster (tia phản xạ vuông góc tia khúc xạ)', unit: 'rad / °' },
          { symbol: 'L', meaning: 'Chiều dài buồng cộng hưởng quang học Fabry–Pérot', unit: 'm' },
        ],
      },
    ],
    applicableConditions: [
      'Công thức khoảng vân $i = \\frac{\\lambda D}{a}$ là phép xấp xỉ góc nhỏ ($a \\ll D$ và $x \\ll D$); khi góc lớn phải dùng hiệu quang lộ chính xác $\\Delta d = a\\sin\\theta$.',
      'Quang hình học chỉ là giới hạn khi bước sóng ánh sáng rất nhỏ hơn kích thước vật cản/khe hở ($\\lambda \\ll d$).',
    ],
    pitfalls: [
      'Khi đưa toàn bộ hệ thí nghiệm Young vào chất lỏng chiết suất $n$, bước sóng giảm $n$ lần ($\\lambda\' = \\lambda/n$) nên khoảng vân cũng giảm $n$ lần.',
      'Ánh sáng tự nhiên không phân cực đi qua bản phân cực lí tưởng đầu tiên bị giảm đúng một nửa cường độ ($I_1 = I_0/2$) trước khi áp dụng định luật Malus cho bản thứ hai.',
    ],
    examples: [
      {
        id: 'ex-enc-5-1',
        title: 'Góc nhiễu xạ bậc 2 qua cách tử quang học',
        problem:
          'Chiếu chùm sáng đơn sắc bước sóng $\\lambda = 500\\unit{nm}$ vuông góc tới một cách tử có $500$ vạch trên $1\\unit{mm}$. Tính góc lệch của cực đại nhiễu xạ bậc $k = 2$.',
        solution:
          'Chu kì cách tử: $d = \\frac{1\\unit{mm}}{500} = 2\\times 10^{-6}\\unit{m} = 2000\\unit{nm}$.\nĐiều kiện cực đại bậc 2:\n$$\\sin\\theta_2 = \\frac{2\\lambda}{d} = \\frac{2 \\cdot 500}{2000} = 0,5 \\Rightarrow \\theta_2 = 30\\degree.$$',
        answer: '$\\theta_2 = 30\\degree$',
      },
    ],
    relatedTopic: 'Sóng cơ',
    tags: ['quang học', 'giao thoa young', 'nhiễu xạ', 'phân cực', 'malus', 'laser'],
  },

  // =========================================================================
  // 6. THUYẾT TƯƠNG ĐỐI HẸP & RỘNG
  // =========================================================================
  {
    id: 'enc-6-tuong-doi-hep-rong',
    grade: 12,
    domainId: 'relativity',
    level: 'modern',
    chapterId: 'enc-c6-relativity',
    chapterTitle: 'Không–Thời gian Minkowski & Hấp dẫn Einstein',
    title: 'Thuyết tương đối Hẹp (Lorentz) & Thuyết tương đối Rộng (Einstein)',
    summary:
      'Khám phá cấu trúc không–thời gian 4 chiều của Albert Einstein: từ tiên đề tốc độ ánh sáng bất biến, giãn nở thời gian, năng lượng–động lượng tương đối tính đến bản chất hình học cong của trường hấp dẫn.',
    keyPoints: [
      'Hai tiên đề Thuyết tương đối hẹp (1905): các định luật vật lí như nhau trong mọi hệ quy chiếu quán tính; tốc độ ánh sáng $c$ trong chân không không phụ thuộc chuyển động của nguồn hay người quan sát.',
      'Hệ số Lorentz $\\gamma = \\frac{1}{\\sqrt{1 - v^2/c^2}} \\ge 1$ chi phối sự giãn nở thời gian, co ngắn chiều dài và năng lượng toàn phần.',
      'Hệ thức bất biến năng lượng–động lượng $E^2 = (pc)^2 + (m_0 c^2)^2$ đúng cho cả hạt có khối lượng nghỉ và hạt không khối lượng nghỉ như photon ($m_0 = 0 \\Rightarrow E = pc$).',
      'Thuyết tương đối rộng (1915) giải thích hấp dẫn là độ cong của không–thời gian do vật chất và năng lượng gây ra.',
    ],
    formulas: [
      {
        id: 'f-enc-6-1',
        name: 'Biến đổi Lorentz, Giãn thời gian, Co chiều dài & Cộng vận tốc',
        latex: '\\gamma = \\frac{1}{\\sqrt{1 - \\frac{v^2}{c^2}}} \\quad ; \\quad x\' = \\gamma(x - vt), \\; t\' = \\gamma\\left(t - \\frac{vx}{c^2}\\right) \\quad ; \\quad \\Delta t = \\gamma \\Delta t_0, \\; L = \\frac{L_0}{\\gamma}',
        note: 'Công thức cộng vận tốc tương đối tính cùng phương: $u = \\frac{u\' + v}{1 + u\'v/c^2}$ đảm bảo tốc độ mọi vật chất không vượt quá $c$.',
        variables: [
          { symbol: '\\gamma', meaning: 'Hệ số Lorentz ($\\gamma \\ge 1$)', unit: 'không thứ nguyên' },
          { symbol: '\\Delta t_0, L_0', meaning: 'Thời gian riêng và chiều dài riêng (trong hệ vật đứng yên)', unit: 's ; m' },
        ],
      },
      {
        id: 'f-enc-6-2',
        name: 'Hệ thức Năng lượng – Động lượng tương đối tính',
        latex: 'E = \\gamma m_0 c^2 \\quad ; \\quad p = \\gamma m_0 v \\quad ; \\quad E^2 = (pc)^2 + (m_0 c^2)^2',
        note: 'Động năng tương đối tính: $K = (\\gamma - 1)m_0 c^2$; khi $v \\ll c$, khai triển Taylor cho lại $K \\approx \\frac{1}{2}m_0 v^2$.',
        variables: [
          { symbol: 'm_0', meaning: 'Khối lượng nghỉ (bất biến) của hạt', unit: 'kg' },
          { symbol: 'E', meaning: 'Năng lượng toàn phần tương đối tính', unit: 'J hoặc MeV' },
          { symbol: 'p', meaning: 'Động lượng tương đối tính', unit: 'kg·m/s' },
        ],
      },
      {
        id: 'f-enc-6-3',
        name: 'Phương trình trường Einstein & Bán kính Schwarzschild',
        latex: 'G_{\\mu\\nu} + \\Lambda g_{\\mu\\nu} = \\frac{8\\pi G}{c^4} T_{\\mu\\nu} \\quad ; \\quad R_s = \\frac{2GM}{c^2}',
        variables: [
          { symbol: 'G_{\\mu\\nu}', meaning: 'Tensor độ cong Einstein của không–thời gian', unit: 'm⁻²' },
          { symbol: 'T_{\\mu\\nu}', meaning: 'Tensor năng lượng – xung lượng của vật chất', unit: 'J/m³' },
          { symbol: 'R_s', meaning: 'Bán kính chân trời sự kiện lỗ đen không quay khối lượng $M$', unit: 'm' },
        ],
      },
    ],
    applicableConditions: [
      'Thuyết tương đối hẹp áp dụng trong không–thời gian phẳng (hệ quy chiếu quán tính, bỏ qua hấp dẫn mạnh).',
      'Thuyết tương đối rộng là lý thuyết cổ điển (chưa lượng tử hóa trường hấp dẫn), dự kiến cần lý thuyết Hấp dẫn lượng tử ở thang chiều dài Planck $\\ell_P \\approx 1,6\\times 10^{-35}\\unit{m}$ (kì dị lỗ đen, thời điểm $t = 0$ của Big Bang).',
    ],
    pitfalls: [
      'Công thức $E = m_0 c^2$ CHỈ đúng khi hạt đứng yên ($p = 0$); với hạt đang chuyển động hoặc photon ($m_0 = 0$) bắt buộc dùng $E^2 = (pc)^2 + (m_0 c^2)^2$.',
      'Cộng vận tốc tương đối tính cùng phương phải dùng $u = \\frac{u\' + v}{1 + u\'v/c^2}$ để tổng vận tốc không bao giờ vượt quá $c$.',
    ],
    examples: [
      {
        id: 'ex-enc-6-1',
        title: 'Giãn nở thời gian sống của hạt Muon tia vũ trụ',
        problem:
          'Hạt muon sinh ra ở tầng khí quyển trên có thời gian sống riêng $\\tau_0 = 2,2\\unit{\\mu s}$ và bay xuống mặt đất với tốc độ $v = 0,995c$. Tính hệ số Lorentz $\\gamma$ và thời gian sống đo được từ mặt đất.',
        solution:
          'Hệ số Lorentz:\n$$\\gamma = \\frac{1}{\\sqrt{1 - 0,995^2}} = \\frac{1}{\\sqrt{0,009975}} \\approx 10,01.$$\nThời gian sống đo trên Trái Đất: $\\tau = \\gamma\\tau_0 \\approx 10,01 \\cdot 2,2 \\approx 22,0\\unit{\\mu s}$, đủ để muon đi được quãng đường hơn $6,5\\unit{km}$ tới mặt đất!',
        answer: '$\\gamma \\approx 10,01$, $\\tau \\approx 22,0\\unit{\\mu s}$',
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['thuyết tương đối', 'lorentz', 'einstein', 'lỗ đen', 'schwarzschild', 'hiện đại'],
  },

  // =========================================================================
  // 7. CƠ HỌC LƯỢNG TỬ
  // =========================================================================
  {
    id: 'enc-7-co-hoc-luong-tu',
    grade: 12,
    domainId: 'quantum-mechanics',
    level: 'modern',
    chapterId: 'enc-c7-quantum',
    chapterTitle: 'Lượng tử hóa, Hàm sóng & Thông tin Lượng tử',
    title: 'Sóng de Broglie, Phương trình Schrödinger, Bất định Heisenberg, Spin & Vướng víu',
    summary:
      'Nền tảng mô tả thế giới vi mô ở quy mô nguyên tử và hạ nguyên tử: lưỡng tính sóng–hạt, diễn giải xác suất Born, nguyên lí bất định và hiện tượng vướng víu lượng tử.',
    keyPoints: [
      'Giả thuyết de Broglie: mọi hạt vật chất có động lượng $p$ đều gắn với bước sóng $\\lambda = h/p$.',
      'Bình phương môđun hàm sóng $|\\psi(\\vec{r}, t)|^2$ cho mật độ xác suất tìm thấy hạt tại vị trí $\\vec{r}$ (diễn giải Born).',
      'Hệ thức bất định Heisenberg đặt giới hạn bản chất tự nhiên cho độ chính xác đồng thời của cặp đại lượng liên hợp $(x, p_x)$ và $(E, t)$.',
      'Spin là mômen động lượng nội tại thuần lượng tử; vướng víu lượng tử tạo tương quan phi định xứ vi phạm bất đẳng thức Bell (giải Nobel Vật lí 2022).',
    ],
    formulas: [
      {
        id: 'f-enc-7-1',
        name: 'Lượng tử ánh sáng Planck–Einstein & Sóng vật chất de Broglie',
        latex: 'E = hf = \\hbar\\omega \\quad ; \\quad \\lambda = \\frac{h}{p} \\quad ; \\quad \\hbar = \\frac{h}{2\\pi}',
        variables: [
          { symbol: 'h, \\hbar', meaning: 'Hằng số Planck và hằng số Planck rút gọn', unit: 'J·s' },
          { symbol: '\\lambda', meaning: 'Bước sóng de Broglie của hạt', unit: 'm' },
        ],
      },
      {
        id: 'f-enc-7-2',
        name: 'Phương trình Schrödinger phụ thuộc thời gian & Hạt trong giếng thế 1D',
        latex: 'i\\hbar\\pdv{\\psi}{t} = \\left(-\\frac{\\hbar^2}{2m}\\nabla^2 + V(\\vec{r})\\right)\\psi \\quad ; \\quad E_n = \\frac{n^2 h^2}{8mL^2} \\ (n = 1, 2, 3,\\dots)',
        variables: [
          { symbol: '\\psi(\\vec{r}, t)', meaning: 'Hàm sóng trạng thái lượng tử (chuẩn hóa $\\int |\\psi|^2\\mathrm{d}V = 1$)', unit: 'm⁻³/²' },
          { symbol: 'L', meaning: 'Bề rộng giếng thế vô hạn một chiều', unit: 'm' },
        ],
      },
      {
        id: 'f-enc-7-3',
        name: 'Hệ thức bất định Heisenberg, Spin 1/2 & Trạng thái vướng víu Bell',
        latex: '\\Delta x \\cdot \\Delta p_x \\ge \\frac{\\hbar}{2} \\quad ; \\quad S_z = m_s \\hbar \\ \\left(m_s = \\pm\\frac{1}{2}\\right) \\quad ; \\quad |\\Phi^+\\rangle = \\frac{1}{\\sqrt{2}}\\left(|00\\rangle + |11\\rangle\\right)',
        note: 'Ngoài ra còn có hệ thức bất định năng lượng–thời gian $\\Delta E \\cdot \\Delta t \\ge \\frac{\\hbar}{2}$. Trạng thái Bell $|\\Phi^+\\rangle$ không thể tách thành tích hai trạng thái đơn lẻ.',
        variables: [
          { symbol: '\\Delta x, \\Delta p_x', meaning: 'Độ bất định (độ lệch chuẩn) về tọa độ và động lượng', unit: 'm ; kg·m/s' },
          { symbol: 'm_s', meaning: 'Số lượng tử hình chiếu spin (electron có $s = 1/2$)', unit: 'không thứ nguyên' },
        ],
      },
    ],
    applicableConditions: [
      'Phương trình Schrödinger chuẩn là cơ học lượng tử PHI tương đối tính ($v \\ll c$, bảo toàn số hạt).',
      'Với hạt có tốc độ tương đối tính phải dùng phương trình Dirac (cho fermion spin $1/2$, tiên đoán phản vật chất) hoặc phương trình Klein–Gordon (cho boson spin $0$), và tổng quát nhất là Lý thuyết trường lượng tử (QFT).',
    ],
    pitfalls: [
      'Nguyên lí bất định Heisenberg KHÔNG phải do dụng cụ đo thô sơ mà là hệ quả toán học tất yếu của bản chất sóng (biến đổi Fourier giữa không gian tọa độ và động lượng).',
      'Vướng víu lượng tử KHÔNG thể dùng để truyền tín hiệu thông tin nhanh hơn tốc độ ánh sáng $c$.',
    ],
    examples: [
      {
        id: 'ex-enc-7-1',
        title: 'Bước sóng de Broglie của electron gia tốc qua hiệu điện thế',
        problem:
          'Một electron ($m_e = 9,11\\times 10^{-31}\\unit{kg}$, $e = 1,6\\times 10^{-19}\\unit{C}$) được tăng tốc từ trạng thái nghỉ qua hiệu điện thế $U = 100\\unit{V}$. Tính bước sóng de Broglie của electron (lấy $h = 6,626\\times 10^{-34}\\unit{J\\cdot s}$).',
        solution:
          'Động năng $K = eU = \\frac{p^2}{2m_e} \\Rightarrow p = \\sqrt{2m_e eU}$.\nBước sóng de Broglie:\n$$\\lambda = \\frac{h}{\\sqrt{2m_e eU}} = \\frac{6,626\\times 10^{-34}}{\\sqrt{2 \\cdot 9,11\\times 10^{-31} \\cdot 1,6\\times 10^{-19} \\cdot 100}} \\approx 1,23\\times 10^{-10}\\unit{m} = 1,23\\angstrom.$$',
        answer: '$\\lambda \\approx 1,23\\angstrom$',
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['lượng tử', 'schrodinger', 'heisenberg', 'de broglie', 'spin', 'vướng víu'],
  },

  // =========================================================================
  // 8. VẬT LÍ NGUYÊN TỬ, PHÂN TỬ & QUANG PHỔ
  // =========================================================================
  {
    id: 'enc-8-nguyen-tu-quang-pho',
    grade: 12,
    domainId: 'atomic-molecular',
    level: 'olympiad',
    chapterId: 'enc-c8-atomic',
    chapterTitle: 'Cấu trúc Nguyên tử & Quang phổ vạch',
    title: 'Mẫu nguyên tử Bohr, Quang phổ Hiđrô Rydberg, Số lượng tử & Hiệu ứng Zeeman',
    summary:
      'Giải thích sự bền vững của nguyên tử, quy luật phát xạ – hấp thụ quang phổ vạch nguyên tử Hiđrô, 4 số lượng tử mô tả obitan và sự tách vạch quang phổ trong từ trường.',
    keyPoints: [
      'Trong nguyên tử Hiđrô, năng lượng các trạng thái dừng bị lượng tử hóa: $E_n = -\\frac{13,6}{n^2}\\unit{eV}$.',
      'Khi chuyển từ trạng thái năng lượng cao $E_n$ về thấp $E_m$, nguyên tử phát ra photon có năng lượng $hf = E_n - E_m$, tạo nên các dãy quang phổ Lyman (tử ngoại), Balmer (khả kiến), Paschen (hồng ngoại).',
      'Trạng thái electron trong nguyên tử xác định bởi 4 số lượng tử $(n, \\ell, m_\\ell, m_s)$ tuân theo nguyên lí loại trừ Pauli.',
      'Hiệu ứng Zeeman: từ trường ngoài $\\vec{B}$ tách một mức năng lượng suy biến thành các mức con cách nhau $\\Delta E = \\mu_B B$ (Zeeman thường).',
    ],
    formulas: [
      {
        id: 'f-enc-8-1',
        name: 'Bán kính quỹ đạo Bohr, Mức năng lượng & Công thức Rydberg',
        latex: 'r_n = n^2 a_0 \\quad ; \\quad E_n = -\\frac{13,6\\unit{eV}}{n^2} \\quad ; \\quad \\frac{1}{\\lambda} = R_\\infty \\left(\\frac{1}{m^2} - \\frac{1}{n^2}\\right)',
        note: 'Bán kính Bohr $a_0 \\approx 0,529\\angstrom$; hằng số Rydberg $R_\\infty \\approx 1,097\\times 10^7\\unit{m^{-1}}$.',
        variables: [
          { symbol: 'n, m', meaning: 'Số lượng tử chính ($n > m \\ge 1$)', unit: 'số nguyên dương' },
          { symbol: 'a_0', meaning: 'Bán kính Bohr thứ nhất ($5,29177\\times 10^{-11}$)', unit: 'm' },
          { symbol: 'R_\\infty', meaning: 'Hằng số Rydberg', unit: 'm⁻¹' },
        ],
      },
      {
        id: 'f-enc-8-2',
        name: 'Hiệu ứng quang điện Einstein, Zeeman & Quang phổ Phân tử',
        latex: '\\frac{hc}{\\lambda} = A + K_{\\max} \\quad ; \\quad \\Delta E_{\\text{Zeeman}} = m_\\ell \\mu_B B \\quad ; \\quad E_{\\text{vib}} = \\left(v + \\frac{1}{2}\\right)\\hbar\\omega, \\; E_{\\text{rot}} = \\frac{\\hbar^2}{2I}J(J+1)',
        note: 'Quang phổ quay phân tử nằm ở vùng vi sóng, quang phổ dao động ở vùng hồng ngoại; manhêtôn Bohr $\\mu_B = \\frac{e\\hbar}{2m_e}$.',
        variables: [
          { symbol: 'A', meaning: 'Công thoát của kim loại', unit: 'J hoặc eV' },
          { symbol: '\\mu_B', meaning: 'Manhêtôn Bohr ($9,274\\times 10^{-24}$)', unit: 'J/T' },
          { symbol: 'v, J', meaning: 'Số lượng tử dao động và số lượng tử quay của phân tử ($0, 1, 2,\\dots$)', unit: 'không thứ nguyên' },
        ],
      },
    ],
    applicableConditions: [
      'Mẫu bán cổ điển Bohr tính đúng mức năng lượng cho nguyên tử Hiđrô và ion giống Hiđrô ($\\text{He}^+, \\text{Li}^{2+}$ với $E_n = -13,6\\frac{Z^2}{n^2}\\unit{eV}$), nhưng không tính được cường độ vạch quang phổ hay nguyên tử nhiều electron (phải giải phương trình Schrödinger).',
    ],
    pitfalls: [
      'Nhầm dấu âm của năng lượng trạng thái liên kết: trạng thái cơ bản $n=1$ có $E_1 = -13,6\\unit{eV}$ là mức THẤP NHẤT, còn $n \\to \\infty$ ứng với $E_\\infty = 0$ (ion hóa).',
    ],
    examples: [
      {
        id: 'ex-enc-8-1',
        title: 'Bước sóng vạch đỏ $H_\\alpha$ trong dãy Balmer',
        problem:
          'Tính bước sóng photon phát ra khi nguyên tử Hiđrô chuyển từ mức $n = 3$ về mức $m = 2$ (vạch đỏ $H_\\alpha$). Lấy $hc \\approx 1240\\unit{eV\\cdot nm}$.',
        solution:
          'Năng lượng photon phát ra:\n$$\\Delta E = E_3 - E_2 = -\\frac{13,6}{9} - \\left(-\\frac{13,6}{4}\\right) = 13,6\\left(\\frac{1}{4} - \\frac{1}{9}\\right) \\approx 1,889\\unit{eV}.$$\nBước sóng: $\\lambda = \\frac{hc}{\\Delta E} \\approx \\frac{1240}{1,889} \\approx 656,4\\unit{nm}$ (vùng ánh sáng đỏ).',
        answer: '$\\lambda \\approx 656,4\\unit{nm}$',
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['bohr', 'quang phổ', 'rydberg', 'zeeman', 'quang điện', 'nguyên tử'],
  },

  // =========================================================================
  // 9. VẬT LÍ VẬT CHẤT NGƯNG TỤ & CHẤT RẮN
  // =========================================================================
  {
    id: 'enc-9-vat-chat-ngung-tu',
    grade: 12,
    domainId: 'condensed-matter',
    level: 'modern',
    chapterId: 'enc-c9-condensed',
    chapterTitle: 'Chất rắn, Bán dẫn, Siêu dẫn & Vật liệu mới',
    title: 'Lý thuyết Vùng năng lượng, Bán dẫn p–n, Siêu dẫn BCS & Vật liệu Topo',
    summary:
      'Giải thích vì sao có chất dẫn điện, chất cách điện, chất bán dẫn (nền tảng vi mạch hiện đại), hiện tượng siêu dẫn không điện trở và các pha vật chất topo.',
    keyPoints: [
      'Trong tinh thể tuần hoàn, định lí Bloch tạo ra các vùng năng lượng cho phép ngăn cách bởi vùng cấm độ rộng $E_g$: kim loại ($E_g = 0$), bán dẫn ($E_g \\approx 0,2\\text{–}3\\unit{eV}$), điện môi ($E_g > 4\\unit{eV}$).',
      'Pha tạp bán dẫn (Silicon pha P cho loại n giàu electron; pha B cho loại p giàu lỗ trống) tạo tiếp giáp p–n — linh kiện lõi của điốt, LED, pin mặt trời và transistor MOSFET.',
      'Siêu dẫn (lý thuyết BCS): dưới nhiệt độ tới hạn $T_c$, các electron ghép đôi thành cặp Cooper qua tương tác phonon, điện trở giảm đúng bằng $0$ và đẩy hoàn toàn từ trường ra ngoài (hiệu ứng Meissner).',
      'Chất cách điện topo (Topological Insulators): cách điện bên trong khối nhưng dẫn điện không tiêu tán dọc bề mặt/biên nhờ được bảo vệ bởi bất biến topo.',
    ],
    formulas: [
      {
        id: 'f-enc-9-1',
        name: 'Mật độ hạt tải nội bán dẫn & Phương trình Điốt Shockley',
        latex: 'n_i \\propto T^{3/2} \\exp\\left(-\\frac{E_g}{2k_B T}\\right) \\quad ; \\quad I = I_s\\left(e^{\\frac{eU}{k_B T}} - 1\\right)',
        variables: [
          { symbol: 'E_g', meaning: 'Độ rộng vùng cấm (Silicon ở $300\\unit{K}$: $E_g \\approx 1,12\\unit{eV}$)', unit: 'eV hoặc J' },
          { symbol: 'I_s', meaning: 'Dòng bão hòa ngược của tiếp giáp p–n', unit: 'A' },
        ],
      },
      {
        id: 'f-enc-9-2',
        name: 'Khe năng lượng Siêu dẫn BCS & Lượng tử từ thông',
        latex: '2\\Delta(0) \\approx 3,52\\,k_B T_c \\quad ; \\quad \\Phi_0 = \\frac{h}{2e} \\approx 2,068\\times 10^{-15}\\unit{Wb}',
        variables: [
          { symbol: 'T_c', meaning: 'Nhiệt độ chuyển pha siêu dẫn tới hạn', unit: 'K' },
          { symbol: '\\Phi_0', meaning: 'Lượng tử từ thông trong vòng siêu dẫn (mẫu số $2e$ xác nhận cặp Cooper)', unit: 'Wb' },
        ],
      },
    ],
    applicableConditions: [
      'Lý thuyết BCS cổ điển mô tả chính xác các chất siêu dẫn nhiệt độ thấp ($T_c < 30\\unit{K}$); cơ chế vi mô đầy đủ của siêu dẫn nhiệt độ cao gốc đồng (cuprates, $T_c > 77\\unit{K}$) vẫn là bài toán mở hàng đầu của vật lí hiện đại.',
      'Phương trình Shockley lí tưởng bỏ qua điện trở nối tiếp và hiệu ứng đánh thủng ngược Zener/thác lũ ở điện áp ngược lớn.',
    ],
    pitfalls: [
      'Khác với kim loại (điện trở tăng khi nóng lên), điện trở suất của bán dẫn tinh khiết GIẢM MẠNH khi nhiệt độ tăng do mật độ cặp electron–lỗ trống tăng theo hàm mũ.',
      'Siêu dẫn không đơn thuần là "chất dẫn hoàn hảo" ($R=0$), mà còn có tính nghịch từ hoàn hảo (hiệu ứng Meissner chủ động đẩy từ thông ra ngoài khi làm lạnh dưới $T_c$).',
    ],
    examples: [
      {
        id: 'ex-enc-9-1',
        title: 'Bước sóng giới hạn quang dẫn của Silicon',
        problem:
          'Bán dẫn Silicon có độ rộng vùng cấm $E_g = 1,12\\unit{eV}$. Tính bước sóng ánh sáng lớn nhất có thể tạo cặp electron–lỗ trống trong pin mặt trời Silicon (lấy $hc \\approx 1240\\unit{eV\\cdot nm}$).',
        solution:
          'Điều kiện để photon kích thích electron vượt vùng cấm: $\\frac{hc}{\\lambda} \\ge E_g \\Rightarrow \\lambda \\le \\lambda_0 = \\frac{hc}{E_g}$.\n$$\\lambda_0 = \\frac{1240}{1,12} \\approx 1107\\unit{nm} = 1,11\\unit{\\mu m} \\ (\\text{vùng hồng ngoại gần}).$$',
        answer: '$\\lambda_0 \\approx 1,11\\unit{\\mu m}$',
      },
    ],
    relatedTopic: 'Dòng điện không đổi',
    tags: ['vật chất ngưng tụ', 'chất rắn', 'bán dẫn', 'siêu dẫn', 'bcs', 'vật liệu topo'],
  },

  // =========================================================================
  // 10. VẬT LÍ HẠT NHÂN & HẠT CƠ BẢN
  // =========================================================================
  {
    id: 'enc-10-hat-nhan-mo-hinh-chuan',
    grade: 12,
    domainId: 'nuclear-particle',
    level: 'thpt',
    chapterId: 'enc-c10-nuclear',
    chapterTitle: 'Vật lí Hạt nhân & Mô hình Chuẩn hạt cơ bản',
    title: 'Độ hụt khối, Phóng xạ, Phản ứng hạt nhân & Mô hình Chuẩn (Boson Higgs)',
    summary:
      'Trình bày trọn vẹn kiến thức Vật lí Hạt nhân chương trình GDPT 2018 (độ hụt khối, năng lượng liên kết riêng, định luật phóng xạ, phân hạch–nhiệt hạch) kết nối tới Mô hình Chuẩn các hạt cơ bản.',
    keyPoints: [
      'Khối lượng hạt nhân luôn nhỏ hơn tổng khối lượng các nucleon cấu thành một lượng gọi là độ hụt khối $\\Delta m$, tương ứng năng lượng liên kết $E_{\\text{lk}} = \\Delta m \\cdot c^2$.',
      'Hạt nhân có năng lượng liên kết riêng $\\varepsilon = E_{\\text{lk}}/A$ càng lớn thì càng bền vững (đạt cực đại quanh $^{56}_{26}\\text{Fe}$ khoảng $8,8\\unit{MeV/nucleon}$).',
      'Phóng xạ là quá trình tự phát, ngẫu nhiên, không phụ thuộc nhiệt độ/áp suất; số hạt nhân còn lại giảm theo hàm mũ với chu kì bán rã $T$.',
      'Mô hình Chuẩn phân chia vật chất sơ cấp thành 6 Quark ($u, d, c, s, t, b$), 6 Lepton ($e, \\mu, \\tau$ và 3 neutrino), 4 Boson chuẩn truyền lực ($\\gamma, g, W^\\pm, Z^0$) và Boson Higgs cấp khối lượng cho hạt cơ bản.',
    ],
    formulas: [
      {
        id: 'f-enc-10-1',
        name: 'Độ hụt khối, Năng lượng liên kết & Phản ứng hạt nhân',
        latex: '\\Delta m = Z m_p + (A - Z) m_n - m_X \\quad ; \\quad E_{\\text{lk}} = \\Delta m \\cdot c^2 \\quad ; \\quad \\Delta E = (m_{\\text{trước}} - m_{\\text{sau}})c^2',
        note: 'Quy đổi nhanh: $1\\unit{u}\\cdot c^2 \\approx 931,5\\unit{MeV}$. Nếu $\\Delta E > 0$: phản ứng tỏa năng lượng; $\\Delta E < 0$: phản ứng thu năng lượng.',
        variables: [
          { symbol: 'Z, A', meaning: 'Số proton (nguyên tử số) và số khối (tổng nucleon)', unit: 'số nguyên' },
          { symbol: '\\varepsilon = E_{\\text{lk}}/A', meaning: 'Năng lượng liên kết riêng đặc trưng độ bền hạt nhân', unit: 'MeV/nucleon' },
        ],
      },
      {
        id: 'f-enc-10-2',
        name: 'Định luật Phóng xạ & Độ phóng xạ',
        latex: 'N(t) = N_0 2^{-t/T} = N_0 e^{-\\lambda t} \\quad ; \\quad \\lambda = \\frac{\\ln 2}{T} \\quad ; \\quad H(t) = \\lambda N(t) = H_0 2^{-t/T}',
        variables: [
          { symbol: 'T', meaning: 'Chu kì bán rã', unit: 's (hoặc ngày, năm)' },
          { symbol: '\\lambda', meaning: 'Hằng số phóng xạ', unit: 's⁻¹' },
          { symbol: 'H', meaning: 'Độ phóng xạ ($1\\unit{Bq} = 1$ phân rã/s; $1\\unit{Ci} = 3,7\\times 10^{10}\\unit{Bq}$)', unit: 'Bq' },
        ],
      },
    ],
    applicableConditions: [
      'Định luật phóng xạ hàm mũ là quy luật thống kê, chính xác khi số lượng hạt nhân $N_0$ rất lớn ($N_0 \\gg 1$).',
      'Trong mọi phản ứng hạt nhân luôn bảo toàn 4 đại lượng: số khối $A$, điện tích $Z$, động lượng toàn phần và năng lượng toàn phần (KHÔNG bảo toàn khối lượng nghỉ!).',
      'Mô hình Chuẩn hiện chưa bao hàm lực hấp dẫn, vật chất tối và năng lượng tối.',
    ],
    pitfalls: [
      'Nhầm lẫn giữa số hạt CÒN LẠI $N = N_0 2^{-t/T}$ và số hạt ĐÃ PHÂN RÃ $\\Delta N = N_0(1 - 2^{-t/T})$.',
      'Khi tính năng lượng tỏa ra theo năng lượng liên kết phải lấy (Sau − Trước): $\\Delta E = \\sum E_{\\text{lk, sau}} - \\sum E_{\\text{lk, trước}}$ (ngược dấu với công thức theo khối lượng!).',
    ],
    examples: [
      {
        id: 'ex-enc-10-1',
        title: 'Độ phóng xạ và khối lượng còn lại của đồng vị I-131',
        problem:
          'Đồng vị phóng xạ $^{131}_{53}\\text{I}$ dùng trong y học có chu kì bán rã $T = 8\\text{ ngày}$. Một mẫu ban đầu có $m_0 = 24\\unit{mg}$. Tính khối lượng $^{131}_{53}\\text{I}$ đã bị phân rã sau $24\\text{ ngày}$.',
        solution:
          'Số chu kì bán rã: $k = \\frac{t}{T} = \\frac{24}{8} = 3$.\nKhối lượng còn lại: $m = m_0 \\cdot 2^{-3} = \\frac{24}{8} = 3\\unit{mg}$.\nKhối lượng đã bị phân rã: $\\Delta m = m_0 - m = 24 - 3 = 21\\unit{mg}$.',
        answer: '$\\Delta m = 21\\unit{mg}$',
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['hạt nhân', 'phóng xạ', 'mô hình chuẩn', 'quark', 'boson higgs', 'lớp 12'],
  },
  {
    id: 'enc-10-mo-hinh-chuan-hat-co-ban',
    grade: 12,
    domainId: 'nuclear-particle',
    level: 'modern',
    chapterId: 'enc-c10-standard-model',
    chapterTitle: 'Vật lí Hạt cơ bản & Mô hình Chuẩn',
    title: 'Mô hình Chuẩn Hạt cơ bản: Quark, Lepton, 4 Tương tác & Boson Higgs',
    summary:
      'Khái quát thành tựu đỉnh cao của Vật lí năng lượng cao hiện đại: bảng phân loại các hạt sơ cấp, các định luật bảo toàn lượng tử (số baryon, số lepton) và cơ chế phá vỡ đối xứng điện yếu sinh khối lượng của trường Higgs.',
    keyPoints: [
      'Toàn bộ vật chất thông thường cấu tạo từ thế hệ I gồm quark lên ($u, +\\frac{2}{3}e$), quark xuống ($d, -\\frac{1}{3}e$), electron ($e^-$) và neutrino electron ($\\nu_e$).',
      'Proton gồm $(uud)$ có điện tích $+e$, Neutron gồm $(udd)$ trung hòa điện; các quark bị giam cầm chặt bởi tương tác mạnh do gluon ($g$) truyền (Sắc động lực học lượng tử — QCD).',
      'Phân rã $\\beta^-$ ở mức cơ bản là sự biến đổi một quark $d \\to u + W^- \\to u + e^- + \\bar{\\nu}_e$ thông qua tương tác yếu.',
      'Boson Higgs ($H^0$, spin $0$, khối lượng $m_H \\approx 125,1\\unit{GeV}/c^2$) phát hiện tại máy gia tốc LHC–CERN năm 2012 xác nhận cơ chế cấp khối lượng nghỉ cho các hạt cơ bản.',
    ],
    formulas: [
      {
        id: 'f-enc-10-sm1',
        name: 'Cấu trúc Quark của Nucleon & Phân rã Beta ở mức cơ bản',
        latex: 'p = (uud), \\; Q_p = \\left(\\frac{2}{3} + \\frac{2}{3} - \\frac{1}{3}\\right)e = +e \\quad ; \\quad n \\to p + e^- + \\bar{\\nu}_e \\iff d \\to u + e^- + \\bar{\\nu}_e',
        variables: [
          { symbol: 'u, d', meaning: 'Quark lên (up) và quark xuống (down)', unit: 'hạt sơ cấp spin 1/2' },
          { symbol: '\\bar{\\nu}_e', meaning: 'Phản neutrino electron (bảo toàn số lepton $L_e = 0$)', unit: 'hạt sơ cấp' },
        ],
      },
      {
        id: 'f-enc-10-sm2',
        name: 'Năng lượng va chạm tâm khối lượng (LHC) & Tầm tác dụng tương tác Yukawa',
        latex: '\\sqrt{s} = 2E_{\\text{chùm}} \\quad ; \\quad R \\approx \\frac{\\hbar}{m_{\\text{boson}} c}',
        note: 'Do boson $W^\\pm, Z^0$ rất nặng ($\\approx 80\\text{–}91\\unit{GeV}/c^2$), tương tác yếu có tầm cực ngắn ($\\sim 10^{-18}\\unit{m}$), trong khi photon ($m_\\gamma = 0$) truyền tương tác điện từ tầm vô hạn.',
        variables: [
          { symbol: '\\sqrt{s}', meaning: 'Tổng năng lượng khả dụng để tạo hạt mới trong máy gia tốc va chạm đối đầu', unit: 'GeV hoặc TeV' },
          { symbol: 'R', meaning: 'Tầm tác dụng đặc trưng của lực truyền bởi boson khối lượng $m_{\\text{boson}}$', unit: 'm' },
        ],
      },
    ],
    applicableConditions: [
      'Mô hình Chuẩn mô tả chính xác đáng kinh ngạc 3 tương tác (Điện từ, Yếu, Mạnh) tới thang năng lượng $\\text{TeV}$, nhưng chưa giải thích được khối lượng nhỏ khác $0$ của neutrino (dao động neutrino), bất đối xứng vật chất–phản vật chất, vật chất tối và hấp dẫn lượng tử.',
    ],
    pitfalls: [
      'Trong phân rã $\\beta^-$, hạt đi kèm electron là PHẢN neutrino electron ($\\bar{\\nu}_e$), còn trong phân rã $\\beta^+$ kèm positron ($e^+$) là neutrino electron ($\\nu_e$) để bảo toàn số lepton.',
      'Phần lớn khối lượng của proton và neutron ($\\approx 99\\%$) đến từ năng lượng liên kết của trường gluon (QCD) chứ không phải tổng khối lượng nghỉ trần của 3 quark $u, d$.',
    ],
    examples: [
      {
        id: 'ex-enc-10-sm1',
        title: 'Ước tính tầm tác dụng của tương tác yếu từ khối lượng Boson W',
        problem:
          'Boson chuẩn $W^\\pm$ có khối lượng tương đương $m_W c^2 \\approx 80,4\\unit{GeV}$. Dùng hệ thức bất định lượng tử $R \\approx \\frac{\\hbar c}{m_W c^2}$ (với $\\hbar c \\approx 197,3\\unit{MeV\\cdot fm}$), ước tính tầm tác dụng của lực hạt nhân yếu.',
        solution:
          'Đổi $m_W c^2 = 80\\,400\\unit{MeV}$.\nTầm tác dụng đặc trưng:\n$$R \\approx \\frac{197,3\\unit{MeV\\cdot fm}}{80\\,400\\unit{MeV}} \\approx 2,45\\times 10^{-3}\\unit{fm} \\approx 2,5\\times 10^{-18}\\unit{m}.$$',
        answer: '$R \\approx 2,5\\times 10^{-18}\\unit{m}$',
      },
    ],
    relatedTopic: 'Vật lí hạt nhân',
    tags: ['mô hình chuẩn', 'quark', 'lepton', 'boson higgs', 'cern', 'lhc', 'hạt cơ bản'],
  },

  // =========================================================================
  // 11. VẬT LÍ THIÊN VĂN & VŨ TRỤ HỌC
  // =========================================================================
  {
    id: 'enc-11-thien-van-vu-tru',
    grade: 12,
    domainId: 'astrophysics-cosmology',
    level: 'modern',
    chapterId: 'enc-c11-cosmology',
    chapterTitle: 'Tiến hóa Sao, Lỗ đen, Sóng hấp dẫn & Big Bang',
    title: 'Vật lí Thiên văn & Vũ trụ học hiện đại (H–R, Sóng hấp dẫn, Hubble–Lemaître)',
    summary:
      'Khám phá sự hình thành và tiến hóa của các ngôi sao, lỗ đen, sóng hấp dẫn phát hiện bởi LIGO, sự giãn nở gia tốc của vũ trụ, vật chất tối và mô hình Big Bang $\\Lambda\\text{CDM}$.',
    keyPoints: [
      'Độ trưng (công suất bức xạ) của ngôi sao tuân theo định luật Stefan–Boltzmann $L = 4\\pi R^2 \\sigma T^4$, định vị sao trên biểu đồ Hertzsprung–Russell (H–R).',
      'Số phận cuối đời của sao phụ thuộc khối lượng: sao giống Mặt Trời thành sao lùn trắng (giới hạn Chandrasekhar $\\approx 1,4\\,M_\\odot$); sao nặng nổ siêu tân tinh thành sao neutron hoặc lỗ đen.',
      'Định luật Hubble–Lemaître $v = H_0 d$ chứng minh không gian vũ trụ đang giãn nở từ vụ nổ lớn Big Bang cách đây $13,8$ tỉ năm, với bức xạ phông vi sóng vũ trụ (CMB) ở $T \\approx 2,725\\unit{K}$.',
      'Thành phần năng lượng vũ trụ hiện nay: khoảng $5\\%$ vật chất thường, $27\\%$ vật chất tối (Dark Matter) và $68\\%$ năng lượng tối (Dark Energy).',
    ],
    formulas: [
      {
        id: 'f-enc-11-1',
        name: 'Định luật Stefan–Boltzmann & Dịch chuyển Wien cho sao',
        latex: 'L = 4\\pi R^2 \\sigma T^4 \\quad ; \\quad \\lambda_{\\max} T = b \\approx 2,898\\times 10^{-3}\\unit{m\\cdot K}',
        variables: [
          { symbol: 'L', meaning: 'Độ trưng (tổng công suất bức xạ của sao)', unit: 'W' },
          { symbol: '\\sigma', meaning: 'Hằng số Stefan–Boltzmann ($5,670\\times 10^{-8}$)', unit: 'W/(m²·K⁴)' },
          { symbol: 'T', meaning: 'Nhiệt độ hiệu dụng bề mặt sao', unit: 'K' },
        ],
      },
      {
        id: 'f-enc-11-2',
        name: 'Định luật Hubble–Lemaître, Phương trình Friedmann & Bức xạ Hawking',
        latex: 'v = H_0 d \\quad ; \\quad \\left(\\frac{\\dot{a}}{a}\\right)^2 = \\frac{8\\pi G}{3}\\rho - \\frac{k c^2}{a^2} + \\frac{\\Lambda c^2}{3} \\quad ; \\quad T_H = \\frac{\\hbar c^3}{8\\pi G M k_B}',
        note: 'Hằng số Hubble $H_0 \\approx 70\\unit{km/(s\\cdot Mpc)}$. Sóng hấp dẫn gây biến dạng không gian tương đối $h = \\frac{\\Delta L}{L} \\sim 10^{-21}$ đo được bằng giao thoa kế laser LIGO.',
        variables: [
          { symbol: 'a(t)', meaning: 'Hệ số tỉ lệ (scale factor) mô tả sự giãn nở không gian vũ trụ', unit: 'không thứ nguyên' },
          { symbol: '\\Lambda', meaning: 'Hằng số vũ trụ học (liên hệ năng lượng tối)', unit: 'm⁻²' },
          { symbol: 'T_H', meaning: 'Nhiệt độ bức xạ Hawking của lỗ đen khối lượng $M$', unit: 'K' },
        ],
      },
    ],
    applicableConditions: [
      'Định luật Hubble dạng tuyến tính $v = H_0 d \\approx cz$ chỉ áp dụng cho độ dịch chuyển đỏ nhỏ ($z \\ll 1$); ở khoảng cách vũ trụ sâu phải giải phương trình Friedmann của mô hình $\\Lambda\\text{CDM}$.',
      'Công thức Stefan–Boltzmann xem ngôi sao gần đúng như một vật đen tuyệt đối.',
    ],
    pitfalls: [
      'Sao màu XANH nóng hơn nhiều so với sao màu ĐỎ (theo định luật Wien $\\lambda_{\\max} \\propto 1/T$).',
      'Sự giãn nở của vũ trụ là sự giãn nở của chính bản thân không gian, không phải các thiên hà "bay xuyên qua" một không gian có sẵn từ một tâm cố định.',
    ],
    examples: [
      {
        id: 'ex-enc-11-1',
        title: 'Nhiệt độ bề mặt Mặt Trời từ định luật Wien',
        problem:
          'Bức xạ của Mặt Trời đạt cường độ cực đại ở bước sóng $\\lambda_{\\max} \\approx 500\\unit{nm}$ (vùng lục–vàng). Ước tính nhiệt độ hiệu dụng bề mặt Mặt Trời.',
        solution:
          'Áp dụng định luật dịch chuyển Wien:\n$$T = \\frac{b}{\\lambda_{\\max}} = \\frac{2,898\\times 10^{-3}}{500\\times 10^{-9}} \\approx 5796\\unit{K} \\approx 5800\\unit{K}.$$',
        answer: '$T \\approx 5800\\unit{K}$',
      },
    ],
    relatedTopic: 'Động lực học',
    tags: ['thiên văn', 'vũ trụ học', 'hubble', 'lỗ đen', 'sóng hấp dẫn', 'vật chất tối', 'big bang'],
  },

  // =========================================================================
  // 12. VẬT LÍ THỰC NGHIỆM & XỬ LÝ SAI SỐ
  // =========================================================================
  {
    id: 'enc-12-thuc-nghiem-sai-so',
    grade: 10,
    domainId: 'experimental-physics',
    level: 'thpt',
    chapterId: 'enc-c12-experimental',
    chapterTitle: 'Đo lường, Xử lý Sai số & Phân tích Thứ nguyên',
    title: 'Sai số Phép đo, Quy tắc Truyền sai số & Phân tích Thứ nguyên SI',
    summary:
      'Trang bị phương pháp khoa học chuẩn mực cho phòng thí nghiệm Vật lí THPT và bài thi thực hành IPhO: đánh giá sai số ngẫu nhiên/hệ thống, truyền sai số gián tiếp và kiểm tra công thức bằng thứ nguyên.',
    keyPoints: [
      'Mọi phép đo vật lí đều có sai số, gồm sai số hệ thống (do dụng cụ, điểm 0) và sai số ngẫu nhiên (giảm bằng cách đo nhiều lần và lấy trung bình).',
      'Quy tắc thực hành THPT: tổng/hiệu cộng sai số tuyệt đối; tích/thương/lũy thừa cộng sai số tỉ đối (tương đối).',
      'Ở bậc đại học/IPhO, các sai số độc lập ngẫu nhiên kết hợp theo tổng bình phương (Gaussian / đạo hàm riêng).',
      'Phân tích thứ nguyên dựa trên 7 đại lượng cơ bản SI ($\\text{m, kg, s, A, K, mol, cd}$) giúp kiểm tra nhanh tính đúng đắn của mọi công thức vật lí.',
    ],
    formulas: [
      {
        id: 'f-enc-12-1',
        name: 'Giá trị trung bình, Sai số tuyệt đối & Sai số tỉ đối (THPT)',
        latex: '\\bar{A} = \\frac{A_1 + A_2 + \\dots + A_n}{n} \\quad ; \\quad \\Delta A = \\overline{\\Delta A} + \\Delta A_{\\text{dc}} \\quad ; \\quad \\delta A = \\frac{\\Delta A}{\\bar{A}}\\cdot 100\\%',
        variables: [
          { symbol: '\\overline{\\Delta A}', meaning: 'Sai số ngẫu nhiên trung bình $\\frac{1}{n}\\sum |\\bar{A} - A_i|$', unit: 'cùng đơn vị $A$' },
          { symbol: '\\Delta A_{\\text{dc}}', meaning: 'Sai số dụng cụ (thường bằng nửa hoặc một độ chia nhỏ nhất)', unit: 'cùng đơn vị $A$' },
          { symbol: '\\delta A', meaning: 'Sai số tỉ đối (tương đối)', unit: '%' },
        ],
      },
      {
        id: 'f-enc-12-2',
        name: 'Quy tắc truyền sai số (Tích/Lũy thừa & Tổng quát Gauss)',
        latex: 'F = X^a Y^b \\Rightarrow \\frac{\\Delta F}{F} = |a|\\frac{\\Delta X}{X} + |b|\\frac{\\Delta Y}{Y} \\quad ; \\quad \\sigma_f = \\sqrt{\\sum_i \\left(\\pdv{f}{x_i}\\sigma_{x_i}\\right)^2}',
        variables: [
          { symbol: '\\sigma_{x_i}', meaning: 'Độ lệch chuẩn của phép đo biến độc lập $x_i$', unit: 'đơn vị $x_i$' },
          { symbol: '\\pdv{f}{x_i}', meaning: 'Đạo hàm riêng của hàm đo gián tiếp $f$ theo biến $x_i$', unit: 'tùy hàm' },
        ],
      },
    ],
    applicableConditions: [
      'Công thức cộng sai số tuyến tính (THPT) cho cận trên an toàn (trường hợp xấu nhất), còn công thức tổng bình phương Gauss giả thiết các biến đo độc lập và có phân bố chuẩn.',
      'Kết quả đo ghi dạng $A = \\bar{A} \\pm \\Delta A$ phải làm tròn $\\Delta A$ đến tối đa 1–2 chữ số có nghĩa, và $\\bar{A}$ cùng hàng thập phân với $\\Delta A$.',
    ],
    pitfalls: [
      'Sai số tỉ đối của thương $v = s/t$ là TỔNG các sai số tỉ đối ($\\delta v = \\delta s + \\delta t$), TUYỆT ĐỐI KHÔNG lấy hiệu!',
      'Hai vế của phương trình vật lí khác thứ nguyên chắc chắn sai; nhưng cùng thứ nguyên mới là điều kiện CẦN (chưa xác định được hệ số không thứ nguyên như $\\frac{1}{2}$ hay $2\\pi$).',
    ],
    examples: [
      {
        id: 'ex-enc-12-1',
        title: 'Truyền sai số khi đo gia tốc rơi tự do bằng con lắc đơn',
        problem:
          'Từ công thức $g = \\frac{4\\pi^2 \\ell}{T^2}$, một học sinh đo được chiều dài với sai số tỉ đối $\\delta\\ell = 0,5\\%$ và chu kì với sai số tỉ đối $\\delta T = 1,0\\%$. Tính sai số tỉ đối của phép đo $g$ theo quy tắc THPT.',
        solution:
          'Vì $g \\propto \\ell^1 \\cdot T^{-2}$, theo quy tắc truyền sai số tỉ đối:\n$$\\delta g = \\delta\\ell + 2\\,\\delta T = 0,5\\% + 2 \\cdot 1,0\\% = 2,5\\%.$$',
        answer: '$\\delta g = 2,5\\%$',
      },
    ],
    relatedTopic: 'Động học',
    tags: ['thực nghiệm', 'sai số', 'truyền sai số', 'thứ nguyên', 'si', 'ipho', 'lớp 10'],
  },
];
