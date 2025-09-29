create or replace function get_next_row_number(p_student_id uuid, p_week_number integer)
returns integer
language plpgsql
as $$
declare
  v_next_row_number integer;
begin
  select coalesce(max(row_number), 0) + 1
  into v_next_row_number
  from grades
  where student_id = p_student_id and week_number = p_week_number;
  
  return v_next_row_number;
end;
$$;

-- إضافة عمود row_number مع قيمة افتراضية
alter table grades 
add column if not exists row_number integer not null default 1;

-- إضافة قيد unique جديد
alter table grades
drop constraint if exists grades_student_id_week_number_key;

alter table grades
add constraint grades_student_id_week_number_row_number_key 
unique (student_id, week_number, row_number);