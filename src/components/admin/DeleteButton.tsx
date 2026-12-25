"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { deleteListing } from "@/app/admin/listing-actions";
import { Icon } from "./icons";

export function DeleteButton({ id, title }: { id: number; title: string }) {
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isPending) setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    cancelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
      previousFocus?.focus();
    };
  }, [open, isPending]);

  function confirmDelete() {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(async () => {
      await deleteListing(formData);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`حذف العرض ${title} نهائياً`}
        title="حذف نهائي"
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
          <section
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={`delete-title-${id}`}
            aria-describedby={`delete-description-${id}`}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-red-100 bg-white shadow-2xl"
          >
            <div className="p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-red-50 text-red-600">
                  <Icon name="trash" className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`delete-title-${id}`} className="text-lg font-bold text-ink">تأكيد الحذف النهائي</h2>
                  <p id={`delete-description-${id}`} className="mt-2 text-sm leading-6 text-ink/65">
                    هل تريد حذف <span className="font-bold text-ink">«{title}»</span>؟ سيتم حذف صور العرض أيضاً ولا يمكن التراجع عن هذه العملية.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-line bg-[#faf9f6] p-4 sm:flex-row sm:justify-end">
              <button
                ref={cancelRef}
                type="button"
                disabled={isPending}
                onClick={() => setOpen(false)}
                className="rounded-full border border-ink/15 bg-white px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-ink/5 disabled:opacity-50"
              >
                إلغاء
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={confirmDelete}
                className="rounded-full bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-red-700 disabled:cursor-wait disabled:opacity-70"
              >
                {isPending ? "جارٍ الحذف…" : "نعم، احذف نهائياً"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
