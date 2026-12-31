-- ============================================================================
-- Migration 02: Content, Portfolio, Editorial, Enquiry & Audit Tables
-- Project: Vidhyan Cosmic Powers (Vijayanth Solar)
-- Phase 2 — Step 03
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 6. pages
-- One row per public page. Stores hero copy, breadcrumbs, SEO metadata & state.
-- Layout, tokens, animations and component structures remain fixed in code.
-- ----------------------------------------------------------------------------
create table public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  route_path text not null unique,
  title text not null,
  hero_eyebrow text,
  hero_heading text,
  hero_heading_accent text,
  hero_description text,
  hero_image_id uuid references public.media_assets (id) on delete set null,
  breadcrumbs jsonb not null default '[]'::jsonb,
  seo_title text,
  seo_description text,
  canonical_path text,
  og_image_id uuid references public.media_assets (id) on delete set null,
  no_index boolean not null default false,
  status public.content_status not null default 'draft',
  is_placeholder boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint pages_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint pages_route_path_starts_slash check (route_path ~ '^/'),
  constraint pages_breadcrumbs_is_array check (jsonb_typeof(breadcrumbs) = 'array')
);

-- ----------------------------------------------------------------------------
-- 7. page_sections
-- Editable copy/media/CTA/visibility for fixed section slots on each page.
-- ----------------------------------------------------------------------------
create table public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages (id) on delete cascade,
  section_key text not null,
  eyebrow text,
  heading text,
  heading_accent text,
  description text,
  content jsonb not null default '{}'::jsonb,
  cta_label text,
  cta_href text,
  secondary_cta_label text,
  secondary_cta_href text,
  image_id uuid references public.media_assets (id) on delete set null,
  is_visible boolean not null default true,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint page_sections_page_key_unique unique (page_id, section_key),
  constraint page_sections_key_format check (section_key ~ '^[a-z0-9]+(?:[-_][a-z0-9]+)*$'),
  constraint page_sections_content_is_object check (jsonb_typeof(content) = 'object'),
  constraint page_sections_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 8. businesses
-- Core business lines: Solar Plant, Wind Mill, Power Sales (future EPC).
-- ----------------------------------------------------------------------------
create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  page_slug text,
  title text not null,
  short_title text not null,
  category_label text not null default '',
  summary text not null default '',
  description text not null default '',
  icon_name text,
  image_id uuid references public.media_assets (id) on delete set null,
  cta_label text,
  cta_href text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  status public.content_status not null default 'draft',
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint businesses_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint businesses_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 9. business_features
-- Structured, ordered items belonging to a business page (solutions, steps,
-- benefits, diagram stages, infrastructure pillars, flow nodes, sectors).
-- ----------------------------------------------------------------------------
create table public.business_features (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete cascade,
  feature_group public.business_feature_group not null,
  item_number text,
  tag text,
  label text,
  title text not null,
  subtitle text,
  description text not null default '',
  highlights jsonb not null default '[]'::jsonb,
  icon_name text,
  image_id uuid references public.media_assets (id) on delete set null,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  status public.content_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint business_features_highlights_is_array check (jsonb_typeof(highlights) = 'array'),
  constraint business_features_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 10. projects
-- Stores installed and planned capacities separately via capacity_type.
-- capacity_kw is a stored generated column normalizing kW/MW consistently.
-- Aggregate totals are derived via view public.project_capacity_summary.
-- ----------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses (id) on delete restrict,
  slug text not null unique,
  title text not null,
  category_label text not null,
  project_status public.project_status not null default 'ongoing',
  location text not null default '',
  capacity_type public.capacity_type not null,
  capacity_value numeric(12, 3),
  capacity_unit public.capacity_unit not null default 'kW',
  capacity_kw numeric(14, 3) generated always as (
    case
      when capacity_value is null then null
      when capacity_unit = 'MW' then capacity_value * 1000
      else capacity_value
    end
  ) stored,
  summary text not null default '',
  href text,
  icon_name text,
  cover_image_id uuid references public.media_assets (id) on delete set null,
  is_featured boolean not null default false,
  display_order integer not null default 0,
  status public.content_status not null default 'draft',
  is_placeholder boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint projects_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint projects_capacity_nonneg check (capacity_value is null or capacity_value >= 0),
  constraint projects_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 11. project_images
-- Ordered gallery images associated with each project.
-- ----------------------------------------------------------------------------
create table public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  media_asset_id uuid not null references public.media_assets (id) on delete restrict,
  alt_text_override text,
  caption text,
  is_cover boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  constraint project_images_unique_pair unique (project_id, media_asset_id),
  constraint project_images_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 12. blog_categories
-- ----------------------------------------------------------------------------
create table public.blog_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null unique,
  description text,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blog_categories_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint blog_categories_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 13. blogs
-- Editorial articles with structured JSONB content_blocks matching TS types.
-- ----------------------------------------------------------------------------
create table public.blogs (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.blog_categories (id) on delete restrict,
  author_id uuid references public.admin_profiles (id) on delete set null,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  content_blocks jsonb not null default '[]'::jsonb,
  reading_time_minutes integer not null default 1,
  cover_image_id uuid references public.media_assets (id) on delete set null,
  hero_image_id uuid references public.media_assets (id) on delete set null,
  seo_title text,
  seo_description text,
  is_featured boolean not null default false,
  is_placeholder boolean not null default false,
  status public.content_status not null default 'draft',
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint blogs_slug_format check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint blogs_content_blocks_is_array check (jsonb_typeof(content_blocks) = 'array'),
  constraint blogs_reading_time_positive check (reading_time_minutes >= 1)
);

-- ----------------------------------------------------------------------------
-- 14. reviews
-- Google Reviews (verified client reviews or explicitly flagged placeholders).
-- ----------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_name text not null,
  quote text not null,
  rating smallint,
  source_label text not null default 'Google Review',
  source_url text,
  display_order integer not null default 0,
  is_verified boolean not null default false,
  is_placeholder boolean not null default false,
  is_visible boolean not null default true,
  status public.content_status not null default 'draft',
  reviewed_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint reviews_rating_range check (rating is null or (rating >= 1 and rating <= 5)),
  constraint reviews_source_url_valid check (source_url is null or source_url ~* '^https?://'),
  constraint reviews_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 15. faqs
-- Shared FAQ table scoped by page, business, or global context.
-- ----------------------------------------------------------------------------
create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  scope public.faq_scope not null default 'global',
  page_id uuid references public.pages (id) on delete set null,
  business_id uuid references public.businesses (id) on delete set null,
  question text not null,
  answer text not null,
  display_order integer not null default 0,
  is_visible boolean not null default true,
  status public.content_status not null default 'draft',
  is_placeholder boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint faqs_question_nonempty check (char_length(trim(question)) > 0),
  constraint faqs_answer_nonempty check (char_length(trim(answer)) > 0),
  constraint faqs_order_nonneg check (display_order >= 0)
);

-- ----------------------------------------------------------------------------
-- 16. enquiries
-- Personal data restricted to admins. Anon may INSERT validated records only.
-- ----------------------------------------------------------------------------
create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  business_category text not null default '',
  message text not null default '',
  source public.enquiry_source not null default 'website_form',
  enquiry_status public.enquiry_status not null default 'new',
  admin_notes text,
  assigned_to uuid references public.admin_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enquiries_full_name_len check (char_length(trim(full_name)) between 2 and 100),
  constraint enquiries_email_len check (char_length(trim(email)) between 5 and 120),
  constraint enquiries_phone_len check (char_length(trim(phone)) between 10 and 20),
  constraint enquiries_category_len check (char_length(business_category) <= 100),
  constraint enquiries_message_len check (char_length(message) <= 1000)
);

-- ----------------------------------------------------------------------------
-- 17. audit_logs
-- Append-only administrative audit log. Readable by admin/super_admin only.
-- ----------------------------------------------------------------------------
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.admin_profiles (id) on delete set null,
  actor_email text,
  action text not null,
  table_name text not null,
  record_id text,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz not null default now(),
  constraint audit_logs_action_nonempty check (char_length(trim(action)) > 0),
  constraint audit_logs_table_name_nonempty check (char_length(trim(table_name)) > 0)
);
