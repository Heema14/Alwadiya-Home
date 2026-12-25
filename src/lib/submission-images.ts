// صور طلبات "اعرض عقارك": مخزن خاص، الزائر يرفع فقط والأدمن يشوف.
export const SUBMISSION_BUCKET = "submission-images";
export const MAX_SUBMISSION_IMAGES = 5;

// <uuid>/<1-5>.webp|jpg — لازم يطابق سياسة التخزين بقاعدة البيانات (migration-010)
const PATH_RE = /^([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/([1-5])\.(webp|jpg)$/;

// السيرفر ما بيثق بالمتصفح: كل المسارات لازم تكون من نفس المجلد وبدون تكرار
export function validImagePaths(paths: unknown): paths is string[] {
  if (!Array.isArray(paths) || paths.length > MAX_SUBMISSION_IMAGES) return false;
  const folders = new Set<string>();
  for (const path of paths) {
    const match = typeof path === "string" ? PATH_RE.exec(path) : null;
    if (!match) return false;
    folders.add(match[1]);
  }
  return folders.size <= 1 && new Set(paths).size === paths.length;
}
