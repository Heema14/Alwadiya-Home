import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { getContact, getListings, type Listing } from "@/lib/data";
import { DEFAULT_CONTACT, OFFICES, toWhatsappDigits, type Contact } from "@/lib/contact";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/JsonLd";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ListingCard } from "@/components/ListingCard";
import { SellCta } from "@/components/SellCta";
import { Services } from "@/components/Services";
import { Footer } from "@/components/Footer";
import { WhatsAppFloat } from "@/components/WhatsAppFloat";

export const metadata: Metadata = { alternates: { canonical: "/" } };

type ListingsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ok"; items: Listing[] };

// بيانات الشركة المنظمة: بتساعد جوجل يعرض الاسم والمكاتب والهاتف بنتائج البحث
function businessJsonLd(contact: Contact) {
  return {
    "@context": "https://schema.org",
    "@type": "RealEstateAgent",
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    logo: `${SITE_URL}/logo.webp`,
    telephone: `+${toWhatsappDigits(contact.phone)}`,
    areaServed: "قطاع غزة",
    address: OFFICES.map((office, i) => ({
      "@type": "PostalAddress",
      name: office.name,
      streetAddress: office.address,
      addressLocality: i === 0 ? "غزة" : "النصيرات",
      addressCountry: "PS",
    })),
  };
}

// شكل الصفحة كاملة. بنستخدمه مرتين: مع بيانات القاعدة، وكنسخة مبدئية لحد ما توصل
function SitePage({
  contact,
  listings,
}: {
  contact: Contact;
  listings: ListingsState;
}) {
  return (
    <>
      <Header contact={contact} />
      <main>
        <Hero contact={contact} />

        <section id="listings" className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-3xl font-bold">أحدث العروض</h2>
          <p className="mt-2 text-ink/60">عقارات وأراضي للبيع والإيجار</p>

          {listings.status === "loading" && (
            <p className="mt-8">جاري التحميل...</p>
          )}
          {listings.status === "error" && (
            <p className="mt-8 text-red-700">
              تعذر تحميل العروض، حاول مرة ثانية.
            </p>
          )}
          {listings.status === "ok" && listings.items.length === 0 && (
            <p className="mt-8">لا توجد عروض حالياً.</p>
          )}
          {listings.status === "ok" && listings.items.length > 0 && (
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {listings.items.map((listing) => (
                <ListingCard
                  key={listing.id}
                  listing={listing}
                  whatsapp={contact.whatsapp}
                />
              ))}
            </ul>
          )}
          {listings.status === "ok" && listings.items.length > 0 && (
            <div className="mt-10 text-center">
              <Link
                href="/listings"
                className="inline-block rounded-full bg-ink px-8 py-3 font-bold text-gold-light hover:bg-charcoal transition-all hover:scale-105"
              >
                عرض كل العروض
              </Link>
            </div>
          )}
        </section>

        <SellCta />
        <Services />
      </main>
      <Footer contact={contact} />
      <WhatsAppFloat whatsapp={contact.whatsapp} />
    </>
  );
}

async function LivePage() {
  // اقرأ من قاعدة البيانات مع كل زيارة، عشان أي تغيير يظهر فوراً
  await connection();

  const [contact, { items, failed }] = await Promise.all([
    getContact(),
    getListings({}, 6),
  ]);
  const listings: ListingsState = failed
    ? { status: "error" }
    : { status: "ok", items };

  // الـ JSON-LD هون (مش بالنسخة المبدئية) عشان ما يظهر مرتين بكود الصفحة
  return (
    <>
      <JsonLd data={businessJsonLd(contact)} />
      <SitePage contact={contact} listings={listings} />
    </>
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <SitePage contact={DEFAULT_CONTACT} listings={{ status: "loading" }} />
      }
    >
      <LivePage />
    </Suspense>
  );
}
