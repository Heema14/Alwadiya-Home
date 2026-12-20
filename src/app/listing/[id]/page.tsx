import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getContact, getListing, imageUrl } from "@/lib/data";
import { thumbUrl } from "@/lib/images";
import { formatArea, formatPrice } from "@/lib/format";
import {
  conditions,
  dealTypes,
  governorates,
  ownerships,
  propertyTypes,
  statuses,
} from "@/lib/labels";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Gallery } from "@/components/Gallery";
import { ContactActions } from "@/components/ContactActions";

type Props = { params: Promise<{ id: string }> };

// رقم العرض لازم يكون أرقام فقط (لحد 9 خانات) وإلا بنعرض صفحة غير موجودة
function parseId(id: string) {
  return /^\d{1,9}$/.test(id) ? Number(id) : null;
}

// عنوان ووصف وصورة المعاينة لما تنشارك الصفحة بالواتس أو الفيس
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const id = parseId((await params).id);
  if (id === null) return { title: "العرض غير موجود | الوادية هوم" };

  const { listing } = await getListing(id);
  if (!listing) return { title: "العرض غير موجود | الوادية هوم" };

  const description = [
    dealTypes[listing.deal_type],
    propertyTypes[listing.property_type],
    governorates[listing.governorate],
    formatArea(listing.area_m2),
    formatPrice(listing.price, listing.price_period),
  ].join(" - ");

  const first = listing.listing_images[0];
  return {
    title: `${listing.title} | الوادية هوم`,
    description,
    openGraph: {
      title: listing.title,
      description,
      locale: "ar_PS",
      images: first ? [imageUrl(first.path)] : undefined,
    },
  };
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white p-4">
      <dt className="text-xs text-ink/50">{label}</dt>
      <dd className="mt-1 font-bold">{value}</dd>
    </div>
  );
}

async function ListingContent({ params }: Props) {
  const id = parseId((await params).id);
  if (id === null) notFound();

  const [{ listing, failed }, contact] = await Promise.all([
    getListing(id),
    getContact(),
  ]);

  if (failed) {
    return (
      <>
        <Header contact={contact} />
        <p className="px-4 py-24 text-center text-red-700">
          تعذر تحميل العرض، حاول مرة ثانية.
        </p>
        <Footer contact={contact} />
      </>
    );
  }
  if (!listing) notFound();

  const urls = listing.listing_images.map((img) => imageUrl(img.path));
  const location = [governorates[listing.governorate], listing.neighborhood]
    .filter(Boolean)
    .join("، ");
  const areaText =
    listing.area_m2 >= 1000
      ? `${formatArea(listing.area_m2)} (${listing.area_m2.toLocaleString("en-US")} م²)`
      : formatArea(listing.area_m2);

  const facts: { label: string; value: string }[] = [
    {
      label: "نوع العقار",
      value: propertyTypes[listing.property_type] ?? "عقار",
    },
    { label: "المساحة", value: areaText },
    { label: "المنطقة", value: location },
  ];
  if (listing.bedrooms !== null)
    facts.push({ label: "غرف النوم", value: String(listing.bedrooms) });
  if (listing.bathrooms !== null)
    facts.push({ label: "الحمامات", value: String(listing.bathrooms) });
  if (listing.condition)
    facts.push({ label: "الحالة", value: conditions[listing.condition] });
  if (listing.ownership) {
    const note = listing.ownership_note ? ` (${listing.ownership_note})` : "";
    facts.push({
      label: "الملكية",
      value: `${ownerships[listing.ownership]}${note}`,
    });
  }
  facts.push({ label: "رقم العرض", value: String(listing.id) });

  return (
    <>
      <Header contact={contact} />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-8 lg:pb-16">
        <Link href="/#listings" className="text-sm text-ink/60 hover:text-gold">
          ← كل العروض
        </Link>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">
            {dealTypes[listing.deal_type]}
          </span>
          {listing.status !== "available" && (
            <span className="rounded-full bg-red-700 px-3 py-1 text-xs font-bold text-white">
              {statuses[listing.status]}
            </span>
          )}
        </div>
        <h1 className="mt-3 text-3xl font-bold md:text-4xl">{listing.title}</h1>
        <p className="mt-2 text-ink/60">{location}</p>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <Gallery
              urls={urls}
              thumbs={listing.listing_images.map((img) => thumbUrl(img.path))}
              title={listing.title}
            />

            <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {facts.map((f) => (
                <Fact key={f.label} label={f.label} value={f.value} />
              ))}
            </dl>

            {listing.description && (
              <section className="mt-8">
                <h2 className="text-xl font-bold">الوصف</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-ink/80">
                  {listing.description}
                </p>
              </section>
            )}
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-24 rounded-2xl border border-line bg-white p-6 shadow-sm">
              <p className="text-sm text-ink/50">السعر</p>
              <p className="mt-1 text-3xl font-bold text-gold">
                {formatPrice(listing.price, listing.price_period)}
              </p>
              <div className="mt-6">
                <ContactActions
                  contact={contact}
                  id={listing.id}
                  title={listing.title}
                />
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* شريط ثابت بأسفل الشاشة على الموبايل: السعر وزر الواتس دايماً ظاهرين */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-white px-4 py-3 lg:hidden">
        <p className="text-lg font-bold text-gold">
          {formatPrice(listing.price, listing.price_period)}
        </p>
        <ContactActions
          contact={contact}
          id={listing.id}
          title={listing.title}
          compact
        />
      </div>

      <Footer contact={contact} />
    </>
  );
}

export default function ListingPage({ params }: Props) {
  return (
    <Suspense
      fallback={<p className="px-4 py-24 text-center">جاري التحميل...</p>}
    >
      <ListingContent params={params} />
    </Suspense>
  );
}
