-- Tables of the shop. Safe to run again: it only adds what is missing and keeps all data.

create table if not exists products (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name text not null,
  tagline text not null default '',
  price numeric(10, 2) not null,
  original_price numeric(10, 2) not null,
  discount_percentage real not null default 0,
  category text not null check (category in ('smartphones', 'laptops', 'audio', 'gaming', 'wearables', 'drones', 'accessories')),
  brand text not null,
  rating real not null default 4.8,
  reviews_count integer not null default 0,
  stock integer not null default 50,
  is_featured boolean not null default false,
  is_flash_deal boolean not null default false,
  is_new_arrival boolean not null default false,
  badge text not null default '',
  thumbnail text not null,
  description text not null,
  images jsonb not null default '[]',
  highlights jsonb not null default '[]',
  specs jsonb not null default '{}',
  colors jsonb not null default '[]',
  created_at timestamptz not null default now()
);

create table if not exists contact_messages (
  id bigint generated always as identity primary key,
  first_name text not null,
  last_name text not null,
  email text not null,
  phone text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table contact_messages add column if not exists read_at timestamptz;

-- The one admin password, set with "npm run admin-password"
create table if not exists admin_password (
  id integer primary key default 1 check (id = 1),
  hash text not null
);

alter table admin_password add column if not exists tries integer not null default 0;
alter table admin_password add column if not exists tries_since timestamptz not null default now();

-- Holds a hash of each login cookie, never the cookie itself
create table if not exists admin_sessions (
  token_hash text primary key,
  expires_at timestamptz not null
);
