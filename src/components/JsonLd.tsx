// بيانات منظمة (JSON-LD) بتساعد جوجل يفهم الصفحة. بنهرّب "<" عشان نص العنوان أو الوصف
// (اللي بيكتبه الأدمن) ما يقدر يسكّر وسم script ويحقن كود.
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />;
}
