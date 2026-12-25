"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";
import { inquiryStatuses } from "@/lib/labels";
import { SUBMISSION_BUCKET } from "@/lib/submission-images";

export async function deleteSubmission(id: number) {
  if (!Number.isInteger(id) || id <= 0) return { error: "رقم الطلب غير صالح." };

  const supabase = await requireAdmin();

  // الصور أولاً: لو حذفنا الصف أول بتضل الملفات يتيمة بالمخزن بدون ما حدا يعرف مساراتها
  const { data: row } = await supabase.from("property_submissions").select("image_paths").eq("id", id).maybeSingle();
  if (row?.image_paths?.length) {
    const { error: removeError } = await supabase.storage.from(SUBMISSION_BUCKET).remove(row.image_paths);
    if (removeError) {
      console.error("remove submission images:", removeError);
      return { error: "تعذر حذف صور الطلب. حاول مرة ثانية." };
    }
  }

  const { error } = await supabase.from("property_submissions").delete().eq("id", id);
  if (error) {
    console.error("delete submission:", error);
    return { error: "تعذر حذف الطلب. حاول مرة ثانية." };
  }

  revalidatePath("/admin/submissions");
  return { success: true };
}

export async function setSubmissionStatus(id: number, status: string) {
  if (!Number.isInteger(id) || id <= 0 || !(status in inquiryStatuses)) return { error: "طلب غير صالح." };

  const supabase = await requireAdmin();
  // الحماية بقاعدة البيانات بترجع 0 صفوف بدل خطأ، فبنتأكد إنه فعلاً اتعدّل
  const { data, error } = await supabase.from("property_submissions").update({ status }).eq("id", id).select("id");
  if (error || !data?.length) {
    console.error("set submission status:", error);
    return { error: "تعذر تغيير الحالة. تأكد من تشغيل migration-009." };
  }

  revalidatePath("/admin/submissions");
  return { success: true };
}
