"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveSettings, type SettingsState } from "@/app/admin/settings-actions";

const field =
  "mt-1.5 w-full rounded-xl border border-line bg-white px-4 py-3 text-left outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/30";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-full bg-ink px-8 py-3 font-bold text-gold-light transition hover:bg-charcoal disabled:opacity-60"
    >
      {pending ? "جاري الحفظ..." : "حفظ الإعدادات"}
    </button>
  );
}

export function SettingsForm({ whatsapp, phone }: { whatsapp: string; phone: string }) {
  const [state, action] = useActionState<SettingsState, FormData>(saveSettings, null);

  return (
    <form action={action} className="space-y-6">
      {state?.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}
      {state?.saved && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          تم الحفظ. الرقم الجديد بيظهر بالموقع فوراً.
        </p>
      )}

      <label className="block text-sm font-medium">
        رقم الواتساب (للتواصل مع الزبائن)
        <input name="whatsapp" dir="ltr" defaultValue={whatsapp} required className={field} placeholder="+970 566 455 515" />
        <span className="mt-1.5 block text-xs font-normal text-ink/50">
          كل أزرار الواتس بالموقع بتفتح على هالرقم. اكتبه بأي شكل وبنحوله للصيغة الدولية.
        </span>
      </label>

      <label className="block text-sm font-medium">
        رقم الاتصال (بدون واتساب)
        <input name="phone" dir="ltr" defaultValue={phone} required className={field} placeholder="0599 455 515" />
        <span className="mt-1.5 block text-xs font-normal text-ink/50">بيظهر بالفوتر وبصفحة العرض كزر اتصال.</span>
      </label>

      <Submit />
    </form>
  );
}
