-- Registro dos eventos do Stripe já processados pela function stripe-webhook.
-- Serve para idempotência: o Stripe reentrega o mesmo evento várias vezes, e sem isto
-- uma venda poderia criar usuário duas vezes ou disparar o e-mail de acesso repetido.
-- Também é o lugar onde se olha o que deu errado numa venda ("detail").

create table if not exists public.stripe_events (
  id          text primary key,            -- o event.id do Stripe (evt_...)
  type        text not null,
  ok          boolean,                     -- null = em processamento; false = falhou e será reentregue
  detail      text,
  received_at timestamptz not null default now(),
  handled_at  timestamptz
);

create index if not exists stripe_events_received_at_idx
  on public.stripe_events (received_at desc);

-- Só a service_role (usada pela edge function) toca nesta tabela. Nenhum cliente lê.
alter table public.stripe_events enable row level security;

comment on table public.stripe_events is
  'Eventos do Stripe processados pela function stripe-webhook. Idempotência e diagnóstico de vendas.';
