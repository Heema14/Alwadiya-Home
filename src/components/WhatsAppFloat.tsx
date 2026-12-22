import { whatsappLink } from "@/lib/contact";
import { TrackedWhatsAppLink } from "./TrackedWhatsAppLink";

// زر واتس عايم بزاوية الشاشة، بيضل ظاهر وإنت بتتصفح
export function WhatsAppFloat({ whatsapp }: { whatsapp: string }) {
  return (
    <TrackedWhatsAppLink
      source="floating"
      href={whatsappLink(
        whatsapp,
        "السلام عليكم، أرغب بالاستفسار عن العقارات المتاحة.",
      )}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="تواصل عبر واتساب"
      className="fixed bottom-5 inset-e-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] shadow-lg transition hover:scale-105"
    >
      <svg
        viewBox="0 0 32 32"
        className="h-7 w-7 fill-white"
        aria-hidden="true"
      >
        <path d="M16 3C9 3 3.4 8.6 3.4 15.5c0 2.3.6 4.4 1.7 6.3L3 29l7.4-2c1.8 1 3.800 1.500 5.600 1.500 7 0 12.600-5.600 12.600-12.500S23 3 16 3zm0 22.800c-1.800 0-3.500-.5-5-1.400l-.4-.2-4.400 1.200 1.200-4.300-.3-.4a10 10 0 0 1-1.500-5.300C5.600 10 10.300 5.400 16 5.400S26.400 10 26.400 15.600 21.700 25.800 16 25.800zm5.700-7.500c-.3-.2-1.900-.9-2.200-1-.3-.1-.5-.2-.7.200-.2.300-.8 1-1 1.200-.2.200-.4.200-.7.100-.3-.2-1.400-.5-2.600-1.600-1-.9-1.600-1.900-1.800-2.200-.2-.3 0-.5.100-.7l.5-.5c.1-.2.200-.3.300-.5.100-.2 0-.4 0-.5l-1-2.300c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.100-.8.400-.3.300-1 1-1 2.400s1.100 2.800 1.200 3c.2.200 2.100 3.200 5.100 4.500 3 1.200 3 .8 3.600.8.600-.1 1.900-.8 2.200-1.500.3-.8.300-1.400.2-1.500l-.6-.4z" />
      </svg>
    </TrackedWhatsAppLink>
  );
}
