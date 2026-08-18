-- ============================================================
-- Alder & Ash — Supabase schema
-- Run this in the Supabase SQL editor (or via `supabase db push`).
-- ============================================================

-- ---------- enums ----------
create type public.user_role as enum ('CUSTOMER', 'ADMIN');
create type public.order_status as enum ('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED');
create type public.payment_method as enum ('CASH_ON_DELIVERY');

-- ---------- profiles (1:1 with auth.users) ----------
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  first_name  text not null default '',
  last_name   text not null default '',
  email       text not null default '',
  phone       text not null default '',
  address     text not null default '',
  role        public.user_role not null default 'CUSTOMER',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Auto-create a CUSTOMER profile whenever someone signs up.
-- The role always comes from this trigger — never from client input.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, first_name, last_name, email, phone, address, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'first_name', ''),
    coalesce(new.raw_user_meta_data ->> 'last_name', ''),
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.raw_user_meta_data ->> 'address', ''),
    'CUSTOMER'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'ADMIN'
  );
$$;

-- ---------- products (read-only catalog) ----------
create table if not exists public.products (
  id          integer primary key,
  name        text not null,
  description text not null default '',
  price       numeric(10, 2) not null check (price >= 0),
  image_url   text not null default '',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ---------- orders ----------
create table if not exists public.orders (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles (id) on delete cascade,
  total_amount   numeric(10, 2) not null check (total_amount >= 0),
  status         public.order_status not null default 'PENDING',
  payment_method public.payment_method not null default 'CASH_ON_DELIVERY',
  phone          text not null default '',
  address        text not null default '',
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table if not exists public.order_items (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders (id) on delete cascade,
  product_id integer not null references public.products (id),
  quantity   integer not null check (quantity > 0),
  unit_price numeric(10, 2) not null check (unit_price >= 0)
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- ============================================================
-- Row Level Security
-- ============================================================
alter table public.profiles    enable row level security;
alter table public.products    enable row level security;
alter table public.orders      enable row level security;
alter table public.order_items enable row level security;

-- profiles: users read/update their own row; admins read all.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id and role = 'CUSTOMER'); -- role can never be self-elevated

-- products: public read, no writes through the API.
drop policy if exists "products_public_read" on public.products;
create policy "products_public_read" on public.products
  for select using (true);

-- orders: owners manage their own; admins read/update all.
drop policy if exists "orders_select" on public.orders;
create policy "orders_select" on public.orders
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "orders_insert_own" on public.orders;
create policy "orders_insert_own" on public.orders
  for insert with check (auth.uid() = user_id and status = 'PENDING');

drop policy if exists "orders_update" on public.orders;
create policy "orders_update" on public.orders
  for update using (
    (auth.uid() = user_id and status = 'PENDING')  -- customers may only cancel PENDING
    or public.is_admin()                           -- admins may move any status
  );

-- order_items: visible where the parent order is visible.
drop policy if exists "order_items_select" on public.order_items;
create policy "order_items_select" on public.order_items
  for select using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.user_id = auth.uid() or public.is_admin())
    )
  );

drop policy if exists "order_items_insert" on public.order_items;
create policy "order_items_insert" on public.order_items
  for insert with check (
    exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid())
  );

-- ============================================================
-- Seed data
-- ============================================================

-- One predefined admin (replace with your real admin's auth user id).
-- Sign the admin up through Supabase Auth first, then:
-- insert into public.profiles (id, email, first_name, last_name, role)
-- values ('<ADMIN_AUTH_USER_ID>', 'admin@alderandash.shop', 'Marshall', 'Reyes', 'ADMIN');

-- Ten-item catalog.
-- Product photography is hosted; swap for Supabase Storage paths if you prefer.
insert into public.products (id, name, description, price, image_url) values
  (1,  'Ridgeline Enamel Mug',         'A 12 oz camp mug in speckled cream enamel with a spruce-dipped rim. Stovetop-safe and dishwasher-brave.', 18.00, 'https://image.qwenlm.ai/generated-images/97e4a66c-0abf-46e5-ba74-82149c5c2261/_result.png'),
  (2,  'Golden Hour Beeswax Tapers',   'A pair of 10-inch hand-poured tapers. Slow eight-hour burn with a faint honey scent — no smoke, no fuss.', 24.50, 'https://image.qwenlm.ai/generated-images/3f790098-698c-463b-a0ce-46620719d39a/_result.png'),
  (3,  'First Press Olive Oil',        '750 ml of cold-pressed early-harvest oil in a dark bottle. Grassy up front, peppery at the finish.',      21.00, 'https://image.qwenlm.ai/generated-images/847639e5-4255-430c-b0f4-40536cf36532/_result.png'),
  (4,  'Highland Wool Throw',          'Lambswool woven in a mustard herringbone with a hand-knotted fringe. Warm on the couch, warmer on the porch.', 89.00, 'https://image.qwenlm.ai/generated-images/4d90e32c-2efa-431b-b2f5-30b2dbb874de/_result.png'),
  (5,  'Hearth Ceramic Pour-Over',     'Speckled stoneware dripper that sits on any carafe or mug. Rinses clean in one pass of hot water.',        32.00, 'https://image.qwenlm.ai/generated-images/cec9333e-74c4-4604-90f5-20e0c60d80a8/_result.png'),
  (6,  'Foundry Cast Iron Skillet',    'A 10.25-inch skillet, pre-seasoned with flax oil and ready for tonight''s cornbread. Built to be inherited.', 46.00, 'https://image.qwenlm.ai/generated-images/0c0e9029-53dc-4cbb-8946-12b8413394f2/_result.png'),
  (7,  'Orchard Linen Apron',          'Cross-back olive linen with brass rivets and one honest pocket. Softens with every wash and every spill.', 38.00, 'https://image.qwenlm.ai/generated-images/1e3d82f4-7838-42e6-812c-f8533a903c59/_result.png'),
  (8,  'Alder Walnut Board',           'End-grain walnut serving board with a leather hanging loop. Oil it monthly and it will outlive your knives.', 54.00, 'https://image.qwenlm.ai/generated-images/b8e31ceb-c672-45ad-a76c-200063ee431d/_result.png'),
  (9,  'Strike Brass Match Set',       'A flint-striker bottle of 40 extra-long matches. Lights candles, stoves and campfires with one good flick.', 16.50, 'https://image.qwenlm.ai/generated-images/8f4801ca-b159-4d2e-94ce-e856af7bcbc0/_result.png'),
  (10, 'Oat & Ash Soap Bar',           'A 150 g triple-milled bar of oat, ash and cedar. A quiet lather that leaves nothing behind but clean.',    9.50, 'https://image.qwenlm.ai/generated-images/6e19610b-933c-4190-9619-f0481a20f919/_result.png')
on conflict (id) do nothing;
