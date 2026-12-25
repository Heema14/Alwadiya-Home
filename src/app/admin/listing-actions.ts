"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/supabase/admin";
import { BUCKET, thumbPath } from "@/lib/images";
import { statuses } from "@/lib/labels";
import { validateListing, type ListingInput } from "@/lib/listing-schema";

const MAX_IMAGES = 12;
type Result<T = object> =
  | ({ error: string } & Partial<Record<keyof T, never>>)
  | ({ error?: undefined } & T);

// ---------- حفظ العرض (إضافة أو تعديل) ----------
export async function saveListing(
  input: ListingInput,
): Promise<Result<{ id: number }>> {
  const supabase = await requireAdmin();

  const checked = validateListing(input);
  if ("error" in checked) return { error: checked.error };
  if (input.keep_image_ids.length > MAX_IMAGES)
    return { error: `الحد الأقصى ${MAX_IMAGES} صورة للعرض.` };

  let id = input.id;

  if (id === undefined) {
    const { data, error } = await supabase
      .from("listings")
      .insert(checked.row)
      .select("id")
      .single();
    if (error || !data) {
      console.error("insert listing:", error);
      return { error: "تعذر حفظ العرض، حاول مرة ثانية." };
    }
    id = data.id as number;
  } else {
    const { data, error } = await supabase
      .from("listings")
      .update(checked.row)
      .eq("id", id)
      .select("id");
    if (error || !data?.length) {
      console.error("update listing:", error);
      return { error: "تعذر تعديل العرض، حاول مرة ثانية." };
    }

    // الصور اللي انشالت من الفورم: بنمسحها من القاعدة ومن المخزن
    const { data: current } = await supabase
      .from("listing_images")
      .select("id, path")
      .eq("listing_id", id);
    const removed = (current ?? []).filter(
      (img) => !input.keep_image_ids.includes(img.id),
    );
    if (removed.length) {
      await supabase
        .from("listing_images")
        .delete()
        .in(
          "id",
          removed.map((r) => r.id),
        );
      await supabase.storage
        .from(BUCKET)
        .remove(removed.flatMap((r) => [r.path, thumbPath(r.path)]));
    }

    // الترتيب الجديد للصور اللي بقيت (أول وحدة = صورة الغلاف)
    const kept = (current ?? [])
      .filter((img) => input.keep_image_ids.includes(img.id))
      .map((img) => img.id);
    await Promise.all(
      input.keep_image_ids
        .filter((imgId) => kept.includes(imgId))
        .map((imgId, index) =>
          supabase
            .from("listing_images")
            .update({ sort_order: index })
            .eq("id", imgId),
        ),
    );
  }

  return { id };
}

// ---------- رفع الصور: السيرفر بيعطي الأدمن تصاريح رفع، والمتصفح بيرفع مباشرة للمخزن ----------
// ليش هيك: لو الصور مرت من السيرفر كان في حد أقصى لحجم الطلب، وبنضيّع وقت وباندويث.
export type UploadTarget = { path: string; token: string; thumbToken: string };

export async function createUploadTargets(
  listingId: number,
  exts: ("webp" | "jpg")[],
): Promise<Result<{ targets: UploadTarget[] }>> {
  const supabase = await requireAdmin();
  if (
    !Number.isInteger(listingId) ||
    exts.length < 1 ||
    exts.length > MAX_IMAGES
  )
    return { error: "طلب غير صحيح." };
  if (exts.some((e) => e !== "webp" && e !== "jpg"))
    return { error: "صيغة غير مدعومة." };

  const { count } = await supabase
    .from("listing_images")
    .select("id", { count: "exact", head: true })
    .eq("listing_id", listingId);
  if ((count ?? 0) + exts.length > MAX_IMAGES)
    return { error: `الحد الأقصى ${MAX_IMAGES} صورة للعرض.` };

  const targets: UploadTarget[] = [];
  for (const ext of exts) {
    const path = `listings/${listingId}/${crypto.randomUUID()}.${ext}`;
    const [full, thumb] = await Promise.all([
      supabase.storage.from(BUCKET).createSignedUploadUrl(path),
      supabase.storage.from(BUCKET).createSignedUploadUrl(thumbPath(path)),
    ]);
    if (full.error || thumb.error || !full.data || !thumb.data) {
      console.error("signed upload:", full.error ?? thumb.error);
      return { error: "تعذر تجهيز رفع الصور." };
    }
    targets.push({
      path,
      token: full.data.token,
      thumbToken: thumb.data.token,
    });
  }
  return { targets };
}

// بعد ما المتصفح يخلص الرفع: بنسجل الصور بجدول listing_images
export async function attachImages(
  listingId: number,
  paths: string[],
): Promise<Result> {
  const supabase = await requireAdmin();

  // نتأكد إن المسار تابع لهالعرض وبالشكل المتوقع، مش أي نص
  const valid = new RegExp(
    `^listings/${listingId}/[0-9a-f-]{36}\\.(webp|jpg)$`,
  );
  if (
    !Number.isInteger(listingId) ||
    paths.length === 0 ||
    !paths.every((p) => valid.test(p))
  ) {
    return { error: "طلب غير صحيح." };
  }

  const { data: last } = await supabase
    .from("listing_images")
    .select("sort_order")
    .eq("listing_id", listingId)
    .order("sort_order", { ascending: false })
    .limit(1);
  const start = (last?.[0]?.sort_order ?? -1) + 1;

  const { error } = await supabase
    .from("listing_images")
    .insert(
      paths.map((path, i) => ({
        listing_id: listingId,
        path,
        sort_order: start + i,
      })),
    );
  if (error) {
    console.error("attach images:", error);
    return { error: "تعذر تسجيل الصور." };
  }
  return {};
}

// ---------- أفعال القائمة (بتنادى من forms) ----------
export async function setListingStatus(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  const status = String(formData.get("status"));
  if (!Number.isInteger(id) || !(status in statuses)) return;

  const { error } = await supabase
    .from("listings")
    .update({ status })
    .eq("id", id);
  if (error) console.error("set status:", error);
  redirect(String(formData.get("back") || "/admin/listings"));
}

export async function toggleFeatured(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const { error } = await supabase
    .from("listings")
    .update({ is_featured: formData.get("value") === "true" })
    .eq("id", id);
  if (error) console.error("toggle featured:", error);
  redirect(String(formData.get("back") || "/admin/listings"));
}

// أرشفة: العرض بيختفي من الموقع بس بيضل محفوظ (مع صوره) وبيرجع بفك الأرشفة
export async function archiveListing(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const { error } = await supabase
    .from("listings")
    .update({ archived_at: new Date().toISOString() })
    .eq("id", id);
  if (error) console.error("archive listing:", error);
  redirect("/admin/listings");
}

export async function unarchiveListing(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const { error } = await supabase.from("listings").update({ archived_at: null }).eq("id", id);
  if (error) console.error("unarchive listing:", error);
  redirect("/admin/listings/archive");
}

// الحذف النهائي مسموح فقط للعرض المؤرشف: الحذف مباشرة من القائمة الرئيسية ما عاد موجود
export async function deleteListing(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const { data: target } = await supabase
    .from("listings")
    .select("id")
    .eq("id", id)
    .not("archived_at", "is", null)
    .maybeSingle();
  if (!target) redirect("/admin/listings/archive"); // مش مؤرشف (أو مش موجود): ما بنحذف

  // نمسح ملفات الصور من المخزن أولاً (صفوف listing_images بتنحذف لحالها مع العرض)
  const { data: images } = await supabase
    .from("listing_images")
    .select("path")
    .eq("listing_id", id);
  if (images?.length) {
    await supabase.storage
      .from(BUCKET)
      .remove(images.flatMap((i) => [i.path, thumbPath(i.path)]));
  }

  const { error } = await supabase.from("listings").delete().eq("id", id).not("archived_at", "is", null);
  if (error) console.error("delete listing:", error);
  redirect("/admin/listings/archive");
}
