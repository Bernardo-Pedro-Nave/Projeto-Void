create extension if not exists pgcrypto;

create table if not exists public.artists (
    id text primary key,
    name text not null,
    specialty text not null,
    bio text not null default '',
    instagram text not null default '',
    photo text not null,
    created_at timestamptz not null default now()
);

create table if not exists public.works (
    id text primary key,
    photo text not null,
    category text not null check (category in ('tattoo', 'piercing')),
    description text not null,
    artist text not null default '',
    featured boolean not null default false,
    created_at timestamptz not null default now()
);

create table if not exists public.services (
    id text primary key,
    name text not null,
    description text not null,
    price numeric(10, 2),
    created_at timestamptz not null default now()
);

create table if not exists public.studio_settings (
    id text primary key check (id = 'studio'),
    name text not null default 'Planet Ink Tattoo',
    description text not null default '',
    address text not null default '',
    hours text not null default '',
    instagram text not null default '@planetinktattoooe',
    updated_at timestamptz not null default now()
);

alter table public.artists enable row level security;
alter table public.works enable row level security;
alter table public.services enable row level security;
alter table public.studio_settings enable row level security;

grant select on public.artists, public.works, public.services, public.studio_settings to anon, authenticated;
grant insert, update, delete on public.artists, public.works, public.services, public.studio_settings to authenticated;

drop policy if exists "Public can read artists" on public.artists;
create policy "Public can read artists" on public.artists for select to anon, authenticated using (true);
drop policy if exists "Authenticated users manage artists" on public.artists;
create policy "Authenticated users manage artists" on public.artists for all to authenticated using (true) with check (true);

drop policy if exists "Public can read works" on public.works;
create policy "Public can read works" on public.works for select to anon, authenticated using (true);
drop policy if exists "Authenticated users manage works" on public.works;
create policy "Authenticated users manage works" on public.works for all to authenticated using (true) with check (true);

drop policy if exists "Public can read services" on public.services;
create policy "Public can read services" on public.services for select to anon, authenticated using (true);
drop policy if exists "Authenticated users manage services" on public.services;
create policy "Authenticated users manage services" on public.services for all to authenticated using (true) with check (true);

drop policy if exists "Public can read studio settings" on public.studio_settings;
create policy "Public can read studio settings" on public.studio_settings for select to anon, authenticated using (true);
drop policy if exists "Authenticated users manage studio settings" on public.studio_settings;
create policy "Authenticated users manage studio settings" on public.studio_settings for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('planet-ink-images', 'planet-ink-images', true, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do update set
    public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can view Planet Ink images" on storage.objects;
create policy "Public can view Planet Ink images" on storage.objects for select to anon, authenticated
using (bucket_id = 'planet-ink-images');

drop policy if exists "Authenticated users upload Planet Ink images" on storage.objects;
create policy "Authenticated users upload Planet Ink images" on storage.objects for insert to authenticated
with check (bucket_id = 'planet-ink-images');

drop policy if exists "Authenticated users update Planet Ink images" on storage.objects;
create policy "Authenticated users update Planet Ink images" on storage.objects for update to authenticated
using (bucket_id = 'planet-ink-images') with check (bucket_id = 'planet-ink-images');

drop policy if exists "Authenticated users delete Planet Ink images" on storage.objects;
create policy "Authenticated users delete Planet Ink images" on storage.objects for delete to authenticated
using (bucket_id = 'planet-ink-images');

insert into public.studio_settings (id, name, instagram)
values ('studio', 'Planet Ink Tattoo', '@planetinktattoooe')
on conflict (id) do nothing;
