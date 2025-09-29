-- إضافة عمود row_number إلى جدول grades
alter table public.grades
add column if not exists row_number integer not null default 1;

-- إضافة دالة جلب الرقم التالي للصف
create or replace function public.get_next_row_number(p_student_id uuid, p_week_number integer)
returns integer
language plpgsql
security definer
as $$
declare
  next_number integer;
begin
  -- جلب أعلى رقم صف موجود للطالب والأسبوع
  select coalesce(max(row_number), 0) + 1
  into next_number
  from public.grades
  where student_id = p_student_id
  and week_number = p_week_number;
  
  return next_number;
end;
$$;