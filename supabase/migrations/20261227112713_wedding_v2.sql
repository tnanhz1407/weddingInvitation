alter table public.invitations drop constraint invitations_template_check;
alter table public.invitations add constraint invitations_template_check check(template in ('garden','rose','classic','pearl','blue','velvet','lotus','minimal','sunset'));
alter table public.invitations add column story text not null default '' check(length(story)<=4000);
alter table public.invitations add column dress_code text not null default '' check(length(dress_code)<=400);
alter table public.invitations add column photo_url text not null default '' check(length(photo_url)<=2000 and (photo_url='' or photo_url ~ '^https://'));
