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
-- What the owner logs in with. Without one it is the word "admin"
alter table admin_password add column if not exists email text;

-- Holds a hash of each login cookie, never the cookie itself
create table if not exists admin_sessions (
  token_hash text primary key,
  expires_at timestamptz not null
);

-- ---------- The shop as it is run from /admin ----------

-- Starter data that was added once. What the admin deletes afterwards stays deleted.
create table if not exists shop_seeds (name text primary key);

create table if not exists categories (
  id bigint generated always as identity primary key,
  name text not null unique,
  created_at timestamptz not null default now()
);

-- "details" holds the parts that only the pages need: pictures, colours, texts (see src/lib/data/catalog.ts)
create table if not exists catalog (
  id bigint generated always as identity primary key,
  slug text not null unique,
  category_id bigint not null references categories (id),
  name text not null,
  price numeric(10, 2) not null check (price >= 0),
  old_price numeric(10, 2) check (old_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  hidden boolean not null default false,
  details jsonb not null,
  seo jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists customers (
  id bigint generated always as identity primary key,
  first_name text not null,
  last_name text not null default '',
  email text not null unique,
  phone text not null default '',
  country text not null default '',
  city text not null default '',
  address text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists coupons (
  id bigint generated always as identity primary key,
  code text not null unique,
  percent integer not null check (percent between 1 and 95),
  active boolean not null default true,
  ends_on date,
  max_uses integer check (max_uses > 0),
  used integer not null default 0,
  created_at timestamptz not null default now()
);

-- Never holds card details. "steps" has one time per delivery step that was reached.
create table if not exists orders (
  id bigint generated always as identity primary key,
  number text not null unique,
  customer_id bigint references customers (id) on delete set null,
  name text not null,
  email text not null,
  phone text not null,
  address text not null,
  items jsonb not null,
  totals jsonb not null,
  total numeric(12, 2) not null,
  coupon text not null default '',
  shipping text not null,
  payment text not null,
  steps timestamptz[] not null default array[now()],
  paid_at timestamptz,
  cancelled_at timestamptz,
  note text not null default '',
  placed_at timestamptz not null default now()
);
create index if not exists orders_placed on orders (placed_at desc);
create index if not exists orders_customer on orders (customer_id);

create table if not exists reviews (
  id bigint generated always as identity primary key,
  name text not null,
  role text not null default '',
  product text not null default '',
  product_slug text references catalog (slug) on update cascade on delete set null,
  rating integer not null default 5 check (rating between 1 and 5),
  quote text not null,
  on_home boolean not null default false,
  written_on date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists faqs (
  id bigint generated always as identity primary key,
  question text not null,
  answer text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists subscribers (
  id bigint generated always as identity primary key,
  email text not null unique,
  source text not null default 'Footer',
  created_at timestamptz not null default now()
);

create table if not exists posts (
  id bigint generated always as identity primary key,
  slug text not null unique,
  title text not null,
  excerpt text not null default '',
  cover text not null default '',
  body text not null default '',
  tag text not null default '',
  author text not null default 'Rafzo',
  tone integer not null default 0,
  published_at timestamptz,
  seo jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists banners (
  id bigint generated always as identity primary key,
  message text not null,
  link_label text not null default '',
  link text not null default '',
  tone integer not null default 0,
  active boolean not null default true,
  starts_on date,
  ends_on date,
  created_at timestamptz not null default now()
);

-- Pictures live in the database, because a site on Vercel cannot keep files on its disk
create table if not exists media_folders (path text primary key);
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  folder text not null default '',
  name text not null,
  type text not null,
  size integer not null,
  title text not null default '',
  alt text not null default '',
  caption text not null default '',
  description text not null default '',
  author text not null default '',
  data bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists media_folder on media (folder);

create table if not exists admin_members (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null unique,
  hash text not null,
  role text not null default 'manager' check (role in ('admin', 'manager')),
  tries integer not null default 0,
  tries_since timestamptz not null default now(),
  created_at timestamptz not null default now()
);
-- A session without a member belongs to the owner, who logs in with the admin password
alter table admin_sessions add column if not exists member_id bigint references admin_members (id) on delete cascade;

-- Who changed what. The history of one product is its rows with kind 'product'.
create table if not exists admin_log (
  id bigint generated always as identity primary key,
  member text not null,
  kind text not null,
  item text not null default '',
  action text not null,
  at timestamptz not null default now()
);
create index if not exists admin_log_item on admin_log (kind, item);
