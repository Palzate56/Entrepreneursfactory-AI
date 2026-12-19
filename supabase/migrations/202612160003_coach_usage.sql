-- One counter per account, reset lazily on the next UTC day.
create table public.ef_coach_usage (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  usage_day date not null,
  attempts integer not null check (attempts between 1 and 5)
);
alter table public.ef_coach_usage enable row level security;
revoke all on public.ef_coach_usage from public, anon, authenticated;

-- Only the caller's own allowance can be consumed. Concurrent writes lock the same row.
create function public.ef_reserve_coaching() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  today date := (now() at time zone 'UTC')::date;
begin
  if auth.uid() is null then return false; end if;
  insert into public.ef_coach_usage as usage(owner_id, usage_day, attempts)
    values (auth.uid(), today, 1)
    on conflict (owner_id) do update set
      usage_day = today,
      attempts = case when usage.usage_day < today then 1 else usage.attempts + 1 end
    where usage.usage_day < today or (usage.usage_day = today and usage.attempts < 5);
  return found;
end;
$$;
revoke all on function public.ef_reserve_coaching() from public, anon, authenticated;
grant execute on function public.ef_reserve_coaching() to authenticated;
