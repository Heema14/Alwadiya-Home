create table if not exists public.faqs (
  id bigint generated always as identity primary key,
  question text not null check (char_length(question) between 5 and 240),
  answer text not null check (char_length(answer) between 5 and 2000),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.faqs enable row level security;
grant select on public.faqs to anon, authenticated;
grant insert, update, delete on public.faqs to authenticated;
grant usage, select on sequence public.faqs_id_seq to authenticated;

drop policy if exists "read faqs" on public.faqs;
create policy "read faqs" on public.faqs for select using (true);
drop policy if exists "admin manage faqs" on public.faqs;
create policy "admin manage faqs" on public.faqs for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.faqs (question, answer, sort_order)
select * from (values
  ('كيف أستفسر عن عقار معروض؟', 'افتح صفحة العقار واستخدم زر التواصل أو واتساب، أو تواصل معنا مباشرة من صفحة التواصل.', 1),
  ('هل يمكنني طلب تفاصيل إضافية عن العقار؟', 'نعم، أرسل رقم العرض أو رابطه عبر الهاتف أو واتساب وسيقوم فريقنا بمساعدتك.', 2),
  ('كيف أعرض عقاري للبيع أو الإيجار؟', 'تواصل مع فريق الوادية هوم عبر الهاتف أو واتساب لمناقشة تفاصيل العقار وخطوات عرضه.', 3),
  ('هل الأسعار والمساحات قابلة للتأكيد؟', 'المعلومات المعروضة للتعريف بالعقار. يرجى التواصل معنا لتأكيد السعر والتفاصيل والتوفر قبل اتخاذ القرار.', 4),
  ('أين تقع مكاتب الوادية هوم؟', 'لدينا مكاتب في غزة والنصيرات. تجد العناوين ومعلومات الاتصال في صفحة تواصل معنا.', 5)
) as seed(question, answer, sort_order)
where not exists (select 1 from public.faqs); -- يزرع الأسئلة الافتراضية مرة وحدة بس
