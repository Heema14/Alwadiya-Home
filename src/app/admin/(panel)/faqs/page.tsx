import { FaqEditor } from "@/components/admin/FaqEditor";
import { createClient } from "@/lib/supabase/server";

export default async function AdminFaqsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer, sort_order")
    .order("sort_order")
    .order("id");

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-bold lg:text-3xl">إدارة الأسئلة الشائعة</h1>
      <p className="mb-8 mt-1 text-ink/60">عدّل الأسئلة والأجوبة، ثم احفظ كل التغييرات من الزر أسفل الصفحة.</p>
      {error ? (
        <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">تعذر قراءة الأسئلة. تأكد من تطبيق `supabase/migration-004-faqs.sql`.</p>
      ) : (
        <FaqEditor initialItems={data ?? []} />
      )}
    </div>
  );
}
