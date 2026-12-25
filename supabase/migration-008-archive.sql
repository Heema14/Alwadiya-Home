-- شغّله مرة وحدة (وآمن لو انعاد). أرشفة العروض بدل حذفها.
-- العرض المؤرشف بيختفي من الموقع والـ API العام، وبيضل مرئي للأدمن فقط.
alter table public.listings add column if not exists archived_at timestamptz;
create index if not exists listings_archived_idx on public.listings (archived_at);

-- الزوار: العروض غير المؤرشفة فقط (الأدمن بيقرا الكل من سياسة "admin listings" الموجودة)
drop policy if exists "read listings" on public.listings;
create policy "read listings" on public.listings for select using (archived_at is null);

-- صور العرض المؤرشف ما بتنقرأ بالـ API العام كمان
drop policy if exists "read images" on public.listing_images;
create policy "read images" on public.listing_images for select using (
  exists (select 1 from public.listings l where l.id = listing_id and l.archived_at is null)
);
