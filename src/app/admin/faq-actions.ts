"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";

function readText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export async function saveFaq(formData: FormData) {
  const supabase = await requireAdmin();
  const idValue = readText(formData, "id");
  const question = readText(formData, "question");
  const answer = readText(formData, "answer");
  const sortOrder = Number(readText(formData, "sort_order") || 0);

  if (question.length < 5 || question.length > 240 || answer.length < 5 || answer.length > 2000) {
    throw new Error("تحقق من طول السؤال والجواب قبل الحفظ.");
  }
  if (!Number.isInteger(sortOrder) || sortOrder < 0) throw new Error("ترتيب السؤال غير صالح.");

  const payload = { question, answer, sort_order: sortOrder };
  const result = idValue
    ? await supabase.from("faqs").update(payload).eq("id", Number(idValue))
    : await supabase.from("faqs").insert(payload);

  if (result.error) {
    console.error("save FAQ:", result.error.message);
    throw new Error("تعذر حفظ السؤال. تأكد من تطبيق ترحيل قاعدة البيانات.");
  }
  revalidatePath("/faq");
  revalidatePath("/admin/faqs");
}

export async function deleteFaq(formData: FormData) {
  const supabase = await requireAdmin();
  const id = Number(readText(formData, "id"));
  if (!Number.isInteger(id) || id < 1) throw new Error("رقم السؤال غير صالح.");
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) {
    console.error("delete FAQ:", error.message);
    throw new Error("تعذر حذف السؤال.");
  }
  revalidatePath("/faq");
  revalidatePath("/admin/faqs");
}
