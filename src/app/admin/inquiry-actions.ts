"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";
import { inquiryStatuses } from "@/lib/labels";

export async function deleteInquiry(id: number) {
  if (!Number.isInteger(id) || id <= 0) return { error: "رقم الاستفسار غير صالح." };

  const supabase = await requireAdmin();
  const { error } = await supabase.from("inquiries").delete().eq("id", id);
  if (error) {
    console.error("delete inquiry:", error);
    return { error: "تعذر حذف الاستفسار. حاول مرة ثانية." };
  }

  revalidatePath("/admin/inquiries");
  return { success: true };
}

export async function setInquiryStatus(id: number, status: string) {
  if (!Number.isInteger(id) || id <= 0 || !(status in inquiryStatuses)) return { error: "طلب غير صالح." };

  const supabase = await requireAdmin();
  // الحماية بقاعدة البيانات بترجع 0 صفوف بدل خطأ، فبنتأكد إنه فعلاً اتعدّل
  const { data, error } = await supabase.from("inquiries").update({ status }).eq("id", id).select("id");
  if (error || !data?.length) {
    console.error("set inquiry status:", error);
    return { error: "تعذر تغيير الحالة. تأكد من تشغيل migration-006." };
  }

  revalidatePath("/admin/inquiries");
  return { success: true };
}
