import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getContact, getListings } from "@/lib/data";
import { parseFilters } from "@/lib/filters";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FiltersForm } from "@/components/FiltersForm";
import { ListingCard } from "@/components/ListingCard";

export const metadata: Metadata = {
  title: "العروض | الوادية هوم",
  description: "عقارات وأراضي للبيع والإيجار في قطاع غزة",
  // كل تركيبات الفلاتر بتشير لنفس الصفحة الأساسية، فجوجل ما بيعتبرها صفحات مكررة
  alternates: { canonical: "/listings" },
};

type Props = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function Results({ searchParams }: Props) {
  const filters = parseFilters(await searchParams);
  const [{ items, failed }, contact] = await Promise.all([
    getListings(filters),
    getContact(),
  ]);

  return (
    <>
      <Header contact={contact} />
      <main className="mx-auto max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-bold">العروض</h1>
        <p className="mt-2 text-ink/60">
          عقارات وأراضي للبيع والإيجار في قطاع غزة
        </p>

        <div className="mt-6">
          <FiltersForm filters={filters} />
        </div>

        {failed && (
          <p className="mt-8 text-red-700">
            تعذر تحميل العروض، حاول مرة ثانية.
          </p>
        )}

        {!failed && (
          <p className="mt-8 text-sm text-ink/60">
            {items.length === 0 ? "ما في نتائج" : `${items.length} عرض`}
          </p>
        )}

        {!failed && items.length === 0 && (
          <p className="mt-4">
            ما لقينا عروض بهالمواصفات.{" "}
            <Link href="/listings" className="font-bold text-gold underline">
              اعرض كل العروض
            </Link>{" "}
            أو تواصل معنا وبنساعدك نلاقي المناسب.
          </p>
        )}

        {items.length > 0 && (
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                whatsapp={contact.whatsapp}
              />
            ))}
          </ul>
        )}
      </main>
      <Footer contact={contact} />
    </>
  );
}

export default function ListingsPage({ searchParams }: Props) {
  return (
    <Suspense
      fallback={<p className="px-4 py-24 text-center">جاري التحميل...</p>}
    >
      <Results searchParams={searchParams} />
    </Suspense>
  );
}
