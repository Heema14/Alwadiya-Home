"use client";

import type { AnchorHTMLAttributes, ReactNode } from "react";
import { trackWhatsAppClick, type WhatsAppClickSource } from "@/lib/whatsapp-tracking";

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href" | "children"> & {
  href: string;
  source: WhatsAppClickSource;
  listingId?: number;
  children: ReactNode;
};

export function TrackedWhatsAppLink({ href, source, listingId, children, onClick, ...props }: Props) {
  return (
    <a
      {...props}
      href={href}
      onClick={(event) => {
        onClick?.(event);
        if (event.defaultPrevented) return;

        if (props.target === "_blank") {
          const popup = window.open("about:blank", "_blank");
          if (popup) {
            event.preventDefault();
            popup.opener = null;
            void trackWhatsAppClick(source, listingId).then(() => {
              if (!popup.closed) popup.location.href = href;
            });
            return;
          }
        }

        void trackWhatsAppClick(source, listingId);
      }}
    >
      {children}
    </a>
  );
}
