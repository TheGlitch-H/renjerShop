import { createClient } from '@supabase/supabase-js';

// اگر متغیرها موقع بیلد تنظیم نشده باشند، بیلد خراب نشود (سایت فقط داده‌ای نشان نمی‌دهد)
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://missing.supabase.co',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'missing'
);

// متن دو زبانه: اگر زبان انتخابی خالی بود از زبان دیگر استفاده می‌شود
export function pick(obj, field, lang) {
  if (!obj) return '';
  const other = lang === 'fa' ? 'en' : 'fa';
  return obj[`${field}_${lang}`] || obj[`${field}_${other}`] || '';
}

export function fmt(n, lang) {
  if (n === null || n === undefined || n === '') return '';
  return Number(n).toLocaleString(lang === 'fa' ? 'fa-IR' : 'en-US', { maximumFractionDigits: 1 });
}

export function sizeText(p, lang) {
  const parts = [p.width_mm, p.height_mm, p.depth_mm].filter((v) => v !== null && v !== undefined);
  if (!parts.length) return '';
  return parts.map((v) => fmt(v, lang)).join(' × ');
}

export function pathFromUrl(url) {
  const i = url.indexOf('/media/');
  return i === -1 ? null : decodeURIComponent(url.slice(i + 7).split('?')[0]);
}

// فشرده‌سازی عکس: حداکثر ۱۲۰۰ پیکسل و تبدیل به WebP
export async function compressImage(file, max = 1200, quality = 0.82) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return new Promise((res, rej) =>
    canvas.toBlob((b) => (b ? res(b) : rej(new Error('compress failed'))), 'image/webp', quality)
  );
}

export function priceText(p, lang, unit) {
  if (p.price === null || p.price === undefined || p.price === '') return '';
  return `${fmt(p.price, lang)} ${unit}`;
}
