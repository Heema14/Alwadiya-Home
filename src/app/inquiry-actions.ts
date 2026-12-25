"use server";

import { after } from "next/server";
import { supabase } from "@/lib/supabase";
import { notifyNewInquiry } from "@/lib/notify";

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
  if (!/^[\d+\s-]{7,20}$/.test(phone)) {
    return { error: "اكتب رقم هاتف صحيحاً (أرقام فقط، من 7 إلى 20 خانة)." };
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

  // after: الإشعار بيتنفذ بعد ما يوصل الرد للزبون، فما بنؤخره وفشله ما بيأثر عليه
  after(() => notifyNewInquiry({ listingId: input.listingId, name, phone, note }));

  // صفحة الاستفسارات بالأدمن dynamic، فما في داعي revalidate (وكان أي زائر يقدر يشغّله)
  return { success: true };
}
