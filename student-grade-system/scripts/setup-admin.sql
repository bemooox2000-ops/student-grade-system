-- تعطيل RLS مؤقتاً
alter table auth.users disable row level security;
alter table public.profiles disable row level security;
alter table public.user_roles disable row level security;

-- حذف المستخدم المسؤول إذا كان موجوداً
delete from auth.users where email = 'admin@grades.com';

-- إنشاء المستخدم المسؤول
insert into auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    confirmation_sent_at,
    recovery_sent_at,
    last_sign_in_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
) values (
    '00000000-0000-0000-0000-000000000000',
    '11111111-1111-1111-1111-111111111111',
    'authenticated',
    'authenticated',
    'admin@grades.com',
    crypt('admin123456', gen_salt('bf')),
    now(),
    now(),
    now(),
    now(),
    '{"provider": "email", "providers": ["email"]}',
    '{"full_name": "Admin User"}',
    now(),
    now(),
    '',
    '',
    '',
    ''
);

-- إنشاء الملف الشخصي للمستخدم المسؤول
insert into public.profiles (
    id,
    user_id,
    username,
    full_name,
    created_at,
    updated_at
) values (
    '22222222-2222-2222-2222-222222222222',
    '11111111-1111-1111-1111-111111111111',
    'admin',
    'Admin User',
    now(),
    now()
);

-- إضافة دور المسؤول
insert into public.user_roles (
    id,
    user_id,
    role,
    created_at
) values (
    '33333333-3333-3333-3333-333333333333',
    '11111111-1111-1111-1111-111111111111',
    'admin',
    now()
);

-- تمكين RLS مرة أخرى
alter table auth.users enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;