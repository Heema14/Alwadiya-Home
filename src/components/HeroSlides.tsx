"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// صور مؤقتة، بتتبدل بصور حقيقية من مجلد public/hero بنفس الأسماء
const slides = ["/hero/1.webp", "/hero/2.webp", "/hero/3.webp"];

export function HeroSlides() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setCurrent((index) => (index + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [paused]);

  const move = (step: number) => {
    setCurrent((index) => (index + step + slides.length) % slides.length);
  };

  return (
    <>
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((src, index) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            sizes="100vw"
            priority={index === 0}
            className={`object-cover transition-opacity duration-1000 ${index === current ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => move(-1)}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-label="الصورة السابقة في الواجهة الرئيسية"
        className="cursor-pointer absolute inset-s-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-3xl leading-none text-white shadow-lg backdrop-blur-md transition hover:border-gold/70 hover:bg-ink/80 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:inset-s-6 sm:h-14 sm:w-14"
      >
        <span aria-hidden="true" className="-mt-1">
          ‹
        </span>
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-label="الصورة التالية في الواجهة الرئيسية"
        className="cursor-pointer absolute inset-e-3 top-1/2 z-20 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-black/35 text-3xl leading-none text-white shadow-lg backdrop-blur-md transition hover:border-gold/70 hover:bg-ink/80 hover:text-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:inset-e-6 sm:h-14 sm:w-14"
      >
        <span aria-hidden="true" className="-mt-1">
          ›
        </span>
      </button>

      <div
        className="absolute bottom-5 inset-s-1/2 z-20 flex -translate-x-1/2 gap-2 rounded-full border border-white/10 bg-black/25 px-3 py-2 backdrop-blur-md rtl:translate-x-1/2"
        aria-label="اختيار صورة الواجهة"
      >
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            onClick={() => setCurrent(index)}
            aria-label={`عرض الصورة ${index + 1}`}
            aria-current={index === current ? "true" : undefined}
            className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold ${index === current ? "w-8 bg-gold" : "w-2 bg-white/50 hover:bg-white"}`}
          />
        ))}
      </div>
    </>
  );
}
