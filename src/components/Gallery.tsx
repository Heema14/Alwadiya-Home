"use client";

import Image from "next/image";
import { useRef, useState } from "react";

// معرض الصور: أسهم، سحب بالإصبع، أسهم الكيبورد، عداد، ومصغرات للضغط.
// بدون صور بيعرض شكل مؤقت
export function Gallery({ urls, thumbs, title }: { urls: string[]; thumbs?: string[]; title: string }) {
  const [current, setCurrent] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const count = urls.length;

  if (count === 0) {
    return (
      <div className="flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br from-charcoal to-ink">
        <Image src="/logo.webp" alt="" width={110} height={117} className="opacity-25" />
      </div>
    );
  }

  // +count عشان ما يصير الرقم سالب لما نرجع من أول صورة لآخر وحدة
  const go = (step: number) => setCurrent((c) => (c + step + count) % count);

  // الصفحة عربية (RTL): السحب لليمين بيجيب الصورة التالية
  const onTouchEnd = (endX: number) => {
    if (touchStartX.current === null) return;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 50) go(dx > 0 ? 1 : -1);
  };

  return (
    <div>
      <div
        tabIndex={0}
        role="group"
        aria-label={`معرض صور ${title}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowLeft") go(1);
          if (e.key === "ArrowRight") go(-1);
        }}
        onTouchStart={(e) => (touchStartX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => onTouchEnd(e.changedTouches[0].clientX)}
        className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-charcoal outline-none focus-visible:ring-2 focus-visible:ring-gold"
      >
        {/* img عادية: الصور مصغرة أصلاً قبل الرفع، وبتوفر إعدادات next/image للمواقع الخارجية */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={urls[current]} alt={`${title} - صورة ${current + 1}`} className="h-full w-full object-cover" />

        {count > 1 && (
          <>
            <button
              onClick={() => go(-1)}
              aria-label="الصورة السابقة"
              className="absolute start-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-black/55 text-2xl leading-none text-white hover:bg-black/75"
            >
              ›
            </button>
            <button
              onClick={() => go(1)}
              aria-label="الصورة التالية"
              className="absolute end-3 top-1/2 h-10 w-10 -translate-y-1/2 rounded-full bg-black/55 text-2xl leading-none text-white hover:bg-black/75"
            >
              ‹
            </button>
            <span className="absolute bottom-3 end-3 rounded-full bg-black/60 px-3 py-1 text-xs text-white" dir="ltr">
              {current + 1} / {count}
            </span>
          </>
        )}
      </div>

      {count > 1 && (
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-5">
          {urls.map((url, i) => (
            <li key={url}>
              <button
                onClick={() => setCurrent(i)}
                aria-label={`صورة ${i + 1}`}
                className={`block aspect-[4/3] w-full overflow-hidden rounded-lg border-2 ${
                  i === current ? "border-gold" : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={thumbs?.[i] ?? url} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
