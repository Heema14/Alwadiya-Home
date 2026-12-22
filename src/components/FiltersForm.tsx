import Link from "next/link";
import type { Filters } from "@/lib/filters";
import { dealTypes, governorates, propertyTypes } from "@/lib/labels";

const field = "mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm";

function Select({ name, label, options, value }: {
  name: string;
  label: string;
  options: Record<string, string>;
  value?: string;
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <select name={name} defaultValue={value ?? ""} className={field}>
        <option value="">الكل</option>
        {Object.entries(options).map(([key, text]) => (
          <option key={key} value={key}>{text}</option>
        ))}
      </select>
    </label>
  );
}

// فورم GET عادي: الفلاتر بتنكتب بالرابط (?deal=sale&gov=gaza) فبتنشارك وبتشتغل بدون JavaScript
export function FiltersForm({ filters }: { filters: Filters }) {
  return (
    <form method="get" action="/listings" className="rounded-2xl border border-line bg-white p-5">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select name="deal" label="نوع الصفقة" options={dealTypes} value={filters.deal} />
        <Select name="type" label="نوع العقار" options={propertyTypes} value={filters.type} />
        <Select name="gov" label="المنطقة" options={governorates} value={filters.gov} />

        <label className="block text-sm font-medium">
          غرف النوم (على الأقل)
          <select name="beds" defaultValue={filters.beds?.toString() ?? ""} className={field}>
            <option value="">أي عدد</option>
            {[1, 2, 3, 4, 5].map((n) => (
              <option key={n} value={n}>{n}+</option>
            ))}
          </select>
        </label>

        <label className="block text-sm font-medium">
          السعر من (دينار)
          <input name="min" inputMode="numeric" defaultValue={filters.min ?? ""} placeholder="0" className={field} />
        </label>
        <label className="block text-sm font-medium">
          السعر إلى (دينار)
          <input name="max" inputMode="numeric" defaultValue={filters.max ?? ""} placeholder="بدون حد" className={field} />
        </label>

        <div className="flex items-end gap-3 sm:col-span-2">
          <button type="submit" className="flex-1 rounded-full bg-ink py-2.5 text-sm font-bold text-gold-light cursor-pointer hover:bg-charcoal">
            بحث
          </button>
          <Link href="/listings" className="rounded-full border border-ink/20 px-6 py-2.5 text-sm font-bold hover:bg-ink/5">
            مسح
          </Link>
        </div>
      </div>
    </form>
  );
}
