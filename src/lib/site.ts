// عنوان الموقع الأساسي: بيدخل بالـ sitemap وروابط المعاينة (Open Graph) والـ canonical.
// حطه بملف .env.local وبإعدادات الاستضافة: NEXT_PUBLIC_SITE_URL=https://دومينك.com
function resolveSiteUrl() {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  // على Vercel بنستخدم دومين الإنتاج تلقائياً إذا ما انحط الإعداد
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}

export const SITE_URL = resolveSiteUrl();
export const SITE_NAME = "الوادية هوم";
export const SITE_DESCRIPTION = "عقارات وأراضي للبيع والإيجار في قطاع غزة: شقق وبيوت وأراضي ومحلات من الوادية هوم.";

// العملة بصيغة ISO للبيانات المنظمة (جوجل). افتراض: دينار أردني. غيّرها لو العملة المعتمدة غير هيك.
export const PRICE_CURRENCY = "JOD";
