"use client";

import { useState, useTransition } from "react";
import { setInquiryStatus } from "@/app/admin/inquiry-actions";
import { inquiryStatuses } from "@/lib/labels";

const active: Record<string, string> = {
  new: "bg-amber-500 text-white",
  contacted: "bg-emerald-600 text-white",
  closed: "bg-stone-600 text-white",
};

type StatusAction = (id: number, status: string) => Promise<{ error?: string; success?: boolean }>;

export function InquiryStatus({
  id,
  status,
  action = setInquiryStatus,
  label = "حالة الاستفسار",
}: {
  id: number;
  status: string;
  action?: StatusAction; // الاستفسارات وطلبات العرض لهم نفس الحالات، بس إجراء الحفظ مختلف
  label?: string;
}) {
  const [current, setCurrent] = useState(status);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function change(next: string) {
    if (next === current || isPending) return;
    const previous = current;
    setCurrent(next); // نعرض النتيجة فوراً، وإذا فشل الحفظ بنرجّع القديمة
    setError("");
    startTransition(async () => {
      const result = await action(id, next);
      if (result.error) {
        setCurrent(previous);
        setError(result.error);
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className="text-xs font-medium text-ink/45">الحالة</span>
      <div role="group" aria-label={label} className="inline-flex rounded-full border border-line bg-white p-1">
        {Object.entries(inquiryStatuses).map(([key, label]) => (
          <button
            key={key}
            type="button"
            disabled={isPending}
            aria-pressed={current === key}
            onClick={() => change(key)}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition disabled:opacity-60 ${
              current === key ? active[key] : "text-ink/55 hover:bg-ink/5"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
