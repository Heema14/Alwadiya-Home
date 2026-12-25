import type { Metadata } from "next";
import { Suspense } from "react";
import { JsonLd } from "@/components/JsonLd";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { FaqList } from "@/components/FaqList";
import { Header } from "@/components/Header";
import { getContact, getFaqs } from "@/lib/data";

export const metadata: Metadata = {
  title: "الأسئلة الشائعة | الوادية هوم",
  description: "إجابات عن الاستفسار عن العقارات وعرضها والتواصل مع الوادية هوم.",
  alternates: { canonical: "/faq" },
};

async function FaqContent() {
  const [contact, { items, failed }] = await Promise.all([getContact(), getFaqs()]);

  return (
    <>
      {items.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          }}
        />
      )}
      <Header contact={contact} />
      <main className="min-h-[65vh] bg-cream">
        <section className="bg-ink text-white">
          <div className="mx-auto max-w-4xl px-4 py-14 text-center sm:py-18">
            <p className="text-sm font-bold text-gold-light">معلومات تساعدك</p>
            <h1 className="mt-3 text-3xl font-bold sm:text-4xl">الأسئلة الشائعة</h1>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
              جمعنا لك إجابات لأكثر الأسئلة شيوعاً حول العقارات والتواصل مع فريقنا.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-3xl px-4 py-10 sm:py-14" aria-label="قائمة الأسئلة الشائعة">
          {failed ? (
            <p role="alert" className="rounded-2xl border border-red-200 bg-white p-6 text-center text-sm text-red-700">تعذر تحميل الأسئلة حالياً. حاول مرة أخرى لاحقاً.</p>
          ) : items.length ? (
            <FaqList items={items} />
          ) : (
            <p className="rounded-2xl border border-line bg-white p-6 text-center text-sm text-ink/60">ستضاف الأسئلة الشائعة قريباً.</p>
          )}
          <div className="mt-8 rounded-3xl border border-gold/25 bg-white p-6 text-center sm:p-8">
            <h2 className="text-xl font-bold">ما لقيت إجابة سؤالك؟</h2>
            <p className="mt-2 text-sm text-ink/60">فريقنا جاهز لمساعدتك والإجابة عن استفسارك.</p>
            <Link href="/contact" className="mt-5 inline-flex rounded-full bg-ink px-6 py-3 text-sm font-bold text-gold-light transition hover:bg-charcoal">تواصل معنا</Link>
          </div>
        </section>
      </main>
      <Footer contact={contact} />
    </>
  );
}

export default function FaqPage() {
  return (
    <Suspense fallback={<main className="grid min-h-[65vh] place-items-center bg-cream px-4 text-sm text-ink/60">جارٍ تحميل الأسئلة الشائعة…</main>}>
      <FaqContent />
    </Suspense>
  );
}
