-- شغّله مرة وحدة (وآمن لو انعاد). طلبات "اعرض عقارك" من الزوار.
create table if not exists public.property_submissions (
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
  status         text not null default 'new' check (status in ('new','contacted','closed')),
  created_at     timestamptz not null default now()
);
create index if not exists property_submissions_status_idx on public.property_submissions (status, created_at desc);

grant insert on public.property_submissions to anon, authenticated;
grant select, delete on public.property_submissions to authenticated;
grant update (status) on public.property_submissions to authenticated;

alter table public.property_submissions enable row level security;

drop policy if exists "send submission" on public.property_submissions;
create policy "send submission" on public.property_submissions for insert to anon, authenticated
  with check (status = 'new');
drop policy if exists "admin read submissions" on public.property_submissions;
create policy "admin read submissions" on public.property_submissions for select to authenticated using (public.is_admin());
drop policy if exists "admin update submissions" on public.property_submissions;
create policy "admin update submissions" on public.property_submissions for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete submissions" on public.property_submissions;
create policy "admin delete submissions" on public.property_submissions for delete to authenticated using (public.is_admin());
