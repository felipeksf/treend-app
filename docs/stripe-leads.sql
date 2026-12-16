-- 5. stripe_leads — captura de leads na página de planos. Anônimo grava,
--    admin lê e apaga.
-- ---------------------------------------------------------------------------
create table if not exists public.stripe_leads (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz not null default now(),
  name        text,
  email       text not null,
  whatsapp    text,
  plan        text,
  coupon      text
);

alter table public.stripe_leads add column if not exists whatsapp text;

create index if not exists stripe_leads_created_at_idx on public.stripe_leads (created_at desc);

alter table public.stripe_leads enable row level security;

drop policy if exists "stripe_leads: visitante envia" on public.stripe_leads;
create policy "stripe_leads: visitante envia"
  on public.stripe_leads for insert
  to anon, authenticated
  with check (true);

drop policy if exists "stripe_leads: admin lê" on public.stripe_leads;
create policy "stripe_leads: admin lê"
  on public.stripe_leads for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

drop policy if exists "stripe_leads: admin apaga" on public.stripe_leads;
create policy "stripe_leads: admin apaga"
  on public.stripe_leads for delete
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

grant insert on public.stripe_leads to anon, authenticated;
grant select, delete on public.stripe_leads to authenticated;
notify pgrst, 'reload schema';
