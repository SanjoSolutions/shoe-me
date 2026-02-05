-- Enable pgcrypto extension if not already enabled
CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;

-- Create a default test user
-- Email: test@example.com
-- Password: password123

DO $$
DECLARE
  user_id UUID := 'd7395460-1555-46aa-9d5f-22a48858f969';
BEGIN
  -- Insert into auth.users
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    role,
    aud,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  )
  VALUES (
    user_id,
    '00000000-0000-0000-0000-000000000000',
    'test@example.com',
    extensions.crypt('password123', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Existing User"}',
    now(),
    now(),
    'authenticated',
    'authenticated',
    '',
    '',
    '',
    ''
  )
  ON CONFLICT (id) DO NOTHING;

  -- Insert into auth.identities
  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES (
    user_id,
    user_id,
    format('{"sub":"%s","email":"%s"}', user_id, 'test@example.com')::jsonb,
    'email',
    user_id,
    now(),
    now(),
    now()
  )
  ON CONFLICT (provider, provider_id) DO NOTHING;
END $$;

-- Create an admin user for testing
-- Email: admin@example.com
-- Password: admin123
DO $$
DECLARE
  admin_id UUID := 'a1234567-1234-1234-1234-123456789012';
BEGIN
  INSERT INTO auth.users (
    id,
    instance_id,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    role,
    aud,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
  )
  VALUES (
    admin_id,
    '00000000-0000-0000-0000-000000000000',
    'admin@example.com',
    extensions.crypt('admin123', extensions.gen_salt('bf')),
    now(),
    '{"provider":"email","providers":["email"]}',
    '{"first_name":"Admin User","is_admin":"true"}',
    now(),
    now(),
    'authenticated',
    'authenticated',
    '',
    '',
    '',
    ''
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO auth.identities (
    id,
    user_id,
    identity_data,
    provider,
    provider_id,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES (
    admin_id,
    admin_id,
    format('{"sub":"%s","email":"%s"}', admin_id, 'admin@example.com')::jsonb,
    'email',
    admin_id,
    now(),
    now(),
    now()
  )
  ON CONFLICT (provider, provider_id) DO NOTHING;
END $$;

-- Seed sample products
INSERT INTO products (id, name, description, price, category, brand, images, is_active)
VALUES
  ('11111111-1111-1111-1111-111111111111', 'Air Runner Pro', 'Lightweight running shoe with responsive cushioning for everyday training.', 12999, 'athletic', 'Nike', ARRAY['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800'], true),
  ('22222222-2222-2222-2222-222222222222', 'Classic Leather Boot', 'Timeless leather boot with Goodyear welt construction. Perfect for any occasion.', 24999, 'boots', 'Timberland', ARRAY['https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=800'], true),
  ('33333333-3333-3333-3333-333333333333', 'Urban Street Sneaker', 'Modern street-style sneaker with premium materials and comfort padding.', 9999, 'sneakers', 'Adidas', ARRAY['https://images.unsplash.com/photo-1600269452121-4f2416e55c28?w=800'], true),
  ('44444444-4444-4444-4444-444444444444', 'Summer Breeze Sandal', 'Comfortable sandal with arch support for all-day wear.', 4999, 'sandals', 'Birkenstock', ARRAY['https://images.unsplash.com/photo-1603487742131-4160ec999306?w=800'], true),
  ('55555555-5555-5555-5555-555555555555', 'Oxford Executive', 'Premium leather oxford for the modern professional.', 19999, 'formal', 'Cole Haan', ARRAY['https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=800'], true),
  ('66666666-6666-6666-6666-666666666666', 'Trail Blazer X', 'Rugged trail running shoe with aggressive traction.', 15999, 'athletic', 'Salomon', ARRAY['https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800'], true),
  ('77777777-7777-7777-7777-777777777777', 'Chelsea Ankle Boot', 'Sleek chelsea boot with elastic side panels.', 17999, 'boots', 'Dr. Martens', ARRAY['https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=800'], true),
  ('88888888-8888-8888-8888-888888888888', 'Retro High Top', 'Classic high-top sneaker with vintage styling.', 8999, 'sneakers', 'Converse', ARRAY['https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800'], true)
ON CONFLICT (id) DO NOTHING;

-- Seed product variants (sizes and colors with stock)
INSERT INTO product_variants (id, product_id, size, color, sku, stock_quantity, is_active)
VALUES
  -- Air Runner Pro variants
  ('a1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '8', 'Black', 'ARP-BLK-8', 15, true),
  ('a2222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', '9', 'Black', 'ARP-BLK-9', 20, true),
  ('a3333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', '10', 'Black', 'ARP-BLK-10', 12, true),
  ('a4444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', '9', 'White', 'ARP-WHT-9', 8, true),
  ('a5555555-5555-5555-5555-555555555555', '11111111-1111-1111-1111-111111111111', '10', 'White', 'ARP-WHT-10', 10, true),

  -- Classic Leather Boot variants
  ('b1111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', '9', 'Brown', 'CLB-BRN-9', 7, true),
  ('b2222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222222', '10', 'Brown', 'CLB-BRN-10', 5, true),
  ('b3333333-3333-3333-3333-333333333333', '22222222-2222-2222-2222-222222222222', '11', 'Brown', 'CLB-BRN-11', 3, true),
  ('b4444444-4444-4444-4444-444444444444', '22222222-2222-2222-2222-222222222222', '10', 'Black', 'CLB-BLK-10', 6, true),

  -- Urban Street Sneaker variants
  ('c1111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', '8', 'White', 'USS-WHT-8', 25, true),
  ('c2222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', '9', 'White', 'USS-WHT-9', 30, true),
  ('c3333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', '10', 'White', 'USS-WHT-10', 18, true),
  ('c4444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', '9', 'Black', 'USS-BLK-9', 22, true),

  -- Summer Breeze Sandal variants
  ('d1111111-1111-1111-1111-111111111111', '44444444-4444-4444-4444-444444444444', '7', 'Tan', 'SBS-TAN-7', 12, true),
  ('d2222222-2222-2222-2222-222222222222', '44444444-4444-4444-4444-444444444444', '8', 'Tan', 'SBS-TAN-8', 15, true),
  ('d3333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444', '9', 'Tan', 'SBS-TAN-9', 10, true),
  ('d4444444-4444-4444-4444-444444444444', '44444444-4444-4444-4444-444444444444', '8', 'Black', 'SBS-BLK-8', 8, true),

  -- Oxford Executive variants
  ('e1111111-1111-1111-1111-111111111111', '55555555-5555-5555-5555-555555555555', '9', 'Black', 'OXE-BLK-9', 4, true),
  ('e2222222-2222-2222-2222-222222222222', '55555555-5555-5555-5555-555555555555', '10', 'Black', 'OXE-BLK-10', 6, true),
  ('e3333333-3333-3333-3333-333333333333', '55555555-5555-5555-5555-555555555555', '11', 'Black', 'OXE-BLK-11', 3, true),
  ('e4444444-4444-4444-4444-444444444444', '55555555-5555-5555-5555-555555555555', '10', 'Burgundy', 'OXE-BRG-10', 2, true),

  -- Trail Blazer X variants
  ('f1111111-1111-1111-1111-111111111111', '66666666-6666-6666-6666-666666666666', '8', 'Gray', 'TBX-GRY-8', 9, true),
  ('f2222222-2222-2222-2222-222222222222', '66666666-6666-6666-6666-666666666666', '9', 'Gray', 'TBX-GRY-9', 11, true),
  ('f3333333-3333-3333-3333-333333333333', '66666666-6666-6666-6666-666666666666', '10', 'Gray', 'TBX-GRY-10', 7, true),
  ('f4444444-4444-4444-4444-444444444444', '66666666-6666-6666-6666-666666666666', '9', 'Blue', 'TBX-BLU-9', 5, true),

  -- Chelsea Ankle Boot variants
  ('ca111111-1111-1111-1111-111111111111', '77777777-7777-7777-7777-777777777777', '8', 'Black', 'CAB-BLK-8', 8, true),
  ('ca222222-2222-2222-2222-222222222222', '77777777-7777-7777-7777-777777777777', '9', 'Black', 'CAB-BLK-9', 10, true),
  ('ca333333-3333-3333-3333-333333333333', '77777777-7777-7777-7777-777777777777', '10', 'Black', 'CAB-BLK-10', 6, true),
  ('ca444444-4444-4444-4444-444444444444', '77777777-7777-7777-7777-777777777777', '9', 'Cherry Red', 'CAB-RED-9', 4, true),

  -- Retro High Top variants
  ('da111111-1111-1111-1111-111111111111', '88888888-8888-8888-8888-888888888888', '7', 'White', 'RHT-WHT-7', 20, true),
  ('da222222-2222-2222-2222-222222222222', '88888888-8888-8888-8888-888888888888', '8', 'White', 'RHT-WHT-8', 25, true),
  ('da333333-3333-3333-3333-333333333333', '88888888-8888-8888-8888-888888888888', '9', 'White', 'RHT-WHT-9', 18, true),
  ('da444444-4444-4444-4444-444444444444', '88888888-8888-8888-8888-888888888888', '8', 'Black', 'RHT-BLK-8', 15, true),
  ('da555555-5555-5555-5555-555555555555', '88888888-8888-8888-8888-888888888888', '9', 'Black', 'RHT-BLK-9', 12, true),
  ('da666666-6666-6666-6666-666666666666', '88888888-8888-8888-8888-888888888888', '10', 'Red', 'RHT-RED-10', 0, true) -- Out of stock variant
ON CONFLICT (id) DO NOTHING;
