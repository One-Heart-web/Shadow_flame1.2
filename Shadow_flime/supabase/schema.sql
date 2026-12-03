-- Run this entire file in Supabase Dashboard > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.giveaways (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  capacity integer not null check (capacity between 1 and 100000),
  media_url text,
  status text not null default 'active' check (status in ('active','finished','archived')),
  winner_id uuid,
  created_at timestamptz not null default now()
);

create unique index if not exists one_active_giveaway
on public.giveaways ((status)) where status = 'active';

create table if not exists public.participants (
  id uuid primary key default gen_random_uuid(),
  giveaway_id uuid not null references public.giveaways(id) on delete cascade,
  nickname text not null,
  nickname_key text generated always as (lower(trim(nickname))) stored,
  created_at timestamptz not null default now(),
  constraint unique_nickname_per_giveaway unique (giveaway_id, nickname_key)
);

alter table public.giveaways enable row level security;
alter table public.participants enable row level security;

-- No anon/authenticated direct table access. All writes/reads go through server routes.
revoke all on public.giveaways from anon, authenticated;
revoke all on public.participants from anon, authenticated;

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('giveaway-media','giveaway-media',true,8388608,array['image/jpeg','image/png','image/webp','image/gif'])
on conflict (id) do update set public=true, file_size_limit=8388608;
