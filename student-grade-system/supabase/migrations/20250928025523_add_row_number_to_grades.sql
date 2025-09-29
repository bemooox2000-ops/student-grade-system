-- إضافة حقل row_number لجدول الدرجات
ALTER TABLE grades 
ADD COLUMN row_number integer;

-- تحديث مفتاح التفرد ليشمل رقم الصف
ALTER TABLE grades 
DROP CONSTRAINT IF EXISTS grades_student_id_week_number_key;

ALTER TABLE grades 
ADD CONSTRAINT grades_student_id_week_number_row_number_key 
UNIQUE (student_id, week_number, row_number);