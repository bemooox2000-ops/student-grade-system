-- Drop existing tables if they exist
drop table if exists public.grades cascade;
drop table if exists public.students cascade;
drop table if exists public.groups cascade;

-- Create groups table first
create table public.groups (
    id uuid primary key default gen_random_uuid(),
    name text not null,
    day text not null,
    time text not null,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Then create students table with optional name
create table public.students (
    id uuid primary key default gen_random_uuid(),
    code varchar(255) not null unique,
    name text, -- Made optional by removing not null
    gender text not null check (gender in ('male', 'female')),
    group_id uuid references public.groups(id) on delete cascade, -- Added on delete cascade
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now()
);

-- Finally create grades table
create table public.grades (
    id uuid primary key default gen_random_uuid(),
    student_id uuid references public.students(id) on delete cascade not null,
    week_number integer not null check (week_number between 1 and 35),
    grade numeric(5,2) not null check (grade between 0 and 100),
    notes text,
    created_at timestamp with time zone default now(),
    updated_at timestamp with time zone default now(),
    unique(student_id, week_number)
);

-- Enable RLS
alter table public.students enable row level security;
alter table public.groups enable row level security;
alter table public.grades enable row level security;

-- RLS Policies

-- Students table policies
create policy "Public can view students"
    on public.students for select
    to anon
    using (true);

create policy "Admins can manage students"
    on public.students for all
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Groups table policies
create policy "Public can view groups"
    on public.groups for select
    to anon
    using (true);

create policy "Admins can manage groups"
    on public.groups for all
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Grades table policies
create policy "Students can view their own grades"
    on public.grades for select
    to anon
    using (true);

create policy "Admins can manage grades"
    on public.grades for all
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Add update triggers
create trigger update_students_updated_at
    before update on public.students
    for each row execute function public.update_updated_at_column();

create trigger update_groups_updated_at
    before update on public.groups
    for each row execute function public.update_updated_at_column();

create trigger update_grades_updated_at
    before update on public.grades
    for each row execute function public.update_updated_at_column();