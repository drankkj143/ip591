-- ШАГ 1. Вставь весь этот блок в Supabase → SQL Editor → Run.
create table public.profiles(
  id uuid primary key references auth.users(id) on delete cascade,
  login text unique not null,
  full_name text not null,
  role text not null default 'student' check (role in ('student','admin','superadmin')),
  subgroup smallint check (subgroup in (1,2)),
  eng_group smallint check (eng_group in (1,2)),
  group_code text not null default 'ИП591',
  must_change_password boolean not null default true,
  created_at timestamptz not null default now()
);
create table public.settings(
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz not null default now()
);
insert into public.settings(key,value) values ('overrides','{"endedFrom":{},"events":[]}') on conflict do nothing;

create function public.is_admin() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from public.profiles where id=auth.uid() and role in ('admin','superadmin')) $$;
create function public.is_superadmin() returns boolean language sql security definer set search_path=public stable as
$$ select exists(select 1 from public.profiles where id=auth.uid() and role='superadmin') $$;
create function public.password_changed() returns void language sql security definer set search_path=public as
$$ update public.profiles set must_change_password=false where id=auth.uid() $$;
grant execute on function public.password_changed() to authenticated;

alter table public.profiles enable row level security;
alter table public.settings enable row level security;
create policy "own profile" on public.profiles for select to authenticated using (id=auth.uid());
create policy "admins read profiles" on public.profiles for select to authenticated using (public.is_admin());
create policy "superadmin edits profiles" on public.profiles for update to authenticated
  using (public.is_superadmin()) with check (role in ('student','admin') or id=auth.uid());
create policy "read settings" on public.settings for select to anon, authenticated using (true);
create policy "admins insert settings" on public.settings for insert to authenticated with check (public.is_admin());
create policy "admins update settings" on public.settings for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- Права для Data API (в новых проектах Supabase таблицы по умолчанию закрыты, нужен явный GRANT)
grant usage on schema public to anon, authenticated;
grant select on public.settings to anon, authenticated;
grant insert, update on public.settings to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.profiles, public.settings to service_role;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_superadmin() to anon, authenticated;

-- ШАГ 2 (отдельно, после создания своего пользователя в Authentication → Users → Add user,
-- email = ТВОЙ_ЛОГИН@ip591.app, поставь галочку Auto Confirm User). Замени ТВОЙ_ЛОГИН и ФИО и запусти:
-- insert into public.profiles(id,login,full_name,role,must_change_password)
-- select id,'ТВОЙ_ЛОГИН','Фамилия Имя','superadmin',false from auth.users where email='ТВОЙ_ЛОГИН@ip591.app';
