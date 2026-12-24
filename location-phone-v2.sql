alter table dima_location_private.sharing drop constraint sharing_phone_state_check;
alter table dima_location_private.sharing add constraint sharing_phone_state_check check(phone_state in ('active','locked','idle','recent','open_idle','open_unknown'));
create or replace function dima_location_private.native_phone_v2(credential text, screen_state text, battery integer, plugged boolean, activity_available boolean, activity_age_seconds integer, latitude double precision, longitude double precision, metres double precision)
returns jsonb language plpgsql security definer set search_path='' as $$
begin
 if credential is null or credential !~ '^[0-9a-f]{64}$' or screen_state is null or screen_state not in ('recent','open_idle','open_unknown','locked','idle') or activity_available is null or (activity_age_seconds is not null and (not activity_available or activity_age_seconds not between 0 and 300)) or (screen_state='recent' and (not activity_available or activity_age_seconds is null or activity_age_seconds>=60)) or (screen_state='open_idle' and (not activity_available or (activity_age_seconds is not null and activity_age_seconds<60))) or (screen_state='open_unknown' and activity_available) or (battery is not null and battery not between 0 and 100) then
  return jsonb_build_object('status','invalid');
 end if;
 if (latitude is not null or longitude is not null or metres is not null) and (latitude is null or longitude is null or metres is null or not(latitude between -90 and 90 and longitude between -180 and 180 and metres between 0 and 1000000)) then
  return jsonb_build_object('status','invalid');
 end if;
 update dima_location_private.sharing s set
   phone_seen_at=now(), phone_active_at=case when not activity_available then null when activity_age_seconds is not null then greatest(s.phone_active_at,now() - make_interval(secs=>activity_age_seconds)) else s.phone_active_at end,
   phone_state=screen_state, phone_battery=battery, phone_plugged=plugged,
   lat=coalesce(latitude,s.lat), lon=coalesce(longitude,s.lon), accuracy=coalesce(metres,s.accuracy),
   updated_at=case when latitude is not null then now() else s.updated_at end
 where s.native_hash=extensions.digest(credential,'sha256') and s.share_id=s.native_share_id and s.device_hash is not null
  and exists(select 1 from public.admin_users a where a.user_id=s.owner_id);
 if not found then return jsonb_build_object('status','invalid'); end if;
 return jsonb_build_object('status','ok');
end $$;
revoke all on function dima_location_private.native_phone_v2(text,text,integer,boolean,boolean,integer,double precision,double precision,double precision) from public,anon,authenticated;
grant execute on function dima_location_private.native_phone_v2(text,text,integer,boolean,boolean,integer,double precision,double precision,double precision) to anon,authenticated;
create or replace function public.dima_location_phone_v2(credential text, screen_state text, battery integer default null, plugged boolean default null, activity_available boolean default false, activity_age_seconds integer default null, latitude double precision default null, longitude double precision default null, metres double precision default null)
returns jsonb language sql security invoker set search_path='' as $$select dima_location_private.native_phone_v2(credential,screen_state,battery,plugged,activity_available,activity_age_seconds,latitude,longitude,metres)$$;
revoke all on function public.dima_location_phone_v2(text,text,integer,boolean,boolean,integer,double precision,double precision,double precision) from public,anon,authenticated;
grant execute on function public.dima_location_phone_v2(text,text,integer,boolean,boolean,integer,double precision,double precision,double precision) to anon,authenticated;


notify pgrst,'reload schema';