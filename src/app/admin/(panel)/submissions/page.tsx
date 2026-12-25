import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { toWhatsappDigits } from "@/lib/contact";
import { Icon } from "@/components/admin/icons";
import { DeleteInquiryButton } from "@/components/admin/DeleteInquiryButton";
import { InquiryStatus } from "@/components/admin/InquiryStatus";
import { deleteSubmission, setSubmissionStatus } from "@/app/admin/submission-actions";
import { dealTypes, governorates, inquiryStatuses, propertyTypes } from "@/lib/labels";
import { SUBMISSION_BUCKET } from "@/lib/submission-images";

const dateFormat = new Intl.DateTimeFormat("ar", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
  numberingSystem: "latn",
  timeZone: "Asia/Gaza",
});
const numberFormat = new Intl.NumberFormat("ar", { numberingSystem: "latn" });

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminSubmissionsPage({ searchParams }: Props) {
  const raw = (await searchParams).status;
  const filter = typeof raw === "string" && raw in inquiryStatuses ? raw : "";
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("property_submissions")
    .select("id, name, phone, deal_type, property_type, governorate, neighborhood, area_m2, expected_price, note, image_paths, status, created_at")
    .order("created_at", { ascending: false })
    .limit(300);

  if (error) console.error("load submissions:", error);
  const all = data ?? [];
  const countOf = (status: string) => all.filter((s) => s.status === status).length;

  // المخزن خاص: بنولّد روابط مؤقتة (ساعة) بدفعة وحدة للصور اللي بالصفحة
  const shown = filter ? all.filter((s) => s.status === filter) : all;
  const allPaths = shown.flatMap((s) => s.image_paths ?? []);
  const signed = new Map<string, string>();
  if (allPaths.length) {
    const { data: urls, error: signError } = await supabase.storage.from(SUBMISSION_BUCKET).createSignedUrls(allPaths, 3600);
    if (signError) console.error("sign submission images:", signError.message);
    for (const u of urls ?? []) if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
  }
  const submissions = shown;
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
            <p className="text-sm font-medium text-gold-light">من أصحاب العقارات</p>
            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">طلبات عرض العقارات</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/60">طلبات الزوار من صفحة «اعرض عقارك». تواصل معهم ثم أضف العقار من «إضافة عرض».</p>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gold/15 text-gold-light">
              <Icon name="tag" className="h-5 w-5" />
            </span>
            <div>
              <p className="text-2xl font-bold">{countOf("new")}</p>
              <p className="text-xs text-white/55">طلب جديد من أصل {all.length}</p>
            </div>
          </div>
        </div>
      </div>

      <nav aria-label="تصفية الطلبات" className="mt-6 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <Link
            key={tab.key}
            href={tab.key ? `/admin/submissions?status=${tab.key}` : "/admin/submissions"}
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
          تعذر تحميل الطلبات. تأكد من تشغيل migration-009-submissions.sql ثم حاول مرة ثانية.
        </div>
      )}

      {!error && submissions.length === 0 && (
        <section className="mt-6 rounded-3xl border border-line bg-white px-6 py-16 text-center shadow-sm">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gold/10 text-gold">
            <Icon name="tag" className="h-7 w-7" />
          </span>
          <h2 className="mt-5 text-lg font-bold">{filter ? "ما في طلبات بهالحالة" : "ما في طلبات حالياً"}</h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/55">
            الطلبات اللي بيرسلها الزوار من صفحة «اعرض عقارك» رح تظهر هون.
          </p>
        </section>
      )}

      {!error && submissions.length > 0 && (
        <ul className="mt-5 space-y-4">
          {submissions.map((s) => {
            const message = `السلام عليكم ${s.name}، معك فريق الوادية هوم بخصوص طلبك عرض ${propertyTypes[s.property_type] ?? "العقار"} ${dealTypes[s.deal_type] ?? ""}.`;
            const waLink = `https://wa.me/${toWhatsappDigits(s.phone)}?text=${encodeURIComponent(message)}`;
            const details = [
              { label: "العرض", value: dealTypes[s.deal_type] },
              { label: "النوع", value: propertyTypes[s.property_type] },
              { label: "المحافظة", value: governorates[s.governorate] },
              { label: "المنطقة", value: s.neighborhood },
              { label: "المساحة", value: s.area_m2 ? `${numberFormat.format(s.area_m2)} م²` : null },
              { label: "السعر المتوقع", value: s.expected_price ? `${numberFormat.format(s.expected_price)} دينار` : null },
            ].filter((d) => d.value);

            return (
              <li key={s.id} className="overflow-hidden rounded-3xl border border-line bg-white shadow-sm transition hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-line/70 bg-linear-to-l from-cream to-white px-5 py-4 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold/15 text-gold">
                      <Icon name="user" className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-bold">{s.name}</h2>
                      <p className="mt-0.5 text-xs text-ink/50">طلب #{s.id}</p>
                    </div>
                  </div>
                  <time dateTime={s.created_at} className="text-xs text-ink/50">
                    {dateFormat.format(new Date(s.created_at))}
                  </time>
                </div>

                <div className="grid gap-5 px-5 py-5 sm:px-6 md:grid-cols-[1fr_auto] md:items-end">
                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-ink/45">رقم التواصل</p>
                      <a href={`tel:${s.phone.replace(/[^\d+]/g, "")}`} dir="ltr" className="mt-1 inline-block font-bold text-ink hover:text-gold">{s.phone}</a>
                    </div>
                    <dl className="flex flex-wrap gap-2">
                      {details.map((d) => (
                        <div key={d.label} className="rounded-xl bg-cream px-3 py-2">
                          <dt className="text-[11px] text-ink/45">{d.label}</dt>
                          <dd className="text-sm font-bold">{d.value}</dd>
                        </div>
                      ))}
                    </dl>
                    {(s.image_paths?.length ?? 0) > 0 && (
                      <div>
                        <p className="text-xs font-medium text-ink/45">صور العقار ({s.image_paths.length})</p>
                        <ul className="mt-2 flex flex-wrap gap-2">
                          {s.image_paths.map((path: string, i: number) => {
                            const url = signed.get(path);
                            return (
                              <li key={path} className="h-20 w-20 overflow-hidden rounded-xl border border-line bg-cream">
                                {url ? (
                                  <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`فتح صورة ${i + 1} بحجمها الكامل`}>
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={url} alt={`صورة ${i + 1} من طلب ${s.name}`} loading="lazy" className="h-full w-full object-cover" />
                                  </a>
                                ) : (
                                  <span className="grid h-full place-items-center px-1 text-center text-[10px] text-ink/40">تعذر التحميل</span>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                    {s.note && (
                      <div className="rounded-2xl bg-cream px-4 py-3">
                        <p className="text-xs font-medium text-ink/45">تفاصيل من صاحب العقار</p>
                        <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-ink/75">{s.note}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2 md:justify-end">
                    <a href={waLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700">
                      واتساب صاحب العقار
                      <span aria-hidden="true">↗</span>
                    </a>
                    <DeleteInquiryButton id={s.id} action={deleteSubmission} noun="الطلب" />
                  </div>
                </div>

                <div className="border-t border-line/70 bg-cream/50 px-5 py-3 sm:px-6">
                  <InquiryStatus id={s.id} status={s.status} action={setSubmissionStatus} label="حالة الطلب" />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
