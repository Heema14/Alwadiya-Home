import { createClient } from "@/lib/supabase/server";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { SettingsForm } from "@/components/admin/SettingsForm";
import { ChangePasswordForm } from "@/components/admin/ChangePasswordForm";

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("settings").select("whatsapp_number, phone_number").eq("id", 1).single();

  return (
    <div className="mx-auto max-w-xl">
      <h1 className="text-2xl font-bold lg:text-3xl">الإعدادات</h1>
      <p className="mt-1 mb-8 text-ink/60">أرقام التواصل اللي بتظهر بالموقع</p>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5">
        <SettingsForm
          whatsapp={data?.whatsapp_number || DEFAULT_CONTACT.whatsapp}
          phone={data?.phone_number || DEFAULT_CONTACT.phone}
        />
      </div>

      <section className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-sm" aria-labelledby="change-password-title">
        <div className="mb-6">
          <h2 id="change-password-title" className="text-xl font-bold">تغيير كلمة مرور الأدمن</h2>
          <p className="mt-2 text-sm leading-6 text-ink/60">نطلب كلمة المرور الحالية قبل اعتماد أي تغيير، وننهي الجلسات الأخرى بعد نجاحه.</p>
        </div>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
