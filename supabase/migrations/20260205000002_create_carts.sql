-- Create carts table (supports both guest and authenticated users)
create table if not exists carts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id) on delete cascade,
  session_id text, -- for guest carts
  expires_at timestamp with time zone default (timezone('utc'::text, now()) + interval '7 days') not null,
  -- Either user_id or session_id must be set
  constraint cart_owner_check check (user_id is not null or session_id is not null)
);

-- Create cart_items table
create table if not exists cart_items (
  id uuid primary key default gen_random_uuid(),
  cart_id uuid not null references carts(id) on delete cascade,
  variant_id uuid not null references product_variants(id) on delete cascade,
  quantity integer not null default 1 check (quantity > 0),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(cart_id, variant_id)
);

-- Create indexes
create index idx_carts_user_id on carts(user_id);
create index idx_carts_session_id on carts(session_id);
create index idx_carts_expires_at on carts(expires_at);
create index idx_cart_items_cart_id on cart_items(cart_id);
create index idx_cart_items_variant_id on cart_items(variant_id);

-- Enable RLS
alter table carts enable row level security;
alter table cart_items enable row level security;

-- Carts: users can manage their own carts
create policy "Users can view own carts"
on carts
for select
to authenticated
using (user_id = auth.uid());

create policy "Users can create own carts"
on carts
for insert
to authenticated
with check (user_id = auth.uid());

create policy "Users can update own carts"
on carts
for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Users can delete own carts"
on carts
for delete
to authenticated
using (user_id = auth.uid());

-- Cart items: users can manage items in their own carts
create policy "Users can view own cart items"
on cart_items
for select
to authenticated
using (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.user_id = auth.uid()
  )
);

create policy "Users can insert into own cart"
on cart_items
for insert
to authenticated
with check (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.user_id = auth.uid()
  )
);

create policy "Users can update own cart items"
on cart_items
for update
to authenticated
using (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.user_id = auth.uid()
  )
);

create policy "Users can delete own cart items"
on cart_items
for delete
to authenticated
using (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.user_id = auth.uid()
  )
);

-- Guest cart policies (using session_id)
-- These use anon role and require session_id to be passed via RPC or service role

create policy "Anon can view carts by session"
on carts
for select
to anon
using (session_id is not null);

create policy "Anon can create carts with session"
on carts
for insert
to anon
with check (session_id is not null and user_id is null);

create policy "Anon can update carts by session"
on carts
for update
to anon
using (session_id is not null)
with check (session_id is not null and user_id is null);

create policy "Anon can view cart items by session"
on cart_items
for select
to anon
using (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.session_id is not null
  )
);

create policy "Anon can insert cart items by session"
on cart_items
for insert
to anon
with check (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.session_id is not null
  )
);

create policy "Anon can update cart items by session"
on cart_items
for update
to anon
using (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.session_id is not null
  )
);

create policy "Anon can delete cart items by session"
on cart_items
for delete
to anon
using (
  exists (
    select 1 from carts
    where carts.id = cart_items.cart_id
    and carts.session_id is not null
  )
);

-- Function to update cart_items.updated_at
create or replace function update_cart_item_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger cart_items_updated_at
  before update on cart_items
  for each row
  execute function update_cart_item_updated_at();

-- Function to clean up expired carts
create or replace function cleanup_expired_carts()
returns void as $$
begin
  delete from carts where expires_at < now();
end;
$$ language plpgsql security definer;
