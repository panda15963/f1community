-- Create public Supabase Storage bucket for user profile avatars (max 2MB, images only)

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do update
  set public = true,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Upload avatars during signup or signed in" on storage.objects;
create policy "Upload avatars during signup or signed in"
  on storage.objects for insert
  to anon, authenticated
  with check (bucket_id = 'avatars');

drop policy if exists "Authenticated update own avatars" on storage.objects;
create policy "Authenticated update own avatars"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'avatars');

drop policy if exists "Authenticated delete own avatars" on storage.objects;
create policy "Authenticated delete own avatars"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'avatars');
