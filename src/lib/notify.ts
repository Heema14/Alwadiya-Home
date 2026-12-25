import { supabase } from "@/lib/supabase";
import { toWhatsappDigits } from "@/lib/contact";
import { SITE_URL } from "@/lib/site";
import { dealTypes, governorates, propertyTypes } from "@/lib/labels";

// إشعار تيليجرام فوري لما يوصل استفسار جديد.
// المفاتيح سرية: بتنحط بمتغيرات البيئة على السيرفر فقط (بدون NEXT_PUBLIC_)
//   TELEGRAM_BOT_TOKEN  توكن البوت من @BotFather
//   TELEGRAM_CHAT_ID    رقم المحادثة (شخصي أو جروب)
// إذا ما انحطوا، الإشعار بيتخطى بصمت والموقع بيشتغل عادي.

const MAX_PER_MINUTE = 10; // حماية بسيطة: لو انهال سبام ما بنغرق تيليجرام
let recent: number[] = [];

const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max)}…` : text);

// الإرسال المشترك: الحد الأقصى بالدقيقة + المهلة + عدم طباعة التوكن
async function sendTelegram(lines: string[]) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return;

  const now = Date.now();
  recent = recent.filter((t) => now - t < 60_000);
  if (recent.length >= MAX_PER_MINUTE) {
    console.warn("telegram notify skipped: rate limit");
    return;
  }
  recent.push(now);

  try {
    // بدون parse_mode: النص يطلع كما هو، فاسم الزبون ما يقدر يحقن تنسيق أو روابط مخفية
    const base = process.env.TELEGRAM_API_URL ?? "https://api.telegram.org";
    const res = await fetch(`${base}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: lines.join("\n"), disable_web_page_preview: true }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("telegram notify failed:", res.status); // بدون طباعة الرابط لأنه فيه التوكن
  } catch (error) {
    console.error("telegram notify error:", error instanceof Error ? error.name : "unknown");
  }
}

const compact = (lines: string[]) => lines.filter((line, i, all) => line !== "" || (i > 0 && all[i - 1] !== ""));

export async function notifyNewInquiry(input: {
  listingId: number;
  name: string;
  phone: string;
  note: string;
}) {
  if (!process.env.TELEGRAM_BOT_TOKEN || !process.env.TELEGRAM_CHAT_ID) return;

  // عنوان العقار من جدول العروض (قراءة عامة)
  const { data } = await supabase.from("listings").select("title").eq("id", input.listingId).maybeSingle();

  await sendTelegram(
    compact([
      `🔔 استفسار جديد من ${clip(input.name, 80)}`,
      `📞 ${input.phone}`,
      `🏠 العرض #${input.listingId}${data?.title ? `: ${clip(data.title, 120)}` : ""}`,
      input.note ? `💬 ${clip(input.note, 500)}` : "",
      "",
      `واتساب العميل: https://wa.me/${toWhatsappDigits(input.phone)}`,
      `لوحة التحكم: ${SITE_URL}/admin/inquiries`,
    ]),
  );
}

export async function notifyNewSubmission(input: {
  name: string;
  phone: string;
  dealType: string;
  propertyType: string;
  governorate: string;
  neighborhood: string;
  areaM2: number | null;
  expectedPrice: number | null;
  note: string;
  imageCount: number;
}) {
  await sendTelegram(
    compact([
      `🏡 ${clip(input.name, 80)} أرسل عقاراً جديداً للعرض${input.imageCount ? ` (${input.imageCount} صور)` : ""}`,
      `📞 ${input.phone}`,
      `📌 ${dealTypes[input.dealType]} · ${propertyTypes[input.propertyType]} · ${governorates[input.governorate]}${input.neighborhood ? ` (${clip(input.neighborhood, 80)})` : ""}`,
      input.areaM2 ? `📐 ${input.areaM2} م²` : "",
      input.expectedPrice ? `💰 ${input.expectedPrice} دينار` : "",
      input.note ? `💬 ${clip(input.note, 500)}` : "",
      "",
      `واتساب صاحب العقار: https://wa.me/${toWhatsappDigits(input.phone)}`,
      `👀 شاهده بلوحة التحكم: ${SITE_URL}/admin/submissions`,
    ]),
  );
}
