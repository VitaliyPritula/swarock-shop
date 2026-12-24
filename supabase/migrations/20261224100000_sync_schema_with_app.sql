-- Brings the database up to what src/lib/shop.functions.ts, the account page and the
-- product/blog pages query. Idempotent: only creates missing tables/columns/indexes,
-- never drops or rewrites existing data.

-- ─── Categories ───────────────────────────────────────────────────────────────
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  sort integer not null default 0
);

-- ─── Products ─────────────────────────────────────────────────────────────────
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  price numeric not null default 0,
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.products
  add column if not exists category_id uuid references public.categories (id) on delete set null,
  add column if not exists description text,
  add column if not exists material text,
  add column if not exists color text,
  add column if not exists brand text,
  add column if not exists is_new boolean not null default false,
  add column if not exists is_popular boolean not null default false,
  add column if not exists updated_at timestamptz not null default now();

-- ─── Product variants (sizes) ─────────────────────────────────────────────────
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  size text not null,
  stock integer not null default 0,
  unique (product_id, size)
);

-- ─── Blog ─────────────────────────────────────────────────────────────────────
create table if not exists public.blog_posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  content text,
  image_url text,
  published_at timestamptz not null default now()
);

-- ─── Customers ────────────────────────────────────────────────────────────────
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now()
);

create table if not exists public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  city text not null,
  address text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

-- ─── Orders ───────────────────────────────────────────────────────────────────
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete set null,
  status text not null default 'new',
  total numeric not null default 0,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  shipping_city text not null,
  shipping_address text not null,
  payment_method text not null check (payment_method in ('cod', 'card')),
  comment text,
  created_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  size text,
  qty integer not null check (qty > 0),
  price numeric not null default 0
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists addresses_user_id_idx on public.addresses (user_id);

-- ─── Row level security ───────────────────────────────────────────────────────
-- Catalog and blog are public read-only for the site (anon key).
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.blog_posts enable row level security;
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);

drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (true);

drop policy if exists "public read variants" on public.product_variants;
create policy "public read variants" on public.product_variants for select using (true);

drop policy if exists "public read blog" on public.blog_posts;
create policy "public read blog" on public.blog_posts for select using (true);

-- Customers manage only their own rows.
drop policy if exists "own profile" on public.profiles;
create policy "own profile" on public.profiles for all
  using (auth.uid() = id) with check (auth.uid() = id);

drop policy if exists "own addresses" on public.addresses;
create policy "own addresses" on public.addresses for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Guests can place orders (createOrder runs with the anon key and no user);
-- signed-in users can read their own orders.
drop policy if exists "anyone can create orders" on public.orders;
create policy "anyone can create orders" on public.orders for insert
  with check (user_id is null);

drop policy if exists "own orders" on public.orders;
create policy "own orders" on public.orders for select
  using (auth.uid() = user_id);

drop policy if exists "anyone can create order items" on public.order_items;
create policy "anyone can create order items" on public.order_items for insert
  with check (true);

drop policy if exists "own order items" on public.order_items;
create policy "own order items" on public.order_items for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
