/**
 * Tiện ích xử lý ảnh & PDF phía trình duyệt (không cần backend):
 *  - Nén ảnh viết tay dưới 500KB bằng HTML5 Canvas
 *  - Render từng trang PDF sang ảnh bằng pdfjs-dist (lazy-loaded)
 *  - Đóng gói/giải mã bài làm Tự luận đa phương thức (văn bản LaTeX + ảnh viết tay)
 */

const ESSAY_VISION_PREFIX = '::ESSAY_VISION_V1::';

export interface ParsedEssayAnswer {
  text: string;
  imageDataUrl?: string;
}

export function parseEssayAnswerPayload(raw: unknown): ParsedEssayAnswer {
  if (typeof raw !== 'string') {
    return { text: '' };
  }
  if (raw.startsWith(ESSAY_VISION_PREFIX)) {
    try {
      const parsed = JSON.parse(raw.slice(ESSAY_VISION_PREFIX.length)) as Partial<ParsedEssayAnswer>;
      return {
        text: typeof parsed.text === 'string' ? parsed.text : '',
        imageDataUrl:
          typeof parsed.imageDataUrl === 'string' && parsed.imageDataUrl.startsWith('data:image/')
            ? parsed.imageDataUrl
            : undefined,
      };
    } catch {
      return { text: raw };
    }
  }
  return { text: raw };
}

export function serializeEssayAnswerPayload(text: string, imageDataUrl?: string): string {
  if (!imageDataUrl) return text;
  return `${ESSAY_VISION_PREFIX}${JSON.stringify({ text, imageDataUrl })}`;
}

export function hasEssayAnswerContent(raw: unknown): boolean {
  const { text, imageDataUrl } = parseEssayAnswerPayload(raw);
  return text.trim().length > 0 || Boolean(imageDataUrl);
}

export function dataUrlToInlineData(dataUrl: string): { mime_type: string; data: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  return { mime_type: match[1], data: match[2] };
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const commaIdx = dataUrl.indexOf(',');
  if (commaIdx < 0) return dataUrl.length;
  const base64Len = dataUrl.length - commaIdx - 1;
  return Math.floor((base64Len * 3) / 4);
}

/**
 * Nén ảnh chụp vở viết tay / đề thi bằng HTML5 Canvas sao cho kích thước luôn dưới maxBytes (mặc định 480 KB).
 */
export async function compressImageUnder500KB(
  file: File,
  maxBytes = 480 * 1024,
  initialMaxDim = 1500,
): Promise<{ dataUrl: string; sizeKB: number; width: number; height: number }> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Không thể đọc tệp ảnh. Vui lòng chọn ảnh JPG/PNG/WebP hợp lệ.'));
      el.src = objectUrl;
    });

    let maxDim = initialMaxDim;
    let quality = 0.86;
    let outUrl = '';
    let outW = img.naturalWidth;
    let outH = img.naturalHeight;

    for (let attempt = 0; attempt < 8; attempt++) {
      const ratio = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight, 1));
      outW = Math.max(1, Math.round(img.naturalWidth * ratio));
      outH = Math.max(1, Math.round(img.naturalHeight * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Trình duyệt không hỗ trợ Canvas 2D để nén ảnh.');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, outW, outH);
      ctx.drawImage(img, 0, 0, outW, outH);

      outUrl = canvas.toDataURL('image/jpeg', quality);
      if (estimateDataUrlBytes(outUrl) <= maxBytes) break;

      if (quality > 0.5) {
        quality -= 0.12;
      } else {
        maxDim = Math.round(maxDim * 0.78);
      }
    }

    return {
      dataUrl: outUrl,
      sizeKB: Math.max(1, Math.round(estimateDataUrlBytes(outUrl) / 1024)),
      width: outW,
      height: outH,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export interface RenderedExamPage {
  id: string;
  label: string;
  dataUrl: string;
  sizeKB: number;
}

/**
 * Dùng pdfjs-dist render từng trang PDF đề thi sang ảnh JPEG ngay trên trình duyệt (không cần backend).
 */
export async function renderPdfFileToImages(
  file: File,
  maxPages = 10,
  scale = 1.65,
): Promise<RenderedExamPage[]> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url,
  ).toString();

  const buffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
  const pdf = await loadingTask.promise;

  const totalPages = Math.min(pdf.numPages, maxPages);
  const pages: RenderedExamPage[] = [];

  for (let p = 1; p <= totalPages; p++) {
    const page = await pdf.getPage(p);
    const viewport = page.getViewport({ scale });
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    const ctx = canvas.getContext('2d');
    if (!ctx) continue;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise;

    let quality = 0.85;
    let dataUrl = canvas.toDataURL('image/jpeg', quality);
    while (estimateDataUrlBytes(dataUrl) > 650 * 1024 && quality > 0.45) {
      quality -= 0.12;
      dataUrl = canvas.toDataURL('image/jpeg', quality);
    }

    pages.push({
      id: `pdf-${file.name}-p${p}-${Date.now()}`,
      label: `${file.name} · Trang ${p}/${pdf.numPages}`,
      dataUrl,
      sizeKB: Math.max(1, Math.round(estimateDataUrlBytes(dataUrl) / 1024)),
    });
  }

  return pages;
}
