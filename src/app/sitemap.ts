import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { supabase } from "@/lib/supabase";
import { SITE_URL } from "@/lib/site";

// الخريطة بتنخزن ساعة: الزاحف (Googlebot) ما لازم يضرب قاعدة البيانات بكل زيارة
async function getListingEntries() {
  "use cache";
  cacheLife("hours");

  const { data, error } = await supabase
    .from("listings")
    .select("id, updated_at")
    .eq("status", "available") // المباع والمؤجر ما بنحطه بالخريطة
    .order("updated_at", { ascending: false })
    .limit(5000);

  if (error) console.error("sitemap:", error.message);
  return data ?? [];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const listings = await getListingEntries();

  return [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/listings`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/sell`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: "monthly", priority: 0.5 },
    ...listings.map((l) => ({
      url: `${SITE_URL}/listing/${l.id}`,
      lastModified: l.updated_at,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  ];
}
