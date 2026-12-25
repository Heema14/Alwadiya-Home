-- الوادية هوم: قاعدة البيانات (شغّله مرة وحدة على مشروع Supabase جديد)

-- 1) المسؤولين: مين مسموح له يعدّل
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- 2) العروض
create table public.listings (
  id             bigint generated always as identity (start with 1001) primary key, -- رقم العرض
  title          text not null,
  description    text,
  deal_type      text not null check (deal_type in ('sale','rent')),
  property_type  text not null check (property_type in
                   ('land','apartment','house','villa','building','shop','office','warehouse','other')),
  price          numeric(12,2) check (price > 0),          -- دينار أردني، فاضي = السعر عند التواصل
  price_period   text check (price_period in ('month','year')),
  area_m2        numeric(10,2) not null check (area_m2 > 0), -- دايماً بالمتر، الدونم للعرض بس
  governorate    text not null check (governorate in
                   ('north_gaza','gaza','middle','khan_younis','rafah')),
  neighborhood   text,
  bedrooms       smallint check (bedrooms >= 0),
  bathrooms      smallint check (bathrooms >= 0),
  condition      text check (condition in ('intact','partial_damage','needs_renovation')),
  ownership      text check (ownership in ('tabu','other')),
  ownership_note text,
  status         text not null default 'available'
                   check (status in ('available','reserved','sold','rented')),
  is_featured    boolean not null default false,
  archived_at    timestamptz,                               -- مؤرشف: مخفي عن الموقع، مرئي للأدمن
  latitude       numeric(9,6),                              -- موقع العقار (اختياري)
  longitude      numeric(9,6),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now(),
  -- الموقع: إما خط العرض والطول معاً أو لا شي
  constraint listings_location_valid check (
    (latitude is null) = (longitude is null)
    and (latitude is null or latitude between -90 and 90)
    and (longitude is null or longitude between -180 and 180)),
  -- مدة السعر للإيجار بس
  constraint period_only_for_rent check ((deal_type = 'rent') = (price_period is not null)),
  -- الأرض ما إلها غرف ولا حمامات ولا حالة بناء
  constraint land_has_no_building check (
    property_type <> 'land' or (bedrooms is null and bathrooms is null and condition is null))
);

create function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger listings_updated_at before update on public.listings
for each row execute function public.set_updated_at();

-- 3) صور العروض
create table public.listing_images (
  id         bigint generated always as identity primary key,
  listing_id bigint not null references public.listings(id) on delete cascade,
  path       text not null,
  sort_order int not null default 0
);
create index listing_images_listing_idx on public.listing_images (listing_id);

-- 4) طلبات الزبائن (قبل فتح الواتس)
create table public.inquiries (
  id         bigint generated always as identity primary key,
  listing_id bigint references public.listings(id) on delete set null,
  name       text not null check (char_length(name) between 2 and 80),
  phone      text not null check (phone ~ '^[0-9+[:space:]-]{7,20}$'),
  note       text check (char_length(note) <= 500),
  status     text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);

-- 4a) طلبات "اعرض عقارك" من الزوار
create table public.property_submissions (
  id             bigint generated always as identity primary key,
  name           text not null check (char_length(name) between 2 and 80),
  phone          text not null check (phone ~ '^[0-9+[:space:]-]{7,20}$'),
  deal_type      text not null check (deal_type in ('sale','rent')),
  property_type  text not null check (property_type in
                   ('land','apartment','house','villa','building','shop','office','warehouse','other')),
  governorate    text not null check (governorate in
                   ('north_gaza','gaza','middle','khan_younis','rafah')),
  neighborhood   text check (char_length(neighborhood) <= 80),
  area_m2        numeric(10,2) check (area_m2 > 0),
  expected_price numeric(12,2) check (expected_price > 0), -- دينار، اختياري
  note           text check (char_length(note) <= 1000),
  image_paths    text[] not null default '{}' check (cardinality(image_paths) <= 5), -- مسارات بمخزن submission-images
  status         text not null default 'new' check (status in ('new','contacted','closed')),
  created_at     timestamptz not null default now()
);
create index property_submissions_status_idx on public.property_submissions (status, created_at desc);


-- 4b) نقرات التحويل إلى واتساب من أزرار الموقع (لا تثبت إرسال الرسالة)
create table public.whatsapp_clicks (
  id         bigint generated always as identity primary key,
  listing_id bigint references public.listings(id) on delete set null,
  source     text not null check (source in ('listing','hero','header','footer','floating')),
  created_at timestamptz not null default now()
);

create index inquiries_created_idx on public.inquiries (created_at desc);
create index inquiries_status_idx on public.inquiries (status, created_at desc);
create index whatsapp_clicks_created_idx on public.whatsapp_clicks (created_at desc);
create index inquiries_listing_idx on public.inquiries (listing_id);
create index whatsapp_clicks_listing_idx on public.whatsapp_clicks (listing_id);
create index listings_archived_idx on public.listings (archived_at);
create index listings_status_created_idx on public.listings (status, created_at desc);

-- 5) الإعدادات (صف واحد)
create table public.settings (
  id              int primary key default 1 check (id = 1),
  whatsapp_number text not null default '970566455515', -- واتساب المسؤول (بيتغير من لوحة الأدمن)
  phone_number    text not null default '0599455515'     -- رقم اتصال فقط، بدون واتساب
);
insert into public.settings default values;

-- 6) الأسئلة الشائعة
create table public.faqs (
  id bigint generated always as identity primary key,
  question text not null check (char_length(question) between 5 and 240),
  answer text not null check (char_length(answer) between 5 and 2000),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);
insert into public.faqs (question, answer, sort_order) values
  ('كيف أستفسر عن عقار معروض؟', 'افتح صفحة العقار واستخدم زر التواصل أو واتساب، أو تواصل معنا مباشرة من صفحة التواصل.', 1),
  ('هل يمكنني طلب تفاصيل إضافية عن العقار؟', 'نعم، أرسل رقم العرض أو رابطه عبر الهاتف أو واتساب وسيقوم فريقنا بمساعدتك.', 2),
  ('كيف أعرض عقاري للبيع أو الإيجار؟', 'تواصل مع فريق الوادية هوم عبر الهاتف أو واتساب لمناقشة تفاصيل العقار وخطوات عرضه.', 3),
  ('هل الأسعار والمساحات قابلة للتأكيد؟', 'المعلومات المعروضة للتعريف بالعقار. يرجى التواصل معنا لتأكيد السعر والتفاصيل والتوفر قبل اتخاذ القرار.', 4),
  ('أين تقع مكاتب الوادية هوم؟', 'لدينا مكاتب في غزة والنصيرات. تجد العناوين ومعلومات الاتصال في صفحة تواصل معنا.', 5);

-- 6) الصلاحيات
grant select on public.listings, public.listing_images, public.settings, public.faqs to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant insert on public.whatsapp_clicks to anon, authenticated;
grant select on public.whatsapp_clicks to authenticated;
grant insert, update, delete on public.listings, public.listing_images to authenticated;
grant select, delete on public.inquiries to authenticated;
grant update (status) on public.inquiries to authenticated;
grant insert on public.property_submissions to anon, authenticated;
grant select, delete on public.property_submissions to authenticated;
grant update (status) on public.property_submissions to authenticated;
grant update on public.settings to authenticated;
grant insert, update, delete on public.faqs to authenticated;
grant usage, select on sequence public.faqs_id_seq to authenticated;

alter table public.admins         enable row level security;
alter table public.listings       enable row level security;
alter table public.listing_images enable row level security;
alter table public.inquiries      enable row level security;
alter table public.whatsapp_clicks enable row level security;
alter table public.property_submissions enable row level security;
alter table public.settings       enable row level security;
alter table public.faqs           enable row level security;

create policy "read listings" on public.listings for select using (archived_at is null);
create policy "admin listings" on public.listings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "read images" on public.listing_images for select using (
  exists (select 1 from public.listings l where l.id = listing_id and l.archived_at is null)
);
create policy "admin images" on public.listing_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "send inquiry" on public.inquiries for insert to anon, authenticated with check (status = 'new');
create policy "admin update inquiries" on public.inquiries for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin read inquiries" on public.inquiries for select to authenticated using (public.is_admin());
create policy "admin delete inquiries" on public.inquiries for delete to authenticated using (public.is_admin());

create policy "send submission" on public.property_submissions for insert to anon, authenticated
  with check (status = 'new');
create policy "admin read submissions" on public.property_submissions for select to authenticated using (public.is_admin());
create policy "admin update submissions" on public.property_submissions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy "admin delete submissions" on public.property_submissions for delete to authenticated using (public.is_admin());

create policy "track whatsapp handoff" on public.whatsapp_clicks for insert to anon, authenticated with check (true);
create policy "admin read whatsapp clicks" on public.whatsapp_clicks for select to authenticated using (public.is_admin());

create policy "read settings" on public.settings for select using (true);
create policy "admin settings" on public.settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "read faqs" on public.faqs for select using (true);
create policy "admin manage faqs" on public.faqs for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- 7) مخزن الصور
insert into storage.buckets (id, name, public) values ('listing-images', 'listing-images', true);

create policy "admin listing files" on storage.objects for all to authenticated
  using (bucket_id = 'listing-images' and public.is_admin())
  with check (bucket_id = 'listing-images' and public.is_admin());

-- 8) مخزن صور طلبات "اعرض عقارك" (خاص)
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
