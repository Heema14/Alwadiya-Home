import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { formatArea, formatPrice } from "@/lib/format";
import { thumbUrl } from "@/lib/images";
import { dealTypes, governorates, propertyTypes, statuses } from "@/lib/labels";
import { unarchiveListing } from "@/app/admin/listing-actions";
import { Icon } from "@/components/admin/icons";
import { DeleteButton } from "@/components/admin/DeleteButton";

const dateFormat = new Intl.DateTimeFormat("ar", {
  day: "numeric",
  month: "long",
  year: "numeric",
  numberingSystem: "latn",
  timeZone: "Asia/Gaza",
});

export default async function ArchivePage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("listings")
    .select(
      "id, title, deal_type, property_type, price, price_period, area_m2, governorate, status, archived_at, listing_images(path, sort_order)",
    )
    .not("archived_at", "is", null)
    .order("archived_at", { ascending: false })
    .limit(200);

  if (error) console.error(error);
  const listings = data ?? [];

  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/admin/listings" className="text-sm text-ink/60 hover:text-gold">
        ← كل العروض
      </Link>
      <h1 className="mt-3 text-2xl font-bold lg:text-3xl">الأرشيف</h1>
      <p className="mt-1 text-ink/60">
        عروض مخفية عن الموقع. فك الأرشفة بيرجعها للعرض، والحذف من هون نهائي (مع صورها).
      </p>

      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">تعذر تحميل الأرشيف. تأكد من تشغيل migration-008.</p>}

      {!error && listings.length === 0 && (
        <div className="mt-6 rounded-2xl bg-white px-6 py-16 text-center shadow-sm ring-1 ring-black/5">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-gold/10 text-gold">
            <Icon name="archive" className="h-7 w-7" />
          </span>
          <p className="mt-4 text-ink/60">الأرشيف فاضي. العروض اللي بتأرشفها بتظهر هون.</p>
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
                  <img src={thumbUrl(cover.path)} alt="" className="h-full w-full object-cover opacity-80 grayscale" />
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
                  {formatArea(l.area_m2)} · {statuses[l.status]}
                </p>
                <p className="mt-0.5 text-sm text-ink/50">
                  {formatPrice(l.price, l.price_period)} · أُرشف {dateFormat.format(new Date(l.archived_at))}
                </p>
              </div>

              <div className="flex items-center gap-1">
                <form action={unarchiveListing}>
                  <input type="hidden" name="id" value={l.id} />
                  <button
                    type="submit"
                    className="rounded-full border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    فك الأرشفة
                  </button>
                </form>
                <DeleteButton id={l.id} title={l.title} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
