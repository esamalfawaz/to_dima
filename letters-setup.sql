-- Applied to the site's Supabase project. New setup only; existing installations already have this migration.
create table public.dima_letters_to_asem (
  id uuid primary key default gen_random_uuid(),
  title text not null default '' check (char_length(title) <= 120),
  body text not null check (char_length(body) <= 12000 and char_length(btrim(body)) > 0),
  created_at timestamptz not null default now()
);
alter table public.dima_letters_to_asem enable row level security;
revoke all on public.dima_letters_to_asem from public, anon, authenticated;
grant insert (title, body) on public.dima_letters_to_asem to anon, authenticated;
grant select on public.dima_letters_to_asem to authenticated;
create policy "Visitors can send letters" on public.dima_letters_to_asem
  for insert to anon, authenticated with check (true);
create policy "Only site admins can read letters" on public.dima_letters_to_asem
  for select to authenticated using (
    (select auth.uid()) in (select user_id from public.admin_users)
  );
create index dima_letters_to_asem_created_at_idx on public.dima_letters_to_asem (created_at desc, id desc);
