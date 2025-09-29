-- Drop existing RLS policies
drop policy if exists "Public can view groups" on public.groups;
drop policy if exists "Admins can manage groups" on public.groups;
drop policy if exists "Public can view students" on public.students;
drop policy if exists "Admins can manage students" on public.students;
drop policy if exists "Students can view their own grades" on public.grades;
drop policy if exists "Admins can manage grades" on public.grades;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.groups enable row level security;
alter table public.students enable row level security;
alter table public.grades enable row level security;

-- Profiles policies
create policy "Users can view their own profile"
    on public.profiles for select
    to authenticated
    using (auth.uid() = user_id);

create policy "Users can update their own profile"
    on public.profiles for update
    to authenticated
    using (auth.uid() = user_id);

-- User roles policies
create policy "Users can view their own role"
    on public.user_roles for select
    to authenticated
    using (auth.uid() = user_id);

create policy "Only admins can manage roles"
    on public.user_roles for all
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Groups policies
create policy "Authenticated users can view groups"
    on public.groups for select
    to authenticated
    using (true);

create policy "Only admins can manage groups"
    on public.groups for all
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Students policies
create policy "Authenticated users can view students"
    on public.students for select
    to authenticated
    using (true);

create policy "Only admins can manage students"
    on public.students for all
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Grades policies
create policy "Students can view their own grades"
    on public.grades for select
    to authenticated
    using (
        exists (
            select 1 from public.students
            where students.id = grades.student_id
            and students.user_id = auth.uid()
        )
        or 
        public.has_role(auth.uid(), 'admin')
    );

create policy "Only admins can manage grades"
    on public.grades for insert update delete
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Function to check if user is admin
create or replace function public.is_admin()
returns boolean as $$
begin
  return public.has_role(auth.uid(), 'admin');
end;
$$ language plpgsql security definer;