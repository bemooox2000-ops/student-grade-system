-- Drop existing RLS policies
do $$ 
begin
  -- Drop policies for profiles
  drop policy if exists "Users can view their own profile" on public.profiles;
  drop policy if exists "Users can update their own profile" on public.profiles;
  
  -- Drop policies for user_roles
  drop policy if exists "Admins can view all roles" on public.user_roles;
  drop policy if exists "Admins can manage roles" on public.user_roles;
  drop policy if exists "Only admins can manage roles" on public.user_roles;
  
  -- Drop policies for groups
  drop policy if exists "Public can view groups" on public.groups;
  drop policy if exists "Admins can manage groups" on public.groups;
  drop policy if exists "Only admins can manage groups" on public.groups;
  
  -- Drop policies for students
  drop policy if exists "Public can view students" on public.students;
  drop policy if exists "Admins can manage students" on public.students;
  
  -- Drop policies for grades
  drop policy if exists "Students can view their own grades" on public.grades;
  drop policy if exists "Admins can manage grades" on public.grades;
end $$;

-- Disable RLS on all tables
alter table public.profiles disable row level security;
alter table public.user_roles disable row level security;
alter table public.groups disable row level security;
alter table public.students disable row level security;
alter table public.grades disable row level security;

-- Create super admin function
create or replace function public.is_super_admin(userid uuid)
returns boolean as $$
begin
  return exists (
    select 1 
    from public.user_roles 
    where user_id = userid 
    and role = 'admin'
  );
end;
$$ language plpgsql security definer;