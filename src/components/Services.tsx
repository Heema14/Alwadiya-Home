// نصوص الوصف مبدئية من عندي، عدّلها حسب شغل الشركة الفعلي
const services = [
  { title: "استثمار", text: "فرص استثمارية بالعقارات والأراضي." },
  { title: "تسويق عقاري", text: "عرض وتسويق عقارك وأرضك للبيع أو الإيجار." },
  { title: "مقاولات", text: "تنفيذ أعمال البناء والتشطيب." },
  { title: "استشارات هندسية", text: "استشارات هندسية متعلقة بالعقار." },
];

export function Services() {
  return (
    <section id="services" className="bg-ink py-16 text-white">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-3xl font-bold text-gold-light">خدماتنا</h2>
        <p className="mt-2 text-white/60">
          وغيرها من الخدمات المتعلقة بالعقار.
        </p>

        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <li
              key={s.title}
              className="rounded-2xl border border-gold/25 bg-charcoal hover:border-gold transition-all p-6"
            >
              <span className="text-sm font-bold text-gold">0{i + 1}</span>
              <h3 className="mt-3 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/65">
                {s.text}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
