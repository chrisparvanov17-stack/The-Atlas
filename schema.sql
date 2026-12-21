-- The Atlas: run once in Supabase -> SQL Editor -> New query -> Run.
-- 1) Who may play, and which game profile each email owns (krisg = you, nikol = Nikol).
--    Put the real emails below, in lowercase.
create table if not exists public.members (email text primary key, profile text not null unique);
insert into public.members(email, profile) values
  ('YOUR_EMAIL@example.com', 'krisg'),
  ('NIKOL_EMAIL@example.com', 'nikol')
on conflict (email) do update set profile = excluded.profile;
alter table public.members enable row level security;
create policy "members read self" on public.members for select to authenticated
  using (email = lower(auth.jwt()->>'email'));

create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.members where email = lower(auth.jwt()->>'email'))
$$;
create or replace function public.my_profile() returns text
language sql stable security definer set search_path = public as $$
  select profile from public.members where email = lower(auth.jwt()->>'email')
$$;

-- 2) Saved data. kids/<profile> = game progress (both players can see it,
--    only the email that owns that profile can change it). data/users/<id>/... = private.
create table if not exists public.docs (
  path text primary key,
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.docs enable row level security;
create policy "read family or own" on public.docs for select to authenticated
  using (public.is_member() and (path like 'kids/%' or owner = auth.uid()));
create policy "insert own" on public.docs for insert to authenticated
  with check (public.is_member() and owner = auth.uid()
    and (path = 'kids/' || public.my_profile() or path like 'data/users/' || auth.uid()::text || '/%'));
create policy "update own" on public.docs for update to authenticated
  using (owner = auth.uid()) with check (owner = auth.uid()
    and (path = 'kids/' || public.my_profile() or path like 'data/users/' || auth.uid()::text || '/%'));
create policy "delete own" on public.docs for delete to authenticated
  using (owner = auth.uid());

-- 3) Live updates for saved data.
alter publication supabase_realtime add table public.docs;

-- 4) Live play channel: only members may join or send.
create policy "members can listen" on realtime.messages for select to authenticated using (public.is_member());
create policy "members can send" on realtime.messages for insert to authenticated with check (public.is_member());

-- 5) Let signed-in players use the tables through the API.
grant usage on schema public to authenticated;
grant select on public.members to authenticated;
grant select, insert, update, delete on public.docs to authenticated;
grant execute on function public.is_member() to authenticated;
grant execute on function public.my_profile() to authenticated;

-- 6) Open sign-up (2026-12-21): any signed-in email can create its own profile.
--    The profile id is made here on the server; names and badges are visible to players, emails are not.
alter table public.members add column if not exists name text;
alter table public.members add column if not exists icon text;
create or replace function public.join_atlas(p_name text, p_icon text) returns text
language plpgsql security definer set search_path = public as $$
declare e text := lower(auth.jwt()->>'email'); p text;
begin
  if e is null or e = '' then raise exception 'not signed in'; end if;
  select profile into p from members where email = e;
  if p is not null then return p; end if;
  if coalesce(trim(p_name), '') = '' then raise exception 'name required'; end if;
  p := 'p' || substr(md5(e || clock_timestamp()::text), 1, 10);
  insert into members(email, profile, name, icon) values (e, p, left(trim(p_name), 24), left(coalesce(p_icon, ''), 8));
  return p;
end $$;
create or replace function public.list_players() returns table(profile text, name text, icon text)
language sql stable security definer set search_path = public as $$
  select profile, name, icon from public.members where public.is_member()
$$;
revoke all on function public.join_atlas(text, text) from public, anon;
revoke all on function public.list_players() from public, anon;
grant execute on function public.join_atlas(text, text) to authenticated;
grant execute on function public.list_players() to authenticated;
update public.members set name = 'Никол', icon = '🦄' where profile = 'nikol' and name is null;
update public.members set name = 'Kris', icon = '🧙' where profile = 'krisg' and name is null;
