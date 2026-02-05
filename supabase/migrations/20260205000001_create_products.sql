-- Create products table (shoes catalog)
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  name text not null,
  description text,
  price integer not null check (price >= 0), -- price in cents
  category text not null check (category in ('sneakers', 'boots', 'sandals', 'formal', 'athletic')),
  brand text not null,
  images text[] default '{}', -- array of image URLs
  is_active boolean default true not null
);

-- Create product_variants table (size/color combinations with inventory)
create table if not exists product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references products(id) on delete cascade,
  size text not null, -- "7", "7.5", "8", etc.
  color text not null,
  sku text unique not null,
  stock_quantity integer not null default 0 check (stock_quantity >= 0),
  is_active boolean default true not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes for common queries
create index idx_products_category on products(category);
create index idx_products_brand on products(brand);
create index idx_products_is_active on products(is_active);
create index idx_product_variants_product_id on product_variants(product_id);
create index idx_product_variants_size on product_variants(size);
create index idx_product_variants_color on product_variants(color);

-- Enable RLS
alter table products enable row level security;
alter table product_variants enable row level security;

-- Products: public read access
create policy "Anyone can view active products"
on products
for select
using (is_active = true);

-- Products: admin write access (we'll check for admin role in application)
create policy "Admins can manage products"
on products
for all
to authenticated
using (
  exists (
    select 1 from auth.users
    where auth.users.id = auth.uid()
    and auth.users.raw_user_meta_data->>'is_admin' = 'true'
  )
)
with check (
  exists (
    select 1 from auth.users
    where auth.users.id = auth.uid()
    and auth.users.raw_user_meta_data->>'is_admin' = 'true'
  )
);

-- Product variants: public read access
create policy "Anyone can view active variants"
on product_variants
for select
using (
  is_active = true
  and exists (
    select 1 from products
    where products.id = product_variants.product_id
    and products.is_active = true
  )
);

-- Product variants: admin write access
create policy "Admins can manage variants"
on product_variants
for all
to authenticated
using (
  exists (
    select 1 from auth.users
    where auth.users.id = auth.uid()
    and auth.users.raw_user_meta_data->>'is_admin' = 'true'
  )
)
with check (
  exists (
    select 1 from auth.users
    where auth.users.id = auth.uid()
    and auth.users.raw_user_meta_data->>'is_admin' = 'true'
  )
);

-- Allow anon users to view products (for public shop)
create policy "Anon can view active products"
on products
for select
to anon
using (is_active = true);

create policy "Anon can view active variants"
on product_variants
for select
to anon
using (
  is_active = true
  and exists (
    select 1 from products
    where products.id = product_variants.product_id
    and products.is_active = true
  )
);
