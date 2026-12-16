create table public.ef_projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  notes jsonb not null default '{}'::jsonb
    check (jsonb_typeof(notes) = 'object' and octet_length(notes::text) <= 600000),
  revision uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create index ef_owner_created on public.ef_projects(owner_id, created_at);
alter table public.ef_projects enable row level security;
revoke all on public.ef_projects from public, anon, authenticated;
grant select, insert(notes), update(notes, revision) on public.ef_projects to authenticated;
create policy own_read on public.ef_projects for select to authenticated
 using (owner_id = (select auth.uid()));
create policy own_create on public.ef_projects for insert to authenticated
 with check (owner_id = (select auth.uid()));
create policy own_edit on public.ef_projects for update to authenticated
 using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
