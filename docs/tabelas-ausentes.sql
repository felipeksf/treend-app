-- Tabelas que o app novo usa e que não existem no projeto khbkfcdpgrksrrpocdvb.
--
-- Elas foram criadas no projeto do Lovable Cloud (mztkmlufajogxjltllhs), que foi
-- apagado junto com a assinatura. O schema abaixo foi INFERIDO do uso no código
-- do app; os dados originais não são recuperáveis, então as tabelas nascem vazias.
--
-- Rode no SQL Editor do Supabase. É idempotente: pode rodar mais de uma vez.
-- Revise antes de aplicar — ver as notas no fim do arquivo.

-- ---------------------------------------------------------------------------
-- 1. my_assets — espelho da watchlist do usuário, usado só para relatório.
--    A lista real vive no user_metadata do Auth; o app nunca lê desta tabela.
-- ---------------------------------------------------------------------------
create table if not exists public.my_assets (
  id        uuid primary key default gen_random_uuid(),
  user_id   uuid not null references auth.users (id) on delete cascade,
  symbol    text not null,
  ticker    text,
  name      text,
  logo      text,
  cls       text,
  added_at  timestamptz not null default now()
);

create index if not exists my_assets_user_id_idx on public.my_assets (user_id);

alter table public.my_assets enable row level security;

drop policy if exists "my_assets: dono gerencia" on public.my_assets;
create policy "my_assets: dono gerencia"
  on public.my_assets for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 2. asset_alerts — espelho dos alertas do usuário. Mesma lógica: só escrita.
-- ---------------------------------------------------------------------------
create table if not exists public.asset_alerts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  symbol      text not null,
  ticker      text,
  name        text,
  cls         text,
  frame       text,                  -- h1 | h4 | d1 | w1 | m1
  target      numeric,               -- dispara quando o índice >= target
  notify      boolean not null default true,
  created_at  timestamptz not null default now(),
  last_fired  timestamptz
);

create index if not exists asset_alerts_user_id_idx on public.asset_alerts (user_id);

alter table public.asset_alerts enable row level security;

drop policy if exists "asset_alerts: dono gerencia" on public.asset_alerts;
create policy "asset_alerts: dono gerencia"
  on public.asset_alerts for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 3. cmv_operations — resultados salvos na tela de CMV. O app lê, grava e apaga.
-- ---------------------------------------------------------------------------
create table if not exists public.cmv_operations (
  id                      uuid primary key default gen_random_uuid(),
  user_id                 uuid not null references auth.users (id) on delete cascade,
  data_operacao           date not null default current_date,
  moeda                   text not null,
  direcao                 text not null default 'compra',
  janela                  text,
  volume_real             numeric,
  cmv_real                numeric,
  cotacao_spot_congelada  numeric,
  score_congelado         numeric,
  economia_calculada      numeric,
  created_at              timestamptz not null default now()
);

create index if not exists cmv_operations_user_data_idx
  on public.cmv_operations (user_id, data_operacao desc);

alter table public.cmv_operations enable row level security;

drop policy if exists "cmv_operations: dono gerencia" on public.cmv_operations;
create policy "cmv_operations: dono gerencia"
  on public.cmv_operations for all
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- ---------------------------------------------------------------------------
-- 4. page_views — analytics de visitas. Grava anônimo, só admin lê.
--    Schema conforme o SQL que o próprio painel de Analytics já documentava.
-- ---------------------------------------------------------------------------
create table if not exists public.page_views (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  path          text,
  page          text,
  referrer      text,
  utm_source    text,
  utm_medium    text,
  utm_campaign  text,
  visitor_id    text,
  session_id    text,
  device        text
);

create index if not exists page_views_created_at_idx on public.page_views (created_at desc);

alter table public.page_views enable row level security;

drop policy if exists "page_views: qualquer visitante registra" on public.page_views;
create policy "page_views: qualquer visitante registra"
  on public.page_views for insert
  to anon, authenticated
  with check (true);

drop policy if exists "page_views: admin lê" on public.page_views;
create policy "page_views: admin lê"
  on public.page_views for select
  to authenticated
  using (public.has_role(auth.uid(), 'admin'));

grant insert on public.page_views to anon, authenticated;
grant select on public.page_views to authenticated;

-- ---------------------------------------------------------------------------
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

-- ---------------------------------------------------------------------------
-- Notas para revisão
--
-- * Schema inferido, não recuperado. Os nomes e tipos vieram do que o código
--   grava e lê. Se o original tinha colunas que o app não usa, elas não estão
--   aqui — e nada vai reclamar por isso.
--
-- * my_assets e asset_alerts são opcionais. O app nunca lê delas: a watchlist
--   e os alertas do usuário ficam no user_metadata do Auth e no localStorage.
--   Criá-las só restaura o espelho para relatório.
--
-- * cmv_operations e stripe_leads são as que realmente fazem falta: o app lê
--   de ambas, então as telas de CMV e de leads ficam quebradas sem elas.
--
-- * page_views depende da função public.has_role(uuid, app_role), que já
--   existe neste projeto. Se o SELECT falhar para o admin, confira se o
--   usuário tem linha em public.user_roles com role = 'admin'.
--
-- * Nenhum comando aqui altera tabela existente. São apenas create if not
--   exists, policies e grants nas cinco tabelas novas.
-- ---------------------------------------------------------------------------
