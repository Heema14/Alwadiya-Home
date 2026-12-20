"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

// صور مؤقتة، بتتبدل بصور حقيقية من مجلد public/hero بنفس الأسماء
const slides = ["/hero/1.webp", "/hero/2.webp", "/hero/3.webp"];

export function HeroSlides() {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((c) => (c + 1) % slides.length), 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt=""
            fill
            sizes="100vw"
            priority={i === 0}
            className={`object-cover transition-opacity duration-1000 ${i === current ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>

      <div className="absolute bottom-5 start-1/2 z-10 flex -translate-x-1/2 gap-2 rtl:translate-x-1/2">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`الصورة ${i + 1}`}
            className={`h-2 rounded-full transition-all ${i === current ? "w-8 bg-gold" : "w-2 bg-white/40"}`}
          />
        ))}
      </div>
    </>
  );
}
