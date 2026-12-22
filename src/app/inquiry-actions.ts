"use server";

import { revalidatePath } from "next/cache";
import { supabase } from "@/lib/supabase";

type InquiryResult = { success: true } | { error: string };

export async function saveInquiry(input: {
  listingId: number;
  name: string;
  phone: string;
  note: string;
}): Promise<InquiryResult> {
  const name = input.name.trim();
  const phone = input.phone.trim();
  const note = input.note.trim();

  if (!Number.isInteger(input.listingId) || input.listingId <= 0) {
    return { error: "رقم العقار غير صالح. حدّث الصفحة وحاول مرة ثانية." };
  }
  if (name.length < 2 || name.length > 80) {
    return { error: "اكتب اسماً من حرفين إلى 80 حرفاً." };
  }
  if (phone.length < 7 || phone.length > 20) {
    return { error: "اكتب رقم هاتف صحيحاً من 7 إلى 20 رقماً أو رمزاً." };
  }
  if (note.length > 500) {
    return { error: "التفاصيل الإضافية يجب ألا تتجاوز 500 حرف." };
  }

  const { error } = await supabase.from("inquiries").insert({
    listing_id: input.listingId,
    name,
    phone,
    note: note || null,
  });

  if (error) {
    console.error("save inquiry:", error);
    return { error: "تعذر حفظ استفسارك. حاول مرة ثانية." };
  }

  revalidatePath("/admin/inquiries");
  return { success: true };
}
