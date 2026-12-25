"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getFavoriteListings } from "@/app/favorites/actions";
import type { Listing } from "@/lib/data";
import { useFavorites } from "@/lib/favorites";
import { HeartIcon } from "./FavoriteButton";
import { ListingCard } from "./ListingCard";

export function FavoritesList({ whatsapp }: { whatsapp: string }) {
  const { ids, remove, clear } = useFavorites();
  const [loaded, setLoaded] = useState<Record<number, Listing>>({});
  const [checked, setChecked] = useState<readonly number[]>([]); // أرقام تم السؤال عنها (موجودة أو لا)
  const [failed, setFailed] = useState(false);

  // بنجيب بس العروض الناقصة: الحذف من المفضلة ما بيعمل طلب جديد
  const missing = useMemo(() => ids.filter((id) => !checked.includes(id)), [ids, checked]);

  useEffect(() => {
    if (missing.length === 0) return;
    let cancelled = false;
    getFavoriteListings([...missing]).then((result) => {
      if (cancelled) return;
      if (result.failed) {
        setFailed(true);
        return;
      }
      setFailed(false);
      setLoaded((prev) => ({ ...prev, ...Object.fromEntries(result.items.map((l) => [l.id, l])) }));
      setChecked((prev) => [...prev, ...missing]);
    });
    return () => {
      cancelled = true;
    };
  }, [missing]);

  const visible = [...ids].reverse().filter((id) => loaded[id]).map((id) => loaded[id]);
  const unavailable = ids.filter((id) => checked.includes(id) && !loaded[id]); // انحذفت من الموقع
  const loading = missing.length > 0 && !failed;

  if (ids.length === 0) {
    return (
      <div className="rounded-3xl border border-line bg-white px-6 py-16 text-center shadow-sm">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-gold/10 text-gold">
          <HeartIcon className="h-8 w-8" />
        </span>
        <h2 className="mt-5 text-lg font-bold">ما في عروض محفوظة</h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-ink/60">
          اضغط على القلب بأي عرض لحفظه هون، وبتقدر ترجعله بأي وقت من نفس الجهاز.
        </p>
        <Link href="/listings" className="mt-6 inline-block rounded-full bg-ink px-8 py-3 font-bold text-gold-light hover:bg-charcoal">
          تصفح العروض
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink/60">{ids.length} {ids.length === 1 ? "عرض محفوظ" : "عروض محفوظة"}</p>
        <button
          type="button"
          onClick={() => {
            if (confirm("حذف كل العروض من المفضلة؟")) clear();
          }}
          className="cursor-pointer rounded-full border border-ink/15 px-4 py-2 text-sm font-bold text-ink/70 transition hover:border-red-300 hover:text-red-600"
        >
          مسح الكل
        </button>
      </div>

      {failed && (
        <p role="alert" className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          تعذر تحميل العروض. تأكد من الاتصال وحدّث الصفحة.
        </p>
      )}

      {unavailable.length > 0 && (
        <div role="status" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <span>{unavailable.length} من عروضك المحفوظة ما عادت موجودة بالموقع.</span>
          <button type="button" onClick={() => remove([...unavailable])} className="cursor-pointer font-bold underline underline-offset-2">
            إزالتها من المفضلة
          </button>
        </div>
      )}

      {loading && visible.length === 0 && <p className="mt-8 text-center text-ink/60">جاري تحميل عروضك المحفوظة...</p>}

      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((listing) => (
          <ListingCard
            key={listing.id}
            listing={listing}
            whatsapp={whatsapp}
            footer={
              <button
                type="button"
                onClick={() => remove([listing.id])}
                className="mt-3 w-full cursor-pointer rounded-full border border-red-200 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50"
              >
                إزالة من المفضلة
              </button>
            }
          />
        ))}
      </ul>
    </>
  );
}
