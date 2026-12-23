
create schema dima_location_private;
revoke all on schema dima_location_private from public, anon, authenticated;
grant usage on schema dima_location_private to anon, authenticated;

create table dima_location_private.sharing (
  owner_id uuid primary key,
  pairing_hash bytea unique,
  pairing_until timestamptz,
  device_hash bytea unique,
  paired_at timestamptz,
  share_id uuid,
  lat double precision,
  lon double precision,
  accuracy double precision,
  updated_at timestamptz
);
alter table dima_location_private.sharing enable row level security;
revoke all on table dima_location_private.sharing from public, anon, authenticated;

create function dima_location_private.admin_action(action text, share_key text, latitude double precision, longitude double precision, metres double precision)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  secret text;
  sid uuid;
  st dima_location_private.sharing%rowtype;
begin
  if uid is null or not exists(select 1 from public.admin_users where user_id=uid) then
    raise exception 'Not authorized' using errcode='42501';
  end if;
  insert into dima_location_private.sharing(owner_id) values(uid) on conflict do nothing;
  if action='pair_code' then
    secret := encode(extensions.gen_random_bytes(16),'hex');
    update dima_location_private.sharing set pairing_hash=extensions.digest(secret,'sha256'), pairing_until=now()+interval '10 minutes', device_hash=null, paired_at=null, share_id=null, lat=null, lon=null, accuracy=null, updated_at=null where owner_id=uid;
    return jsonb_build_object('code',secret,'expires_in',600);
  elsif action='revoke' then
    update dima_location_private.sharing set pairing_hash=null, pairing_until=null, device_hash=null, paired_at=null, share_id=null, lat=null, lon=null, accuracy=null, updated_at=null where owner_id=uid;
    return jsonb_build_object('ok',true);
  elsif action='start' then
    sid := gen_random_uuid();
    update dima_location_private.sharing set share_id=sid,lat=null,lon=null,accuracy=null,updated_at=null where owner_id=uid and device_hash is not null;
    if not found then raise exception 'Pair a device first'; end if;
    return jsonb_build_object('share_key',sid::text);
  elsif action='publish' then
    if share_key is null or latitude is null or longitude is null or metres is null or not (latitude between -90 and 90 and longitude between -180 and 180 and metres between 0 and 1000000) then raise exception 'Invalid location'; end if;
    update dima_location_private.sharing set lat=latitude,lon=longitude,accuracy=metres,updated_at=now()
      where owner_id=uid and share_id::text=share_key and device_hash is not null;
    if not found then raise exception 'Sharing stopped'; end if;
    return jsonb_build_object('ok',true);
  elsif action='stop' then
    update dima_location_private.sharing set share_id=null,lat=null,lon=null,accuracy=null,updated_at=null where owner_id=uid;
    return jsonb_build_object('ok',true);
  elsif action='status' then
    select * into st from dima_location_private.sharing where owner_id=uid;
    return jsonb_build_object('paired',st.device_hash is not null,'paired_at',st.paired_at,'sharing',st.share_id is not null and st.updated_at > now()-interval '2 minutes','code_pending',coalesce(st.pairing_until>now(),false));
  else raise exception 'Invalid action';
  end if;
end $$;

create function dima_location_private.viewer_action(action text, credential text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  secret text;
  hashed bytea;
  st dima_location_private.sharing%rowtype;
begin
  if action='pair' then
    if credential is null or length(credential)<>32 or credential !~ '^[0-9a-f]{32}$' then
      return jsonb_build_object('status','invalid');
    end if;
    hashed:=extensions.digest(credential,'sha256');
    secret:=encode(extensions.gen_random_bytes(32),'hex');
    update dima_location_private.sharing set device_hash=extensions.digest(secret,'sha256'),paired_at=now(),pairing_hash=null,pairing_until=null
      where pairing_hash=hashed and pairing_until>now()
      returning * into st;
    if not found then return jsonb_build_object('status','invalid'); end if;
    return jsonb_build_object('status','paired','token',secret);
  elsif action='read' then
    if credential is null or length(credential)<>64 or credential !~ '^[0-9a-f]{64}$' then return jsonb_build_object('status','unpaired'); end if;
    select * into st from dima_location_private.sharing where device_hash=extensions.digest(credential,'sha256');
    if not found then return jsonb_build_object('status','unpaired'); end if;
    if st.share_id is null or st.updated_at is null or st.updated_at <= now()-interval '2 minutes' or st.lat is null or st.lon is null then
      return jsonb_build_object('status','offline');
    end if;
    return jsonb_build_object('status','live','latitude',st.lat,'longitude',st.lon,'accuracy',st.accuracy,'updated_at',st.updated_at);
  else return jsonb_build_object('status','invalid');
  end if;
end $$;
revoke all on function dima_location_private.admin_action(text,text,double precision,double precision,double precision) from public, anon, authenticated;
revoke all on function dima_location_private.viewer_action(text,text) from public, anon, authenticated;
grant execute on function dima_location_private.admin_action(text,text,double precision,double precision,double precision) to authenticated;
grant execute on function dima_location_private.viewer_action(text,text) to anon, authenticated;

create function public.dima_location_admin(action text,share_key text default null,latitude double precision default null,longitude double precision default null,metres double precision default null)
returns jsonb language sql security invoker set search_path='' as $$
  select dima_location_private.admin_action(action,share_key,latitude,longitude,metres)
$$;
create function public.dima_location_viewer(action text,credential text)
returns jsonb language sql security invoker set search_path='' as $$
  select dima_location_private.viewer_action(action,credential)
$$;
revoke all on function public.dima_location_admin(text,text,double precision,double precision,double precision) from public, anon, authenticated;
revoke all on function public.dima_location_viewer(text,text) from public, anon, authenticated;
grant execute on function public.dima_location_admin(text,text,double precision,double precision,double precision) to authenticated;
grant execute on function public.dima_location_viewer(text,text) to anon, authenticated;
notify pgrst, 'reload schema';
