-- شغّله مرة وحدة (وآمن لو انعاد). تقوية الاستفسارات + فهارس للأداء.

-- 1) صيغة رقم الهاتف بالاستفسارات (NOT VALID: بيطبق على الجديد بس ولا يعطل الصفوف القديمة)
alter table public.inquiries drop constraint if exists inquiries_phone_format;
alter table public.inquiries
  add constraint inquiries_phone_format check (phone ~ '^[0-9+[:space:]-]{7,20}$') not valid;

-- 2) فهارس
create index if not exists listings_status_created_idx on public.listings (status, created_at desc);
create index if not exists inquiries_created_idx on public.inquiries (created_at desc);
create index if not exists inquiries_listing_idx on public.inquiries (listing_id);
create index if not exists whatsapp_clicks_listing_idx on public.whatsapp_clicks (listing_id);
