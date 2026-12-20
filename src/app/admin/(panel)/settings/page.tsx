import { createClient } from "@/lib/supabase/server";
import { DEFAULT_CONTACT } from "@/lib/contact";
import { SettingsForm } from "@/components/admin/SettingsForm";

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
    </div>
  );
}
