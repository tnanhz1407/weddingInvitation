-- Tables are never directly accessible to anonymous guests.
-- Authenticated couple accounts may manage only their own invitations.
alter table public.invitations add constraint invitations_slug_format check(slug ~ '^[0-9a-f]{24}$');
alter table public.invitations add constraint invitations_event_date check(date ~ '^\d{4}-\d{2}-\d{2}$' and to_char(date::date,'YYYY-MM-DD')=date);
alter table public.invitations add constraint invitations_event_time check(time ~ '^([01]\d|2[0-3]):[0-5]\d$');
alter table public.invitations add constraint invitations_event_text check(length(btrim(venue)) between 1 and 400 and length(btrim(address)) between 1 and 400 and length(message)<=2000 and length(btrim(bride))>0 and length(btrim(groom))>0);
grant select,insert on public.invitations to authenticated;
grant update(template,bride,groom,date,time,venue,address,message,story,dress_code,photo_url,status) on public.invitations to authenticated;
grant select on public.rsvps to authenticated;
create policy owner_select on public.invitations for select to authenticated using((select auth.uid())=owner_id);
create policy owner_insert on public.invitations for insert to authenticated with check((select auth.uid())=owner_id);
create policy owner_update on public.invitations for update to authenticated using((select auth.uid())=owner_id) with check((select auth.uid())=owner_id);
create policy owner_rsvp_select on public.rsvps for select to authenticated using(exists(select 1 from public.invitations i where i.id=invitation_id and i.owner_id=(select auth.uid())));
create index rsvps_invitation_created on public.rsvps(invitation_id,created_at);

-- Only the non-enumerable random published link exposes a limited invitation
-- projection. Privileged functions are deliberately outside exposed schemas.
create schema if not exists wedding_private;
revoke all on schema wedding_private from public;
grant usage on schema wedding_private to anon,authenticated;
create function wedding_private.public_invitation(p_slug text) returns jsonb
language sql stable security definer set search_path='' as $$
 select jsonb_build_object('slug',i.slug,'status',i.status,'template',i.template,'bride',i.bride,'groom',i.groom,'date',i.date,'time',i.time,'venue',i.venue,'address',i.address,'message',i.message,'story',i.story,'dress_code',i.dress_code,'photo_url',i.photo_url)
 from public.invitations i where i.slug=p_slug and i.status='published' and p_slug ~ '^[0-9a-f]{24}$';
$$;
revoke all on function wedding_private.public_invitation(text) from public,anon,authenticated;
grant execute on function wedding_private.public_invitation(text) to anon,authenticated;
create function public.get_public_invitation(p_slug text) returns jsonb language sql stable security invoker set search_path='' as $$
 select wedding_private.public_invitation(p_slug);
$$;
revoke all on function public.get_public_invitation(text) from public,anon,authenticated;
grant execute on function public.get_public_invitation(text) to anon,authenticated;

create function wedding_private.public_rsvp(p_slug text,p_name text,p_attendance text,p_count integer,p_message text) returns boolean
language plpgsql security definer set search_path='' as $$
declare card_id uuid;
begin
 if p_slug is null or p_slug !~ '^[0-9a-f]{24}$' or p_name is null or length(btrim(p_name)) not between 1 and 120 or p_attendance is null or p_attendance not in ('yes','no') or p_count is null or p_count not between 0 and 10 or (p_attendance='yes' and p_count=0) or (p_attendance='no' and p_count<>0) or length(coalesce(p_message,''))>500 then raise exception using errcode='22023',message='Invalid RSVP'; end if;
 select i.id into card_id from public.invitations i where i.slug=p_slug and i.status='published' for share;
 if card_id is null then raise exception using errcode='P0002',message='Invitation not found'; end if;
 -- A database-enforced per-invitation limit protects even direct RPC calls.
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(card_id::text,0));
 if (select count(*) from public.rsvps r where r.invitation_id=card_id and r.created_at>now()-interval '1 minute')>=60 then raise exception using errcode='P0001',message='RSVP_RATE_LIMIT'; end if;
 insert into public.rsvps(id,invitation_id,name,attendance,count,message) values(gen_random_uuid(),card_id,btrim(p_name),p_attendance,p_count,btrim(coalesce(p_message,'')));
 return true;
end;
$$;
revoke all on function wedding_private.public_rsvp(text,text,text,integer,text) from public,anon,authenticated;
grant execute on function wedding_private.public_rsvp(text,text,text,integer,text) to anon,authenticated;
create function public.submit_public_rsvp(p_slug text,p_name text,p_attendance text,p_count integer,p_message text) returns boolean language sql security invoker set search_path='' as $$
 select wedding_private.public_rsvp(p_slug,p_name,p_attendance,p_count,p_message);
$$;
revoke all on function public.submit_public_rsvp(text,text,text,integer,text) from public,anon,authenticated;
grant execute on function public.submit_public_rsvp(text,text,text,integer,text) to anon,authenticated;
