-- Run once in the Supabase SQL editor (or `supabase db push`).
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text,
  role text,
  spend_band text,
  kind text not null check (kind in ('report', 'price-alert')),
  wants_call boolean not null default false,
  report_token text not null,
  monthly_savings numeric
);

-- Row level security on with no policies: the browser's public key can read and write nothing.
-- Only the server, using the service role key, can add rows.
alter table public.leads enable row level security;
