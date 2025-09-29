-- Disable RLS
alter table auth.users disable row level security;
alter table public.profiles disable row level security;
alter table public.user_roles disable row level security;

-- Insert admin user
insert into auth.users (
  instance_id,
  id,
  aud,
  role,
  email,
  raw_app_meta_data,
  raw_user_meta_data,
  is_super_admin,
  encrypted_password,
  email_confirmed_at
) values (
  '00000000-0000-0000-0000-000000000000',
  '11111111-1111-1111-1111-111111111111',
  'authenticated',
  'authenticated',
  'admin@grades.com',
  '{"provider": "email", "providers": ["email"]}',
  '{"full_name": "Admin User"}',
  true,
  '$2a$10$q7CZph0YxQyv3mVzhrHsWONUikUAIyq4GUJGJD9EebwTqkasfmg3m', -- admin123456
  now()
);

-- Insert admin profile
insert into public.profiles (id, user_id, username, full_name)
values (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'admin',
  'Admin User'
);

-- Insert admin role
insert into public.user_roles (id, user_id, role)
values (
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'admin'
);

-- Enable RLS
alter table auth.users enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;