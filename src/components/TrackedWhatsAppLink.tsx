"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackWhatsAppClick, type WhatsAppClickSource } from "@/lib/whatsapp-tracking";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children"> & {
  href: string;
  source: WhatsAppClickSource;
  listingId?: number;
  children: ReactNode;
};

// الرابط بيفتح فوراً كرابط عادي، والتسجيل بيصير بالخلفية.
export function TrackedWhatsAppLink({ href, source, listingId, children, onClick, ...props }: Props) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) trackWhatsAppClick(source, listingId);
      }}
    >
      {children}
    </a>
  );
}
