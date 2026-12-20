export interface PhysicsConstantItem {
  id: string;
  name: string;
  symbolLatex: string;
  valueLatex: string;
  /** Giá trị số chuẩn để copy nhanh vào máy tính / code */
  numericCopy: string;
  /** Mã LaTeX chuẩn để copy nhanh vào đề thi / báo cáo */
  latexCopy: string;
  category:
    | 'Định nghĩa SI 2019'
    | 'Cơ học & Hấp dẫn'
    | 'Điện & Từ trường'
    | 'Nhiệt học & Thống kê'
    | 'Lượng tử & Hạt nhân'
    | 'Thiên văn';
  isExactSi2019?: boolean;
  note?: string;
}

/**
 * Bảng Hằng số Vật lí chuẩn CODATA 2022 & Hệ đơn vị SI 2019
 */
export const PHYSICS_CONSTANTS: PhysicsConstantItem[] = [
  // ===== ĐỊNH NGHĨA CHÍNH XÁC SI 2019 =====
  {
    id: 'codata-c',
    name: 'Tốc độ ánh sáng trong chân không',
    symbolLatex: 'c',
    valueLatex: '299\\,792\\,458\\unit{m/s}',
    numericCopy: '299792458',
    latexCopy: '$c = 299\\,792\\,458\\unit{m/s}$',
    category: 'Định nghĩa SI 2019',
    isExactSi2019: true,
    note: 'Hằng số định nghĩa chính xác (không có sai số) của hệ SI 2019.',
  },
  {
    id: 'codata-h',
    name: 'Hằng số Planck',
    symbolLatex: 'h',
    valueLatex: '6,626\\,070\\,15 \\times 10^{-34}\\unit{J\\cdot s}',
    numericCopy: '6.62607015e-34',
    latexCopy: '$h = 6,626\\,070\\,15 \\times 10^{-34}\\unit{J\\cdot s}$',
    category: 'Định nghĩa SI 2019',
    isExactSi2019: true,
    note: 'Tương đương $4,135\\,667\\,696 \\times 10^{-15}\\unit{eV\\cdot s}$.',
  },
  {
    id: 'codata-e',
    name: 'Điện tích nguyên tố',
    symbolLatex: 'e',
    valueLatex: '1,602\\,176\\,634 \\times 10^{-19}\\unit{C}',
    numericCopy: '1.602176634e-19',
    latexCopy: '$e = 1,602\\,176\\,634 \\times 10^{-19}\\unit{C}$',
    category: 'Định nghĩa SI 2019',
    isExactSi2019: true,
    note: 'Định nghĩa chính xác đơn vị Ampe và $1\\unit{eV} = 1,602\\,176\\,634 \\times 10^{-19}\\unit{J}$.',
  },
  {
    id: 'codata-kB',
    name: 'Hằng số Boltzmann',
    symbolLatex: 'k_B',
    valueLatex: '1,380\\,649 \\times 10^{-23}\\unit{J/K}',
    numericCopy: '1.380649e-23',
    latexCopy: '$k_B = 1,380\\,649 \\times 10^{-23}\\unit{J/K}$',
    category: 'Định nghĩa SI 2019',
    isExactSi2019: true,
    note: 'Định nghĩa chính xác thang nhiệt độ Kelvin.',
  },
  {
    id: 'codata-NA',
    name: 'Hằng số Avogadro',
    symbolLatex: 'N_A',
    valueLatex: '6,022\\,140\\,76 \\times 10^{23}\\unit{mol^{-1}}',
    numericCopy: '6.02214076e23',
    latexCopy: '$N_A = 6,022\\,140\\,76 \\times 10^{23}\\unit{mol^{-1}}$',
    category: 'Định nghĩa SI 2019',
    isExactSi2019: true,
    note: 'Định nghĩa chính xác đơn vị mol.',
  },
  {
    id: 'codata-dnuCs',
    name: 'Tần số chuyển mức siêu tinh tế Cs-133',
    symbolLatex: '\\Delta\\nu_{\\text{Cs}}',
    valueLatex: '9\\,192\\,631\\,770\\unit{Hz}',
    numericCopy: '9192631770',
    latexCopy: '$\\Delta\\nu_{\\text{Cs}} = 9\\,192\\,631\\,770\\unit{Hz}$',
    category: 'Định nghĩa SI 2019',
    isExactSi2019: true,
    note: 'Định nghĩa chính xác đơn vị giây ($\\text{s}$) bằng đồng hồ nguyên tử Xêsi.',
  },

  // ===== CƠ HỌC & HẤP DẪN =====
  {
    id: 'codata-G',
    name: 'Hằng số hấp dẫn Newton',
    symbolLatex: 'G',
    valueLatex: '6,674\\,30(15) \\times 10^{-11}\\unit{m^3\\cdot kg^{-1}\\cdot s^{-2}}',
    numericCopy: '6.67430e-11',
    latexCopy: '$G = 6,674\\,30 \\times 10^{-11}\\unit{N\\cdot m^2/kg^2}$',
    category: 'Cơ học & Hấp dẫn',
    note: 'Giá trị CODATA 2022 (sai số tương đối $2,2 \\times 10^{-5}$).',
  },
  {
    id: 'codata-gn',
    name: 'Gia tốc rơi tự do tiêu chuẩn',
    symbolLatex: 'g_n',
    valueLatex: '9,806\\,65\\unit{m/s^2}',
    numericCopy: '9.80665',
    latexCopy: '$g_n = 9,806\\,65\\unit{m/s^2}$',
    category: 'Cơ học & Hấp dẫn',
    isExactSi2019: true,
    note: 'Quy ước chuẩn quốc tế; trong đề THPT thường lấy $9,8$ hoặc $10\\unit{m/s^2}$.',
  },

  // ===== ĐIỆN & TỪ TRƯỜNG =====
  {
    id: 'codata-eps0',
    name: 'Hằng số điện của chân không',
    symbolLatex: '\\varepsilon_0',
    valueLatex: '8,854\\,187\\,8188(14) \\times 10^{-12}\\unit{F/m}',
    numericCopy: '8.8541878188e-12',
    latexCopy: '$\\varepsilon_0 = 8,854\\,187\\,8188 \\times 10^{-12}\\unit{F/m}$',
    category: 'Điện & Từ trường',
    note: 'Liên hệ $\\varepsilon_0 = \\frac{1}{\\mu_0 c^2}$ (CODATA 2022).',
  },
  {
    id: 'codata-mu0',
    name: 'Hằng số từ của chân không',
    symbolLatex: '\\mu_0',
    valueLatex: '1,256\\,637\\,061\\,27(20) \\times 10^{-6}\\unit{N/A^2}',
    numericCopy: '1.25663706127e-6',
    latexCopy: '$\\mu_0 = 1,256\\,637\\,061\\,27 \\times 10^{-6}\\unit{H/m}$',
    category: 'Điện & Từ trường',
    note: 'Xấp xỉ rất sát $4\\pi \\times 10^{-7}\\unit{H/m}$.',
  },
  {
    id: 'codata-ke',
    name: 'Hằng số Coulomb',
    symbolLatex: 'k_e = \\frac{1}{4\\pi\\varepsilon_0}',
    valueLatex: '8,987\\,551\\,7862 \\times 10^{9}\\unit{N\\cdot m^2/C^2}',
    numericCopy: '8.9875517862e9',
    latexCopy: '$k_e = 8,987\\,55 \\times 10^{9}\\unit{N\\cdot m^2/C^2}$',
    category: 'Điện & Từ trường',
    note: 'Trong tính toán phổ thông thường làm tròn $k = 9 \\times 10^9\\unit{N\\cdot m^2/C^2}$.',
  },

  // ===== NHIỆT HỌC & THỐNG KÊ =====
  {
    id: 'codata-R',
    name: 'Hằng số khí lí tưởng (mol)',
    symbolLatex: 'R = N_A k_B',
    valueLatex: '8,314\\,462\\,618\\unit{J/(mol\\cdot K)}',
    numericCopy: '8.314462618',
    latexCopy: '$R = 8,314\\,462\\,618\\unit{J/(mol\\cdot K)}$',
    category: 'Nhiệt học & Thống kê',
    isExactSi2019: true,
    note: 'Giá trị chính xác suy ra từ $N_A k_B$; THPT hay lấy $8,31\\unit{J/(mol\\cdot K)}$.',
  },
  {
    id: 'codata-sigma',
    name: 'Hằng số Stefan–Boltzmann',
    symbolLatex: '\\sigma',
    valueLatex: '5,670\\,374\\,419 \\times 10^{-8}\\unit{W\\cdot m^{-2}\\cdot K^{-4}}',
    numericCopy: '5.670374419e-8',
    latexCopy: '$\\sigma = 5,670\\,374\\,419 \\times 10^{-8}\\unit{W/(m^2\\cdot K^4)}$',
    category: 'Nhiệt học & Thống kê',
    isExactSi2019: true,
    note: 'Xác định chính xác bởi $\\sigma = \\frac{2\\pi^5 k_B^4}{15 h^3 c^2}$.',
  },
  {
    id: 'codata-wien',
    name: 'Hằng số dịch chuyển Wien',
    symbolLatex: 'b = \\lambda_{\\max} T',
    valueLatex: '2,897\\,771\\,955 \\times 10^{-3}\\unit{m\\cdot K}',
    numericCopy: '2.897771955e-3',
    latexCopy: '$b = 2,897\\,772 \\times 10^{-3}\\unit{m\\cdot K}$',
    category: 'Nhiệt học & Thống kê',
    isExactSi2019: true,
    note: 'Dùng xác định nhiệt độ bức xạ vật đen và nhiệt độ bề mặt sao.',
  },

  // ===== LƯỢNG TỬ & HẠT NHÂN =====
  {
    id: 'codata-hbar',
    name: 'Hằng số Planck rút gọn (Dirac)',
    symbolLatex: '\\hbar = \\frac{h}{2\\pi}',
    valueLatex: '1,054\\,571\\,817 \\times 10^{-34}\\unit{J\\cdot s}',
    numericCopy: '1.054571817e-34',
    latexCopy: '$\\hbar = 1,054\\,571\\,817 \\times 10^{-34}\\unit{J\\cdot s}$',
    category: 'Lượng tử & Hạt nhân',
    isExactSi2019: true,
    note: 'Tương đương $6,582\\,119\\,569 \\times 10^{-16}\\unit{eV\\cdot s}$.',
  },
  {
    id: 'codata-me',
    name: 'Khối lượng nghỉ của electron',
    symbolLatex: 'm_e',
    valueLatex: '9,109\\,383\\,7139(28) \\times 10^{-31}\\unit{kg}',
    numericCopy: '9.1093837139e-31',
    latexCopy: '$m_e = 9,109\\,383\\,7139 \\times 10^{-31}\\unit{kg}$',
    category: 'Lượng tử & Hạt nhân',
    note: 'Năng lượng nghỉ $m_e c^2 \\approx 0,510\\,999\\unit{MeV}$ ($0,000\\,548\\,58\\unit{u}$).',
  },
  {
    id: 'codata-mp',
    name: 'Khối lượng nghỉ của proton',
    symbolLatex: 'm_p',
    valueLatex: '1,672\\,621\\,925\\,95(52) \\times 10^{-27}\\unit{kg}',
    numericCopy: '1.67262192595e-27',
    latexCopy: '$m_p = 1,672\\,621\\,926 \\times 10^{-27}\\unit{kg}$',
    category: 'Lượng tử & Hạt nhân',
    note: 'Theo đơn vị nguyên tử: $m_p \\approx 1,007\\,276\\,467\\unit{u} \\approx 938,272\\unit{MeV}/c^2$.',
  },
  {
    id: 'codata-mn',
    name: 'Khối lượng nghỉ của neutron',
    symbolLatex: 'm_n',
    valueLatex: '1,674\\,927\\,500\\,56(85) \\times 10^{-27}\\unit{kg}',
    numericCopy: '1.67492750056e-27',
    latexCopy: '$m_n = 1,674\\,927\\,501 \\times 10^{-27}\\unit{kg}$',
    category: 'Lượng tử & Hạt nhân',
    note: 'Theo đơn vị nguyên tử: $m_n \\approx 1,008\\,664\\,916\\unit{u} \\approx 939,565\\unit{MeV}/c^2$.',
  },
  {
    id: 'codata-u',
    name: 'Đơn vị khối lượng nguyên tử (Dalton)',
    symbolLatex: 'u \\ (\\text{Da})',
    valueLatex: '1,660\\,539\\,068\\,92(52) \\times 10^{-27}\\unit{kg}',
    numericCopy: '1.66053906892e-27',
    latexCopy: '$1\\unit{u} = 1,660\\,539\\,069 \\times 10^{-27}\\unit{kg}$',
    category: 'Lượng tử & Hạt nhân',
    note: 'Năng lượng tương đương: $1\\unit{u}\\cdot c^2 = 931,494\\,103\\,72\\unit{MeV}$ (THPT lấy $931,5\\unit{MeV}$).',
  },
  {
    id: 'codata-alpha',
    name: 'Hằng số cấu trúc tinh',
    symbolLatex: '\\alpha = \\frac{e^2}{4\\pi\\varepsilon_0\\hbar c}',
    valueLatex: '7,297\\,352\\,5643(11) \\times 10^{-3} \\approx \\frac{1}{137,036}',
    numericCopy: '7.2973525643e-3',
    latexCopy: '$\\alpha \\approx \\frac{1}{137,036}$',
    category: 'Lượng tử & Hạt nhân',
    note: 'Hằng số không thứ nguyên đặc trưng cường độ tương tác điện từ.',
  },
  {
    id: 'codata-a0',
    name: 'Bán kính Bohr',
    symbolLatex: 'a_0',
    valueLatex: '5,291\\,772\\,105\\,44(82) \\times 10^{-11}\\unit{m}',
    numericCopy: '5.29177210544e-11',
    latexCopy: '$a_0 = 5,291\\,77 \\times 10^{-11}\\unit{m}$',
    category: 'Lượng tử & Hạt nhân',
    note: 'Bán kính quỹ đạo cơ bản $n=1$ của nguyên tử Hiđrô ($\\approx 0,529\\angstrom$).',
  },
  {
    id: 'codata-Rinf',
    name: 'Hằng số Rydberg',
    symbolLatex: 'R_\\infty',
    valueLatex: '1,097\\,373\\,156\\,8157 \\times 10^{7}\\unit{m^{-1}}',
    numericCopy: '1.0973731568157e7',
    latexCopy: '$R_\\infty = 1,097\\,373 \\times 10^{7}\\unit{m^{-1}}$',
    category: 'Lượng tử & Hạt nhân',
  },
  {
    id: 'codata-muB',
    name: 'Manhêtôn Bohr',
    symbolLatex: '\\mu_B = \\frac{e\\hbar}{2m_e}',
    valueLatex: '9,274\\,010\\,0657(29) \\times 10^{-24}\\unit{J/T}',
    numericCopy: '9.2740100657e-24',
    latexCopy: '$\\mu_B = 9,274\\,010 \\times 10^{-24}\\unit{J/T}$',
    category: 'Lượng tử & Hạt nhân',
    note: 'Đơn vị tự nhiên của mômen từ nguyên tử trong hiệu ứng Zeeman (CODATA 2022).',
  },

  // ===== THIÊN VĂN =====
  {
    id: 'codata-AU',
    name: 'Đơn vị thiên văn (khoảng cách Trái Đất – Mặt Trời)',
    symbolLatex: '1\\unit{AU}',
    valueLatex: '1,495\\,978\\,707 \\times 10^{11}\\unit{m}',
    numericCopy: '1.495978707e11',
    latexCopy: '$1\\unit{AU} = 1,495\\,978\\,707 \\times 10^{11}\\unit{m}$',
    category: 'Thiên văn',
    isExactSi2019: true,
    note: 'Định nghĩa chính xác bởi Hiệp hội Thiên văn Quốc tế (IAU 2012).',
  },
  {
    id: 'codata-ly',
    name: 'Năm ánh sáng',
    symbolLatex: '1\\unit{ly}',
    valueLatex: '9,460\\,730\\,472\\,5808 \\times 10^{15}\\unit{m}',
    numericCopy: '9.4607304725808e15',
    latexCopy: '$1\\unit{ly} = 9,460\\,73 \\times 10^{15}\\unit{m}$',
    category: 'Thiên văn',
    note: 'Quãng đường ánh sáng truyền trong 1 năm Julian ($365,25$ ngày).',
  },
  {
    id: 'codata-pc',
    name: 'Parsec',
    symbolLatex: '1\\unit{pc}',
    valueLatex: '3,085\\,677\\,581\\,49 \\times 10^{16}\\unit{m} \\approx 3,2616\\unit{ly}',
    numericCopy: '3.08567758149e16',
    latexCopy: '$1\\unit{pc} \\approx 3,0857 \\times 10^{16}\\unit{m} \\approx 3,262\\unit{ly}$',
    category: 'Thiên văn',
    note: 'Khoảng cách ứng với thị sai năm bằng $1$ giây cung ($1\'\'$).',
  },
  {
    id: 'codata-Msun',
    name: 'Khối lượng Mặt Trời',
    symbolLatex: 'M_\\odot',
    valueLatex: '1,988\\,416 \\times 10^{30}\\unit{kg}',
    numericCopy: '1.988416e30',
    latexCopy: '$M_\\odot \\approx 1,9884 \\times 10^{30}\\unit{kg}$',
    category: 'Thiên văn',
    note: 'Đơn vị khối lượng chuẩn trong Vật lí Thiên văn (giới hạn Chandrasekhar $\\approx 1,4\\,M_\\odot$).',
  },
];
