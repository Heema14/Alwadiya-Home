-- Run once on an existing project to record clicks on the site's WhatsApp links.
-- A click means the visitor opened the WhatsApp handoff, not that a message was sent.

create table if not exists public.whatsapp_clicks (
  id bigint generated always as identity primary key,
  listing_id bigint references public.listings(id) on delete set null,
  source text not null check (source in ('listing','hero','header','footer','floating')),
  created_at timestamptz not null default now()
);

grant insert on public.whatsapp_clicks to anon, authenticated;
grant select on public.whatsapp_clicks to authenticated;

alter table public.whatsapp_clicks enable row level security;

drop policy if exists "track whatsapp handoff" on public.whatsapp_clicks;
create policy "track whatsapp handoff" on public.whatsapp_clicks
  for insert to anon, authenticated with check (true);

drop policy if exists "admin read whatsapp clicks" on public.whatsapp_clicks;
create policy "admin read whatsapp clicks" on public.whatsapp_clicks
  for select to authenticated using (public.is_admin());
