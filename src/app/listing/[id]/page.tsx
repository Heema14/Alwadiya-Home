import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getContact, getListing, getSimilarListings, imageUrl } from "@/lib/data";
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
import { ShareListing } from "@/components/ShareListing";
import { ListingCard } from "@/components/ListingCard";
import { JsonLd } from "@/components/JsonLd";
import { FavoriteButton } from "@/components/FavoriteButton";
import { ListingMap } from "@/components/ListingMap";
import { PRICE_CURRENCY, SITE_NAME, SITE_URL } from "@/lib/site";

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
    // canonical: يمنع تكرار نفس الصفحة بروابط مختلفة (مثلاً مع ?utm=...)
    alternates: { canonical: `/listing/${listing.id}` },
    openGraph: {
      url: `/listing/${listing.id}`,
      title: listing.title,
      description,
      locale: "ar_PS",
      siteName: SITE_NAME,
      type: "website",
      // العرض بدون صور: بنرجع لشعار الشركة، لأن openGraph الصفحة بيستبدل كامل openGraph الموقع
      images: first ? [imageUrl(first.path)] : ["/logo.webp"],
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

  const { items: similarListings } = await getSimilarListings(listing, 4);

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

  const structured = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    name: listing.title,
    url: `${SITE_URL}/listing/${listing.id}`,
    description: listing.description ?? `${dealTypes[listing.deal_type]} - ${propertyTypes[listing.property_type]} - ${location}`,
    image: urls.slice(0, 6),
    datePosted: listing.created_at,
    // السعر بس إذا محدد (غير "عند التواصل")
    ...(listing.price !== null && {
      offers: {
        "@type": "Offer",
        price: listing.price,
        priceCurrency: PRICE_CURRENCY,
        availability: listing.status === "available" ? "https://schema.org/InStock" : "https://schema.org/SoldOut",
      },
    }),
    // العنوان بدون تفاصيل دقيقة: المنطقة والحي فقط
    contentLocation: {
      "@type": "Place",
      name: location,
      address: { "@type": "PostalAddress", addressRegion: governorates[listing.governorate], addressCountry: "PS" },
      ...(typeof listing.latitude === "number" && typeof listing.longitude === "number" && {
        geo: { "@type": "GeoCoordinates", latitude: listing.latitude, longitude: listing.longitude },
      }),
    },
  };

  return (
    <>
      <JsonLd data={structured} />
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
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="text-ink/60">{location}</p>
          <div className="flex flex-wrap items-center gap-2">
            <FavoriteButton id={listing.id} title={listing.title} variant="pill" />
          <ShareListing
            title={listing.title}
            image={urls[0]}
            summary={`${dealTypes[listing.deal_type]} · ${propertyTypes[listing.property_type]} · ${location} · ${formatArea(listing.area_m2)} · ${formatPrice(listing.price, listing.price_period)} · رقم العرض ${listing.id}`}
          />
          </div>
        </div>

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

            {typeof listing.latitude === "number" && typeof listing.longitude === "number" && (
              <ListingMap coords={{ lat: listing.latitude, lng: listing.longitude }} title={listing.title} />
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
      {similarListings.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pb-12 pt-2 lg:pb-16" aria-labelledby="similar-listings-title">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-gold">اختيارات قريبة</p>
              <h2 id="similar-listings-title" className="mt-1 text-2xl font-bold md:text-3xl">عقارات مشابهة قد تعجبك</h2>
              <p className="mt-2 text-sm text-ink/60">عروض أخرى للبيع أو الإيجار قريبة من مواصفات هذا العقار.</p>
            </div>
            <Link href="/listings" className="text-sm font-bold text-ink transition hover:text-gold">مشاهدة كل العروض ←</Link>
          </div>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {similarListings.map((similar) => <ListingCard key={similar.id} listing={similar} whatsapp={contact.whatsapp} />)}
          </ul>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/80 bg-white/95 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(12,12,12,0.08)] backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-ink/50">السعر</p>
            <p className="truncate text-base font-bold leading-6 text-ink sm:text-lg">
              {formatPrice(listing.price, listing.price_period)}
            </p>
          </div>
        <ContactActions
          contact={contact}
          id={listing.id}
          title={listing.title}
          compact
        />
        </div>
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
