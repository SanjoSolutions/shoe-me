-- Create order status enum type
create type order_status as enum ('pending', 'paid', 'shipped', 'delivered', 'cancelled');

-- Create orders table
create table if not exists orders (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id) on delete set null, -- nullable for guest orders
  email text not null,
  status order_status not null default 'pending',
  stripe_payment_intent_id text unique,
  stripe_checkout_session_id text unique,
  shipping_address jsonb not null,
  billing_address jsonb,
  subtotal integer not null check (subtotal >= 0), -- in cents
  shipping_cost integer not null default 0 check (shipping_cost >= 0), -- in cents
  tax integer not null default 0 check (tax >= 0), -- in cents
  total integer not null check (total >= 0) -- in cents
);

-- Create order_items table
create table if not exists order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete set null, -- keep history even if variant deleted
  product_name text not null, -- snapshot at time of order
  variant_info text not null, -- snapshot: "Size 10, Black"
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price >= 0), -- in cents
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Create indexes
create index idx_orders_user_id on orders(user_id);
create index idx_orders_email on orders(email);
create index idx_orders_status on orders(status);
create index idx_orders_created_at on orders(created_at);
create index idx_orders_stripe_payment_intent on orders(stripe_payment_intent_id);
create index idx_orders_stripe_checkout_session on orders(stripe_checkout_session_id);
create index idx_order_items_order_id on order_items(order_id);
create index idx_order_items_variant_id on order_items(variant_id);

-- Enable RLS
alter table orders enable row level security;
alter table order_items enable row level security;

-- Orders: users can view their own orders
create policy "Users can view own orders"
on orders
for select
to authenticated
using (user_id = auth.uid());

-- Orders: admins can view all orders
create policy "Admins can view all orders"
on orders
for select
to authenticated
using (
  exists (
    select 1 from auth.users
    where auth.users.id = auth.uid()
    and auth.users.raw_user_meta_data->>'is_admin' = 'true'
  )
);

-- Orders: admins can update orders (e.g., change status)
create policy "Admins can update orders"
on orders
for update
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

-- Order items: users can view items of their own orders
create policy "Users can view own order items"
on order_items
for select
to authenticated
using (
  exists (
    select 1 from orders
    where orders.id = order_items.order_id
    and orders.user_id = auth.uid()
  )
);

-- Order items: admins can view all order items
create policy "Admins can view all order items"
on order_items
for select
to authenticated
using (
  exists (
    select 1 from auth.users
    where auth.users.id = auth.uid()
    and auth.users.raw_user_meta_data->>'is_admin' = 'true'
  )
);

-- Function to update orders.updated_at
create or replace function update_order_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger orders_updated_at
  before update on orders
  for each row
  execute function update_order_updated_at();

-- Function to decrement stock when order is paid (called from webhook)
create or replace function decrement_stock_for_order(p_order_id uuid)
returns void as $$
declare
  item record;
begin
  for item in
    select variant_id, quantity from order_items where order_id = p_order_id
  loop
    update product_variants
    set stock_quantity = stock_quantity - item.quantity
    where id = item.variant_id
    and stock_quantity >= item.quantity;

    if not found then
      raise exception 'Insufficient stock for variant %', item.variant_id;
    end if;
  end loop;
end;
$$ language plpgsql security definer;
