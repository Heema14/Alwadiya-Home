import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatArea, formatPrice } from "@/lib/format";
import { thumbUrl } from "@/lib/images";
import { dealTypes, governorates, propertyTypes, statuses } from "@/lib/labels";
import { Icon } from "@/components/admin/icons";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { FeaturedToggle } from "@/components/admin/FeaturedToggle";
import { ArchiveButton } from "@/components/admin/ArchiveButton";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function AdminListingsPage({ searchParams }: Props) {
  const raw = (await searchParams).status;
  const filter = typeof raw === "string" && raw in statuses ? raw : "";
  const back = filter ? `/admin/listings?status=${filter}` : "/admin/listings";

  const supabase = await createClient();
  const { count: archivedCount } = await supabase
    .from("listings")
    .select("id", { count: "exact", head: true })
    .not("archived_at", "is", null);

  let query = supabase
    .from("listings")
    .select(
      "id, title, deal_type, property_type, price, price_period, area_m2, governorate, status, is_featured, listing_images(path, sort_order)",
    )
    .is("archived_at", null)
    .order("created_at", { ascending: false })
    .limit(200);
  if (filter) query = query.eq("status", filter);

  const { data, error } = await query;
  if (error) console.error(error);
  const listings = data ?? [];

  const tabs: [string, string][] = [["", "الكل"], ...Object.entries(statuses)];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold lg:text-3xl">العروض</h1>
          <p className="mt-1 text-ink/60">إدارة العقارات والأراضي</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            href="/admin/listings/archive"
            className="flex items-center gap-2 rounded-full border border-ink/15 bg-white px-5 py-3 text-sm font-bold transition hover:bg-ink/5"
          >
            <Icon name="archive" className="h-4 w-4" />
            الأرشيف ({archivedCount ?? 0})
          </Link>
          <Link
            href="/admin/listings/new"
            className="flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-bold text-gold-light transition hover:bg-charcoal"
          >
            <Icon name="plus" className="h-4 w-4" />
            إضافة عرض
          </Link>
        </div>
      </div>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="تصفية بالحالة">
        {tabs.map(([key, label]) => (
          <Link
            key={key}
            href={key ? `/admin/listings?status=${key}` : "/admin/listings"}
            aria-current={filter === key ? "page" : undefined}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${filter === key ? "bg-ink text-gold-light" : "bg-white text-ink/70 ring-1 ring-black/5 hover:bg-gold/10"
              }`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {error && <p className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">تعذر تحميل العروض.</p>}

      {!error && listings.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
          <p className="text-ink/60">{filter ? "ما في عروض بهالحالة." : "لسا ما أضفت أي عرض."}</p>
          {!filter && (
            <Link href="/admin/listings/new" className="mt-4 inline-block font-bold text-gold underline">
              أضف أول عرض
            </Link>
          )}
        </div>
      )}

      <ul className="mt-6 space-y-3">
        {listings.map((l) => {
          const cover = [...l.listing_images].sort((a, b) => a.sort_order - b.sort_order)[0];
          return (
            <li key={l.id} className="flex flex-wrap items-center gap-4 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
              <div className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-charcoal">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumbUrl(cover.path)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <Image src="/logo.webp" alt="" fill sizes="96px" className="object-contain p-3 opacity-30" />
                )}
              </div>

              <div className="min-w-0 flex-1 basis-48">
                <Link href={`/admin/listings/${l.id}/edit`} className="block truncate font-bold hover:text-gold">
                  {l.title}
                </Link>
                <p className="mt-1 text-sm text-ink/55">
                  #{l.id} · {propertyTypes[l.property_type]} {dealTypes[l.deal_type]} · {governorates[l.governorate]} ·{" "}
                  {formatArea(l.area_m2)}
                </p>
                <p className="mt-0.5 text-sm font-bold text-gold">{formatPrice(l.price, l.price_period)}</p>
              </div>

              <div className="flex items-center gap-1">
                <StatusSelect id={l.id} status={l.status} back={back} />
                <FeaturedToggle id={l.id} featured={l.is_featured} back={back} />
                <Link href={`/listing/${l.id}`} target="_blank" aria-label="عرض بالموقع" title="عرض بالموقع" className="rounded-lg p-2 text-ink/40 transition hover:bg-ink/5 hover:text-ink">
                  <Icon name="external" className="h-5 w-5" />
                </Link>
                <Link href={`/admin/listings/${l.id}/edit`} aria-label="تعديل" title="تعديل" className="rounded-lg p-2 text-ink/40 transition hover:bg-gold/10 hover:text-gold">
                  <Icon name="edit" className="h-5 w-5" />
                </Link>
                <ArchiveButton id={l.id} title={l.title} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
