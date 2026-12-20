export const BUCKET = "listing-images";

// رابط الصورة من مخزن Supabase (المخزن عام للقراءة)
export function imageUrl(path: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path}`;
}

// لكل صورة نسختين: الكبيرة (listings/5/abc.webp) والمصغرة (listings/5/abc-thumb.webp).
// المصغرة اسمها مشتق من اسم الكبيرة، فما بنحتاج عمود زيادة بقاعدة البيانات
export function thumbPath(path: string) {
  return path.replace(/(\.[a-z]+)$/, "-thumb$1");
}

export function thumbUrl(path: string) {
  return imageUrl(thumbPath(path));
}
