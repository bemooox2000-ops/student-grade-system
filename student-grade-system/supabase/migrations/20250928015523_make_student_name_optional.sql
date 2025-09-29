-- تعديل حقل الاسم ليكون اختياريا
ALTER TABLE public.students ALTER COLUMN name DROP NOT NULL;