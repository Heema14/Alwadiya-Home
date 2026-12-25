import { googleDirectionsUrl, googleMapsUrl, osmEmbedUrl, type Coords } from "@/lib/geo";

// موقع العقار على خريطة OpenStreetMap (iframe بدون جافاسكربت إضافي من عندنا) مع روابط لخرائط جوجل
export function ListingMap({ coords, title }: { coords: Coords; title: string }) {
  return (
    <section className="mt-8" aria-labelledby="listing-map-title">
      <h2 id="listing-map-title" className="text-xl font-bold">
        الموقع على الخريطة
      </h2>
      <div className="mt-3 overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
        <iframe
          title={`موقع ${title} على الخريطة`}
          src={osmEmbedUrl(coords)}
          loading="lazy"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="strict-origin-when-cross-origin"
          className="h-72 w-full border-0 sm:h-80"
        />
        <div className="flex flex-wrap gap-2 border-t border-line p-3">
          <a
            href={googleMapsUrl(coords)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full bg-ink px-5 py-2 text-sm font-bold text-gold-light transition hover:bg-charcoal"
          >
            فتح بخرائط جوجل
          </a>
          <a
            href={googleDirectionsUrl(coords)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-ink/20 px-5 py-2 text-sm font-bold transition hover:bg-ink/5"
          >
            الاتجاهات
          </a>
        </div>
      </div>
    </section>
  );
}
