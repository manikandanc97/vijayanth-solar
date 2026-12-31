-- ============================================================================
-- Migration 05: Storage Buckets & Object RLS Policies
-- Project: Vidhyan Cosmic Powers (Vijayanth Solar)
-- Phase 2 — Step 03
-- ============================================================================

-- ----------------------------------------------------------------------------
-- 1. public-media: Public website images (hero, about, businesses, projects,
--    blogs, logo, OG images). Readable publicly; managed by content admins.
-- ----------------------------------------------------------------------------
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'public-media',
  'public-media',
  true,
  10485760, -- 10 MB
  array[
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/avif',
    'image/svg+xml'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- 2. private-documents: Protected administrative documents & internal files.
--    Strictly private; restricted to admin / super_admin only.
-- ----------------------------------------------------------------------------
insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'private-documents',
  'private-documents',
  false,
  20971520, -- 20 MB
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'text/csv',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- ----------------------------------------------------------------------------
-- Storage RLS Policies on storage.objects
-- (RLS is enabled by default on storage.objects in Supabase)
-- ----------------------------------------------------------------------------

-- public-media: public read
create policy "storage_public_media_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'public-media');

-- public-media: content admin upload/update/delete
create policy "storage_public_media_insert_admin"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'public-media'
    and public.can_manage_content()
  );

create policy "storage_public_media_update_admin"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'public-media'
    and public.can_manage_content()
  )
  with check (
    bucket_id = 'public-media'
    and public.can_manage_content()
  );

create policy "storage_public_media_delete_admin"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'public-media'
    and public.can_manage_content()
  );

-- private-documents: admin/super_admin only (never public or editor)
create policy "storage_private_documents_select_admin"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'private-documents'
    and public.can_administer()
  );

create policy "storage_private_documents_insert_admin"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'private-documents'
    and public.can_administer()
  );

create policy "storage_private_documents_update_admin"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'private-documents'
    and public.can_administer()
  )
  with check (
    bucket_id = 'private-documents'
    and public.can_administer()
  );

create policy "storage_private_documents_delete_admin"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'private-documents'
    and public.can_administer()
  );
