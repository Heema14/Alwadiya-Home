// تصغير الصور بمتصفح الأدمن قبل الرفع (بيشتغل بالمتصفح بس، بدون مكتبات).
// الصورة من الموبايل 3-8 ميجا بتصير ~100 كيلوبايت، والمصغرة ~20 كيلوبايت.
export type CompressedImage = {
  full: Blob;
  thumb: Blob;
  ext: "webp" | "jpg";
  previewUrl: string;
};

const FULL_SIDE = 1280;
const THUMB_SIDE = 400;
const MAX_INPUT_BYTES = 30 * 1024 * 1024;

async function render(bitmap: ImageBitmap, maxSide: number, quality: number) {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas");
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const toBlob = (type: string, q: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, q));

  // بعض المتصفحات (سفاري القديم) ما بتدعم WebP وبترجع PNG ضخم، فبنرجع لـ JPEG
  const webp = await toBlob("image/webp", quality);
  if (webp && webp.type === "image/webp") return { blob: webp, ext: "webp" as const };
  const jpg = await toBlob("image/jpeg", quality);
  if (!jpg) throw new Error("encode");
  return { blob: jpg, ext: "jpg" as const };
}

export async function compressImage(file: File): Promise<CompressedImage> {
  if (!file.type.startsWith("image/")) throw new Error("الملف مش صورة.");
  if (file.size > MAX_INPUT_BYTES) throw new Error("الصورة كبيرة جداً (الحد 30 ميجا).");

  let bitmap: ImageBitmap;
  try {
    // from-image: بيحترم اتجاه الصورة من الموبايل بدل ما تطلع مقلوبة
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("ما قدرنا نقرأ الصورة. جرّب صيغة JPG أو PNG.");
  }

  try {
    let full = await render(bitmap, FULL_SIDE, 0.75);
    // إذا طلعت أكبر من 150 كيلوبايت بنضغطها مرة ثانية بجودة أقل
    if (full.blob.size > 150 * 1024) full = await render(bitmap, FULL_SIDE, 0.6);
    const thumb = await render(bitmap, THUMB_SIDE, 0.7);

    // الكبيرة والمصغرة لازم يكون إلهم نفس الامتداد (اسم المصغرة مشتق من اسم الكبيرة)
    const sameExt = thumb.ext === full.ext;
    return {
      full: full.blob,
      thumb: sameExt ? thumb.blob : full.blob,
      ext: full.ext,
      previewUrl: URL.createObjectURL(sameExt ? thumb.blob : full.blob),
    };
  } finally {
    bitmap.close();
  }
}
