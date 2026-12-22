"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { whatsappLink, type Contact } from "@/lib/contact";
import { TrackedWhatsAppLink } from "./TrackedWhatsAppLink";

const slides = [
  {
    image: "/hero/1.webp",
    eyebrow: "الوادية هوم للعقارات",
    title: "عقارات وأراضٍ للبيع والإيجار في قطاع غزة",
    description:
      "اختر العقار أو الأرض المناسبة، وتواصل معنا مباشرة عبر واتساب.",
    action: "تصفح العروض",
    href: "#listings",
  },
  {
    image: "/hero/2.webp",
    eyebrow: "خيارات تناسب احتياجك",
    title: "ابحث عن بيتك أو شقتك القادمة",
    description: "تعرّف على عروض سكنية متنوعة في محافظات قطاع غزة.",
    action: "اكتشف العقارات",
    href: "/listings?type=apartment",
  },
  {
    image: "/hero/3.webp",
    eyebrow: "فرص عقارية في غزة",
    title: "أرض مناسبة لمشروعك تبدأ من هنا",
    description: "استعرض الأراضي المتاحة للبيع وتواصل معنا لمعرفة التفاصيل.",
    action: "شاهد الأراضي",
    href: "/listings?type=land",
  },
];

export function Hero({ contact }: { contact: Contact }) {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const slide = slides[current];

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % slides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const move = (step: number) => {
    setCurrent((index) => (index + step + slides.length) % slides.length);
  };

  return (
    <section
      id="top"
      className="relative flex min-h-[85vh] items-center overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null))
          setPaused(false);
      }}
    >
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((item, index) => (
          <Image
            key={item.image}
            src={item.image}
            alt=""
            fill
            sizes="100vw"
            priority={index === 0}
            className={`object-cover transition-opacity duration-1000 ${index === current ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
      <div className="absolute inset-0 bg-linear-to-t from-ink via-ink/65 to-ink/35" />

      <button
        type="button"
        onClick={() => move(-1)}
        aria-label="الشريحة السابقة"
        className="cursor-pointer absolute inset-s-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-3xl text-white shadow-lg backdrop-blur-md transition hover:border-gold/70 hover:bg-ink/80 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:inset-s-6 sm:h-14 sm:w-14"
      >
        <span aria-hidden="true" className="-mt-1">
          ‹
        </span>
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label="الشريحة التالية"
        className="cursor-pointer absolute inset-e-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-3xl text-white shadow-lg backdrop-blur-md transition hover:border-gold/70 hover:bg-ink/80 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:inset-e-6 sm:h-14 sm:w-14"
      >
        <span aria-hidden="true" className="-mt-1">
          ›
        </span>
      </button>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-14 py-20 text-center sm:px-20">
        <p
          key={`eyebrow-${current}`}
          className="mb-4 animate-[fade-in_350ms_ease-out] text-sm font-medium tracking-wide text-gold-light"
        >
          {slide.eyebrow}
        </p>
        <h1
          key={`title-${current}`}
          className="max-w-2xl animate-[fade-in_450ms_ease-out] text-4xl font-bold leading-tight text-white md:text-6xl"
        >
          {slide.title}
        </h1>
        <p
          key={`description-${current}`}
          className="mt-5 max-w-xl animate-[fade-in_550ms_ease-out] text-lg text-white/80"
        >
          {slide.description}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <a
            href={slide.href}
            className="rounded-full bg-gold px-7 py-3 font-bold text-ink transition hover:bg-gold-light"
          >
            {slide.action}
          </a>
          <TrackedWhatsAppLink
            source="hero"
            href={whatsappLink(
              contact.whatsapp,
              "السلام عليكم، أرغب بالاستفسار عن العقارات المتاحة.",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-gold/60 px-7 py-3 font-bold text-gold-light transition hover:bg-gold/10"
          >
            تواصل عبر واتساب
          </TrackedWhatsAppLink>
        </div>
      </div>

      <div
        className="absolute bottom-5 inset-s-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-full border border-white/10 bg-black/25 px-3 py-2 backdrop-blur-md rtl:translate-x-1/2"
        aria-label="اختيار شريحة الواجهة"
      >
        {slides.map((item, index) => (
          <button
            key={item.image}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={`عرض الشريحة ${index + 1}`}
            aria-current={index === current ? "true" : undefined}
            className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold cursor-pointer ${index === current ? "w-8 bg-gold" : "w-2 bg-white/50 hover:bg-white"}`}
          />
        ))}
      </div>
    </section>
  );
}
