alter table dima_location_private.sharing
 add column if not exists phone_seen_at timestamptz,
 add column if not exists phone_active_at timestamptz,
 add column if not exists phone_state text check(phone_state in ('active','locked','idle')),
 add column if not exists phone_battery integer check(phone_battery between 0 and 100),
 add column if not exists phone_plugged boolean;

create or replace function dima_location_private.clear_phone_on_session_change()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
 if new.share_id is distinct from old.share_id or new.device_hash is distinct from old.device_hash then
  new.phone_seen_at:=null; new.phone_active_at:=null; new.phone_state:=null; new.phone_battery:=null; new.phone_plugged:=null;
 end if;
 return new;
end $$;
drop trigger if exists clear_phone_on_session_change on dima_location_private.sharing;
create trigger clear_phone_on_session_change before update on dima_location_private.sharing for each row execute function dima_location_private.clear_phone_on_session_change();
revoke all on function dima_location_private.clear_phone_on_session_change() from public,anon,authenticated;

create or replace function dima_location_private.native_phone(credential text, screen_state text, battery integer, plugged boolean, latitude double precision, longitude double precision, metres double precision)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if credential is null or credential !~ '^[0-9a-f]{64}$' or screen_state is null or screen_state not in ('active','locked','idle') or (battery is not null and battery not between 0 and 100) then
  return jsonb_build_object('status','invalid');
 end if;
 if (latitude is not null or longitude is not null or metres is not null) and (latitude is null or longitude is null or metres is null or not(latitude between -90 and 90 and longitude between -180 and 180 and metres between 0 and 1000000)) then
  return jsonb_build_object('status','invalid');
 end if;
 update dima_location_private.sharing s set
   phone_seen_at=now(), phone_active_at=case when screen_state='active' then now() else s.phone_active_at end,
   phone_state=screen_state, phone_battery=battery, phone_plugged=plugged,
   lat=coalesce(latitude,s.lat), lon=coalesce(longitude,s.lon), accuracy=coalesce(metres,s.accuracy),
   updated_at=case when latitude is not null then now() else s.updated_at end
 where s.native_hash=extensions.digest(credential,'sha256') and s.share_id=s.native_share_id and s.device_hash is not null
  and exists(select 1 from public.admin_users a where a.user_id=s.owner_id);
 if not found then return jsonb_build_object('status','invalid'); end if;
 return jsonb_build_object('status','ok');
end $$;
revoke all on function dima_location_private.native_phone(text,text,integer,boolean,double precision,double precision,double precision) from public,anon,authenticated;
grant execute on function dima_location_private.native_phone(text,text,integer,boolean,double precision,double precision,double precision) to anon,authenticated;
create or replace function public.dima_location_phone(credential text, screen_state text, battery integer default null, plugged boolean default null, latitude double precision default null, longitude double precision default null, metres double precision default null)
returns jsonb language sql security invoker set search_path='' as $$select dima_location_private.native_phone(credential,screen_state,battery,plugged,latitude,longitude,metres)$$;
revoke all on function public.dima_location_phone(text,text,integer,boolean,double precision,double precision,double precision) from public,anon,authenticated;
grant execute on function public.dima_location_phone(text,text,integer,boolean,double precision,double precision,double precision) to anon,authenticated;

create or replace function dima_location_private.phone_view(credential text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare st dima_location_private.sharing%rowtype;
begin
 if credential is null or credential !~ '^[0-9a-f]{64}$' then return jsonb_build_object('status','unpaired'); end if;
 select * into st from dima_location_private.sharing s where s.device_hash=extensions.digest(credential,'sha256') and exists(select 1 from public.admin_users a where a.user_id=s.owner_id);
 if not found then return jsonb_build_object('status','unpaired'); end if;
 if st.share_id is null or st.share_id is distinct from st.native_share_id or st.phone_seen_at is null then
  return jsonb_build_object('status','unavailable');
 end if;
 if st.phone_seen_at <= now()-interval '2 minutes' then
  return jsonb_build_object('status','offline','last_seen',st.phone_seen_at,'last_active',st.phone_active_at);
 end if;
 return jsonb_build_object('status','live','screen_state',st.phone_state,'battery',st.phone_battery,'plugged',st.phone_plugged,'last_seen',st.phone_seen_at,'last_active',st.phone_active_at);
end $$;
revoke all on function dima_location_private.phone_view(text) from public,anon,authenticated;
grant execute on function dima_location_private.phone_view(text) to anon,authenticated;
create or replace function public.dima_location_phone_view(credential text)
returns jsonb language sql security invoker set search_path='' as $$select dima_location_private.phone_view(credential)$$;
revoke all on function public.dima_location_phone_view(text) from public,anon,authenticated;
grant execute on function public.dima_location_phone_view(text) to anon,authenticated;
notify pgrst,'reload schema';