"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { saveSubmission } from "@/app/submission-actions";
import { dealTypes, governorates, propertyTypes } from "@/lib/labels";
import { whatsappLink } from "@/lib/contact";
import { supabase } from "@/lib/supabase";
import { compressImage } from "@/lib/compress-image";
import { MAX_SUBMISSION_IMAGES, SUBMISSION_BUCKET } from "@/lib/submission-images";

const field =
  "mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/20";

type Photo = { key: string; blob: Blob; ext: "webp" | "jpg"; previewUrl: string };

export function SellForm({ whatsapp }: { whatsapp: string }) {
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isPreparing, setIsPreparing] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [progress, setProgress] = useState("");

  async function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = ""; // نفس الصورة تنختار مرة ثانية لو انحذفت
    if (!files.length) return;
    setPhotoError("");

    const room = MAX_SUBMISSION_IMAGES - photos.length;
    if (files.length > room) setPhotoError(`الحد الأقصى ${MAX_SUBMISSION_IMAGES} صور، أضفنا أول ${room} فقط.`);

    setIsPreparing(true);
    const added: Photo[] = [];
    for (const file of files.slice(0, Math.max(room, 0))) {
      try {
        // نفس ضغط الأدمن: الصورة بتصير ~100 كيلوبايت قبل الرفع (بنستخدم الكبيرة بس، بدون مصغرة)
        const c = await compressImage(file);
        URL.revokeObjectURL(c.previewUrl);
        added.push({ key: crypto.randomUUID(), blob: c.full, ext: c.ext, previewUrl: URL.createObjectURL(c.full) });
      } catch (e) {
        setPhotoError(e instanceof Error ? e.message : "تعذر تجهيز الصورة.");
      }
    }
    setPhotos((current) => [...current, ...added].slice(0, MAX_SUBMISSION_IMAGES));
    setIsPreparing(false);
  }

  function removePhoto(key: string) {
    setPhotos((current) => {
      const gone = current.find((p) => p.key === key);
      if (gone) URL.revokeObjectURL(gone.previewUrl);
      return current.filter((p) => p.key !== key);
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || saved) return;
    setError("");
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "");

    setIsSaving(true);

    // 1) رفع الصور لمخزن خاص بمجلد عشوائي، 2) إرسال الطلب مع مسارات الصور
    const folder = crypto.randomUUID();
    const imagePaths: string[] = [];
    for (const [index, photo] of photos.entries()) {
      setProgress(`جارٍ رفع الصور (${index + 1}/${photos.length})…`);
      const path = `${folder}/${index + 1}.${photo.ext}`;
      const { error: uploadError } = await supabase.storage
        .from(SUBMISSION_BUCKET)
        .upload(path, photo.blob, { contentType: photo.ext === "webp" ? "image/webp" : "image/jpeg" });
      if (uploadError) {
        console.error("upload submission image:", uploadError.message);
        setProgress("");
        setIsSaving(false);
        setError("تعذر رفع الصور. تأكد من الإنترنت وحاول مرة ثانية، أو أرسل الطلب بدون صور.");
        return;
      }
      imagePaths.push(path);
    }
    setProgress("");

    const result = await saveSubmission({
      name: text("name"),
      phone: text("phone"),
      dealType: text("dealType"),
      propertyType: text("propertyType"),
      governorate: text("governorate"),
      neighborhood: text("neighborhood"),
      area: text("area"),
      price: text("price"),
      note: text("note"),
      imagePaths,
      website: text("website"),
    });
    setIsSaving(false);

    if ("error" in result) setError(result.error);
    else setSaved(true);
  }

  if (saved) {
    return (
      <div role="status" className="rounded-3xl border border-gold/30 bg-white p-8 text-center shadow-sm">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold/15 text-2xl text-gold" aria-hidden="true">✓</span>
        <h2 className="mt-4 text-xl font-bold">وصلنا طلبك</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-ink/65">
          رح يتواصل معك فريق الوادية هوم قريباً على الرقم اللي كتبته لمناقشة تفاصيل العقار وخطوات عرضه.
        </p>
        <a
          href={whatsappLink(whatsapp, "السلام عليكم، أرسلت طلب عرض عقار من الموقع وأرغب بالمتابعة.")}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-block rounded-full border border-ink/20 px-6 py-3 text-sm font-bold transition hover:bg-ink/5"
        >
          تواصل معنا على واتساب <span aria-hidden="true">↗</span>
        </a>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-8">
      {/* فخ السبام: مخفي عن البشر وعن قارئات الشاشة، والبوتات بتعبّيه */}
      <div aria-hidden="true" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden", opacity: 0, pointerEvents: "none" }}>
        <label>
          لا تعبّي هذا الحقل
          <input name="website" type="text" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-medium">
          اسمك <span className="text-red-600">(إجباري)</span>
          <input name="name" type="text" autoComplete="name" minLength={2} maxLength={80} required placeholder="اكتب اسمك" className={field} />
        </label>
        <label className="block text-sm font-medium">
          رقم هاتفك <span className="text-red-600">(إجباري)</span>
          <input name="phone" type="tel" dir="ltr" autoComplete="tel" inputMode="tel" minLength={7} maxLength={20} required placeholder="0599 123 456" className={`${field} text-end`} />
        </label>
      </div>

      <fieldset className="grid gap-4 sm:grid-cols-3">
        <legend className="sr-only">بيانات العقار</legend>
        <label className="block text-sm font-medium">
          نوع العرض <span className="text-red-600">(إجباري)</span>
          <select name="dealType" required defaultValue="" className={field}>
            <option value="" disabled>اختر</option>
            {Object.entries(dealTypes).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          نوع العقار <span className="text-red-600">(إجباري)</span>
          <select name="propertyType" required defaultValue="" className={field}>
            <option value="" disabled>اختر</option>
            {Object.entries(propertyTypes).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-medium">
          المحافظة <span className="text-red-600">(إجباري)</span>
          <select name="governorate" required defaultValue="" className={field}>
            <option value="" disabled>اختر</option>
            {Object.entries(governorates).map(([key, label]) => (
              <option key={key} value={key}>{label}</option>
            ))}
          </select>
        </label>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-sm font-medium">
          المنطقة / الحي <span className="text-ink/50">(اختياري)</span>
          <input name="neighborhood" type="text" maxLength={80} placeholder="مثلاً: الرمال" className={field} />
        </label>
        <label className="block text-sm font-medium">
          المساحة بالمتر المربع <span className="text-ink/50">(اختياري)</span>
          <input name="area" type="text" inputMode="decimal" maxLength={12} placeholder="مثلاً: 150" className={field} />
        </label>
        <label className="block text-sm font-medium">
          السعر المتوقع بالدينار <span className="text-ink/50">(اختياري)</span>
          <input name="price" type="text" inputMode="decimal" maxLength={14} placeholder="مثلاً: 50000" className={field} />
        </label>
      </div>

      <label className="block text-sm font-medium">
        تفاصيل إضافية <span className="text-ink/50">(اختياري)</span>
        <textarea name="note" rows={4} maxLength={1000} placeholder="عدد الغرف، حالة العقار، الطابو، الوقت المناسب للتواصل…" className={`${field} resize-y`} />
      </label>

      <div>
        <p className="text-sm font-medium">
          صور العقار <span className="text-ink/50">(اختياري، حتى {MAX_SUBMISSION_IMAGES} صور)</span>
        </p>
        {photos.length > 0 && (
          <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {photos.map((photo, index) => (
              <li key={photo.key} className="relative aspect-square overflow-hidden rounded-xl border border-line bg-cream">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.previewUrl} alt={`صورة العقار ${index + 1}`} className="h-full w-full object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(photo.key)}
                  disabled={isSaving}
                  aria-label={`حذف صورة العقار ${index + 1}`}
                  className="absolute end-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-ink/80 text-sm text-white transition hover:bg-red-600 disabled:opacity-50"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
        {photos.length < MAX_SUBMISSION_IMAGES && (
          <label className="mt-2 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-gold/60 bg-gold/5 px-4 py-4 text-sm font-bold text-ink transition hover:bg-gold/10">
            <span aria-hidden="true">＋</span>
            {isPreparing ? "جارٍ تجهيز الصور…" : photos.length ? "أضف صوراً أخرى" : "اختر صور العقار"}
            <input name="photos" type="file" accept="image/*" multiple disabled={isPreparing || isSaving} onChange={addPhotos} className="sr-only" />
          </label>
        )}
        {photoError && <p role="alert" className="mt-2 text-sm text-red-700">{photoError}</p>}
      </div>

      <p className="text-xs leading-5 text-ink/55">
        بنحفظ بياناتك وصورك فقط ليتواصل معك فريق الوادية هوم بخصوص عقارك، والصور بتظهر للإدارة فقط. إرسال الطلب ما بيعني نشر العقار تلقائياً.
      </p>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <button
        type="submit"
        disabled={isSaving || isPreparing}
        className="w-full cursor-pointer rounded-full bg-gold px-6 py-3.5 font-bold text-ink transition hover:bg-gold-light disabled:cursor-wait disabled:opacity-70 sm:w-auto"
      >
        {isSaving ? progress || "جارٍ الإرسال…" : "أرسل طلب العرض"}
      </button>
    </form>
  );
}
