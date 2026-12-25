-- شغّله مرة وحدة (وآمن لو انعاد). صور طلبات "اعرض عقارك" من الزوار.
-- المخزن خاص (مش عام): الزائر بيرفع فقط، والأدمن وحده بيشوف ويحذف.
alter table public.property_submissions
  add column if not exists image_paths text[] not null default '{}';
alter table public.property_submissions drop constraint if exists property_submissions_images_max;
alter table public.property_submissions
  add constraint property_submissions_images_max check (cardinality(image_paths) <= 5);

-- حد الحجم 700 كيلوبايت وأنواع الصور فقط (المتصفح بيصغّر الصورة لـ ~150 كيلوبايت قبل الرفع)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('submission-images', 'submission-images', false, 716800, array['image/webp','image/jpeg'])
on conflict (id) do update set
  public = false, file_size_limit = 716800, allowed_mime_types = array['image/webp','image/jpeg'];

-- الزائر: رفع فقط، وبمسار محدد: <uuid>/<1-5>.webp|jpg
drop policy if exists "visitors upload submission images" on storage.objects;
create policy "visitors upload submission images" on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'submission-images'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/[1-5]\.(webp|jpg)$'
  );

-- الأدمن: قراءة وحذف (والقراءة ضرورية لإنشاء روابط العرض المؤقتة)
drop policy if exists "admin submission files" on storage.objects;
create policy "admin submission files" on storage.objects for all to authenticated
  using (bucket_id = 'submission-images' and public.is_admin())
  with check (bucket_id = 'submission-images' and public.is_admin());
