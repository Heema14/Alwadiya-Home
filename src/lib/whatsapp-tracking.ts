import { supabase } from "@/lib/supabase";

export type WhatsAppClickSource = "listing" | "hero" | "header" | "footer" | "floating";

// This records opening the WhatsApp handoff from the site, not delivery of a message.
export async function trackWhatsAppClick(source: WhatsAppClickSource, listingId?: number) {
  try {
    const { error } = await supabase.from("whatsapp_clicks").insert({
      source,
      listing_id: listingId ?? null,
    });
    if (error) console.error("track WhatsApp click:", error.message);
  } catch (error) {
    console.error("track WhatsApp click:", error);
  }
}
