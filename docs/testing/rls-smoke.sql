-- Run only in a dedicated development project. Synthetic records are rolled back.
begin;
insert into auth.users(id,aud,role,email,created_at,updated_at) values
('aa000000-0000-4000-8000-000000000001','authenticated','authenticated','test-wedding-owner1@example.invalid',now(),now()),
('aa000000-0000-4000-8000-000000000002','authenticated','authenticated','test-wedding-owner2@example.invalid',now(),now());
set local role authenticated;
select set_config('request.jwt.claim.sub','aa000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"aa000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
insert into public.invitations(id,owner_id,slug,status,template,bride,groom,date,time,venue,address,message,story,dress_code)
values('ab000000-0000-4000-8000-000000000001','aa000000-0000-4000-8000-000000000001','f00000000000000000000001','draft','pearl','Mai','An','2027-03-21','11:00','Test','HN','Hello','Story','Cream');
do $$ begin
if (select count(*) from public.invitations where id='ab000000-0000-4000-8000-000000000001')<>1 then raise exception 'Owner cannot access own invite'; end if;
if public.get_public_invitation('f00000000000000000000001') is not null then raise exception 'Draft leaked'; end if;
end $$;
update public.invitations set status='published' where id='ab000000-0000-4000-8000-000000000001';
select set_config('request.jwt.claim.sub','aa000000-0000-4000-8000-000000000002',true);
select set_config('request.jwt.claims','{"sub":"aa000000-0000-4000-8000-000000000002","role":"authenticated"}',true);
do $$ begin
if (select count(*) from public.invitations where id='ab000000-0000-4000-8000-000000000001')<>0 then raise exception 'Cross-owner read'; end if;
update public.invitations set bride='WRONG' where id='ab000000-0000-4000-8000-000000000001';
if found then raise exception 'Cross-owner update'; end if;
end $$;
reset role;
set local role anon;
select set_config('request.jwt.claim.sub','',true);
select set_config('request.jwt.claims','{"role":"anon"}',true);
do $$ declare card jsonb; begin
if has_table_privilege('anon','public.invitations','SELECT') or has_table_privilege('anon','public.rsvps','SELECT') then raise exception 'Anonymous table grant'; end if;
card:=public.get_public_invitation('f00000000000000000000001');
if card is null or card->>'story'<>'Story' or card ? 'owner_id' or card->>'bride'<>'Mai' then raise exception 'Public projection wrong'; end if;
if not public.submit_public_rsvp('f00000000000000000000001','Synthetic Guest','yes',2,'Test') then raise exception 'RSVP failed'; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','aa000000-0000-4000-8000-000000000001',true);
select set_config('request.jwt.claims','{"sub":"aa000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
do $$ begin
if (select count(*) from public.rsvps where invitation_id='ab000000-0000-4000-8000-000000000001')<>1 then raise exception 'RSVP not visible to owner'; end if;
update public.invitations set status='draft' where id='ab000000-0000-4000-8000-000000000001';
if public.get_public_invitation('f00000000000000000000001') is not null then raise exception 'Unpublished invite leaked'; end if;
end $$;
reset role;
rollback;
select 'PASS: RLS, cross-owner isolation, draft/publish, public RSVP and unpublish; test data rolled back' as result;
