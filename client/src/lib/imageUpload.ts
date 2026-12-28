export const ALLOWED_IMAGE_MIME = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'] as const;

export interface ImageProcessOptions {
  maxWidth: number;
  maxHeight: number;
  square?: boolean;
  quality?: number;
}

function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
    img.src = src;
  });
}

/**
 * Resizes and encodes user-uploaded raster images (PNG, JPEG, WebP, GIF) into compact data URLs.
 * No NSFW or content moderation filters are applied. Only blocks non-image / SVG uploads for XSS safety.
 */
export async function processImageFile(
  file: File,
  options: ImageProcessOptions,
): Promise<string> {
  if (!ALLOWED_IMAGE_MIME.includes(file.type as (typeof ALLOWED_IMAGE_MIME)[number])) {
    throw new Error('Please upload a PNG, JPEG, WebP, or GIF image.');
  }

  // Keep animated GIFs intact when compact enough
  if (file.type === 'image/gif' && file.size <= 450_000) {
    return readAsDataUrl(file);
  }

  const rawUrl = await readAsDataUrl(file);
  const img = await loadImage(rawUrl);

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize image canvas.');

  const quality = options.quality ?? 0.84;

  if (options.square) {
    const size = Math.min(options.maxWidth, options.maxHeight);
    canvas.width = size;
    canvas.height = size;
    const minSide = Math.min(img.width, img.height);
    const sx = (img.width - minSide) / 2;
    const sy = (img.height - minSide) / 2;
    ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
  } else {
    const scale = Math.min(1, options.maxWidth / img.width, options.maxHeight / img.height);
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  }

  let dataUrl = canvas.toDataURL('image/webp', quality);
  if (!dataUrl.startsWith('data:image/webp')) {
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  if (dataUrl.length > 740_000) {
    dataUrl = canvas.toDataURL('image/jpeg', 0.65);
  }
  return dataUrl;
}
