import { cache } from "react";
import { supabase } from "./supabase";
import { DEFAULT_CONTACT, type Contact } from "./contact";
import type { Filters } from "./filters";

export type ListingImage = { id: number; path: string; sort_order: number };

// بيانات الكرت (أقل من صفحة التفاصيل)
export type Listing = {
  id: number;
  title: string;
  deal_type: "sale" | "rent";
  property_type: string;
  price: number | null;
  price_period: "month" | "year" | null;
  area_m2: number;
  governorate: string;
  neighborhood: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  status?: string; // بيجي فقط من جلب المفضلة (العروض المباعة بتضل ظاهرة هناك بشارة)
  listing_images: { path: string; sort_order: number }[];
};

export type ListingDetail = {
  id: number;
  title: string;
  description: string | null;
  deal_type: "sale" | "rent";
  property_type: string;
  price: number | null;
  price_period: "month" | "year" | null;
  area_m2: number;
  governorate: string;
  neighborhood: string | null;
  bedrooms: number | null;
  bathrooms: number | null;
  condition: string | null;
  ownership: string | null;
  ownership_note: string | null;
  status: string;
  latitude: number | null;
  longitude: number | null;
  created_at?: string;
  updated_at?: string;
  listing_images: ListingImage[];
};

export type Faq = { id: number; question: string; answer: string; sort_order: number };

export const getFaqs = cache(async () => {
  const { data, error } = await supabase
    .from("faqs")
    .select("id, question, answer, sort_order")
    .order("sort_order", { ascending: true })
    .order("id", { ascending: true });
  if (error) console.error("get FAQs:", error.message);
  return { items: (data ?? []) as Faq[], failed: Boolean(error) };
});

export { imageUrl } from "./images";

// cache: الصفحة وعنوان المعاينة بيطلبوا نفس العرض، فبنجيبه مرة وحدة بكل طلب
export const getListing = cache(async (id: number) => {
  const { data, error } = await supabase
    .from("listings")
    .select("*, listing_images(id, path, sort_order)")
    .eq("id", id)
    .maybeSingle();

  if (error) console.error(error);
  const listing = data as ListingDetail | null;
  if (listing) listing.listing_images.sort((a, b) => a.sort_order - b.sort_order);
  return { listing, failed: Boolean(error) };
});

export const getContact = cache(async (): Promise<Contact> => {
  const { data, error } = await supabase
    .from("settings")
    .select("whatsapp_number, phone_number")
    .eq("id", 1)
    .single();

  if (error) console.error(error);
  return {
    whatsapp: data?.whatsapp_number || DEFAULT_CONTACT.whatsapp,
    phone: data?.phone_number || DEFAULT_CONTACT.phone,
  };
});

const CARD_COLUMNS =
  "id, title, deal_type, property_type, price, price_period, area_m2, governorate, neighborhood, bedrooms, bathrooms, listing_images(path, sort_order)";

// العروض المتاحة مع الفلاتر. الفلترة بتصير بقاعدة البيانات مش بالمتصفح
export async function getListings(filters: Filters = {}, limit = 60) {
  let query = supabase.from("listings").select(CARD_COLUMNS).eq("status", "available");

  if (filters.deal) query = query.eq("deal_type", filters.deal);
  if (filters.type) query = query.eq("property_type", filters.type);
  if (filters.gov) query = query.eq("governorate", filters.gov);
  if (filters.min !== undefined) query = query.gte("price", filters.min);
  if (filters.max !== undefined) query = query.lte("price", filters.max);
  if (filters.beds !== undefined) query = query.gte("bedrooms", filters.beds);

  const { data, error } = await query
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) console.error(error);
  const items = ((data ?? []) as Listing[]).map((l) => ({
    ...l,
    listing_images: [...l.listing_images].sort((a, b) => a.sort_order - b.sort_order),
  }));
  return { items, failed: Boolean(error) };
}

// عروض محددة بأرقامها (للمفضلة). بنرجّع كل الحالات عشان المباع يضل ظاهر بشارة بدل ما يختفي بصمت
export async function getListingsByIds(ids: number[]) {
  if (ids.length === 0) return { items: [] as Listing[], failed: false };

  const { data, error } = await supabase.from("listings").select(`${CARD_COLUMNS}, status`).in("id", ids.slice(0, 100));

  if (error) console.error(error);
  const items = ((data ?? []) as Listing[]).map((l) => ({
    ...l,
    listing_images: [...l.listing_images].sort((a, b) => a.sort_order - b.sort_order),
  }));
  return { items, failed: Boolean(error) };
}

// عروض متاحة قريبة من العقار الحالي، مرتبة بحسب تشابه النوع والمنطقة والسعر.
export async function getSimilarListings(current: ListingDetail, limit = 4) {
  const { data, error } = await supabase
    .from("listings")
    .select(CARD_COLUMNS)
    .eq("status", "available")
    .eq("deal_type", current.deal_type)
    .neq("id", current.id)
    // فقط المرشحين المنطقيين (نفس النوع أو نفس المنطقة)، بدل جلب 60 عرض بصورهم
    .or(`property_type.eq.${current.property_type},governorate.eq.${current.governorate}`)
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(24);

  if (error) console.error(error);

  const candidates = ((data ?? []) as Listing[]).map((listing, index) => ({
    listing: {
      ...listing,
      listing_images: [...listing.listing_images].sort(
        (a, b) => a.sort_order - b.sort_order,
      ),
    },
    index,
    score:
      (listing.property_type === current.property_type ? 8 : 0) +
      (listing.governorate === current.governorate ? 4 : 0) +
      (listing.neighborhood && listing.neighborhood === current.neighborhood ? 3 : 0) +
      (listing.bedrooms !== null && listing.bedrooms === current.bedrooms ? 1 : 0) +
      (listing.price !== null && current.price !== null &&
      Math.abs(listing.price - current.price) / Math.max(current.price, 1) <= 0.3
        ? 1
        : 0),
  }));

  candidates.sort((a, b) => b.score - a.score || a.index - b.index);
  return { items: candidates.slice(0, limit).map(({ listing }) => listing), failed: Boolean(error) };
}
