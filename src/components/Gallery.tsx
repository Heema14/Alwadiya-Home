"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// معرض الصور: أسهم، سحب بالإصبع، أسهم الكيبورد، عداد، ومصغرات للضغط.
// التكبير يظهر فوق الصورة نفسها عند تمرير المؤشر على الأجهزة المناسبة.
export function Gallery({ urls, thumbs, title }: { urls: string[]; thumbs?: string[]; title: string }) {
  const [current, setCurrent] = useState(0);
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });
  const touchStartX = useRef<number | null>(null);
  const count = urls.length;

  if (count === 0) {
    return (
      <div className="flex aspect-4/3 items-center justify-center rounded-2xl bg-linear-to-br from-charcoal to-ink">
        <Image src="/logo.webp" alt="" width={110} height={117} className="opacity-25" />
      </div>
    );
  }

  const go = (step: number) => {
    setZoom((value) => ({ ...value, active: false }));
    setCurrent((index) => (index + step + count) % count);
  };

  const onTouchEnd = (endX: number) => {
    if (touchStartX.current === null) return;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1);
  };

  function updateZoom(clientX: number, clientY: number, element: HTMLDivElement) {
    const rect = element.getBoundingClientRect();
    setZoom({
      active: true,
      x: Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100)),
      y: Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100)),
    });
  }

  return (
    <div>
      <div
        tabIndex={0}
        role="group"
        aria-label={`معرض صور ${title}`}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") go(1);
          if (event.key === "ArrowRight") go(-1);
        }}
        onMouseEnter={(event) => updateZoom(event.clientX, event.clientY, event.currentTarget)}
        onMouseMove={(event) => updateZoom(event.clientX, event.clientY, event.currentTarget)}
        onMouseLeave={() => setZoom((value) => ({ ...value, active: false }))}
        onTouchStart={(event) => {
          setZoom((value) => ({ ...value, active: false }));
          touchStartX.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => onTouchEnd(event.changedTouches[0].clientX)}
        className="relative aspect-4/3 overflow-hidden rounded-2xl bg-charcoal outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={urls[current]}
          alt={`${title} - صورة ${current + 1}`}
          className="h-full w-full object-cover"
          style={zoom.active ? {
            transform: "scale(2.2)",
            transformOrigin: `${zoom.x}% ${zoom.y}%`,
            transition: "transform 120ms ease-out, transform-origin 70ms linear",
          } : { transform: "scale(1)", transformOrigin: `${zoom.x}% ${zoom.y}%`, transition: "transform 180ms ease-out" }}
        />

        <span className="pointer-events-none absolute bottom-3 inset-s-3 hidden rounded-full bg-black/55 px-3 py-1.5 text-xs text-white/90 xl:block">
          مرّر المؤشر للتكبير
        </span>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="الصورة السابقة"
              className="absolute inset-s-3 top-1/2 z-10 h-10 w-10 -translate-y-1/2 rounded-full bg-black/55 text-2xl leading-none text-white hover:bg-black/75"
            >
              ›
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="الصورة التالية"
              className="absolute inset-e-3 top-1/2 z-10 h-10 w-10 -translate-y-1/2 rounded-full bg-black/55 text-2xl leading-none text-white hover:bg-black/75"
            >
              ‹
            </button>
            <span className="pointer-events-none absolute bottom-3 inset-e-3 z-10 rounded-full bg-black/60 px-3 py-1 text-xs text-white" dir="ltr">
              {current + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {urls.map((url, index) => (
            <li key={url}>
              <button
                type="button"
                onClick={() => {
                  setCurrent(index);
                  setZoom((value) => ({ ...value, active: false }));
                }}
                aria-label={`صورة ${index + 1}`}
                aria-current={index === current ? "true" : undefined}
                className={`block aspect-4/3 w-full overflow-hidden rounded-lg border-2 ${index === current ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"}`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbs?.[index] ?? url} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
