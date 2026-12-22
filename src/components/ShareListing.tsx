"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

type Props = {
  title: string;
  image?: string;
  summary: string;
};

export function ShareListing({ title, image, summary }: Props) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [notice, setNotice] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
      previousFocus?.focus();
    };
  }, [open]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setNotice("تم نسخ رابط العقار.");
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setNotice("تعذّر النسخ تلقائياً. انسخ الرابط من شريط العنوان.");
    }
  }

  async function shareListing() {
    const shareData = { title, text: summary, url: window.location.href };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setNotice("تعذرت المشاركة من الجهاز. استخدم نسخ الرابط.");
      }
      return;
    }
    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(`${title}\n${summary}\n${window.location.href}`)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setNotice("");
          setOpen(true);
        }}
        className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white px-4 py-2 text-sm font-bold text-ink transition hover:border-gold hover:text-gold cursor-pointer"
        aria-haspopup="dialog"
      >
        <ShareIcon />
        مشاركة العقار
      </button>

      {open && (
        <div
          className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="share-listing-title"
            tabIndex={-1}
            className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-3xl bg-cream p-5 shadow-2xl outline-none sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-gold">شارك العرض</p>
                <h2 id="share-listing-title" className="mt-1 text-xl font-bold">
                  أرسل العقار لمن يهمه
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="إغلاق نافذة المشاركة"
                className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-ink/10 bg-white text-xl hover:bg-gold/10 cursor-pointer"
              >
                ×
              </button>
            </div>

            <div className="mt-5 overflow-hidden rounded-2xl border border-line bg-white">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  alt={title}
                  className="h-44 w-full object-cover"
                />
              ) : (
                <div className="flex h-36 items-center justify-center bg-linear-to-br from-charcoal to-ink">
                  <Image
                    src="/logo.webp"
                    alt=""
                    width={54}
                    height={58}
                    className="opacity-50"
                  />
                </div>
              )}
              <div className="p-4">
                <h3 className="font-bold leading-7">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-ink/65">{summary}</p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={copyLink}
                className="rounded-full bg-gold px-4 py-3 text-sm font-bold text-ink transition hover:bg-gold-light cursor-pointer"
              >
                {copied ? "تم نسخ الرابط ✓" : "نسخ الرابط"}
              </button>
              <button
                type="button"
                onClick={shareListing}
                className="rounded-full border border-ink/15 bg-white px-4 py-3 text-sm font-bold transition hover:border-gold hover:text-gold cursor-pointer"
              >
                مشاركة…
              </button>
            </div>
            <p
              className="mt-3 min-h-5 text-center text-xs text-ink/60"
              aria-live="polite"
            >
              {notice}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

function ShareIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
    >
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="m8.7 10.6 6.6-4.2M8.7 13.4l6.6 4.2" />
    </svg>
  );
}
