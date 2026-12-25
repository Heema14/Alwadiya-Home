export type WhatsAppClickSource = "listing" | "hero" | "header" | "footer" | "floating";

// تسجيل فتح واتساب من الموقع (مش تأكيد إرسال رسالة).
// keepalive: الطلب بيكمل حتى لو الصفحة تنقلت، فما بنحتاج ننتظره قبل فتح الرابط.
export function trackWhatsAppClick(source: WhatsAppClickSource, listingId?: number) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return;

  fetch(`${url}/rest/v1/whatsapp_clicks`, {
    method: "POST",
    keepalive: true,
    headers: { apikey: key, "content-type": "application/json", prefer: "return=minimal" },
    body: JSON.stringify({ source, listing_id: listingId ?? null }),
  }).catch(() => {}); // التتبع ما لازم يعطل الزبون أبداً
}
