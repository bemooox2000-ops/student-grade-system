-- إنشاء جدول المجموعات
create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  day text not null,
  time text not null default '4:00 مساء',
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- إنشاء جدول الطلاب
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  gender text not null check (gender in ('ذكر', 'أنثى')),
  group_id uuid references public.groups(id) on delete restrict not null,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now()
);

-- إنشاء جدول الدرجات
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.students(id) on delete cascade not null,
  week integer not null check (week > 0),
  topic text not null,
  score integer not null,
  max_score integer not null default 20,
  date date not null default current_date,
  created_at timestamp with time zone not null default now(),
  updated_at timestamp with time zone not null default now(),
  unique(student_id, week)
);

-- تفعيل RLS
alter table public.groups enable row level security;
alter table public.students enable row level security;
alter table public.grades enable row level security;

-- إنشاء سياسات الأمان
create policy "Anyone can view groups"
  on public.groups
  for select
  to authenticated
  using (true);

create policy "Admins can manage groups"
  on public.groups
  using (public.has_role(auth.uid(), 'admin'));

create policy "Anyone can view students"
  on public.students
  for select
  to authenticated
  using (true);

create policy "Admins can manage students"
  on public.students
  using (public.has_role(auth.uid(), 'admin'));

create policy "Anyone can view grades"
  on public.grades
  for select
  to authenticated
  using (true);

create policy "Admins can manage grades"
  on public.grades
  using (public.has_role(auth.uid(), 'admin'));