-- Validate new writes without rewriting existing projects.
create function public.ef_check_project() returns trigger
language plpgsql security invoker set search_path = '' as $$
declare
  field jsonb;
begin
  if tg_op = 'INSERT' then
    -- Serialize concurrent project creation for this owner.
    perform pg_advisory_xact_lock(hashtextextended(new.owner_id::text, 0));
    if (select count(*) from public.ef_projects where owner_id = new.owner_id) >= 50 then
      raise exception 'Project limit reached' using errcode = 'P0050';
    end if;
  elsif new.revision = old.revision then
    raise exception 'New revision required' using errcode = '23514';
  end if;
  if jsonb_typeof(new.notes) <> 'object' then
    raise exception 'Expected a project object' using errcode = '23514';
  end if;
  for field in select value from jsonb_each(new.notes) loop
    if jsonb_typeof(field) <> 'array' then
      raise exception 'Expected a list of answers' using errcode = '23514';
    end if;
    if exists (select from jsonb_array_elements(field) as answers(answer)
               where jsonb_typeof(answer) <> 'string' or length(answer #>> '{}') > 5000) then
      raise exception 'Invalid project answer' using errcode = '23514';
    end if;
  end loop;
  return new;
end;
$$;
revoke execute on function public.ef_check_project() from public, anon, authenticated;
create trigger ef_check_project before insert or update on public.ef_projects
for each row execute function public.ef_check_project();

grant delete on public.ef_projects to authenticated;
create policy own_delete on public.ef_projects for delete to authenticated
using (owner_id = (select auth.uid()));
