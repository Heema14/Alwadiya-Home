import { createClient } from "@/lib/supabase/server";
import { saveFaq, deleteFaq } from "@/app/admin/faq-actions";

const field = "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

export default async function AdminFaqsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("faqs").select("id, question, answer, sort_order").order("sort_order").order("id");
  const faqs = data ?? [];

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold lg:text-3xl">إدارة الأسئلة الشائعة</h1>
      <p className="mb-8 mt-1 text-ink/60">أضف الأسئلة والأجوبة أو عدّلها واحذف ما لم يعد مناسباً.</p>
      {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">تعذر قراءة الأسئلة. تأكد من تطبيق `supabase/migration-004-faqs.sql`.</p>}

      <div className="space-y-4">
        {faqs.map((faq) => (
          <section key={faq.id} className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 sm:p-6">
            <form action={saveFaq} className="space-y-4">
              <input type="hidden" name="id" value={faq.id} />
              <label className="block text-sm font-medium">السؤال
                <input name="question" required minLength={5} maxLength={240} defaultValue={faq.question} className={field} />
              </label>
              <label className="block text-sm font-medium">الإجابة
                <textarea name="answer" required minLength={5} maxLength={2000} rows={3} defaultValue={faq.answer} className={`${field} resize-y`} />
              </label>
              <label className="block max-w-40 text-sm font-medium">ترتيب العرض
                <input name="sort_order" type="number" min={0} step={1} defaultValue={faq.sort_order} className={field} />
              </label>
              <div className="flex flex-wrap gap-3">
                <button className="rounded-full bg-ink px-6 py-2.5 text-sm font-bold text-gold-light transition hover:bg-charcoal">حفظ التعديلات</button>
              </div>
            </form>
            <form action={deleteFaq} className="mt-3 border-t border-line pt-3">
              <input type="hidden" name="id" value={faq.id} />
              <button className="rounded-full border border-red-200 px-5 py-2 text-sm font-bold text-red-700 transition hover:bg-red-50">حذف السؤال</button>
            </form>
          </section>
        ))}
      </div>

      <section className="mt-8 rounded-2xl border-2 border-dashed border-gold/40 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-bold">إضافة سؤال جديد</h2>
        <form action={saveFaq} className="mt-4 space-y-4">
          <label className="block text-sm font-medium">السؤال
            <input name="question" required minLength={5} maxLength={240} className={field} placeholder="اكتب السؤال هنا" />
          </label>
          <label className="block text-sm font-medium">الإجابة
            <textarea name="answer" required minLength={5} maxLength={2000} rows={3} className={`${field} resize-y`} placeholder="اكتب إجابة واضحة ومختصرة" />
          </label>
          <label className="block max-w-40 text-sm font-medium">ترتيب العرض
            <input name="sort_order" type="number" min={0} step={1} defaultValue={faqs.length + 1} className={field} />
          </label>
          <button className="rounded-full bg-gold px-6 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-light">إضافة السؤال</button>
        </form>
      </section>
    </div>
  );
}
