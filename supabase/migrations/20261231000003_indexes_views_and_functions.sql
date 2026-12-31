-- ============================================================================
-- Migration 03: Indexes, Shared Functions, Triggers & Aggregate Capacity View
-- Project: Vidhyan Cosmic Powers (Vijayanth Solar)
-- Phase 2 — Step 03
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Shared Utility Trigger: updated_at
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger trg_admin_profiles_updated_at
  before update on public.admin_profiles
  for each row execute function public.set_updated_at();

create trigger trg_media_assets_updated_at
  before update on public.media_assets
  for each row execute function public.set_updated_at();

create trigger trg_site_settings_updated_at
  before update on public.site_settings
  for each row execute function public.set_updated_at();

create trigger trg_navigation_items_updated_at
  before update on public.navigation_items
  for each row execute function public.set_updated_at();

create trigger trg_social_links_updated_at
  before update on public.social_links
  for each row execute function public.set_updated_at();

create trigger trg_pages_updated_at
  before update on public.pages
  for each row execute function public.set_updated_at();

create trigger trg_page_sections_updated_at
  before update on public.page_sections
  for each row execute function public.set_updated_at();

create trigger trg_businesses_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

create trigger trg_business_features_updated_at
  before update on public.business_features
  for each row execute function public.set_updated_at();

create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

create trigger trg_blog_categories_updated_at
  before update on public.blog_categories
  for each row execute function public.set_updated_at();

create trigger trg_blogs_updated_at
  before update on public.blogs
  for each row execute function public.set_updated_at();

create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

create trigger trg_faqs_updated_at
  before update on public.faqs
  for each row execute function public.set_updated_at();

create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- ----------------------------------------------------------------------------
-- Security Helper Functions (Non-recursive, locked search_path)
-- Used by RLS policies and Storage policies to verify active admin roles.
-- ----------------------------------------------------------------------------
create or replace function public.has_admin_role(required_roles public.admin_role[])
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.admin_profiles ap
    where ap.id = (select auth.uid())
      and ap.is_active = true
      and ap.role = any(required_roles)
  );
$$;

create or replace function public.is_active_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_admin_role(
    array['editor', 'admin', 'super_admin']::public.admin_role[]
  );
$$;

create or replace function public.can_manage_content()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_admin_role(
    array['editor', 'admin', 'super_admin']::public.admin_role[]
  );
$$;

create or replace function public.can_administer()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_admin_role(
    array['admin', 'super_admin']::public.admin_role[]
  );
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.has_admin_role(
    array['super_admin']::public.admin_role[]
  );
$$;

-- Restrict helper execution strictly to authenticated users (and service_role/postgres)
revoke execute on function public.has_admin_role(public.admin_role[]) from public, anon;
revoke execute on function public.is_active_admin() from public, anon;
revoke execute on function public.can_manage_content() from public, anon;
revoke execute on function public.can_administer() from public, anon;
revoke execute on function public.is_super_admin() from public, anon;

grant execute on function public.has_admin_role(public.admin_role[]) to authenticated;
grant execute on function public.is_active_admin() to authenticated;
grant execute on function public.can_manage_content() to authenticated;
grant execute on function public.can_administer() to authenticated;
grant execute on function public.is_super_admin() to authenticated;

-- ----------------------------------------------------------------------------
-- Anti-Privilege-Escalation Trigger on admin_profiles
-- Prevents any non-super_admin from modifying id, role, is_active, or email.
-- IMPORTANT: Runs as SECURITY INVOKER so current_user reflects the actual
-- caller role (e.g. 'authenticated'), never the function owner ('postgres').
-- ----------------------------------------------------------------------------
create or replace function public.prevent_admin_profile_escalation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if current_user in ('postgres', 'supabase_admin')
    or coalesce((select auth.role()), '') = 'service_role' then
    return new;
  end if;

  if not public.is_super_admin() then
    if new.id is distinct from old.id
      or new.role is distinct from old.role
      or new.is_active is distinct from old.is_active
      or new.email is distinct from old.email then
      raise exception 'Only a super_admin may modify admin role, status, id, or email.';
    end if;
  end if;

  return new;
end;
$$;

create trigger trg_admin_profiles_prevent_escalation
  before update on public.admin_profiles
  for each row execute function public.prevent_admin_profile_escalation();

revoke execute on function public.set_updated_at() from public, anon, authenticated;
revoke execute on function public.prevent_admin_profile_escalation() from public, anon, authenticated;

-- ----------------------------------------------------------------------------
-- Navigation Ancestor Visibility Helper (Cycle-safe, non-recursive RLS)
-- Returns true only if the item's parent chain has all ancestors visible.
-- ----------------------------------------------------------------------------
create or replace function public.is_navigation_parent_visible(p_parent_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  with recursive ancestors (id, parent_id, is_visible, path) as (
    select
      n.id,
      n.parent_id,
      n.is_visible,
      array[n.id]
    from public.navigation_items n
    where n.id = p_parent_id
    union all
    select
      parent.id,
      parent.parent_id,
      parent.is_visible,
      a.path || parent.id
    from public.navigation_items parent
    join ancestors a on a.parent_id = parent.id
    where not (parent.id = any(a.path))
  )
  select case
    when p_parent_id is null then true
    else exists (select 1 from ancestors)
      and not exists (select 1 from ancestors where is_visible = false)
  end;
$$;

revoke execute on function public.is_navigation_parent_visible(uuid) from public;
grant execute on function public.is_navigation_parent_visible(uuid) to anon, authenticated;

-- ----------------------------------------------------------------------------
-- Derived Aggregate View: project_capacity_summary
-- Calculates installed vs planned capacity dynamically from published projects.
-- Uses security_invoker = true so caller's RLS policies are always respected.
-- ----------------------------------------------------------------------------
create or replace view public.project_capacity_summary
with (security_invoker = true)
as
select
  p.business_id,
  b.slug as business_slug,
  p.capacity_type,
  count(p.id) as project_count,
  count(p.capacity_kw) as verified_capacity_count,
  coalesce(sum(p.capacity_kw), 0)::numeric(14, 3) as total_kw,
  round(coalesce(sum(p.capacity_kw), 0) / 1000.0, 3)::numeric(14, 3) as total_mw
from public.projects p
join public.businesses b on b.id = p.business_id
where p.status = 'published'
  and b.status = 'published'
  and b.is_visible = true
group by p.business_id, b.slug, p.capacity_type;

-- ----------------------------------------------------------------------------
-- Query-Driven Indexes
-- ----------------------------------------------------------------------------
-- Navigation & Social
create index idx_navigation_location_order
  on public.navigation_items (location, is_visible, display_order);
create index idx_navigation_parent_id
  on public.navigation_items (parent_id)
  where parent_id is not null;
create index idx_social_links_visible_order
  on public.social_links (is_visible, display_order);

-- Media Assets
create index idx_media_assets_bucket_public
  on public.media_assets (bucket_id, is_public, created_at desc);

-- Pages & Page Sections
create index idx_pages_status_slug
  on public.pages (status, slug);
create index idx_page_sections_page_order
  on public.page_sections (page_id, is_visible, status, display_order);

-- Businesses & Features
create index idx_businesses_status_order
  on public.businesses (status, is_visible, display_order);
create index idx_business_features_lookup
  on public.business_features (business_id, feature_group, is_visible, status, display_order);

-- Projects & Images
create index idx_projects_published_featured_order
  on public.projects (status, is_featured, display_order);
create index idx_projects_business_capacity
  on public.projects (business_id, capacity_type, status);
create index idx_projects_status_category
  on public.projects (project_status, status);
create index idx_project_images_project_order
  on public.project_images (project_id, display_order);

-- Blogs & Categories
create index idx_blogs_status_published_at
  on public.blogs (status, published_at desc);
create index idx_blogs_category_status
  on public.blogs (category_id, status, published_at desc);
create index idx_blogs_featured
  on public.blogs (status, is_featured, published_at desc)
  where is_featured = true;

-- Reviews & FAQs
create index idx_reviews_published_order
  on public.reviews (status, is_visible, display_order);
create index idx_faqs_scope_published_order
  on public.faqs (scope, status, is_visible, display_order);
create index idx_faqs_page_id
  on public.faqs (page_id)
  where page_id is not null;
create index idx_faqs_business_id
  on public.faqs (business_id)
  where business_id is not null;

-- Enquiries & Audit Logs
create index idx_enquiries_status_created
  on public.enquiries (enquiry_status, created_at desc);
create index idx_enquiries_assigned_to
  on public.enquiries (assigned_to)
  where assigned_to is not null;
create index idx_audit_logs_table_record
  on public.audit_logs (table_name, record_id, created_at desc);
create index idx_audit_logs_actor_created
  on public.audit_logs (actor_id, created_at desc);
