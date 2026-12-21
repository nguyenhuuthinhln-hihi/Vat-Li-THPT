import type { Lesson, VirtualLabId } from '../../types';

/**
 * Xuất bảng dữ liệu thí nghiệm ra tệp .csv chuẩn UTF-8 (có BOM để Excel đọc đúng tiếng Việt).
 */
export function downloadCsv(
  filename: string,
  headers: string[],
  rows: Array<Array<string | number>>,
): void {
  const escapeCell = (cell: string | number) => {
    const str = String(cell);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const csvLines = [
    headers.map(escapeCell).join(','),
    ...rows.map((r) => r.map(escapeCell).join(',')),
  ];
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Quy đổi bước sóng ánh sáng khả kiến (380 – 750 nm) sang màu RGB quang phổ thực tế
 * (thuật toán Dan Bruton có hiệu chỉnh gamma).
 */
export function wavelengthToRgb(nm: number): {
  r: number;
  g: number;
  b: number;
  hex: string;
  colorName: string;
} {
  let r = 0;
  let g = 0;
  let b = 0;

  if (nm >= 380 && nm < 440) {
    r = -(nm - 440) / (440 - 380);
    g = 0;
    b = 1;
  } else if (nm >= 440 && nm < 490) {
    r = 0;
    g = (nm - 440) / (490 - 440);
    b = 1;
  } else if (nm >= 490 && nm < 510) {
    r = 0;
    g = 1;
    b = -(nm - 510) / (510 - 490);
  } else if (nm >= 510 && nm < 580) {
    r = (nm - 510) / (580 - 510);
    g = 1;
    b = 0;
  } else if (nm >= 580 && nm < 645) {
    r = 1;
    g = -(nm - 645) / (645 - 580);
    b = 0;
  } else if (nm >= 645 && nm <= 780) {
    r = 1;
    g = 0;
    b = 0;
  }

  let factor = 1;
  if (nm >= 380 && nm < 420) {
    factor = 0.35 + (0.65 * (nm - 380)) / (420 - 380);
  } else if (nm > 700 && nm <= 780) {
    factor = 0.35 + (0.65 * (780 - nm)) / (780 - 700);
  }

  const gamma = 0.8;
  const toByte = (v: number) =>
    v <= 0 ? 0 : Math.min(255, Math.round(255 * Math.pow(v * factor, gamma)));

  const R = toByte(r);
  const G = toByte(g);
  const B = toByte(b);
  const hex =
    '#' +
    [R, G, B]
      .map((x) => x.toString(16).padStart(2, '0'))
      .join('');

  let colorName = 'Đỏ';
  if (nm < 430) colorName = 'Tím';
  else if (nm < 460) colorName = 'Chàm';
  else if (nm < 495) colorName = 'Lam';
  else if (nm < 565) colorName = 'Lục';
  else if (nm < 595) colorName = 'Vàng';
  else if (nm < 635) colorName = 'Cam';

  return { r: R, g: G, b: B, hex, colorName };
}

/**
 * Vẽ mũi tên vectơ sắc nét trên HTML5 Canvas kèm nhãn tùy chọn.
 */
export function drawCanvasArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label?: string,
  lineWidth = 2.2,
): void {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 3) return;

  const angle = Math.atan2(dy, dx);
  const headLen = Math.min(11, Math.max(6, len * 0.28));

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(
    x2 - headLen * Math.cos(angle - Math.PI / 6),
    y2 - headLen * Math.sin(angle - Math.PI / 6),
  );
  ctx.lineTo(
    x2 - headLen * Math.cos(angle + Math.PI / 6),
    y2 - headLen * Math.sin(angle + Math.PI / 6),
  );
  ctx.closePath();
  ctx.fill();

  if (label) {
    ctx.font = 'bold 11px ui-sans-serif, system-ui, sans-serif';
    const ox = Math.cos(angle) * 10;
    const oy = Math.sin(angle) * 10;
    ctx.fillText(label, x2 + ox - 4, y2 + oy + 4);
  }
  ctx.restore();
}

/**
 * Tự động gợi ý thí nghiệm ảo minh họa phù hợp nhất cho từng bài học trong Kho kiến thức.
 */
export function getRecommendedLabForLesson(
  lesson: Lesson,
): { labId: VirtualLabId; label: string } | null {
  const text = `${lesson.id} ${lesson.title} ${lesson.chapterTitle} ${lesson.tags.join(' ')}`.toLowerCase();

  if (lesson.domainId === 'experimental-physics' || text.includes('sai số') || text.includes('thực nghiệm')) {
    return { labId: 'analyzer', label: 'Mở công cụ Phân tích số liệu IPhO' };
  }
  if (
    text.includes('quang hình') ||
    text.includes('thấu kính') ||
    text.includes('gương cầu') ||
    text.includes('khúc xạ')
  ) {
    return { labId: 'optics', label: 'Mở thí nghiệm Quang hình (Thấu kính)' };
  }
  if (
    text.includes('khe young') ||
    text.includes('giao thoa') ||
    text.includes('quang học sóng') ||
    text.includes('nhiễu xạ') ||
    text.includes('sóng cơ') ||
    lesson.domainId === 'optics-photonics'
  ) {
    return { labId: 'young', label: 'Mở thí nghiệm Giao thoa Sóng & Khe Young' };
  }
  if (
    text.includes('xoay chiều') ||
    text.includes('rlc') ||
    text.includes('cộng hưởng điện') ||
    text.includes('mạch điện') ||
    text.includes('dòng điện xoay chiều')
  ) {
    return { labId: 'rlc', label: 'Mở thí nghiệm Mạch điện RLC & Fresnel' };
  }
  if (
    text.includes('lorentz') ||
    text.includes('điện trường') ||
    text.includes('tĩnh điện') ||
    text.includes('từ trường') ||
    text.includes('coulomb') ||
    lesson.domainId === 'electromagnetism'
  ) {
    return { labId: 'lorentz', label: 'Mở thí nghiệm Điện trường & Lực Lorentz' };
  }
  if (
    text.includes('dao động') ||
    text.includes('con lắc') ||
    lesson.domainId === 'oscillations-waves'
  ) {
    return { labId: 'oscillator', label: 'Mở thí nghiệm Con lắc Lò xo & Con lắc đơn' };
  }
  if (
    text.includes('động học') ||
    text.includes('ném') ||
    text.includes('rơi tự do') ||
    text.includes('động lực học') ||
    text.includes('năng lượng') ||
    lesson.domainId === 'classical-mechanics'
  ) {
    return { labId: 'projectile', label: 'Mở thí nghiệm Ném xiên & Quỹ đạo' };
  }
  return null;
}
