-- ============================================================================
-- Migration 01: Core Schema, Extensions, Enums & Foundation Tables
-- Project: Vidhyan Cosmic Powers (Vijayanth Solar)
-- Phase 2 — Step 03
-- ============================================================================

-- Enable pgcrypto for gen_random_uuid() (usually enabled by default in Supabase)
create extension if not exists pgcrypto with schema extensions;

-- ----------------------------------------------------------------------------
-- Domain Enums
-- ----------------------------------------------------------------------------
create type public.admin_role as enum (
  'editor',
  'admin',
  'super_admin'
);

create type public.content_status as enum (
  'draft',
  'published',
  'archived'
);

create type public.nav_location as enum (
  'header',
  'footer'
);

create type public.social_platform as enum (
  'whatsapp',
  'facebook',
  'instagram',
  'linkedin'
);

create type public.project_status as enum (
  'completed',
  'ongoing'
);

create type public.capacity_type as enum (
  'installed',
  'planned'
);

create type public.capacity_unit as enum (
  'kW',
  'MW'
);

create type public.business_feature_group as enum (
  'solution',
  'process_step',
  'benefit',
  'diagram_stage',
  'infrastructure',
  'flow_node',
  'sector',
  'highlight'
);

create type public.faq_scope as enum (
  'home',
  'solar-plant',
  'wind-mill',
  'power-sales',
  'contact',
  'global'
);

create type public.enquiry_status as enum (
  'new',
  'in_review',
  'contacted',
  'closed',
  'spam'
);

create type public.enquiry_source as enum (
  'website_form',
  'whatsapp',
  'manual'
);

-- ----------------------------------------------------------------------------
-- 1. admin_profiles
-- Server-managed role table linked to auth.users.
-- Users cannot self-assign or escalate their role or is_active flag.
-- ----------------------------------------------------------------------------
create table public.admin_profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  full_name text not null default '',
  role public.admin_role not null default 'editor',
  is_active boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint admin_profiles_email_nonempty check (char_length(trim(email)) > 3)
);

-- ----------------------------------------------------------------------------
-- 2. media_assets
-- Central metadata registry for files stored in Supabase Storage buckets.
-- ----------------------------------------------------------------------------
create table public.media_assets (
  id uuid primary key default gen_random_uuid(),
  bucket_id text not null,
  storage_path text not null,
  public_url text,
  file_name text not null,
  alt_text text not null default '',
  caption text,
  mime_type text not null,
  byte_size bigint not null default 0,
  width integer,
  height integer,
  is_public boolean not null default true,
  is_illustrative boolean not null default false,
  uploaded_by uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint media_assets_bucket_path_unique unique (bucket_id, storage_path),
  constraint media_assets_bucket_valid check (bucket_id in ('public-media', 'private-documents')),
  constraint media_assets_byte_size_nonneg check (byte_size >= 0),
  constraint media_assets_dimensions_valid check (
    (width is null or width > 0) and (height is null or height > 0)
  )
);

-- ----------------------------------------------------------------------------
-- 3. site_settings (Singleton Row: id = 1)
-- Global company identity, contact info, map configuration & default SEO.
-- ----------------------------------------------------------------------------
create table public.site_settings (
  id smallint primary key default 1,
  company_name text not null,
  brand_subtitle text not null default '',
  tagline text not null default '',
  description text not null default '',
  logo_media_id uuid references public.media_assets (id) on delete set null,
  logo_dark_media_id uuid references public.media_assets (id) on delete set null,
  default_og_media_id uuid references public.media_assets (id) on delete set null,
  phone text,
  email text,
  whatsapp_number text,
  address text,
  working_hours text,
  map_title text,
  map_description text,
  map_status_label text,
  map_directions_url text,
  map_latitude numeric(9, 6),
  map_longitude numeric(9, 6),
  default_seo_title text,
  default_seo_description text,
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint site_settings_singleton check (id = 1),
  constraint site_settings_company_name_nonempty check (char_length(trim(company_name)) > 0),
  constraint site_settings_coords_valid check (
    (map_latitude is null or (map_latitude >= -90 and map_latitude <= 90))
    and (map_longitude is null or (map_longitude >= -180 and map_longitude <= 180))
  ),
  constraint site_settings_directions_url_valid check (
    map_directions_url is null or map_directions_url ~* '^https?://'
  )
);

-- ----------------------------------------------------------------------------
-- 4. navigation_items
-- Hierarchical header/footer links (shared source of truth across breakpoints).
-- ----------------------------------------------------------------------------
create table public.navigation_items (
  id uuid primary key default gen_random_uuid(),
  location public.nav_location not null default 'header',
  parent_id uuid references public.navigation_items (id) on delete cascade,
  label text not null,
  href text not null,
  description text,
  icon_name text,
  is_external boolean not null default false,
  is_pending_route boolean not null default false,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint navigation_items_label_nonempty check (char_length(trim(label)) > 0),
  constraint navigation_items_href_nonempty check (char_length(trim(href)) > 0),
  constraint navigation_items_order_nonneg check (display_order >= 0),
  constraint navigation_items_no_self_parent check (parent_id is null or parent_id <> id)
);

-- ----------------------------------------------------------------------------
-- 5. social_links
-- Verified/unverified social channels displayed in header, footer & contact page.
-- ----------------------------------------------------------------------------
create table public.social_links (
  id uuid primary key default gen_random_uuid(),
  platform public.social_platform not null unique,
  label text not null,
  href text,
  is_verified boolean not null default false,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint social_links_label_nonempty check (char_length(trim(label)) > 0),
  constraint social_links_order_nonneg check (display_order >= 0),
  constraint social_links_href_valid check (
    href is null or href ~* '^(https?://|mailto:|tel:)'
  )
);
