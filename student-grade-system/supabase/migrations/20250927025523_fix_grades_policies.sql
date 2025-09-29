-- Drop existing policies
drop policy if exists "Students can view their own grades" on public.grades;
drop policy if exists "Admins can manage grades" on public.grades;
drop policy if exists "Public can view groups" on public.groups;
drop policy if exists "Admins can manage groups" on public.groups;

-- Create more specific policies for grades
create policy "Admin can view all grades"
    on public.grades for select
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

create policy "Admin can insert grades"
    on public.grades for insert
    to authenticated
    with check (public.has_role(auth.uid(), 'admin'));

create policy "Admin can update grades"
    on public.grades for update
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

create policy "Admin can delete grades"
    on public.grades for delete
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

-- Create more specific policies for groups
create policy "Anyone can view groups"
    on public.groups for select
    to authenticated
    using (true);

create policy "Admin can insert groups"
    on public.groups for insert
    to authenticated
    with check (public.has_role(auth.uid(), 'admin'));

create policy "Admin can update groups"
    on public.groups for update
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));

create policy "Admin can delete groups"
    on public.groups for delete
    to authenticated
    using (public.has_role(auth.uid(), 'admin'));