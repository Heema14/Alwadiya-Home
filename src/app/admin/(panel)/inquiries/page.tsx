import { createClient } from "@/lib/supabase/server";
import { toWhatsappDigits } from "@/lib/contact";
import { Icon } from "@/components/admin/icons";
import Link from "next/link";
import { DeleteInquiryButton } from "@/components/admin/DeleteInquiryButton";
import { InquiryStatus } from "@/components/admin/InquiryStatus";
import { inquiryStatuses } from "@/lib/labels";

const dateFormat = new Intl.DateTimeFormat("ar", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  numberingSystem: "latn",
  timeZone: "Asia/Gaza",
});

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminInquiriesPage({ searchParams }: Props) {
  const raw = (await searchParams).status;
  const filter = typeof raw === "string" && raw in inquiryStatuses ? raw : "";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("inquiries")
    .select("id, name, phone, note, status, created_at, listing_id, listings(title)")
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) console.error("load inquiries:", error);
  const all = data ?? [];
  const countOf = (status: string) => all.filter((i) => i.status === status).length;
  const inquiries = filter ? all.filter((i) => i.status === filter) : all;
  const tabs = [
    { key: "", label: "الكل", count: all.length },
    ...Object.entries(inquiryStatuses).map(([key, label]) => ({ key, label, count: countOf(key) })),
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="relative overflow-hidden rounded-3xl bg-ink p-6 text-white shadow-xl shadow-ink/10 sm:p-8">
        <div className="pointer-events-none absolute -inset-e-8 -top-12 h-48 w-48 rounded-full bg-gold/10 blur-2xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div>
            <p className="text-sm font-medium text-gold-light">صندوق التواصل</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">استفسارات العملاء</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">تابع رسائل المهتمين بالعقارات وتواصل معهم مباشرة.</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/15 text-gold-light">
              <Icon name="message" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold">{countOf("new")}</p>
              <p className="text-xs text-white/55">استفسار جديد من أصل {all.length}</p>
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="تصفية الاستفسارات" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key ? `/admin/inquiries?status=${tab.key}` : "/admin/inquiries"}
            aria-current={filter === tab.key ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-bold transition ${
              filter === tab.key ? "bg-ink text-gold-light" : "bg-white text-ink/60 ring-1 ring-line hover:text-ink"
            }`}
          >
            {tab.label} <span className="opacity-60">({tab.count})</span>
          </Link>
        ))}
      </nav>

      {error && (
        <div role="alert" className="mt-5 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          تعذر تحميل الاستفسارات. تأكد من صلاحيات جدول inquiries ثم حاول مرة ثانية.
        </div>
      )}

      {!error && inquiries.length === 0 && (
        <section className="mt-6 rounded-3xl border border-line bg-white px-6 py-16 text-center shadow-sm">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gold/10 text-gold">
            <Icon name="message" className="h-7 w-7" />
          </span>
          <h2 className="mt-5 text-lg font-bold">{filter ? "ما في استفسارات بهالحالة" : "ما في استفسارات حالياً"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/55">
            الاستفسارات التي يحفظها نموذج الموقع ستظهر هنا لتتمكن من مراجعتها والتواصل مع أصحابها.
          </p>
        </section>
      )}

      {!error && inquiries.length > 0 && (
        <ul className="mt-5 space-y-4">
          {inquiries.map((inquiry) => {
            const related = inquiry.listings as { title: string } | { title: string }[] | null;
            const listingTitle = Array.isArray(related) ? related[0]?.title : related?.title;
            const message = `السلام عليكم ${inquiry.name}، معك فريق الوادية هوم بخصوص استفسارك${listingTitle ? ` عن ${listingTitle}` : ""}.`;
            const waNumber = toWhatsappDigits(inquiry.phone);
            const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent(message)}`;

            return (
              <li key={inquiry.id} className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line/70 bg-linear-to-l from-cream to-white px-5 py-4 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold">
                      <Icon name="user" className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-bold">{inquiry.name}</h2>
                      <p className="mt-0.5 text-xs text-ink/50">استفسار #{inquiry.id}</p>
                    </div>
                  </div>
                  <time dateTime={inquiry.created_at} className="text-xs text-ink/50">
                    {dateFormat.format(new Date(inquiry.created_at))}
                  </time>
                </div>

                <div className="grid gap-5 px-5 py-5 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-ink/45">رقم التواصل</p>
                      <a href={`tel:${inquiry.phone.replace(/[^\d+]/g, "")}`} dir="ltr" className="mt-1 inline-block font-bold text-ink hover:text-gold">{inquiry.phone}</a>
                    </div>
                    {listingTitle && (
                      <div>
                        <p className="text-xs font-medium text-ink/45">العقار محل الاهتمام</p>
                        <p className="mt-1 font-medium">{listingTitle}</p>
                      </div>
                    )}
                    {inquiry.note && (
                      <div className="rounded-2xl bg-cream px-4 py-3">
                        <p className="text-xs font-medium text-ink/45">رسالة العميل</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink/75">{inquiry.note}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 md:justify-end">
                    <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700">
                      واتساب العميل
                      <span aria-hidden="true">↗</span>
                    </a>
                    <a href={`tel:${inquiry.phone.replace(/[^\d+]/g, "")}`} aria-label="اتصال بالعميل" title="اتصال" className="rounded-full border border-ink/10 p-2.5 text-ink/60 transition hover:border-gold hover:text-gold">
                      <Icon name="external" className="h-4 w-4 rotate-180" />
                    </a>
                    <DeleteInquiryButton id={inquiry.id} />
                  </div>
                </div>

                <div className="border-t border-line/70 bg-cream/50 px-5 py-3 sm:px-6">
                  <InquiryStatus id={inquiry.id} status={inquiry.status} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
