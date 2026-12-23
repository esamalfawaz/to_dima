alter table dima_location_private.sharing add column if not exists native_hash bytea, add column if not exists native_share_id uuid;
create unique index if not exists dima_native_hash_idx on dima_location_private.sharing(native_hash) where native_hash is not null;

create or replace function dima_location_private.issue_native()
returns jsonb language plpgsql security definer set search_path='' as $$
declare uid uuid := auth.uid(); secret text; sid uuid;
begin
 if uid is null or not exists(select 1 from public.admin_users where user_id=uid) then
   raise exception 'Not authorized' using errcode='42501';
 end if;
 secret:=encode(extensions.gen_random_bytes(32),'hex'); sid:=gen_random_uuid();
 update dima_location_private.sharing set share_id=sid,native_share_id=sid,native_hash=extensions.digest(secret,'sha256'),lat=null,lon=null,accuracy=null,updated_at=null
 where owner_id=uid and device_hash is not null;
 if not found then raise exception 'Pair a device first'; end if;
 return jsonb_build_object('key',secret);
end $$;

create or replace function dima_location_private.native_action(action text, credential text, latitude double precision, longitude double precision, metres double precision)
returns jsonb language plpgsql security definer set search_path='' as $$
declare hashed bytea;
begin
 if credential is null or length(credential)<>64 or credential !~ '^[0-9a-f]{64}$' then return jsonb_build_object('status','invalid'); end if;
 hashed:=extensions.digest(credential,'sha256');
 if action='publish' then
 if latitude is null or longitude is null or metres is null or not(latitude between -90 and 90 and longitude between -180 and 180 and metres between 0 and 1000000) then return jsonb_build_object('status','invalid'); end if;
 update dima_location_private.sharing s set lat=latitude,lon=longitude,accuracy=metres,updated_at=now()
 where s.native_hash=hashed and s.share_id=s.native_share_id and s.device_hash is not null and exists(select 1 from public.admin_users a where a.user_id=s.owner_id);
 elsif action='stop' then
 update dima_location_private.sharing s set native_hash=null,native_share_id=null,share_id=null,lat=null,lon=null,accuracy=null,updated_at=null
 where s.native_hash=hashed and s.share_id=s.native_share_id;
 else return jsonb_build_object('status','invalid'); end if;
 if not found then return jsonb_build_object('status','invalid'); end if;
 return jsonb_build_object('status','ok');
end $$;
revoke all on function dima_location_private.issue_native() from public, anon, authenticated;
revoke all on function dima_location_private.native_action(text,text,double precision,double precision,double precision) from public, anon, authenticated;
grant execute on function dima_location_private.issue_native() to authenticated;
grant execute on function dima_location_private.native_action(text,text,double precision,double precision,double precision) to anon, authenticated;

create or replace function public.dima_location_issue_native()
returns jsonb language sql security invoker set search_path='' as $$select dima_location_private.issue_native()$$;
create or replace function public.dima_location_native(action text, credential text, latitude double precision default null, longitude double precision default null, metres double precision default null)
returns jsonb language sql security invoker set search_path='' as $$select dima_location_private.native_action(action,credential,latitude,longitude,metres)$$;
revoke all on function public.dima_location_issue_native() from public, anon, authenticated;
revoke all on function public.dima_location_native(text,text,double precision,double precision,double precision) from public, anon, authenticated;
grant execute on function public.dima_location_issue_native() to authenticated;
grant execute on function public.dima_location_native(text,text,double precision,double precision,double precision) to anon, authenticated;
notify pgrst,'reload schema';