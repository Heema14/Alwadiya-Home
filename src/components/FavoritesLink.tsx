"use client";

import Link from "next/link";
import { useFavorites } from "@/lib/favorites";
import { HeartIcon } from "./FavoriteButton";

// أيقونة القلب بالهيدر مع عدد العروض المحفوظة
export function FavoritesLink() {
  const { count } = useFavorites();

  return (
    <Link
      href="/favorites"
      aria-label={count ? `المفضلة، ${count} عروض محفوظة` : "المفضلة"}
      className="relative grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/5 text-gold-light transition hover:border-gold/40 hover:bg-white/10"
    >
      <HeartIcon filled={count > 0} className="h-6 w-6" />
      {count > 0 && (
        <span className="absolute -top-1.5 -inset-e-1.5 grid min-w-5 place-items-center rounded-full bg-red-600 px-1 text-[11px] font-bold leading-5 text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}
