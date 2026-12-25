"use client";

import { useFavorites } from "@/lib/favorites";

export function HeartIcon({ filled = false, className = "h-5 w-5" }: { filled?: boolean; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z" />
    </svg>
  );
}

type Props = { id: number; title: string; variant?: "overlay" | "pill"; className?: string };

export function FavoriteButton({ id, title, variant = "overlay", className = "" }: Props) {
  const { has, toggle } = useFavorites();
  const active = has(id);
  const label = active ? `إزالة "${title}" من المفضلة` : `إضافة "${title}" إلى المفضلة`;

  if (variant === "pill") {
    return (
      <button
        type="button"
        onClick={() => toggle(id)}
        aria-pressed={active}
        aria-label={label}
        className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-bold transition ${
          active ? "border-red-200 bg-red-50 text-red-600" : "border-ink/15 bg-white text-ink hover:border-gold hover:text-gold"
        } ${className}`}
      >
        <HeartIcon filled={active} />
        {active ? "محفوظ بالمفضلة" : "حفظ بالمفضلة"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(id)}
      aria-pressed={active}
      aria-label={label}
      title={active ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
      className={`grid h-10 w-10 cursor-pointer place-items-center rounded-full bg-white/95 shadow-md transition hover:scale-110 ${
        active ? "text-red-600" : "text-ink/60 hover:text-red-500"
      } ${className}`}
    >
      <HeartIcon filled={active} />
    </button>
  );
}
