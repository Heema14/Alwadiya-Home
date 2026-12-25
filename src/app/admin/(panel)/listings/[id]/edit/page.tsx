import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ListingForm, type ListingFormInitial } from "@/components/admin/ListingForm";

export default async function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = await params;
  if (!/^\d{1,9}$/.test(rawId)) notFound();
  const id = Number(rawId);

  const supabase = await createClient();
  const { data: l } = await supabase
    .from("listings")
    .select("*, listing_images(id, path, sort_order)")
    .eq("id", id)
    .maybeSingle();
  if (!l) notFound();

  // الدونم بنعرضه بالدونم إذا المساحة مضبوطة عليه (مثلاً 1500 م² = 1.5 دونم)
  const asDunam = l.area_m2 >= 1000;
  const initial: ListingFormInitial = {
    title: l.title,
    description: l.description ?? "",
    deal_type: l.deal_type,
    property_type: l.property_type,
    price: l.price === null ? "" : String(l.price),
    price_period: l.price_period ?? "month",
    area: String(asDunam ? l.area_m2 / 1000 : l.area_m2),
    area_unit: asDunam ? "dunam" : "m2",
    governorate: l.governorate,
    neighborhood: l.neighborhood ?? "",
    bedrooms: l.bedrooms === null ? "" : String(l.bedrooms),
    bathrooms: l.bathrooms === null ? "" : String(l.bathrooms),
    condition: l.condition ?? "",
    ownership: l.ownership ?? "",
    ownership_note: l.ownership_note ?? "",
    status: l.status,
    is_featured: l.is_featured,
    latitude: typeof l.latitude === "number" ? String(l.latitude) : "",
    longitude: typeof l.longitude === "number" ? String(l.longitude) : "",
  };

  const images = [...(l.listing_images as { id: number; path: string; sort_order: number }[])]
    .sort((a, b) => a.sort_order - b.sort_order)
    .map(({ id, path }) => ({ id, path }));

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold lg:text-3xl">تعديل العرض #{id}</h1>
      <p className="mt-1 mb-8 text-ink/60">{l.title}</p>
      {l.archived_at && (
        <p className="mb-6 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          هذا العرض مؤرشف وغير ظاهر بالموقع. فك الأرشفة من{" "}
          <Link href="/admin/listings/archive" className="font-bold underline">صفحة الأرشيف</Link>.
        </p>
      )}
      <ListingForm id={id} initial={initial} existingImages={images} />
    </div>
  );
}
