"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";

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
