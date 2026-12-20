"use client";

import { useFormStatus } from "react-dom";
import { setListingStatus } from "@/app/admin/listing-actions";
import { statuses } from "@/lib/labels";

const color: Record<string, string> = {
  available: "border-emerald-200 bg-emerald-50 text-emerald-700",
  reserved: "border-amber-200 bg-amber-50 text-amber-700",
  sold: "border-stone-200 bg-stone-100 text-stone-600",
  rented: "border-stone-200 bg-stone-100 text-stone-600",
};

function Select({ value }: { value: string }) {
  const { pending } = useFormStatus();
  return (
    <select
      name="status"
      defaultValue={value}
      disabled={pending}
      aria-label="حالة العرض"
      // بيرسل الفورم أول ما تتغير القيمة، بدون زر حفظ
      onChange={(e) => e.currentTarget.form?.requestSubmit()}
      className={`rounded-full border px-3 py-1.5 text-xs font-bold outline-none disabled:opacity-50 ${color[value] ?? ""}`}
    >
      {Object.entries(statuses).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  );
}

export function StatusSelect({ id, status, back }: { id: number; status: string; back: string }) {
  return (
    <form action={setListingStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
      <Select value={status} />
    </form>
  );
}
