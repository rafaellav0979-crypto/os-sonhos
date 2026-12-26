-- OS SONHOS: biblioteca independente de materiais do Tarô
-- Execute no SQL Editor do projeto Supabase usado pelo site.

create table if not exists public.tarot_library (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(trim(title)) between 1 and 180),
  description text not null default '',
  category text not null default 'Outros materiais',
  file_name text not null,
  file_size bigint not null check (file_size > 0 and file_size <= 52428800),
  content_type text not null,
  storage_path text not null unique,
  published boolean not null default true,
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now()
);

alter table public.tarot_library enable row level security;

drop policy if exists "Tarot materials are publicly readable" on public.tarot_library;
create policy "Tarot materials are publicly readable"
  on public.tarot_library for select
  to anon, authenticated
  using (published = true);

drop policy if exists "National admins manage tarot materials" on public.tarot_library;
create policy "National admins manage tarot materials"
  on public.tarot_library for all
  to authenticated
  using (
    exists (select 1 from public.profiles p
      where p.id = auth.uid() and p.platform_role = 'national_admin')
  )
  with check (
    created_by = auth.uid()
    and exists (select 1 from public.profiles p
      where p.id = auth.uid() and p.platform_role = 'national_admin')
  );

-- O bucket site-pdfs já é utilizado pela Biblioteca PDF e pelos materiais de Conhecimento.
-- As policies abaixo isolam o diretório tarot/ do usuário que está enviando.
drop policy if exists "National admins upload tarot files" on storage.objects;
create policy "National admins upload tarot files"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'site-pdfs'
    and (storage.foldername(name))[2] = 'tarot'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.profiles p
      where p.id = auth.uid() and p.platform_role = 'national_admin')
  );

drop policy if exists "National admins delete tarot files" on storage.objects;
create policy "National admins delete tarot files"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'site-pdfs'
    and (storage.foldername(name))[2] = 'tarot'
    and (storage.foldername(name))[1] = auth.uid()::text
    and exists (select 1 from public.profiles p
      where p.id = auth.uid() and p.platform_role = 'national_admin')
  );
