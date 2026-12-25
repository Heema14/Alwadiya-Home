"use server";

import { getListingsByIds } from "@/lib/data";

// قراءة عامة لبيانات عروض عامة أصلاً، بس بنتأكد من شكل المدخلات (أرقام صحيحة، حد أقصى 100)
export async function getFavoriteListings(ids: number[]) {
  if (!Array.isArray(ids) || ids.length > 100 || !ids.every((id) => Number.isInteger(id) && id > 0)) {
    return { items: [], failed: true };
  }
  return getListingsByIds(ids);
}
