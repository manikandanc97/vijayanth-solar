-- ============================================================================
-- Migration 06: Durable Multi-Instance Admin Login Rate Limiting
-- Project: Vidhyan Cosmic Powers (Vijayanth Solar)
-- Phase 2 — Step 18: Private Demo Deployment Preparation
-- ============================================================================
-- Stores SHA-256 hashed rate-limit keys (never plaintext IPs or usernames) so
-- login abuse throttling persists across serverless instances and cold starts
-- without requiring a paid external cache service.
--
-- Strictly locked down: RLS enabled, zero privileges for anon/authenticated.
-- Only trusted server-side Route Handlers using SUPABASE_SECRET_KEY access it.

create table if not exists public.login_attempts (
  id uuid primary key default gen_random_uuid(),
  rate_key text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_login_attempts_rate_key_created_at
  on public.login_attempts (rate_key, created_at desc);

create index if not exists idx_login_attempts_created_at
  on public.login_attempts (created_at);

alter table public.login_attempts enable row level security;

revoke all on table public.login_attempts from public, anon, authenticated;
grant select, insert, delete on table public.login_attempts to service_role;
