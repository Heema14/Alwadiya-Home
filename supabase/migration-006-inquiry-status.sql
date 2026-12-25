-- شغّله مرة وحدة (وآمن لو انعاد). حالة الاستفسار: جديد / تم التواصل / مغلق + فهارس الإحصائيات.

alter table public.inquiries add column if not exists status text not null default 'new';
alter table public.inquiries drop constraint if exists inquiries_status_check;
alter table public.inquiries
  add constraint inquiries_status_check check (status in ('new','contacted','closed'));

-- الأدمن يعدّل عمود الحالة فقط (مش الاسم ولا الرقم ولا الرسالة)
grant update (status) on public.inquiries to authenticated;
drop policy if exists "admin update inquiries" on public.inquiries;
create policy "admin update inquiries" on public.inquiries for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- الزائر ما بيقدر يحدد الحالة: أي استفسار جديد لازم يبدأ "new"
drop policy if exists "send inquiry" on public.inquiries;
create policy "send inquiry" on public.inquiries for insert to anon, authenticated
  with check (status = 'new');

create index if not exists inquiries_status_idx on public.inquiries (status, created_at desc);
create index if not exists whatsapp_clicks_created_idx on public.whatsapp_clicks (created_at desc);
