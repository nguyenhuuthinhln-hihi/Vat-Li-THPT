import type { Lesson } from '../types';
import { ELECTROMAGNETISM_ENCYCLOPEDIA_LESSONS } from './encyclopedia/electromagnetism';
import { FRONTIER_EXPERIMENTAL_ENCYCLOPEDIA_LESSONS } from './encyclopedia/frontier-experimental';
import { MECHANICS_ENCYCLOPEDIA_LESSONS } from './encyclopedia/mechanics';
import { MODERN_PHYSICS_ENCYCLOPEDIA_LESSONS } from './encyclopedia/modern-physics';
import { THERMODYNAMICS_ENCYCLOPEDIA_LESSONS } from './encyclopedia/thermodynamics';
import { WAVES_OPTICS_ENCYCLOPEDIA_LESSONS } from './encyclopedia/waves-optics';

/**
 * Bách khoa Toàn thư Vật lí Thế giới — 12 Đại chuyên ngành Vật lí
 * Phân tầng học thuật:
 *  - 'thpt'     : Chương trình GDPT 2018 & Luyện thi Tốt nghiệp THPT
 *  - 'olympiad' : Bồi dưỡng HSG Quốc gia, IPhO & AP Physics C
 *  - 'modern'   : Đại học & Vật lí hiện đại thế kỷ XX–XXI
 */
export const ENCYCLOPEDIA_LESSONS: Lesson[] = [
  // =========================================================================
  // 1. CƠ HỌC CỔ ĐIỂN & GIẢI TÍCH (Bộ từ điển 7 đại nhóm trong encyclopedia/mechanics.ts)
  // =========================================================================
  ...MECHANICS_ENCYCLOPEDIA_LESSONS,

  // =========================================================================
  // 2. DAO ĐỘNG, SÓNG CƠ & ÂM HỌC & 5. QUANG HỌC – QUANG TỬ (encyclopedia/waves-optics.ts)
  // =========================================================================
  ...WAVES_OPTICS_ENCYCLOPEDIA_LESSONS,

  // =========================================================================
  // 3. NHIỆT ĐỘNG LỰC HỌC & VẬT LÍ THỐNG KÊ (encyclopedia/thermodynamics.ts)
  // =========================================================================
  ...THERMODYNAMICS_ENCYCLOPEDIA_LESSONS,

  // =========================================================================
  // 4. ĐIỆN TỪ HỌC & ĐIỆN ĐỘNG LỰC HỌC (encyclopedia/electromagnetism.ts)
  // =========================================================================
  ...ELECTROMAGNETISM_ENCYCLOPEDIA_LESSONS,

  // =========================================================================
  // 6. TƯƠNG ĐỐI HẸP/RỘNG · 7. LƯỢNG TỬ · 10. HẠT NHÂN & HẠT CƠ BẢN (encyclopedia/modern-physics.ts)
  // =========================================================================
  ...MODERN_PHYSICS_ENCYCLOPEDIA_LESSONS,

  // =========================================================================
  // 8. NGUYÊN TỬ–PHÂN TỬ · 9. CHẤT RẮN · 11. THIÊN VĂN–VŨ TRỤ · 12. THỰC NGHIỆM (encyclopedia/frontier-experimental.ts)
  // =========================================================================
  ...FRONTIER_EXPERIMENTAL_ENCYCLOPEDIA_LESSONS,

  // =========================================================================
  // 10. VẬT LÍ HẠT NHÂN & HẠT CƠ BẢN (Bổ sung phân tầng THPT & Mô hình Chuẩn)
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
];
