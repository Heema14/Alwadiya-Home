"use server";

import { requireAdmin } from "@/lib/supabase/admin";
import { toWhatsappDigits } from "@/lib/contact";

export type SettingsState = { error?: string; saved?: boolean } | null;

export async function saveSettings(
  _prev: SettingsState,
  formData: FormData,
): Promise<SettingsState> {
  const supabase = await requireAdmin();

  // بنخزن الواتس أرقام فقط بالصيغة الدولية، عشان رابط wa.me يشتغل
  const whatsapp = toWhatsappDigits(String(formData.get("whatsapp") ?? ""));
  const phone = String(formData.get("phone") ?? "").trim();

  if (!/^\d{9,15}$/.test(whatsapp))
    return { error: "رقم الواتساب غير صحيح. مثال: +970 566 455 515" };
  if (!/^[\d+\s-]{7,20}$/.test(phone))
    return { error: "رقم الاتصال غير صحيح. مثال: 0599 455 515" };

  const { data, error } = await supabase
    .from("settings")
    .update({ whatsapp_number: whatsapp, phone_number: phone })
    .eq("id", 1)
    .select("id");

  // الحماية بقاعدة البيانات بترجع 0 صفوف بدل خطأ، فبنتأكد إنه فعلاً اتعدّل
  if (error || !data?.length) {
    console.error("save settings:", error);
    return { error: "تعذر حفظ الإعدادات." };
  }
  return { saved: true };
}
