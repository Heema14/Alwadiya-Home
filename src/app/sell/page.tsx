import type { Metadata } from "next";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { SellForm } from "@/components/SellForm";
import { getContact } from "@/lib/data";

export const metadata: Metadata = {
  title: "اعرض عقارك | الوادية هوم",
  description: "عندك عقار أو أرض للبيع أو الإيجار في قطاع غزة؟ اعبّي الطلب وفريق الوادية هوم بتواصل معك لتسويقه.",
  alternates: { canonical: "/sell" },
};

const steps = [
  { title: "اعبّي الطلب", text: "بيانات العقار الأساسية ورقم التواصل، وما بتاخد دقيقتين." },
  { title: "نتواصل معك", text: "فريقنا بيراجع الطلب ويتصل فيك لمناقشة التفاصيل." },
  { title: "نسوّق عقارك", text: "بنعرضه على الموقع وقنواتنا ونوصلك بالمهتمين." },
];

async function SellContent() {
  const contact = await getContact();

  return (
    <>
      <Header contact={contact} />
      <main className="min-h-[65vh] bg-cream">
        <section className="bg-ink text-white">
          <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:py-18">
            <p className="text-sm font-bold text-gold-light">سوّق عقارك معنا</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">اعرض عقارك للبيع أو الإيجار</h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              عندك شقة، بيت، أو أرض؟ اترك بياناتك وفريق الوادية هوم بتواصل معك ويتولى تسويقه.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-10 sm:py-14">
          <ol className="mb-8 grid gap-3 sm:grid-cols-3">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-2xl border border-line bg-white p-4">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-gold/15 text-sm font-bold text-gold">{index + 1}</span>
                <h2 className="mt-3 font-bold">{step.title}</h2>
                <p className="mt-1 text-sm leading-6 text-ink/60">{step.text}</p>
              </li>
            ))}
          </ol>
          <SellForm whatsapp={contact.whatsapp} />
        </section>
      </main>
      <Footer contact={contact} />
    </>
  );
}

export default function SellPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-cream" aria-busy="true" />}>
      <SellContent />
    </Suspense>
  );
}
