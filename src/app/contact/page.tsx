import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { TrackedWhatsAppLink } from "@/components/TrackedWhatsAppLink";
import { getContact } from "@/lib/data";
import { OFFICES, displayWhatsapp, whatsappLink } from "@/lib/contact";

export const metadata: Metadata = {
  title: "تواصل معنا | الوادية هوم",
  description: "تواصل مع فريق الوادية هوم للاستفسار عن العقارات والأراضي للبيع والإيجار في قطاع غزة.",
  alternates: { canonical: "/contact" },
};

async function ContactContent() {
  const contact = await getContact();

  return (
    <>
      <Header contact={contact} />
      <main className="min-h-[65vh] bg-cream">
        <section className="relative overflow-hidden bg-ink text-white">
          <div aria-hidden="true" className="absolute -start-24 -top-32 h-80 w-80 rounded-full border border-gold/15" />
          <div aria-hidden="true" className="absolute -start-12 -top-20 h-56 w-56 rounded-full border border-gold/15" />
          <div className="relative mx-auto max-w-6xl px-4 py-16 text-center sm:py-20 md:py-24">
            <p className="text-sm font-bold tracking-wide text-gold-light">نحن هنا لمساعدتك</p>
            <h1 className="mx-auto mt-3 max-w-3xl text-3xl font-bold leading-tight sm:text-4xl md:text-5xl">
              تواصل معنا، وخطوتك العقارية تبدأ من هنا
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              سواء كنت تبحث عن عقار مناسب أو ترغب بعرض عقارك، يسعد فريق الوادية هوم بالتواصل معك ومساعدتك.
            </p>
            <TrackedWhatsAppLink
              source="header"
              href={whatsappLink(contact.whatsapp, "السلام عليكم، أرغب بالتواصل مع الوادية هوم والاستفسار عن خدماتكم.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex items-center justify-center gap-2 rounded-full bg-gold px-7 py-3.5 font-bold text-ink transition hover:bg-gold-light"
            >
              ابدأ محادثة واتساب <span aria-hidden="true">↗</span>
            </TrackedWhatsAppLink>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-12 sm:py-16" aria-labelledby="contact-options-title">
          <div className="text-center">
            <p className="text-sm font-bold text-gold">يسعدنا سماعك</p>
            <h2 id="contact-options-title" className="mt-2 text-2xl font-bold text-ink sm:text-3xl">اختر طريقة التواصل المناسبة</h2>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <article className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/15 text-2xl" aria-hidden="true">☎</span>
              <h3 className="mt-5 text-xl font-bold">اتصال هاتفي</h3>
              <p className="mt-2 text-sm leading-6 text-ink/60">اتصل بنا مباشرة للاستفسارات والمواعيد.</p>
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="mt-5 inline-block font-bold text-ink transition hover:text-gold" dir="ltr">
                {contact.phone}
              </a>
            </article>

            <article className="rounded-3xl border border-line bg-white p-6 shadow-sm sm:p-8">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-gold/15 text-2xl" aria-hidden="true">◉</span>
              <h3 className="mt-5 text-xl font-bold">واتساب</h3>
              <p className="mt-2 text-sm leading-6 text-ink/60">أرسل استفسارك وسننتقل بك إلى واتساب لإكمال المحادثة.</p>
              <TrackedWhatsAppLink
                source="header"
                href={whatsappLink(contact.whatsapp, "السلام عليكم، أرغب بالاستفسار عن خدمات الوادية هوم.")}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-block font-bold text-ink transition hover:text-gold"
              >
                {displayWhatsapp(contact.whatsapp)} <span aria-hidden="true">↗</span>
              </TrackedWhatsAppLink>
            </article>
          </div>
        </section>

        <section className="border-t border-line bg-white" aria-labelledby="offices-title">
          <div className="mx-auto max-w-6xl px-4 py-12 sm:py-16">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-gold">زورنا</p>
                <h2 id="offices-title" className="mt-2 text-2xl font-bold text-ink sm:text-3xl">مكاتبنا</h2>
              </div>
              <Link href="/listings" className="text-sm font-bold text-ink transition hover:text-gold">تصفح العقارات ←</Link>
            </div>
            <div className="mt-7 grid gap-4 md:grid-cols-2">
              {OFFICES.map((office) => (
                <article key={office.name} className="rounded-3xl border border-line bg-cream p-6 sm:p-7">
                  <div className="flex items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-ink text-lg text-gold-light" aria-hidden="true">⌖</span>
                    <div>
                      <h3 className="text-lg font-bold">{office.name}</h3>
                      <p className="mt-2 text-sm leading-7 text-ink/65">{office.address}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer contact={contact} />
    </>
  );
}

export default function ContactPage() {
  return (
    <Suspense fallback={<main className="grid min-h-[65vh] place-items-center bg-cream px-4 text-sm text-ink/60">جارٍ تحميل بيانات التواصل…</main>}>
      <ContactContent />
    </Suspense>
  );
}
