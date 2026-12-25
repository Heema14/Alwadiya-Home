import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { dealTypes, statuses } from "@/lib/labels";
import { Icon, type IconName } from "@/components/admin/icons";

const dateFormat = new Intl.DateTimeFormat("ar", {
  day: "numeric",
  month: "long",
  year: "numeric",
  numberingSystem: "latn",
  timeZone: "Asia/Gaza",
});

const statusStyle: Record<string, string> = {
  available: "bg-emerald-50 text-emerald-700",
  reserved: "bg-amber-50 text-amber-700",
  sold: "bg-stone-100 text-stone-600",
  rented: "bg-stone-100 text-stone-600",
};

function StatCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: number;
  icon: IconName;
}) {
  return (
    <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 hover:shadow-lg transition-all">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold/15 text-gold">
        <Icon name={icon} className="h-6 w-6" />
      </div>
      <p className="mt-4 text-3xl font-bold">{value}</p>
      <p className="mt-1 text-sm text-ink/60">{label}</p>
    </div>
  );
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const [
    { data, error },
    { count: newInquiriesCount, error: inquiriesError },
    { count: whatsappClickCount, error: whatsappError },
    { count: newSubmissionsCount, error: submissionsError },
  ] = await Promise.all([
    supabase
      .from("listings")
      .select("id, title, deal_type, status, created_at")
      .is("archived_at", null)
      .order("created_at", { ascending: false })
      .limit(1000),
    supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new"),
    supabase.from("whatsapp_clicks").select("id", { count: "exact", head: true }),
    supabase.from("property_submissions").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);

  if (error) console.error(error);
  if (inquiriesError) console.error("count inquiries:", inquiriesError);
  if (whatsappError) console.error("count WhatsApp clicks:", whatsappError);
  if (submissionsError) console.error("count submissions:", submissionsError);
  const listings = data ?? [];

  const count = (...s: string[]) =>
    listings.filter((l) => s.includes(l.status)).length;

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold lg:text-3xl">لوحة التحكم</h1>
          <p className="mt-1 text-ink/60">نظرة سريعة على عروض الشركة</p>
        </div>
        <Link
          href="/admin/listings/new"
          className="flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-gold-light transition hover:bg-charcoal"
        >
          <Icon name="plus" className="h-4 w-4" />
          إضافة عرض
        </Link>
      </div>

      {(error || inquiriesError || whatsappError || submissionsError) && (
        <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          تعذر تحميل بعض الإحصائيات. تأكد من تشغيل ملفات قاعدة البيانات المطلوبة.
        </p>
      )}

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="إجمالي العروض" value={listings.length} icon="list" />
        <StatCard label="متاحة" value={count("available")} icon="check" />
        <StatCard label="محجوزة" value={count("reserved")} icon="clock" />
        <StatCard
          label="مباعة أو مؤجرة"
          value={count("sold", "rented")}
          icon="tag"
        />
        <StatCard label="استفسارات جديدة" value={newInquiriesCount ?? 0} icon="message" />
        <StatCard label="طلبات عرض جديدة" value={newSubmissionsCount ?? 0} icon="tag" />
        <StatCard label="نقرات فتح واتساب" value={whatsappClickCount ?? 0} icon="external" />
      </div>
      <p className="mt-3 text-xs leading-5 text-ink/50">
        عدّاد واتساب يسجل الضغط على أزرار واتساب في الموقع، ولا يستطيع تأكيد إرسال الرسالة داخل واتساب.
      </p>

      <section className="mt-10 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 lg:p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold">آخر العروض المضافة</h2>
          <Link
            href="/admin/listings"
            className="text-sm text-gold hover:underline"
          >
            كل العروض
          </Link>
        </div>

        {listings.length === 0 ? (
          <p className="mt-6 rounded-xl bg-cream px-4 py-8 text-center text-sm text-ink/60">
            لسا ما في عروض. أول ما تضيف عرض رح يظهر هون.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-line">
            {listings.slice(0, 5).map((l) => (
              <li
                key={l.id}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3"
              >
                <span className="w-14 text-sm text-ink/40">#{l.id}</span>
                <Link
                  href={`/admin/listings/${l.id}/edit`}
                  className="min-w-0 flex-1 truncate font-medium hover:text-gold"
                >
                  {l.title}
                </Link>
                <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
                  {dealTypes[l.deal_type]}
                </span>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${statusStyle[l.status] ?? ""}`}
                >
                  {statuses[l.status]}
                </span>
                <span className="w-32 text-end text-sm text-ink/50">
                  {dateFormat.format(new Date(l.created_at))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
