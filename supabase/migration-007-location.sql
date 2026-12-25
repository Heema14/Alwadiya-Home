-- شغّله مرة وحدة (وآمن لو انعاد). موقع العقار على الخريطة (اختياري).
alter table public.listings add column if not exists latitude numeric(9,6);
alter table public.listings add column if not exists longitude numeric(9,6);

alter table public.listings drop constraint if exists listings_location_valid;
alter table public.listings add constraint listings_location_valid check (
  (latitude is null) = (longitude is null)            -- إما الاثنين أو ولا واحد
  and (latitude is null or latitude between -90 and 90)
  and (longitude is null or longitude between -180 and 180)
);
