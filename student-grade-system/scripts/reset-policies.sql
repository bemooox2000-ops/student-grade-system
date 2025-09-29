-- تأكد من وجود نوع الأدوار
do $$ 
begin
  if not exists (select 1 from pg_type where typname = 'app_role') then
    create type public.app_role as enum ('admin', 'user');
  end if;
end $$;

-- إنشاء وظيفة التحقق من الأدوار
create or replace function public.has_role(_user_id uuid, _role app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = _user_id
      and role = _role
  )
$$;

-- حذف السياسات القديمة
drop policy if exists "Users can view their own profile" on public.profiles;
drop policy if exists "Users can update their own profile" on public.profiles;
drop policy if exists "Users can insert their own profile" on public.profiles;
drop policy if exists "Admins can view all roles" on public.user_roles;
drop policy if exists "Only admins can manage roles" on public.user_roles;

-- حذف المشغلات القديمة
drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists update_profiles_updated_at on public.profiles;

-- إنشاء السياسات الجديدة
create policy "Users can view their own profile"
on public.profiles
for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can update their own profile"  
on public.profiles
for update
to authenticated
using (auth.uid() = user_id);

create policy "Users can insert their own profile"
on public.profiles  
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "Admins can view all roles"
on public.user_roles
for select  
to authenticated
using (public.has_role(auth.uid(), 'admin') or auth.uid() = user_id);

create policy "Only admins can manage roles"
on public.user_roles
for all
to authenticated
using (public.has_role(auth.uid(), 'admin'));

-- إنشاء الدوال المساعدة
create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (user_id, full_name, email)
  values (
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.email
  );
  return new;
end;
$$;

-- إعادة إنشاء المشغلات
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create trigger update_profiles_updated_at
  before update on public.profiles
  for each row execute function public.update_updated_at_column();