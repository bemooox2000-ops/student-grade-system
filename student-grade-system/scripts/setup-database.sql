-- حذف السياسات الحالية
drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Admins can view all roles" on public.user_roles;
drop policy if exists "Admins can manage roles" on public.user_roles;
drop policy if exists "Only admins can manage roles" on public.user_roles;

-- تعطيل RLS مؤقتاً
alter table public.profiles disable row level security;
alter table public.user_roles disable row level security;
alter table public.groups disable row level security;
alter table public.students disable row level security;
alter table public.grades disable row level security;

-- إنشاء المستخدم المسؤول
do $$
declare
    v_user_id uuid;
begin
    -- إنشاء المستخدم في جدول auth.users
    insert into auth.users (
        instance_id,
        id,
        aud,
        role,
        email,
        encrypted_password,
        email_confirmed_at,
        raw_app_meta_data,
        raw_user_meta_data,
        created_at,
        updated_at
    ) values (
        '00000000-0000-0000-0000-000000000000',
        gen_random_uuid(),
        'authenticated',
        'authenticated',
        'admin@grades.com',
        crypt('admin123456', gen_salt('bf')),
        now(),
        '{"provider": "email", "providers": ["email"]}',
        '{"full_name": "Admin User"}',
        now(),
        now()
    )
    returning id into v_user_id;

    -- إنشاء الملف الشخصي
    insert into public.profiles (user_id, username, full_name)
    values (v_user_id, 'admin', 'Admin User');

    -- إضافة دور المسؤول
    insert into public.user_roles (user_id, role)
    values (v_user_id, 'admin');

    raise notice 'Admin user created with ID: %', v_user_id;
end;
$$;

-- إنشاء السياسات الجديدة
create policy "Anyone can view profiles"
    on public.profiles for select
    to authenticated
    using (true);

create policy "Users can update their own profile"
    on public.profiles for update
    to authenticated
    using (auth.uid() = user_id);

create policy "Users can insert their own profile"
    on public.profiles for insert
    to authenticated
    with check (auth.uid() = user_id);

create policy "Admin users can view all roles"
    on public.user_roles for select
    to authenticated
    using (exists (
        select 1
        from public.user_roles
        where user_id = auth.uid()
        and role = 'admin'
    ));

create policy "Admin users can manage roles"
    on public.user_roles for all
    to authenticated
    using (exists (
        select 1
        from public.user_roles
        where user_id = auth.uid()
        and role = 'admin'
    ));

-- إعادة تفعيل RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.groups enable row level security;
alter table public.students enable row level security;
alter table public.grades enable row level security;