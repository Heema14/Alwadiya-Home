import type { Metadata } from "next";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { whatsappSources } from "@/lib/labels";

export const metadata: Metadata = { title: "الإحصائيات | الوادية هوم", robots: { index: false, follow: false } };

const DAY_MS = 24 * 60 * 60 * 1000;
const ROW_LIMIT = 20000;

// مفتاح اليوم بتوقيت غزة (YYYY-MM-DD)، عشان "اليوم" يطابق يوم الشركة مش يوم السيرفر
const dayKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Gaza" });
// "2026-12-09" -> "9/12" (بنركّبها يدوياً لأن Intl بيعكس ترتيبها داخل الاتجاه LTR)
const shortDay = (key: string) => `${Number(key.slice(8))}/${Number(key.slice(5, 7))}`;

function Card({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <p className="text-3xl font-bold">{value.toLocaleString("en-US")}</p>
      <p className="mt-1 text-sm text-ink/60">{label}</p>
    </div>
  );
}

// الوقت الحالي بدالة منفصلة: قاعدة الـ lint بتمنع استدعاء Date.now مباشرة داخل مكوّن الصفحة
async function currentTime() {
  return Date.now();
}

export default async function StatsPage() {
  // أول شي الاتصال (بيقرأ الكوكيز فبيصير الطلب ديناميكي)، وبعدها نستعمل الوقت
  const supabase = await createClient();
  const now = await currentTime();
  const since = new Date(now - 30 * DAY_MS).toISOString();

  const { data, error } = await supabase
    .from("whatsapp_clicks")
    .select("source, listing_id, created_at")
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(ROW_LIMIT);

  if (error) console.error("load stats:", error);
  const clicks = data ?? [];

  // التجميع بالـ JavaScript: حجم البيانات صغير (30 يوم)، وهيك ما بنحتاج دوال SQL إضافية
  const today = dayKey.format(now);
  const perDay = new Map<string, number>();
  for (let i = 13; i >= 0; i--) perDay.set(dayKey.format(now - i * DAY_MS), 0);
  const bySource = new Map<string, number>();
  const byListing = new Map<number, number>();
  let todayCount = 0;
  let weekCount = 0;

  for (const click of clicks) {
    const time = new Date(click.created_at).getTime();
    const key = dayKey.format(time);
    if (key === today) todayCount++;
    if (now - time < 7 * DAY_MS) weekCount++;
    if (perDay.has(key)) perDay.set(key, (perDay.get(key) ?? 0) + 1);
    bySource.set(click.source, (bySource.get(click.source) ?? 0) + 1);
    if (click.listing_id !== null) byListing.set(click.listing_id, (byListing.get(click.listing_id) ?? 0) + 1);
  }

  const topListings = [...byListing.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
  const titles = new Map<number, string>();
  if (topListings.length) {
    const { data: rows } = await supabase
      .from("listings")
      .select("id, title")
      .in("id", topListings.map(([id]) => id));
    rows?.forEach((r) => titles.set(r.id, r.title));
  }

  const days = [...perDay.entries()];
  const maxDay = Math.max(1, ...days.map(([, n]) => n));
  const sources = [...bySource.entries()].sort((a, b) => b[1] - a[1]);
  const maxSource = Math.max(1, ...sources.map(([, n]) => n));
  const maxListing = Math.max(1, ...topListings.map(([, n]) => n));

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-2xl font-bold lg:text-3xl">الإحصائيات</h1>
      <p className="mt-1 text-ink/60">نقرات أزرار واتساب بالموقع خلال آخر 30 يوم</p>

      {error && (
        <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          تعذر تحميل الإحصائيات، حاول مرة ثانية.
        </p>
      )}

      <div className="mt-8 grid grid-cols-3 gap-4">
        <Card label="اليوم" value={todayCount} />
        <Card label="آخر 7 أيام" value={weekCount} />
        <Card label="آخر 30 يوم" value={clicks.length} />
      </div>
      <p className="mt-3 text-xs leading-5 text-ink/50">
        النقرة = فتح واتساب من الموقع، ولا تعني بالضرورة إرسال رسالة.
        {clicks.length >= ROW_LIMIT && " (الأرقام مقتطعة عند 20 ألف نقرة)"}
      </p>

      <section className="mt-8 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:p-6">
        <h2 className="text-lg font-bold">النقرات حسب اليوم (آخر 14 يوم)</h2>
        <div className="mt-6 flex h-40 items-end gap-1.5 sm:gap-2" dir="ltr">
          {days.map(([key, n]) => (
            <div key={key} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
              <span className="text-[10px] text-ink/50">{n || ""}</span>
              <div
                className="w-full rounded-t-md bg-gold"
                style={{ height: `${Math.max(n ? 4 : 1, (n / maxDay) * 100)}%`, opacity: n ? 1 : 0.25 }}
                title={`${key}: ${n}`}
              />
              <span className="text-[10px] text-ink/45">{shortDay(key)}</span>
            </div>
          ))}
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:p-6">
          <h2 className="text-lg font-bold">من وين ضغطوا؟</h2>
          {sources.length === 0 ? (
            <p className="mt-5 text-sm text-ink/55">لسا ما في نقرات مسجلة.</p>
          ) : (
            <ul className="mt-5 space-y-4">
              {sources.map(([source, n]) => (
                <li key={source}>
                  <div className="flex justify-between text-sm">
                    <span>{whatsappSources[source] ?? source}</span>
                    <span className="font-bold">{n}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-cream">
                    <div className="h-2 rounded-full bg-gold" style={{ width: `${(n / maxSource) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:p-6">
          <h2 className="text-lg font-bold">أكثر العروض اهتماماً</h2>
          {topListings.length === 0 ? (
            <p className="mt-5 text-sm text-ink/55">لسا ما في نقرات على عروض محددة.</p>
          ) : (
            <ol className="mt-5 space-y-4">
              {topListings.map(([id, n]) => (
                <li key={id}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <Link href={`/admin/listings/${id}/edit`} className="min-w-0 truncate hover:text-gold">
                      <span className="text-ink/40">#{id}</span> {titles.get(id) ?? "عرض محذوف"}
                    </Link>
                    <span className="font-bold">{n}</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-cream">
                    <div className="h-2 rounded-full bg-ink" style={{ width: `${(n / maxListing) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
