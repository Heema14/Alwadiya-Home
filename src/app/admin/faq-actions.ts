"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin";

export type FaqDraft = { id: number | null; question: string; answer: string; sort_order: number };
type SaveFaqsResult = { error: string; saved?: never; items?: never } | { saved: true; items: FaqDraft[]; error?: never };

export async function saveFaqs(items: FaqDraft[]): Promise<SaveFaqsResult> {
  const supabase = await requireAdmin();
  if (!Array.isArray(items) || items.length > 100) return { error: "عدد الأسئلة غير صالح." };

  const cleaned = items
    .map((item) => ({
      id: item.id,
      question: String(item.question ?? "").trim(),
      answer: String(item.answer ?? "").trim(),
      sort_order: Number(item.sort_order),
    }))
    .filter((item) => item.id !== null || item.question || item.answer);

  for (const item of cleaned) {
    if (item.question.length < 5 || item.question.length > 240 || item.answer.length < 5 || item.answer.length > 2000) {
      return { error: "تحقق من أن كل سؤال وإجابة مكتملان وبالطول المناسب." };
    }
    if (!Number.isInteger(item.sort_order) || item.sort_order < 0) return { error: "ترتيب أحد الأسئلة غير صالح." };
  }

  const savedItems: FaqDraft[] = [];
  for (const item of cleaned) {
    const payload = { question: item.question, answer: item.answer, sort_order: item.sort_order };
    if (item.id === null) {
      const { data, error } = await supabase.from("faqs").insert(payload).select("id").single();
      if (error || !data) {
        console.error("save FAQ:", error?.message);
        return { error: "تعذر حفظ الأسئلة. تأكد من تطبيق ترحيل قاعدة البيانات." };
      }
      savedItems.push({ ...payload, id: data.id });
    } else {
      const { error } = await supabase.from("faqs").update(payload).eq("id", item.id);
      if (error) {
        console.error("save FAQ:", error.message);
        return { error: "تعذر حفظ الأسئلة. تأكد من تطبيق ترحيل قاعدة البيانات." };
      }
      savedItems.push({ ...payload, id: item.id });
    }
  }

  revalidatePath("/faq");
  revalidatePath("/admin/faqs");
  return { saved: true, items: savedItems };
}

export async function deleteFaq(id: number) {
  const supabase = await requireAdmin();
  if (!Number.isInteger(id) || id < 1) return { error: "رقم السؤال غير صالح." };
  const { error } = await supabase.from("faqs").delete().eq("id", id);
  if (error) {
    console.error("delete FAQ:", error.message);
    return { error: "تعذر حذف السؤال." };
  }
  revalidatePath("/faq");
  revalidatePath("/admin/faqs");
  return { deleted: true };
}
