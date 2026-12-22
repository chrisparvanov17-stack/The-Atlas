-- The Atlas: public chat. Run once in Supabase -> SQL Editor (safe to run again).
-- Everything that matters is decided here, not in the page:
--   * players write only through chat_send(); nobody can insert into the table directly
--   * everyone may send the ready-made phrases; free typing only after an admin approves the player
--   * bad words (Bulgarian, Bulgarian in Latin letters, English), links, emails and phone numbers are refused
--   * a parent can switch the chat off for one login with a PIN; an admin can pause it for everyone

create table if not exists public.chat_msgs (
  id bigint generated always as identity primary key,
  profile text not null, name text not null, icon text not null default '',
  kind text not null check (kind in ('q','t')), body text not null,
  created_at timestamptz not null default now()
);
create index if not exists chat_msgs_time on public.chat_msgs(created_at);
create table if not exists public.chat_people (
  profile text primary key references public.members(profile) on update cascade on delete cascade,
  admin boolean not null default false, can_type boolean not null default false, asked_at timestamptz,
  muted_until timestamptz, last_at timestamptz, burst int not null default 0, burst_at timestamptz,
  strikes int not null default 0, strike_at timestamptz,
  off boolean not null default false, pin text, pin_tries int not null default 0, pin_at timestamptz
);
create table if not exists public.chat_reports (
  id bigint generated always as identity primary key,
  msg_id bigint not null, profile text not null, body text not null, reporter text not null,
  created_at timestamptz not null default now(), done boolean not null default false, unique (msg_id, reporter)
);
create table if not exists public.chat_phrases (id int primary key, body text not null, emoji boolean not null default false);
create table if not exists public.chat_words (pattern text primary key);
create table if not exists public.chat_state (one boolean primary key default true check (one), paused boolean not null default false);
insert into public.chat_state(one) values (true) on conflict do nothing;

insert into public.chat_phrases(id, body, emoji) values
 (1,'Здравейте!',false),(2,'Как сте?',false),(3,'Добре съм!',false),(4,'Да!',false),(5,'Не, благодаря',false),(6,'Благодаря!',false),
 (7,'Кой иска да играем заедно?',false),(8,'Аз искам!',false),(9,'Помогнете ми с чудовището!',false),(10,'Идвам да помогна!',false),
 (11,'Чакайте ме!',false),(12,'Кой иска дуел на арената?',false),(13,'Аз съм в селото',false),(14,'Аз съм в подземието',false),
 (15,'Къде сте?',false),(16,'Браво!',false),(17,'Успях!',false),(18,'Опитай пак, ще стане!',false),(19,'Този урок е труден',false),
 (20,'Научих нова руна!',false),(21,'Имам ново заклинание!',false),(22,'Имам ново ниво!',false),(23,'Отивам да уча',false),(24,'Чао, до скоро!',false),
 (101,'👋',true),(102,'😀',true),(103,'😂',true),(104,'❤️',true),(105,'👍',true),(106,'🎉',true),(107,'⭐',true),(108,'🔥',true),(109,'😮',true),(110,'😢',true),(111,'🐉',true),(112,'🏆',true)
on conflict (id) do update set body = excluded.body, emoji = excluded.emoji;

-- Regular expressions over the text after chat_latin(): one list covers Cyrillic and Latin spelling.
insert into public.chat_words(pattern) values
 ('\m(kur|kura|kurut|kurove|kurovete|kuro|kurec|huy|hui|huya|huyo|huevo)\M'),('\mputk'),('\mpi[cs]hk'),('\mpi4k'),('\mkurv'),('\m(pederas|pederug|pedal[^i]?\M|pedof)'),
 ('\m(na|pre|za|raz|iz|ot|po|v|u|do|pro)?eb(a|e|i|u|nal|nat|nah)(?!y|n[ei]z|ru|rd|oni)'),('\mshiban'),('\mmam(ka|icata|ita|a) ?(ti|mu|i|vi|im)\M'),('\mmayka ti\M'),
 ('\m(guz|guza|guzove)\M'),('\mla[iy]n(o|a|ar|yan)'),('\mmrusni'),('\m(suka|suki)\M'),('\mizrod'),('\midiot'),('\mtup(ak|ach|anar|a[kc])'),('\mglupak'),('\mdebil'),
 ('\moligofren'),('\mmaloum'),('\mkreten'),('\mimbecil'),('\murod(a|i|liv)?\M'),('\m(seks|sex)'),('\mporn'),('\m(cic[ai]|cicki|penis|vagina)\M'),
 ('\mubiy se'),('\mubii se'),('\msamoubi'),('\mshte te (ubi|prebi)'),('\m(cigan|mangal)'),
 ('fuck'),('\mfuk'),('\mshit(?!ak)'),('\mbul+shit'),('\mbitch'),('\mcunt'),('\m(dick|cock|ass|arse|cum|rape|raped|rapist|kys|stfu|wtf|milf|boobs|tits)\M'),
 ('\mas+hole'),('\mdumb ?as+'),('\mbastard'),('\mslut'),('\mwhore'),('nigg(a|er)'),('\mfag+(ot|s|\M)'),('\mretard'),('\mpus+y'),('\mkill (yourself|urself|u|you)\M'),('\m(hitler|nazi|naci)'),('\mheil\M')
on conflict do nothing;

create or replace function public.chat_latin(t text) returns text language plpgsql immutable set search_path = public as $$
begin
  t := translate(lower(t), 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯЁЫЭЍѝ', 'абвгдежзийклмнопрстуфхцчшщъьюяёыэии');
  t := replace(replace(replace(replace(replace(replace(t,'щ','sht'),'ш','sh'),'ч','ch'),'ж','zh'),'ю','yu'),'я','ya');
  return translate(t, 'абвгдезийклмнопрстуфхцъёыэь', 'abvgdeziyklmnoprstufhcueie');
end $$;

create or replace function public.chat_bad(p text) returns boolean language plpgsql stable security definer set search_path = public as $$
declare t text; v text; w text; forms text[] := '{}';
begin
  p := regexp_replace(normalize(coalesce(p,''), NFKC), '[\u00ad\u200b-\u200f\u2060\ufeff\u0300-\u0305\u0307-\u036f]', '', 'g');
  p := translate(lower(p), 'АБВГДЕЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЬЮЯ', 'абвгдежзийклмнопрстуфхцчшщъьюя');
  -- links, emails, social handles, phone numbers
  if p ~ '(https?:|www\.|@|\m[a-z0-9-]+\.(com|net|org|bg|gg|io|me|tv|ru|eu|info|app|link|xyz|co)\M)' then return true; end if;
  if p ~ '[0-9]{7,}|(\+|\m0)[0-9][0-9 ()./-]{6,}' then return true; end if;
  foreach v in array array[p, translate(p, 'aceopxykmhbtu', 'асеорхукмнвти')] loop
    t := chat_latin(v);
    foreach w in array array[t, translate(t, '013457$!|', 'oieastsii'), replace(replace(t,'4','ch'),'6','sh')] loop
      w := regexp_replace(w, '(\w)[*_.\-]+(?=\w)', '\1', 'g');                 -- f.u.c.k
      w := regexp_replace(regexp_replace(w, '[^a-z0-9]+', ' ', 'g'), '\m(\w) (?=\w\M)', '\1', 'g'); -- f u c k
      forms := forms || w || regexp_replace(w, '([a-z])\1+', '\1', 'g');
    end loop;
  end loop;
  return exists (select 1 from chat_words c, unnest(forms) f where f ~ c.pattern);
end $$;

create or replace function public.chat_is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select admin from chat_people where profile = my_profile()), false) $$;
create or replace function public.chat_can_read() returns boolean language sql stable security definer set search_path = public as $$
  select my_profile() is not null and not coalesce((select off from chat_people where profile = my_profile()), false)
     and (chat_is_admin() or not (select paused from chat_state)) $$;

-- what the page needs to draw itself
create or replace function public.chat_me() returns jsonb language plpgsql security definer set search_path = public as $$
declare me text := my_profile(); r chat_people;
begin
  if me is null then return null; end if;
  insert into chat_people(profile) values (me) on conflict do nothing;
  select * into r from chat_people where profile = me;
  return jsonb_build_object('profile', me, 'admin', r.admin, 'can_type', r.can_type or r.admin, 'asked', r.asked_at is not null, 'off', r.off, 'has_pin', r.pin is not null,
    'muted_until', case when r.muted_until > now() then r.muted_until end, 'paused', (select paused from chat_state),
    'phrases', (select jsonb_agg(jsonb_build_object('id', id, 'b', body, 'e', emoji) order by id) from chat_phrases));
end $$;

-- returns 'ok' or the reason it was not sent: no_profile, off, paused, muted, slow, not_allowed, empty, bad
create or replace function public.chat_send(p_phrase int default null, p_text text default null) returns text
language plpgsql security definer set search_path = public as $$
declare me text := my_profile(); r chat_people; m members; b text; k text;
begin
  if me is null then return 'no_profile'; end if;
  insert into chat_people(profile) values (me) on conflict do nothing;
  select * into r from chat_people where profile = me for update;
  if r.off then return 'off'; end if;
  if (select paused from chat_state) and not r.admin then return 'paused'; end if;
  if r.muted_until > now() then return 'muted'; end if;
  if r.last_at > now() - interval '1500 milliseconds' then return 'slow'; end if;
  if r.burst_at is null or r.burst_at < now() - interval '1 minute' then r.burst := 0; r.burst_at := now(); end if;
  if r.burst >= 12 then return 'slow'; end if;
  update chat_people set last_at = now(), burst = r.burst + 1, burst_at = r.burst_at where profile = me;
  if p_phrase is not null then
    k := 'q'; select body into b from chat_phrases where id = p_phrase;
  else
    if not (r.can_type or r.admin) then return 'not_allowed'; end if;
    k := 't'; b := left(btrim(regexp_replace(coalesce(p_text,''), '[[:cntrl:][:space:]]+', ' ', 'g')), 160);
  end if;
  if coalesce(b,'') = '' then return 'empty'; end if;
  if k = 't' and chat_bad(b) then
    -- three refused messages within an hour: a ten minute break
    r.strikes := case when r.strike_at > now() - interval '1 hour' then r.strikes + 1 else 1 end;
    update chat_people set strikes = r.strikes % 3, strike_at = now(),
      muted_until = case when r.strikes >= 3 and not r.admin then now() + interval '10 minutes' else muted_until end where profile = me;
    return 'bad';
  end if;
  select * into m from members where profile = me;
  insert into chat_msgs(profile, name, icon, kind, body)
    values (me, case when coalesce(m.name,'') = '' or chat_bad(m.name) then 'Играч' else left(m.name, 24) end, coalesce(m.icon,''), k, b);
  delete from chat_msgs where created_at < now() - interval '14 days';
  return 'ok';
end $$;

create or replace function public.chat_ask() returns void language sql security definer set search_path = public as $$
  insert into chat_people(profile, asked_at) select my_profile(), now() where my_profile() is not null
  on conflict (profile) do update set asked_at = coalesce(chat_people.asked_at, now()) $$;

-- a reported message is copied for the admins; three different players reporting it removes it
create or replace function public.chat_report(p_id bigint) returns void language plpgsql security definer set search_path = public as $$
declare me text := my_profile(); m chat_msgs;
begin
  if me is null or not chat_can_read() then return; end if;
  select * into m from chat_msgs where id = p_id; if m.id is null or m.profile = me then return; end if;
  insert into chat_reports(msg_id, profile, body, reporter) values (m.id, m.profile, m.body, me) on conflict do nothing;
  if (select count(*) from chat_reports where msg_id = m.id) >= 3 then delete from chat_msgs where id = m.id; end if;
end $$;

-- the parents' switch for this login: the first time sets the PIN, afterwards the same PIN is needed
create or replace function public.chat_parent(p_off boolean, p_pin text) returns text language plpgsql security definer set search_path = public as $$
declare me text := my_profile(); r chat_people; h text;
begin
  if me is null then return 'no_profile'; end if;
  if coalesce(p_pin,'') !~ '^[0-9]{4,8}$' then return 'pin'; end if;
  insert into chat_people(profile) values (me) on conflict do nothing;
  select * into r from chat_people where profile = me for update;
  h := encode(sha256(convert_to(me || ':' || p_pin, 'UTF8')), 'hex');
  if r.pin is not null and r.pin <> h then
    if r.pin_at > now() - interval '1 hour' and r.pin_tries >= 5 then return 'wait'; end if;
    update chat_people set pin_tries = case when pin_at > now() - interval '1 hour' then pin_tries + 1 else 1 end, pin_at = now() where profile = me;
    return 'wrong';
  end if;
  if r.pin is not null and r.pin_at > now() - interval '1 hour' and r.pin_tries >= 5 then return 'wait'; end if;
  update chat_people set off = p_off, pin = h, pin_tries = 0 where profile = me;
  return 'ok';
end $$;

-- admins: the list of players, and one function for every action
create or replace function public.chat_admin_list() returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not chat_is_admin() then return null; end if;
  return jsonb_build_object('paused', (select paused from chat_state),
   'people', (select coalesce(jsonb_agg(jsonb_build_object('p', m.profile, 'n', coalesce(m.name,'Играч'), 'i', coalesce(m.icon,''), 'admin', coalesce(c.admin,false), 'can', coalesce(c.can_type,false),
      'asked', c.asked_at is not null and not c.can_type, 'off', coalesce(c.off,false), 'pin', c.pin is not null, 'muted', case when c.muted_until > now() then c.muted_until end) order by (c.asked_at is not null and not c.can_type) desc nulls last, m.name), '[]')
      from members m left join chat_people c using (profile)),
   'reports', (select coalesce(jsonb_agg(x), '[]') from (select r.msg_id as id, r.profile as p, max(coalesce(m.name,'Играч')) as n, r.body as b, count(*) as c from chat_reports r left join members m using (profile) where not r.done group by 1,2,4 order by 1 desc limit 50) x));
end $$;
create or replace function public.chat_admin(p_do text, p_profile text default null, p_num bigint default 0) returns text
language plpgsql security definer set search_path = public as $$
begin
  if not chat_is_admin() then return 'not_admin'; end if;
  if p_profile is not null then insert into chat_people(profile) select profile from members where profile = p_profile on conflict do nothing; end if;
  if p_do = 'type_on' then update chat_people set can_type = true, asked_at = coalesce(asked_at, now()) where profile = p_profile;
  elsif p_do = 'type_off' then update chat_people set can_type = false, asked_at = null where profile = p_profile;
  elsif p_do = 'mute' then update chat_people set muted_until = now() + make_interval(mins => least(p_num, 5256000)::int) where profile = p_profile and not admin;
  elsif p_do = 'unmute' then update chat_people set muted_until = null, strikes = 0 where profile = p_profile;
  elsif p_do = 'pin_reset' then update chat_people set pin = null, pin_tries = 0, off = false where profile = p_profile;
  elsif p_do = 'delete' then delete from chat_msgs where id = p_num; update chat_reports set done = true where msg_id = p_num;
  elsif p_do = 'keep' then update chat_reports set done = true where msg_id = p_num;
  elsif p_do = 'pause' then update chat_state set paused = p_num = 1 where one;
  else return 'unknown'; end if;
  return 'ok';
end $$;

-- tables: closed to players, except reading messages
alter table public.chat_msgs enable row level security;
alter table public.chat_people enable row level security;
alter table public.chat_reports enable row level security;
alter table public.chat_phrases enable row level security;
alter table public.chat_words enable row level security;
alter table public.chat_state enable row level security;
revoke all on public.chat_msgs, public.chat_people, public.chat_reports, public.chat_phrases, public.chat_words, public.chat_state from anon, authenticated;
grant select on public.chat_msgs to authenticated;
drop policy if exists "players read chat" on public.chat_msgs;
create policy "players read chat" on public.chat_msgs for select to authenticated using (public.chat_can_read());
do $$ begin alter publication supabase_realtime add table public.chat_msgs; exception when duplicate_object then null; end $$;

revoke all on function public.chat_latin(text), public.chat_bad(text), public.chat_is_admin(), public.chat_can_read(), public.chat_me(), public.chat_send(int, text), public.chat_ask(),
  public.chat_report(bigint), public.chat_parent(boolean, text), public.chat_admin_list(), public.chat_admin(text, text, bigint) from public, anon, authenticated;
grant execute on function public.chat_can_read(), public.chat_me(), public.chat_send(int, text), public.chat_ask(),
  public.chat_report(bigint), public.chat_parent(boolean, text), public.chat_admin_list(), public.chat_admin(text, text, bigint) to authenticated;

-- the first admin
insert into public.chat_people(profile, admin, can_type) select profile, true, true from public.members where profile = 'krisg'
on conflict (profile) do update set admin = true, can_type = true;
