import { HeroSlides } from "./HeroSlides";
import { whatsappLink, type Contact } from "@/lib/contact";

export function Hero({ contact }: { contact: Contact }) {
  return (
    <section id="top" className="relative flex min-h-[85vh] items-center overflow-hidden bg-ink">
      <HeroSlides />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 py-20">
        <p className="mb-4 text-sm font-medium tracking-wide text-gold-light">الوادية هوم للعقارات</p>
        <h1 className="max-w-2xl text-4xl font-bold leading-tight text-white md:text-6xl">
          عقارات وأراضي للبيع والإيجار في قطاع غزة
        </h1>
        <p className="mt-5 max-w-xl text-lg text-white/80">
          اختر العقار أو الأرض المناسبة، وتواصل معنا مباشرة عبر واتساب.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#listings" className="rounded-full bg-gold px-7 py-3 font-bold text-ink transition hover:bg-gold-light">
            تصفح العروض
          </a>
          <a
            href={whatsappLink(contact.whatsapp, "السلام عليكم، أرغب بالاستفسار عن العقارات المتاحة.")}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-gold/60 px-7 py-3 font-bold text-gold-light transition hover:bg-gold/10"
          >
            تواصل عبر واتساب
          </a>
        </div>
      </div>
    </section>
  );
}
