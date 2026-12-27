create table public.invitations (
 id uuid primary key, owner_id uuid not null references auth.users(id) on delete cascade,
 slug text not null unique, status text not null default 'draft' check(status in ('draft','published')),
 template text not null check(template in ('garden','rose','classic')),
 bride text not null check(length(bride) between 1 and 400), groom text not null check(length(groom) between 1 and 400),
 date text not null, time text not null, venue text not null, address text not null, message text not null default '',
 created_at timestamptz not null default now()
);
create index invitations_owner on public.invitations(owner_id);
create table public.rsvps (
 id uuid primary key, invitation_id uuid not null references public.invitations(id) on delete cascade,
 name text not null check(length(name) between 1 and 120),
 attendance text not null check(attendance in ('yes','no')), count integer not null check(count between 0 and 10),
 message text not null default '' check(length(message)<=500), created_at timestamptz not null default now(),
 check((attendance='yes' and count>0) or (attendance='no' and count=0))
);
create index rsvps_invitation on public.rsvps(invitation_id);
alter table public.invitations enable row level security;
alter table public.rsvps enable row level security;
-- Only the server-side API accesses these tables in this MVP. It verifies Auth and ownership, and limits public fields.
revoke all on public.invitations, public.rsvps from public, anon, authenticated;
grant select, insert, update, delete on public.invitations, public.rsvps to service_role;
