-- إلغاء تمكين RLS مؤقتاً للسماح بإنشاء المستخدم المسؤول
alter table public.profiles disable row level security;
alter table public.user_roles disable row level security;

-- إنشاء المستخدم المسؤول
do $$
declare
  admin_user_id uuid;
begin
  -- التحقق من وجود المستخدم المسؤول
  select id into admin_user_id 
  from auth.users 
  where email = 'admin@grades.com';

  -- إذا لم يكن موجوداً، قم بإنشائه
  if admin_user_id is null then
    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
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
      gen_random_uuid(),
      'authenticated',
      'authenticated',
      'admin@grades.com',
      crypt('admin123456', gen_salt('bf')),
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
    )
    returning id into admin_user_id;

    -- إنشاء الملف الشخصي
    insert into public.profiles (user_id, username, full_name)
    values (admin_user_id, 'admin', 'Admin User');

    -- إضافة دور المسؤول
    insert into public.user_roles (user_id, role)
    values (admin_user_id, 'admin');
  end if;
end;
$$;

-- إعادة تمكين RLS
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;

-- إنشاء سياسات الأمان للملفات الشخصية
create policy "Users can view their own profile"
  on public.profiles
  for select using (auth.uid() = user_id);

create policy "Users can update their own profile"
  on public.profiles
  for update using (auth.uid() = user_id);

-- إنشاء سياسات الأمان للأدوار
create policy "Admins can view all roles"
  on public.user_roles
  for select using (
    auth.uid() in (
      select user_id from public.user_roles where role = 'admin'
    )
  );

create policy "Admins can manage roles"
  on public.user_roles
  for all using (
    auth.uid() in (
      select user_id from public.user_roles where role = 'admin'
    )
  );