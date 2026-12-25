"use client";

import { useState, useTransition } from "react";
import { deleteInquiry } from "@/app/admin/inquiry-actions";
import { Icon } from "./icons";

type DeleteAction = (id: number) => Promise<{ error?: string; success?: boolean }>;

export function DeleteInquiryButton({
  id,
  action = deleteInquiry,
  noun = "الاستفسار",
}: {
  id: number;
  action?: DeleteAction;
  noun?: string;
}) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function remove() {
    startTransition(async () => {
      const result = await action(id);
      if (result?.error) setError(result.error);
      else setOpen(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen(true);
        }}
        aria-label={`حذف ${noun}`}
        title={`حذف ${noun}`}
        className="rounded-xl p-2 text-ink/40 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
      >
        <Icon name="trash" className="h-5 w-5" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-80 flex items-center justify-center bg-ink/55 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !isPending) setOpen(false);
          }}
        >
          <section role="alertdialog" aria-modal="true" aria-labelledby={`delete-inquiry-${id}`} className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600">
                <Icon name="trash" className="h-6 w-6" />
              </span>
              <div>
                <h2 id={`delete-inquiry-${id}`} className="font-bold">{`حذف ${noun}`}</h2>
                <p className="mt-2 text-sm leading-6 text-ink/65">{`سيتم حذف ${noun} نهائياً من لوحة الإدارة.`}</p>
              </div>
            </div>
            {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button type="button" disabled={isPending} onClick={() => setOpen(false)} className="rounded-full border border-ink/15 px-5 py-2.5 text-sm font-bold hover:bg-ink/5 disabled:opacity-50">إلغاء</button>
              <button type="button" disabled={isPending} onClick={remove} className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700 disabled:opacity-60">{isPending ? "جارٍ الحذف…" : `احذف ${noun}`}</button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
