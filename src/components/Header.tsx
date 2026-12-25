"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { whatsappLink, type Contact } from "@/lib/contact";
import { FavoritesLink } from "./FavoritesLink";
import { TrackedWhatsAppLink } from "./TrackedWhatsAppLink";

const links = [
  { href: "/", label: "الرئيسية", icon: "⌂" },
  { href: "/listings", label: "العروض العقارية", icon: "▤" },
  { href: "/sell", label: "اعرض عقارك", icon: "＋" },
  { href: "/faq", label: "الأسئلة الشائعة", icon: "؟" },
  { href: "/#services", label: "خدماتنا", icon: "✦" },
  { href: "/contact", label: "تواصل معنا", icon: "◉" },
];

export function Header({ contact }: { contact: Contact }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-gold/20 bg-ink/95 text-white shadow-lg shadow-black/5 backdrop-blur-2xl">
      <div className="mx-auto flex h-17.5 max-w-6xl items-center justify-between px-4 sm:h-19.5">
        <Link
          href="/"
          onClick={() => setOpen(false)}
          className="flex min-w-0 items-center gap-2.5 sm:gap-3"
          aria-label="الوادية هوم، الرئيسية"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-gold/25 bg-white/5 sm:h-12 sm:w-12">
            <Image src="/logo.webp" alt="" width={36} height={38} priority />
          </span>
          <span className="truncate text-base font-bold text-gold-light sm:text-lg">
            الوادية هوم
          </span>
        </Link>

        <nav
          aria-label="التنقل الرئيسي"
          className="hidden items-center gap-8 text-sm text-white/75 md:flex"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-gold-light"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <FavoritesLink />
        <TrackedWhatsAppLink
          source="header"
          href={whatsappLink(
            contact.whatsapp,
            "السلام عليكم، أرغب بالاستفسار عن العقارات المتاحة.",
          )}
          target="_blank"
          rel="noopener noreferrer"
          className="hidden rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-ink transition hover:bg-gold-light md:inline-flex"
        >
          تواصل معنا
        </TrackedWhatsAppLink>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label={open ? "إغلاق قائمة التنقل" : "فتح قائمة التنقل"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-gold-light transition hover:border-gold/40 hover:bg-white/10 md:hidden cursor-pointer"
        >
          {open ? <CloseIcon /> : <MenuIcon />}
        </button>
        </div>
      </div>

      {open && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="إغلاق القائمة"
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-17.5 z-[-1] bg-black/45 md:hidden"
          />
          <nav
            id="mobile-navigation"
            aria-label="قائمة التنقل للهاتف"
            className="absolute inset-x-0 top-full border-t border-gold/15 bg-ink px-4 pb-5 pt-3 shadow-2xl shadow-black/30 md:hidden"
          >
            <div className="mx-auto max-w-6xl rounded-3xl border border-white/10 bg-white/[0.035] p-2">
              {links.map((link, index) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-3.5 text-sm font-medium transition hover:bg-white/[0.07] hover:text-gold-light ${index ? "mt-1" : ""}`}
                >
                  <span
                    className="grid h-9 w-9 place-items-center rounded-xl bg-gold/10 text-lg text-gold-light"
                    aria-hidden="true"
                  >
                    {link.icon}
                  </span>
                  <span>{link.label}</span>
                  <span className="ms-auto text-white/35" aria-hidden="true">
                    ←
                  </span>
                </Link>
              ))}
            </div>

            <TrackedWhatsAppLink
              source="header"
              href={whatsappLink(
                contact.whatsapp,
                "السلام عليكم، أرغب بالاستفسار عن العقارات المتاحة.",
              )}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="mx-auto mt-3 flex max-w-6xl items-center justify-center gap-2 rounded-2xl bg-gold px-4 py-3.5 text-sm font-bold text-ink transition hover:bg-gold-light"
            >
              واتساب والاستفسار عن العقارات
              <WhatsAppIcon />
            </TrackedWhatsAppLink>
            <p className="mt-3 text-center text-xs text-white/40">
              الوادية هوم · عقارات وأراضٍ في قطاع غزة
            </p>
          </nav>
        </>
      )}
    </header>
  );
}

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-6 w-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  );
}

function WhatsAppIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.2Z" />
      <path d="M8.5 8.2c.3-.6.6-.6 1-.6h.4c.2 0 .4.1.5.4l.8 1.8c.1.2.1.4-.1.6l-.6.7c-.2.2-.1.4 0 .6.5.8 1.2 1.5 2 2 .2.1.4.2.6 0l.8-.9c.2-.2.4-.2.6-.1l1.7.8c.2.1.4.3.3.6-.1.5-.4 1.1-.8 1.3-.5.3-1.1.5-1.8.3-1-.2-2.2-.8-3.5-1.9-1.1-.9-1.8-2.1-2-3.1-.2-.8 0-1.5.1-1.9Z" />
    </svg>
  );
}
