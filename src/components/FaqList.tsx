"use client";

import { useState } from "react";
import type { Faq } from "@/lib/data";

export function FaqList({ items }: { items: Faq[] }) {
  const [openId, setOpenId] = useState<number | null>(items[0]?.id ?? null);

  return (
    <div className="space-y-3">
      {items.map((item, index) => {
        const open = openId === item.id;
        return (
          <article key={item.id} className={`overflow-hidden rounded-2xl border bg-white transition ${open ? "border-gold/50 shadow-sm" : "border-line"}`}>
            <h2>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-answer-${item.id}`}
                onClick={() => setOpenId(open ? null : item.id)}
                className="flex w-full items-center gap-4 px-5 py-5 text-start sm:px-6"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gold/15 text-sm font-bold text-ink">{String(index + 1).padStart(2, "0")}</span>
                <span className="flex-1 font-bold leading-6 text-ink">{item.question}</span>
                <span aria-hidden="true" className={`text-xl text-gold transition-transform ${open ? "rotate-45" : ""}`}>＋</span>
              </button>
            </h2>
            {open && <div id={`faq-answer-${item.id}`} className="border-t border-line px-5 pb-5 pt-4 ps-[4.75rem] text-sm leading-7 text-ink/70 sm:px-6 sm:ps-[5.25rem]">{item.answer}</div>}
          </article>
        );
      })}
    </div>
  );
}
