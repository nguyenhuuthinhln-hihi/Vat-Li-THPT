import type { KnowledgeLevel, PhysicsDomainId } from '../types';

export interface PhysicsDomainInfo {
  id: PhysicsDomainId;
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  accentClass: string;
}

/**
 * 12 Đại chuyên ngành Vật lí Thế giới (từ THPT GDPT 2018 -> IPhO/AP -> Đại học & Hiện đại)
 */
export const PHYSICS_DOMAINS: PhysicsDomainInfo[] = [
  {
    id: 'classical-mechanics',
    order: 1,
    name: '1. Cơ học cổ điển & Giải tích',
    shortName: 'Cơ học cổ điển',
    subtitle: 'Newton, Vật rắn, Thiên thể, Cơ lưu chất, Lagrange – Hamilton',
    accentClass: 'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-500/15 dark:text-sky-300 dark:border-sky-500/30',
  },
  {
    id: 'oscillations-waves',
    order: 2,
    name: '2. Dao động, Sóng cơ & Âm học',
    shortName: 'Dao động & Sóng',
    subtitle: 'Dao động điều hòa, Sóng cơ, Giao thoa, Sóng dừng, Doppler, Âm học',
    accentClass: 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-300 dark:border-indigo-500/30',
  },
  {
    id: 'thermodynamics-statmech',
    order: 3,
    name: '3. Nhiệt động lực học & Vật lí thống kê',
    shortName: 'Nhiệt & Thống kê',
    subtitle: 'Vật lí nhiệt, Khí lí tưởng, Entropy, Boltzmann, Fermi–Dirac, Bose–Einstein',
    accentClass: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
  },
  {
    id: 'electromagnetism',
    order: 4,
    name: '4. Điện từ học',
    shortName: 'Điện từ học',
    subtitle: 'Tĩnh điện, Mạch DC/AC, Từ trường, Hệ phương trình Maxwell, Sóng điện từ',
    accentClass: 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  {
    id: 'optics-photonics',
    order: 5,
    name: '5. Quang học & Quang tử học',
    shortName: 'Quang học & Laser',
    subtitle: 'Quang hình, Giao thoa, Nhiễu xạ, Phân cực, Laser & Quang tử học',
    accentClass: 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-500/15 dark:text-yellow-300 dark:border-yellow-500/30',
  },
  {
    id: 'relativity',
    order: 6,
    name: '6. Thuyết tương đối Hẹp & Rộng',
    shortName: 'Thuyết tương đối',
    subtitle: 'Biến đổi Lorentz, Năng lượng–Động lượng tương đối tính, Phương trình trường Einstein',
    accentClass: 'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
  },
  {
    id: 'quantum-mechanics',
    order: 7,
    name: '7. Cơ học lượng tử',
    shortName: 'Cơ học lượng tử',
    subtitle: 'Sóng de Broglie, Schrödinger, Bất định Heisenberg, Spin, Vướng víu lượng tử',
    accentClass: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-500/15 dark:text-purple-300 dark:border-purple-500/30',
  },
  {
    id: 'atomic-molecular',
    order: 8,
    name: '8. Vật lí Nguyên tử, Phân tử & Quang phổ',
    shortName: 'Nguyên tử & Quang phổ',
    subtitle: 'Mẫu nguyên tử Bohr, Quang phổ Hiđrô, Quỹ đạo lượng tử, Hiệu ứng Zeeman',
    accentClass: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-200 dark:bg-fuchsia-500/15 dark:text-fuchsia-300 dark:border-fuchsia-500/30',
  },
  {
    id: 'condensed-matter',
    order: 9,
    name: '9. Vật lí Vật chất ngưng tụ & Chất rắn',
    shortName: 'Vật chất ngưng tụ',
    subtitle: 'Vùng năng lượng Bloch, Bán dẫn p–n, Siêu dẫn BCS, Vật liệu topo',
    accentClass: 'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-500/15 dark:text-teal-300 dark:border-teal-500/30',
  },
  {
    id: 'nuclear-particle',
    order: 10,
    name: '10. Vật lí Hạt nhân & Hạt cơ bản',
    shortName: 'Hạt nhân & Hạt cơ bản',
    subtitle: 'Phóng xạ, Phản ứng hạt nhân, Mô hình Chuẩn, Quark, Lepton, Boson Higgs',
    accentClass: 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-500/15 dark:text-rose-300 dark:border-rose-500/30',
  },
  {
    id: 'astrophysics-cosmology',
    order: 11,
    name: '11. Vật lí Thiên văn & Vũ trụ học',
    shortName: 'Thiên văn & Vũ trụ',
    subtitle: 'Tiến hóa sao, Lỗ đen, Sóng hấp dẫn, Vật chất tối, Big Bang',
    accentClass: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  },
  {
    id: 'experimental-physics',
    order: 12,
    name: '12. Vật lí Thực nghiệm & Xử lý sai số',
    shortName: 'Thực nghiệm & Sai số',
    subtitle: 'Sai số ngẫu nhiên/hệ thống, Truyền sai số, Phân tích thứ nguyên',
    accentClass: 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
];

export const PHYSICS_DOMAIN_MAP: Record<PhysicsDomainId, PhysicsDomainInfo> =
  PHYSICS_DOMAINS.reduce(
    (acc, d) => {
      acc[d.id] = d;
      return acc;
    },
    {} as Record<PhysicsDomainId, PhysicsDomainInfo>,
  );

export const KNOWLEDGE_LEVEL_META: Record<
  KnowledgeLevel,
  { label: string; shortLabel: string; badgeClass: string; description: string }
> = {
  thpt: {
    label: 'THPT GDPT 2018',
    shortLabel: 'THPT',
    description: 'Kiến thức cốt lõi chương trình Vật lí 10, 11, 12 & thi Tốt nghiệp THPT',
    badgeClass:
      'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  },
  olympiad: {
    label: 'Bồi dưỡng HSG · IPhO · AP',
    shortLabel: 'HSG / IPhO',
    description: 'Mở rộng chuyên sâu phục vụ thi HSG Quốc gia, Olympic Vật lí Quốc tế (IPhO) & AP Physics C',
    badgeClass:
      'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  },
  modern: {
    label: 'Đại học & Vật lí hiện đại',
    shortLabel: 'Đại học / Hiện đại',
    description: 'Hệ thống lý thuyết đại học và vật lí thế kỷ XX–XXI chuẩn học thuật quốc tế',
    badgeClass:
      'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/15 dark:text-violet-300 dark:border-violet-500/30',
  },
};
