"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { archiveListing } from "@/app/admin/listing-actions";
import { Icon } from "./icons";

export function ArchiveButton({ id, title }: { id: number; title: string }) {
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

  function confirmArchive() {
    const formData = new FormData();
    formData.set("id", String(id));
    startTransition(async () => {
      await archiveListing(formData);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={`أرشفة العرض ${title}`}
        title="أرشفة العرض"
        className="rounded-xl p-2 text-ink/40 transition hover:bg-amber-50 hover:text-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
      >
        <Icon name="archive" className="h-5 w-5" />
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
            aria-labelledby={`archive-title-${id}`}
            aria-describedby={`archive-description-${id}`}
            className="w-full max-w-md overflow-hidden rounded-3xl border border-amber-100 bg-white shadow-2xl"
          >
            <div className="p-6 sm:p-7">
              <div className="flex items-start gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-amber-50 text-amber-700">
                  <Icon name="archive" className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`archive-title-${id}`} className="text-lg font-bold text-ink">أرشفة العرض</h2>
                  <p id={`archive-description-${id}`} className="mt-2 text-sm leading-6 text-ink/65">
                    «<span className="font-bold text-ink">{title}</span>» رح يختفي من الموقع، وبيضل محفوظ مع صوره بالأرشيف. بتقدر ترجعه بأي وقت.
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
                onClick={confirmArchive}
                className="rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-gold-light transition hover:bg-charcoal disabled:cursor-wait disabled:opacity-70"
              >
                {isPending ? "جارٍ الأرشفة…" : "نعم، أرشف العرض"}
              </button>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
