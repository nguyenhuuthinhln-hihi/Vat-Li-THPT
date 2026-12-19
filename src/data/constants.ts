export interface PhysicsConstantItem {
  id: string;
  name: string;
  symbolLatex: string;
  valueLatex: string;
  category: 'Cơ học' | 'Nhiệt học & Khí lí tưởng' | 'Điện & Từ trường' | 'Quang & Hạt nhân';
  note?: string;
}

export const PHYSICS_CONSTANTS: PhysicsConstantItem[] = [
  {
    id: 'const-g',
    name: 'Gia tốc rơi tự do chuẩn (trên mặt đất)',
    symbolLatex: 'g',
    valueLatex: '9,81\\unit{m/s^2} \\approx 9,8\\unit{m/s^2}',
    category: 'Cơ học',
    note: 'Nhiều bài tập phổ thông lấy gần đúng $g = 10\\unit{m/s^2}$ hoặc $g = \\pi^2\\unit{m/s^2}$.',
  },
  {
    id: 'const-G',
    name: 'Hằng số hấp dẫn',
    symbolLatex: 'G',
    valueLatex: '6,67 \\times 10^{-11}\\unit{N\\cdot m^2/kg^2}',
    category: 'Cơ học',
  },
  {
    id: 'const-R',
    name: 'Hằng số khí lí tưởng',
    symbolLatex: 'R',
    valueLatex: '8,31\\unit{J/(mol\\cdot K)}',
    category: 'Nhiệt học & Khí lí tưởng',
    note: 'Tương đương $0,082\\unit{atm\\cdot L/(mol\\cdot K)}$.',
  },
  {
    id: 'const-NA',
    name: 'Số Avogadro',
    symbolLatex: 'N_A',
    valueLatex: '6,022 \\times 10^{23}\\unit{mol^{-1}}',
    category: 'Nhiệt học & Khí lí tưởng',
  },
  {
    id: 'const-kB',
    name: 'Hằng số Boltzmann',
    symbolLatex: 'k_B',
    valueLatex: '1,38 \\times 10^{-23}\\unit{J/K}',
    category: 'Nhiệt học & Khí lí tưởng',
    note: 'Liên hệ $k_B = \\frac{R}{N_A}$.',
  },
  {
    id: 'const-T0',
    name: 'Độ không tuyệt đối (quy đổi Kelvin)',
    symbolLatex: 'T(\\text{K})',
    valueLatex: 't(\\degree\\text{C}) + 273,15',
    category: 'Nhiệt học & Khí lí tưởng',
    note: 'Trong đề THPT thường làm tròn $T = t + 273$.',
  },
  {
    id: 'const-e',
    name: 'Điện tích nguyên tố',
    symbolLatex: 'e',
    valueLatex: '1,6 \\times 10^{-19}\\unit{C}',
    category: 'Điện & Từ trường',
    note: 'Electron mang điện tích $q_e = -e$, proton mang $q_p = +e$.',
  },
  {
    id: 'const-k',
    name: 'Hằng số Coulomb (trong chân không)',
    symbolLatex: 'k',
    valueLatex: '9 \\times 10^{9}\\unit{N\\cdot m^2/C^2}',
    category: 'Điện & Từ trường',
    note: '$k = \\frac{1}{4\\pi\\varepsilon_0}$ với $\\varepsilon_0 = 8,85 \\times 10^{-12}\\unit{F/m}$.',
  },
  {
    id: 'const-me',
    name: 'Khối lượng nghỉ của electron',
    symbolLatex: 'm_e',
    valueLatex: '9,11 \\times 10^{-31}\\unit{kg}',
    category: 'Điện & Từ trường',
  },
  {
    id: 'const-c',
    name: 'Tốc độ ánh sáng trong chân không',
    symbolLatex: 'c',
    valueLatex: '3 \\times 10^{8}\\unit{m/s}',
    category: 'Quang & Hạt nhân',
  },
  {
    id: 'const-h',
    name: 'Hằng số Planck',
    symbolLatex: 'h',
    valueLatex: '6,626 \\times 10^{-34}\\unit{J\\cdot s}',
    category: 'Quang & Hạt nhân',
  },
  {
    id: 'const-amu',
    name: 'Đơn vị khối lượng nguyên tử & năng lượng tương ứng',
    symbolLatex: '1\\unit{amu}',
    valueLatex: '1,66055 \\times 10^{-27}\\unit{kg} \\Leftrightarrow 931,5\\unit{MeV}/c^2',
    category: 'Quang & Hạt nhân',
    note: 'Quy đổi bước sóng nguyên tử: $1\\angstrom = 10^{-10}\\unit{m}$.',
  },
  {
    id: 'const-eV',
    name: 'Đơn vị năng lượng electron-vôn',
    symbolLatex: '1\\unit{eV}',
    valueLatex: '1,6 \\times 10^{-19}\\unit{J}',
    category: 'Quang & Hạt nhân',
    note: '$1\\unit{MeV} = 10^6\\unit{eV} = 1,6 \\times 10^{-13}\\unit{J}$.',
  },
];
