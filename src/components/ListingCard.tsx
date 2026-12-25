import Image from "next/image";
import Link from "next/link";
import { formatArea, formatPrice } from "@/lib/format";
import type { ReactNode } from "react";
import { governorates, propertyTypes, statuses } from "@/lib/labels";
import { whatsappLink } from "@/lib/contact";
import type { Listing } from "@/lib/data";
import { thumbUrl } from "@/lib/images";
import { FavoriteButton } from "./FavoriteButton";
import { TrackedWhatsAppLink } from "./TrackedWhatsAppLink";

export function ListingCard({ listing, whatsapp, footer }: { listing: Listing; whatsapp: string; footer?: ReactNode }) {
  const cover = listing.listing_images[0];
  const message = `السلام عليكم، بخصوص العرض رقم ${listing.id}: ${listing.title}. أرغب بمعرفة المزيد.`;

  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm transition hover:shadow-lg">
      {/* صورة الغلاف: أول صورة للعرض، وبدونها بيطلع اللوجو */}
      <div className="relative">
      <Link href={`/listing/${listing.id}`} className="relative block">
        <div className="relative flex aspect-4/3 items-center justify-center bg-linear-to-br from-charcoal to-ink">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbUrl(cover.path)} alt={listing.title} loading="lazy" className="h-full w-full object-cover" />
          ) : (
            <Image src="/logo.webp" alt="" width={72} height={77} className="opacity-25" />
          )}
          <span className="absolute inset-e-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-bold text-ink">
            {listing.deal_type === "sale" ? "للبيع" : "للإيجار"}
          </span>
          <span className="absolute inset-s-3 top-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
            {propertyTypes[listing.property_type] ?? "عقار"}
          </span>
          {listing.status && listing.status !== "available" && (
            <span className="absolute left-1/2 top-3 -translate-x-1/2 rounded-full bg-red-700 px-3 py-1 text-xs font-bold text-white">
              {statuses[listing.status] ?? ""}
            </span>
          )}
          {listing.listing_images.length > 1 && (
            <span className="absolute bottom-3 inset-e-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white">
              {listing.listing_images.length} صور
            </span>
          )}
        </div>
      </Link>
      {/* القلب خارج الرابط: ما بنحط زر داخل رابط */}
      <FavoriteButton id={listing.id} title={listing.title} className="absolute bottom-3 inset-s-3" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-lg font-bold">
          <Link href={`/listing/${listing.id}`} className="hover:text-gold">{listing.title}</Link>
        </h3>
        <p className="mt-1 text-sm text-ink/60">
          {governorates[listing.governorate]}
          {listing.neighborhood && `، ${listing.neighborhood}`}
        </p>

        <ul className="mt-3 flex flex-wrap gap-2 text-sm text-ink/70">
          <li className="rounded-md bg-cream px-2 py-1">{formatArea(listing.area_m2)}</li>
          {listing.bedrooms !== null && <li className="rounded-md bg-cream px-2 py-1">{listing.bedrooms} غرف</li>}
          {listing.bathrooms !== null && <li className="rounded-md bg-cream px-2 py-1">{listing.bathrooms} حمام</li>}
        </ul>

        <p className="mt-4 text-xl font-bold text-gold">{formatPrice(listing.price, listing.price_period)}</p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Link
            href={`/listing/${listing.id}`}
            className="rounded-full border border-ink/20 py-2.5 text-center text-sm font-bold transition hover:bg-ink/5"
          >
            التفاصيل
          </Link>
          <TrackedWhatsAppLink
            source="listing"
            listingId={listing.id}
            href={whatsappLink(whatsapp, message)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-ink py-2.5 text-center text-sm font-bold text-gold-light transition hover:bg-charcoal"
          >
            واتساب
          </TrackedWhatsAppLink>
        </div>
        <p className="mt-2 text-center text-xs text-ink/40">رقم العرض: {listing.id}</p>
        {footer}
      </div>
    </li>
  );
}
