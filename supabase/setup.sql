-- Tripperr
-- Run this in the Supabase SQL editor if the tables, grants, RLS, or Realtime
-- publication still need to be created or tightened.

create table if not exists public.trip_entries (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')),
  wallet text not null check (wallet in ('trip_fund', 'wallet')),
  wallet_owner text check (
    wallet_owner is null
    or wallet_owner in ('Ayya', 'Mallla', 'Amma', 'Appachchi')
  ),
  title text not null,
  amount numeric not null check (amount > 0),
  category text not null,
  person text not null,
  note text,
  created_by_email text not null,
  entry_date timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.trip_settings (
  key text primary key,
  value numeric not null,
  updated_at timestamptz not null default now()
);

insert into public.trip_settings (key, value)
values ('estimated_budget', 70000)
on conflict (key) do nothing;

grant select, insert, update, delete on public.trip_entries to authenticated;
grant select, insert, update, delete on public.trip_settings to authenticated;
grant select, insert, update, delete on public.trip_entries to service_role;
grant select, insert, update, delete on public.trip_settings to service_role;

alter table public.trip_entries enable row level security;
alter table public.trip_settings enable row level security;

create or replace function public.is_galle_trip_member()
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) in (
    'jethrof936@gmail.com',
    'fernandojoshua102@gmail.com',
    'chandifernando@gmail.com',
    'ajithfkumara@gmail.com'
  );
$$;

revoke all on function public.is_galle_trip_member() from public;
grant execute on function public.is_galle_trip_member() to authenticated;

drop policy if exists trip_entries_select on public.trip_entries;
drop policy if exists trip_entries_insert on public.trip_entries;
drop policy if exists trip_entries_update on public.trip_entries;
drop policy if exists trip_entries_delete on public.trip_entries;
drop policy if exists trip_settings_select on public.trip_settings;
drop policy if exists trip_settings_insert on public.trip_settings;
drop policy if exists trip_settings_update on public.trip_settings;

create policy trip_entries_select
  on public.trip_entries
  for select
  to authenticated
  using (public.is_galle_trip_member());

create policy trip_entries_insert
  on public.trip_entries
  for insert
  to authenticated
  with check (
    public.is_galle_trip_member()
    and lower(created_by_email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );

create policy trip_entries_update
  on public.trip_entries
  for update
  to authenticated
  using (public.is_galle_trip_member())
  with check (public.is_galle_trip_member());

create policy trip_entries_delete
  on public.trip_entries
  for delete
  to authenticated
  using (public.is_galle_trip_member());

create policy trip_settings_select
  on public.trip_settings
  for select
  to authenticated
  using (public.is_galle_trip_member());

create policy trip_settings_insert
  on public.trip_settings
  for insert
  to authenticated
  with check (public.is_galle_trip_member());

create policy trip_settings_update
  on public.trip_settings
  for update
  to authenticated
  using (public.is_galle_trip_member())
  with check (public.is_galle_trip_member());

alter table public.trip_entries replica identity full;
alter table public.trip_settings replica identity full;

do $$
begin
  alter publication supabase_realtime add table public.trip_entries;
exception
  when duplicate_object then null;
end $$;

do $$
begin
  alter publication supabase_realtime add table public.trip_settings;
exception
  when duplicate_object then null;
end $$;
