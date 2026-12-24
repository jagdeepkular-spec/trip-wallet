-- Trip Wallet store. Run once in a new Supabase project: paste into the SQL editor, or ask Claude to apply it
-- as a migration. It creates two tables that nobody can read directly, and the functions the app calls.
--
-- Time zone: 'Asia/Kolkata' appears twice below (when a finished trip is hidden, and the "checked on" date of
-- the eat lists). Change it to your own time zone if you live elsewhere.

create extension if not exists pgcrypto with schema extensions;

-- One row, id = 'main', holds all bookings as JSON.
create table if not exists public.travel_store (
  id text primary key default 'main',
  data jsonb not null default '{}'::jsonb,
  passcode_hash text,
  failed_attempts integer not null default 0,
  locked_until timestamptz,
  updated_at timestamptz not null default now(),
  public_read boolean not null default false,
  backup jsonb,
  backup_at timestamptz
);
-- Optional "Where to eat" lists, one row per city and kind.
create table if not exists public.travel_guide (
  city text not null,
  kind text not null,
  rows jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  primary key (city, kind)
);
-- Row level security with no policies: the tables are reachable only through the functions below.
alter table public.travel_store enable row level security;
alter table public.travel_guide enable row level security;
revoke all on public.travel_store, public.travel_guide from anon, authenticated;

insert into public.travel_store (id, data)
values ('main', '{"owner": "Me", "trips": [], "accounts": [{"icon": "mail", "name": "Email", "note": "Booking confirmations"}, {"icon": "pin", "name": "Google Maps", "note": "Directions and places"}]}'::jsonb)
on conflict (id) do nothing;

-- A trip is no longer sent to the app once it ended more than 7 days ago. It stays in the stored row.
create or replace function public.travel_visible(d jsonb)
 returns jsonb
 language sql
 stable
 set search_path to ''
as $function$
  select jsonb_set(d, '{trips}', coalesce((
    select jsonb_agg(x.t order by x.ord)
    from jsonb_array_elements(d->'trips') with ordinality as x(t, ord)
    where case when x.t->>'end' ~ '^\d{4}-\d{2}-\d{2}'
               then left(x.t->>'end', 10)::date >= ((now() at time zone 'Asia/Kolkata')::date - 7)
               else true end
  ), '[]'::jsonb));
$function$;

-- What the app asks first: is a passcode set, and is the store open?
create or replace function public.travel_status()
 returns jsonb
 language sql
 security definer
 set search_path to ''
as $function$
  select jsonb_build_object('passcode_set', s.passcode_hash is not null, 'public_read', s.public_read, 'updated_at', s.updated_at)
  from public.travel_store s where s.id = 'main';
$function$;

-- Open mode only: returns the bookings without a passcode when public_read is true.
create or replace function public.travel_public()
 returns jsonb
 language sql
 security definer
 set search_path to ''
as $function$
  select case when s.public_read
    then jsonb_build_object('ok', true, 'data', public.travel_visible(s.data), 'updated_at', s.updated_at)
    else jsonb_build_object('ok', false, 'error', 'passcode_required') end
  from public.travel_store s where s.id = 'main';
$function$;

-- Sets the passcode the first time the app is opened. It cannot be changed through the app afterwards.
create or replace function public.travel_set_passcode(p_passcode text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
begin
  if p_passcode is null or length(p_passcode) < 6 or length(p_passcode) > 72 then
    return jsonb_build_object('ok', false, 'error', 'too_short');
  end if;
  update public.travel_store
     set passcode_hash = extensions.crypt(p_passcode, extensions.gen_salt('bf', 10)),
         failed_attempts = 0, locked_until = null
   where id = 'main' and passcode_hash is null;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'already_set');
  end if;
  return jsonb_build_object('ok', true);
end $function$;

-- Returns the bookings when the passcode is right. Eight wrong tries lock it for 10 minutes.
create or replace function public.travel_get(p_passcode text)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare r public.travel_store%rowtype;
begin
  select * into r from public.travel_store where id = 'main' for update;
  if r.passcode_hash is null then
    return jsonb_build_object('ok', false, 'error', 'no_passcode');
  end if;
  if r.locked_until is not null and r.locked_until > now() then
    return jsonb_build_object('ok', false, 'error', 'locked',
      'retry_after_seconds', ceil(extract(epoch from (r.locked_until - now()))));
  end if;
  if r.passcode_hash = extensions.crypt(coalesce(p_passcode, ''), r.passcode_hash) then
    update public.travel_store set failed_attempts = 0, locked_until = null where id = 'main';
    return jsonb_build_object('ok', true, 'data', public.travel_visible(r.data), 'updated_at', r.updated_at);
  end if;
  if r.failed_attempts + 1 >= 8 then
    update public.travel_store set failed_attempts = 0, locked_until = now() + interval '10 minutes' where id = 'main';
  else
    update public.travel_store set failed_attempts = r.failed_attempts + 1 where id = 'main';
  end if;
  return jsonb_build_object('ok', false, 'error', 'wrong');
end $function$;

-- Saves the trips edited in the app. Goes through travel_get, so the passcode check and the lock apply here too.
-- p_updated_at is the version the app loaded: if the row changed since then, nothing is saved ('conflict').
-- Finished trips that the app no longer receives are kept, and so are owner and accounts. The old data goes to backup.
create or replace function public.travel_save(p_passcode text, p_trips jsonb, p_updated_at timestamptz)
 returns jsonb
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare r public.travel_store%rowtype; chk jsonb; hidden jsonb; ts timestamptz := clock_timestamp();
begin
  chk := public.travel_get(p_passcode);
  if not (chk->>'ok')::boolean then return chk; end if;
  if p_trips is null or jsonb_typeof(p_trips) <> 'array' or octet_length(p_trips::text) > 1000000
     or exists (select 1 from jsonb_array_elements(p_trips) t
                where jsonb_typeof(t) <> 'object' or coalesce(t->>'id', '') = '' or jsonb_typeof(t->'items') is distinct from 'array') then
    return jsonb_build_object('ok', false, 'error', 'bad_data');
  end if;
  select * into r from public.travel_store where id = 'main' for update;
  if p_updated_at is distinct from r.updated_at then
    return jsonb_build_object('ok', false, 'error', 'conflict');
  end if;
  select coalesce(jsonb_agg(x.t order by x.ord), '[]'::jsonb) into hidden
  from jsonb_array_elements(coalesce(r.data->'trips', '[]'::jsonb)) with ordinality as x(t, ord)
  where not exists (select 1 from jsonb_array_elements(public.travel_visible(r.data)->'trips') v where v->>'id' = x.t->>'id')
    and not exists (select 1 from jsonb_array_elements(p_trips) n where n->>'id' = x.t->>'id');
  update public.travel_store
     set backup = r.data, backup_at = ts, updated_at = ts, data = jsonb_set(r.data, '{trips}', hidden || p_trips)
   where id = 'main';
  return jsonb_build_object('ok', true, 'updated_at', ts);
end $function$;

-- The eat lists, as { city: { kind: [places], checked: 'YYYY-MM-DD' } }. Public restaurant details only.
create or replace function public.travel_guide_get()
 returns jsonb
 language sql
 security definer
 set search_path to ''
as $function$
  select coalesce(jsonb_object_agg(t.city, t.kinds), '{}'::jsonb)
  from (
    select g.city,
           jsonb_object_agg(g.kind, g.rows)
             || jsonb_build_object('checked', to_char(max(g.updated_at) at time zone 'Asia/Kolkata', 'YYYY-MM-DD')) as kinds
    from public.travel_guide g group by g.city
  ) t;
$function$;

-- The app (anonymous browser) may call these six and nothing else.
revoke execute on function public.travel_visible(jsonb), public.travel_status(), public.travel_public(), public.travel_get(text),
  public.travel_save(text, jsonb, timestamptz), public.travel_set_passcode(text), public.travel_guide_get() from public, anon, authenticated;
grant execute on function public.travel_status(), public.travel_public(), public.travel_get(text),
  public.travel_save(text, jsonb, timestamptz),
  public.travel_set_passcode(text), public.travel_guide_get() to anon, authenticated;
