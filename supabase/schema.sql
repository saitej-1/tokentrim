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
  monthly_savings numeric,
  verify_token text unique,
  verified_at timestamptz
);

-- For a table created before verification existed:
alter table public.leads add column if not exists verify_token text unique;
alter table public.leads add column if not exists verified_at timestamptz;

-- Only addresses that clicked the confirm link count as leads. Use this view, not the raw table.
create or replace view public.verified_leads as
  select id, created_at, verified_at, email, company, role, spend_band, kind, wants_call, report_token, monthly_savings
  from public.leads where verified_at is not null;

-- Row level security on with no policies: the browser's public key can read and write nothing.
-- Only the server, using the service role key, can add rows.
alter table public.leads enable row level security;

-- Newer Supabase projects do not grant table access automatically. Without this the server's
-- save fails with "permission denied for table leads" (found by the live email test).
grant select, insert, update, delete on public.leads to service_role;
grant select on public.verified_leads to service_role;

-- Retention: leads are kept for 12 months at most. There is no scheduled job; run this by hand.
-- delete from public.leads where created_at < now() - interval '12 months';
