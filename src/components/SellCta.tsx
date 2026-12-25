import Link from "next/link";

// بانر الصفحة الرئيسية: يدعو أصحاب العقارات لتعبئة طلب العرض
export function SellCta() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-16" aria-labelledby="sell-cta-title">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-10 text-white sm:px-12 sm:py-12">
        <div aria-hidden="true" className="absolute -start-16 -top-20 h-56 w-56 rounded-full border border-gold/20" />
        <div className="relative flex flex-wrap items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-sm font-bold text-gold-light">لأصحاب العقارات</p>
            <h2 id="sell-cta-title" className="mt-2 text-2xl font-bold sm:text-3xl">عندك عقار أو أرض للبيع أو الإيجار؟</h2>
            <p className="mt-3 text-sm leading-7 text-white/70">اترك بياناتك وفريقنا بتواصل معك ويتولى تسويقه.</p>
          </div>
          <Link href="/sell" className="rounded-full bg-gold px-8 py-3.5 font-bold text-ink transition hover:bg-gold-light">
            اعرض عقارك الآن
          </Link>
        </div>
      </div>
    </section>
  );
}
