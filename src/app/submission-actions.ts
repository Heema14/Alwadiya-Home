"use server";

import { after } from "next/server";
import { supabase } from "@/lib/supabase";
import { notifyNewSubmission } from "@/lib/notify";
import { dealTypes, governorates, propertyTypes } from "@/lib/labels";
import { validImagePaths } from "@/lib/submission-images";

type SubmissionResult = { success: true } | { error: string };

// يقبل أرقام عربية وفواصل: "١٢٥٫٥" أو "50,000". الفاضي = null، والغلط = undefined
function parseOptionalNumber(raw: string, max: number): number | null | undefined {
  const text = raw
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/٫/g, ".")
    .replace(/[,٬\s]/g, "");
  if (!text) return null;
  if (!/^\d+(\.\d+)?$/.test(text)) return undefined;
  const value = Number(text);
  return value > 0 && value <= max ? value : undefined;
}

export async function saveSubmission(input: {
  name: string;
  phone: string;
  dealType: string;
  propertyType: string;
  governorate: string;
  neighborhood: string;
  area: string;
  price: string;
  note: string;
  imagePaths: string[]; // مرفوعة مسبقاً من المتصفح لمخزن خاص
  website: string; // فخ السبام: حقل مخفي، البشر ما بيعبّوه
}): Promise<SubmissionResult> {
  // البوت اللي عبّى الحقل المخفي بنرد عليه "نجاح" وهمي بدون حفظ، فما بيعرف إنه انكشف
  if (input.website) return { success: true };

  const name = input.name.trim();
  const phone = input.phone.trim();
  const neighborhood = input.neighborhood.trim();
  const note = input.note.trim();

  if (name.length < 2 || name.length > 80) return { error: "اكتب اسماً من حرفين إلى 80 حرفاً." };
  if (!/^[\d+\s-]{7,20}$/.test(phone)) return { error: "اكتب رقم هاتف صحيحاً (أرقام فقط، من 7 إلى 20 خانة)." };
  if (!(input.dealType in dealTypes)) return { error: "اختر نوع العرض: بيع أو إيجار." };
  if (!(input.propertyType in propertyTypes)) return { error: "اختر نوع العقار." };
  if (!(input.governorate in governorates)) return { error: "اختر المحافظة." };
  if (neighborhood.length > 80) return { error: "اسم المنطقة طويل، اختصره إلى 80 حرفاً." };
  if (!validImagePaths(input.imagePaths)) return { error: "الصور غير صالحة. حدّث الصفحة وحاول مرة ثانية." };
  if (note.length > 1000) return { error: "التفاصيل يجب ألا تتجاوز 1000 حرف." };

  const area = parseOptionalNumber(input.area, 10_000_000);
  if (area === undefined) return { error: "المساحة لازم تكون رقماً أكبر من صفر (بالمتر المربع)." };
  const price = parseOptionalNumber(input.price, 9_999_999_999);
  if (price === undefined) return { error: "السعر المتوقع لازم يكون رقماً أكبر من صفر (بالدينار)." };

  const { error } = await supabase.from("property_submissions").insert({
    name,
    phone,
    deal_type: input.dealType,
    property_type: input.propertyType,
    governorate: input.governorate,
    neighborhood: neighborhood || null,
    area_m2: area,
    expected_price: price,
    note: note || null,
    image_paths: input.imagePaths,
  });

  if (error) {
    console.error("save submission:", error);
    return { error: "تعذر حفظ طلبك. حاول مرة ثانية أو تواصل معنا واتساب." };
  }

  after(() =>
    notifyNewSubmission({
      name,
      phone,
      dealType: input.dealType,
      propertyType: input.propertyType,
      governorate: input.governorate,
      neighborhood,
      areaM2: area,
      expectedPrice: price,
      note,
      imageCount: input.imagePaths.length,
    }),
  );

  return { success: true };
}
