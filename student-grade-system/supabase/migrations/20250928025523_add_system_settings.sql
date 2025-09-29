-- إنشاء جدول إعدادات النظام
create table if not exists public.system_settings (
  id uuid primary key default gen_random_uuid(),
  total_weeks integer not null default 35 check (total_weeks > 0 and total_weeks <= 52),
  max_grade integer not null default 100 check (max_grade > 0 and max_grade <= 100),
  pass_grade integer not null default 60 check (pass_grade > 0 and pass_grade <= 100),
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  updated_by uuid references auth.users(id)
);

-- تفعيل RLS
alter table public.system_settings enable row level security;

-- إنشاء سياسات الأمان
create policy "Anyone can view system settings"
  on public.system_settings
  for select
  to authenticated
  using (true);

create policy "Admins can manage system settings"
  on public.system_settings
  using (public.has_role(auth.uid(), 'admin'));

-- إضافة السجل الافتراضي
insert into public.system_settings (total_weeks, max_grade, pass_grade)
values (35, 100, 60)
on conflict do nothing;