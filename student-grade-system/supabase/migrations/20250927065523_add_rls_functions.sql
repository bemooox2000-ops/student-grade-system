-- Functions to manage RLS
create or replace function public.disable_rls()
returns void as $$
begin
  alter table public.profiles disable row level security;
  alter table public.user_roles disable row level security;
  alter table public.groups disable row level security;
  alter table public.students disable row level security;
  alter table public.grades disable row level security;
end;
$$ language plpgsql;

create or replace function public.enable_rls()
returns void as $$
begin
  alter table public.profiles enable row level security;
  alter table public.user_roles enable row level security;
  alter table public.groups enable row level security;
  alter table public.students enable row level security;
  alter table public.grades enable row level security;
end;
$$ language plpgsql;