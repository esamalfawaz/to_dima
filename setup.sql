-- نفّذ هذا الملف مرة واحدة في Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.feelings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  feeling_id uuid not null references public.feelings(id) on delete cascade,
  slot int not null check (slot between 1 and 20),
  verse_text text not null default '',
  verse_ref text not null default '',
  message text not null default '',
  updated_at timestamptz not null default now(),
  unique(feeling_id, slot)
);

alter table public.admins enable row level security;
alter table public.feelings enable row level security;
alter table public.entries enable row level security;

create or replace function public.is_site_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists(select 1 from public.admins where user_id = auth.uid()); $$;

drop policy if exists "public can read feelings" on public.feelings;
create policy "public can read feelings" on public.feelings for select to anon, authenticated using (true);
drop policy if exists "admins manage feelings" on public.feelings;
create policy "admins manage feelings" on public.feelings for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "public can read entries" on public.entries;
create policy "public can read entries" on public.entries for select to anon, authenticated using (true);
drop policy if exists "admins manage entries" on public.entries;
create policy "admins manage entries" on public.entries for all to authenticated using (public.is_site_admin()) with check (public.is_site_admin());

drop policy if exists "admins read admin list" on public.admins;
create policy "admins read admin list" on public.admins for select to authenticated using (public.is_site_admin());

-- بعد أول تسجيل دخول من admin.html، خذ User ID من Authentication > Users
-- ثم نفّذ: insert into public.admins(user_id) values ('ضع-UUID-هنا');
