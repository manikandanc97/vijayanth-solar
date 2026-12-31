-- ============================================================================
-- Migration 04: Table Grants & Row Level Security (RLS) Policies
-- Project: Vidhyan Cosmic Powers (Vijayanth Solar)
-- Phase 2 — Step 03
-- ============================================================================

-- ----------------------------------------------------------------------------
-- Reset default table privileges explicitly
-- ----------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;

-- Public read-only tables (further filtered by RLS to published/visible only)
grant select on table
  public.site_settings,
  public.navigation_items,
  public.social_links,
  public.media_assets,
  public.pages,
  public.page_sections,
  public.businesses,
  public.business_features,
  public.projects,
  public.project_images,
  public.blog_categories,
  public.blogs,
  public.reviews,
  public.faqs,
  public.project_capacity_summary
to anon, authenticated;

-- Anonymous enquiry submission is intentionally DISABLED at the database layer.
-- Future website enquiries must pass through the validated Next.js API Route
-- Handler (/api/enquiries) with Zod validation and abuse protection.
-- Active admins may insert manual enquiries directly when authenticated.
grant insert on table public.enquiries to authenticated;

-- Authenticated privileges (always strictly gated by RLS policies below)
grant select, insert, update, delete on table
  public.media_assets,
  public.navigation_items,
  public.social_links,
  public.pages,
  public.page_sections,
  public.businesses,
  public.business_features,
  public.projects,
  public.project_images,
  public.blog_categories,
  public.blogs,
  public.reviews,
  public.faqs
to authenticated;

grant update on table public.site_settings to authenticated;
grant select, update, delete on table public.enquiries to authenticated;
grant select, insert, update, delete on table public.admin_profiles to authenticated;
grant select, insert on table public.audit_logs to authenticated;

-- ----------------------------------------------------------------------------
-- Enable RLS on every application table
-- ----------------------------------------------------------------------------
alter table public.admin_profiles enable row level security;
alter table public.media_assets enable row level security;
alter table public.site_settings enable row level security;
alter table public.navigation_items enable row level security;
alter table public.social_links enable row level security;
alter table public.pages enable row level security;
alter table public.page_sections enable row level security;
alter table public.businesses enable row level security;
alter table public.business_features enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.blog_categories enable row level security;
alter table public.blogs enable row level security;
alter table public.reviews enable row level security;
alter table public.faqs enable row level security;
alter table public.enquiries enable row level security;
alter table public.audit_logs enable row level security;

-- ----------------------------------------------------------------------------
-- 1. admin_profiles
-- - Active admins can read their own profile.
-- - Super admins can read/insert/update/delete all profiles.
-- - Non-super-admins cannot change role, is_active, id, or email (trigger).
-- ----------------------------------------------------------------------------
create policy "admin_profiles_select_self"
  on public.admin_profiles for select
  to authenticated
  using (id = (select auth.uid()) or public.is_super_admin());

create policy "admin_profiles_insert_super_admin"
  on public.admin_profiles for insert
  to authenticated
  with check (public.is_super_admin());

create policy "admin_profiles_update_self_or_super_admin"
  on public.admin_profiles for update
  to authenticated
  using ((id = (select auth.uid()) and public.is_active_admin()) or public.is_super_admin())
  with check ((id = (select auth.uid()) and public.is_active_admin()) or public.is_super_admin());

create policy "admin_profiles_delete_super_admin"
  on public.admin_profiles for delete
  to authenticated
  using (public.is_super_admin());

-- ----------------------------------------------------------------------------
-- 2. media_assets
-- - Public sees metadata for public-media bucket items only.
-- - Content admins see and manage all media assets; private docs require admin.
-- ----------------------------------------------------------------------------
create policy "media_assets_select_public"
  on public.media_assets for select
  to anon, authenticated
  using (is_public = true and bucket_id = 'public-media');

create policy "media_assets_select_admin"
  on public.media_assets for select
  to authenticated
  using (
    (bucket_id = 'public-media' and public.can_manage_content())
    or public.can_administer()
  );

create policy "media_assets_insert_admin"
  on public.media_assets for insert
  to authenticated
  with check (
    (bucket_id = 'public-media' and public.can_manage_content())
    or (bucket_id = 'private-documents' and public.can_administer())
  );

create policy "media_assets_update_admin"
  on public.media_assets for update
  to authenticated
  using (
    (bucket_id = 'public-media' and public.can_manage_content())
    or (bucket_id = 'private-documents' and public.can_administer())
  )
  with check (
    (bucket_id = 'public-media' and public.can_manage_content())
    or (bucket_id = 'private-documents' and public.can_administer())
  );

create policy "media_assets_delete_admin"
  on public.media_assets for delete
  to authenticated
  using (
    (bucket_id = 'public-media' and public.can_manage_content())
    or (bucket_id = 'private-documents' and public.can_administer())
  );

-- ----------------------------------------------------------------------------
-- 3. site_settings (singleton)
-- ----------------------------------------------------------------------------
create policy "site_settings_select_public"
  on public.site_settings for select
  to anon, authenticated
  using (true);

create policy "site_settings_update_admin"
  on public.site_settings for update
  to authenticated
  using (public.can_administer())
  with check (public.can_administer());

-- ----------------------------------------------------------------------------
-- 4. navigation_items
-- ----------------------------------------------------------------------------
create policy "navigation_items_select_public"
  on public.navigation_items for select
  to anon, authenticated
  using (
    is_visible = true
    and public.is_navigation_parent_visible(parent_id)
  );

create policy "navigation_items_select_admin"
  on public.navigation_items for select
  to authenticated
  using (public.can_manage_content());

create policy "navigation_items_write_admin"
  on public.navigation_items for insert
  to authenticated
  with check (public.can_administer());

create policy "navigation_items_update_admin"
  on public.navigation_items for update
  to authenticated
  using (public.can_administer())
  with check (public.can_administer());

create policy "navigation_items_delete_admin"
  on public.navigation_items for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 5. social_links
-- ----------------------------------------------------------------------------
create policy "social_links_select_public"
  on public.social_links for select
  to anon, authenticated
  using (is_visible = true);

create policy "social_links_select_admin"
  on public.social_links for select
  to authenticated
  using (public.can_manage_content());

create policy "social_links_insert_admin"
  on public.social_links for insert
  to authenticated
  with check (public.can_administer());

create policy "social_links_update_admin"
  on public.social_links for update
  to authenticated
  using (public.can_administer())
  with check (public.can_administer());

create policy "social_links_delete_admin"
  on public.social_links for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 6. pages & 7. page_sections
-- ----------------------------------------------------------------------------
create policy "pages_select_published"
  on public.pages for select
  to anon, authenticated
  using (status = 'published');

create policy "pages_select_admin"
  on public.pages for select
  to authenticated
  using (public.can_manage_content());

create policy "pages_insert_admin"
  on public.pages for insert
  to authenticated
  with check (public.can_manage_content());

create policy "pages_update_admin"
  on public.pages for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "pages_delete_admin"
  on public.pages for delete
  to authenticated
  using (public.can_administer());

create policy "page_sections_select_published"
  on public.page_sections for select
  to anon, authenticated
  using (
    status = 'published'
    and is_visible = true
    and exists (
      select 1 from public.pages p
      where p.id = page_sections.page_id
        and p.status = 'published'
    )
  );

create policy "page_sections_select_admin"
  on public.page_sections for select
  to authenticated
  using (public.can_manage_content());

create policy "page_sections_insert_admin"
  on public.page_sections for insert
  to authenticated
  with check (public.can_manage_content());

create policy "page_sections_update_admin"
  on public.page_sections for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "page_sections_delete_admin"
  on public.page_sections for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 8. businesses & 9. business_features
-- ----------------------------------------------------------------------------
create policy "businesses_select_published"
  on public.businesses for select
  to anon, authenticated
  using (status = 'published' and is_visible = true);

create policy "businesses_select_admin"
  on public.businesses for select
  to authenticated
  using (public.can_manage_content());

create policy "businesses_insert_admin"
  on public.businesses for insert
  to authenticated
  with check (public.can_manage_content());

create policy "businesses_update_admin"
  on public.businesses for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "businesses_delete_admin"
  on public.businesses for delete
  to authenticated
  using (public.can_administer());

create policy "business_features_select_published"
  on public.business_features for select
  to anon, authenticated
  using (
    status = 'published'
    and is_visible = true
    and exists (
      select 1 from public.businesses b
      where b.id = business_features.business_id
        and b.status = 'published'
        and b.is_visible = true
    )
  );

create policy "business_features_select_admin"
  on public.business_features for select
  to authenticated
  using (public.can_manage_content());

create policy "business_features_insert_admin"
  on public.business_features for insert
  to authenticated
  with check (public.can_manage_content());

create policy "business_features_update_admin"
  on public.business_features for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "business_features_delete_admin"
  on public.business_features for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 10. projects & 11. project_images
-- ----------------------------------------------------------------------------
create policy "projects_select_published"
  on public.projects for select
  to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from public.businesses b
      where b.id = projects.business_id
        and b.status = 'published'
        and b.is_visible = true
    )
  );

create policy "projects_select_admin"
  on public.projects for select
  to authenticated
  using (public.can_manage_content());

create policy "projects_insert_admin"
  on public.projects for insert
  to authenticated
  with check (public.can_manage_content());

create policy "projects_update_admin"
  on public.projects for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "projects_delete_admin"
  on public.projects for delete
  to authenticated
  using (public.can_administer());

create policy "project_images_select_published"
  on public.project_images for select
  to anon, authenticated
  using (
    exists (
      select 1
      from public.projects p
      join public.businesses b on b.id = p.business_id
      join public.media_assets m on m.id = project_images.media_asset_id
      where p.id = project_images.project_id
        and p.status = 'published'
        and b.status = 'published'
        and b.is_visible = true
        and m.is_public = true
        and m.bucket_id = 'public-media'
    )
  );

create policy "project_images_select_admin"
  on public.project_images for select
  to authenticated
  using (public.can_manage_content());

create policy "project_images_insert_admin"
  on public.project_images for insert
  to authenticated
  with check (public.can_manage_content());

create policy "project_images_update_admin"
  on public.project_images for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "project_images_delete_admin"
  on public.project_images for delete
  to authenticated
  using (public.can_manage_content());

-- ----------------------------------------------------------------------------
-- 12. blog_categories & 13. blogs
-- ----------------------------------------------------------------------------
create policy "blog_categories_select_public"
  on public.blog_categories for select
  to anon, authenticated
  using (is_visible = true);

create policy "blog_categories_select_admin"
  on public.blog_categories for select
  to authenticated
  using (public.can_manage_content());

create policy "blog_categories_insert_admin"
  on public.blog_categories for insert
  to authenticated
  with check (public.can_manage_content());

create policy "blog_categories_update_admin"
  on public.blog_categories for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "blog_categories_delete_admin"
  on public.blog_categories for delete
  to authenticated
  using (public.can_administer());

create policy "blogs_select_published"
  on public.blogs for select
  to anon, authenticated
  using (
    status = 'published'
    and exists (
      select 1 from public.blog_categories c
      where c.id = blogs.category_id
        and c.is_visible = true
    )
  );

create policy "blogs_select_admin"
  on public.blogs for select
  to authenticated
  using (public.can_manage_content());

create policy "blogs_insert_admin"
  on public.blogs for insert
  to authenticated
  with check (public.can_manage_content());

create policy "blogs_update_admin"
  on public.blogs for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "blogs_delete_admin"
  on public.blogs for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 14. reviews
-- ----------------------------------------------------------------------------
create policy "reviews_select_published"
  on public.reviews for select
  to anon, authenticated
  using (status = 'published' and is_visible = true);

create policy "reviews_select_admin"
  on public.reviews for select
  to authenticated
  using (public.can_manage_content());

create policy "reviews_insert_admin"
  on public.reviews for insert
  to authenticated
  with check (public.can_manage_content());

create policy "reviews_update_admin"
  on public.reviews for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "reviews_delete_admin"
  on public.reviews for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 15. faqs
-- ----------------------------------------------------------------------------
create policy "faqs_select_published"
  on public.faqs for select
  to anon, authenticated
  using (
    status = 'published'
    and is_visible = true
    and (
      page_id is null
      or exists (
        select 1 from public.pages p
        where p.id = faqs.page_id
          and p.status = 'published'
      )
    )
    and (
      business_id is null
      or exists (
        select 1 from public.businesses b
        where b.id = faqs.business_id
          and b.status = 'published'
          and b.is_visible = true
      )
    )
  );

create policy "faqs_select_admin"
  on public.faqs for select
  to authenticated
  using (public.can_manage_content());

create policy "faqs_insert_admin"
  on public.faqs for insert
  to authenticated
  with check (public.can_manage_content());

create policy "faqs_update_admin"
  on public.faqs for update
  to authenticated
  using (public.can_manage_content())
  with check (public.can_manage_content());

create policy "faqs_delete_admin"
  on public.faqs for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 16. enquiries
-- - Direct anonymous writes are blocked at the DB layer so public enquiries
--   must pass through the future Next.js API Route Handler (/api/enquiries)
--   with Zod validation, rate limiting, and abuse protection.
-- - Never allow anon or non-admin authenticated users to read or write enquiries.
-- ----------------------------------------------------------------------------
create policy "enquiries_insert_admin"
  on public.enquiries for insert
  to authenticated
  with check (public.is_active_admin());

create policy "enquiries_select_admin"
  on public.enquiries for select
  to authenticated
  using (public.is_active_admin());

create policy "enquiries_update_admin"
  on public.enquiries for update
  to authenticated
  using (public.is_active_admin())
  with check (public.is_active_admin());

create policy "enquiries_delete_admin"
  on public.enquiries for delete
  to authenticated
  using (public.can_administer());

-- ----------------------------------------------------------------------------
-- 17. audit_logs
-- - Append-only. Only admin/super_admin can read. No update/delete via API.
-- ----------------------------------------------------------------------------
create policy "audit_logs_select_admin"
  on public.audit_logs for select
  to authenticated
  using (public.can_administer());

create policy "audit_logs_insert_admin"
  on public.audit_logs for insert
  to authenticated
  with check (
    public.is_active_admin()
    and actor_id = (select auth.uid())
    and (
      actor_email is null
      or actor_email = (
        select ap.email
        from public.admin_profiles ap
        where ap.id = (select auth.uid())
      )
    )
  );
