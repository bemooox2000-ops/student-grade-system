-- إعادة إنشاء جدول الطلاب لدعم تكرار الأكواد
DROP TABLE IF EXISTS public.grades CASCADE;
DROP TABLE IF EXISTS public.students CASCADE;
DROP TABLE IF EXISTS public.groups CASCADE;

-- إنشاء جدول المجموعات
CREATE TABLE IF NOT EXISTS public.groups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL UNIQUE,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء جدول الطلاب بدون قيد unique على الكود
CREATE TABLE IF NOT EXISTS public.students (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    code text NOT NULL,
    name text,
    gender text NOT NULL CHECK (gender IN ('male', 'female')),
    group_id uuid REFERENCES public.groups(id) ON DELETE CASCADE NOT NULL,
    sequence_number integer NOT NULL,
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    -- نضيف قيداً مركباً يضمن فريدية الكود ورقم التسلسل معاً
    UNIQUE (code, sequence_number)
);

-- إنشاء جدول الدرجات
CREATE TABLE IF NOT EXISTS public.grades (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id uuid REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
    week_number integer NOT NULL CHECK (week_number > 0 AND week_number <= 35),
    grade numeric(5,2) NOT NULL CHECK (grade >= 0 AND grade <= 100),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- إنشاء دالة لإضافة طالب جديد
CREATE OR REPLACE FUNCTION public.add_student(
    p_code text,
    p_name text,
    p_gender text,
    p_group_id uuid
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    next_sequence integer;
    new_student_id uuid;
BEGIN
    -- جلب الرقم التسلسلي التالي للكود
    SELECT COALESCE(MAX(sequence_number), 0) + 1
    INTO next_sequence
    FROM public.students
    WHERE code = p_code;

    -- إدخال الطالب الجديد
    INSERT INTO public.students (code, name, gender, group_id, sequence_number)
    VALUES (p_code, p_name, p_gender, p_group_id, next_sequence)
    RETURNING id INTO new_student_id;

    RETURN new_student_id;
END;
$$;

-- تفعيل RLS
ALTER TABLE public.groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.students ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;

-- إنشاء سياسات الأمان للمجموعات
CREATE POLICY "Anyone can view groups"
    ON public.groups
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can manage groups"
    ON public.groups
    USING (public.has_role(auth.uid(), 'admin'));

-- إنشاء سياسات الأمان للطلاب
CREATE POLICY "Anyone can view students"
    ON public.students
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can manage students"
    ON public.students
    USING (public.has_role(auth.uid(), 'admin'));

-- إنشاء سياسات الأمان للدرجات
CREATE POLICY "Anyone can view grades"
    ON public.grades
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can manage grades"
    ON public.grades
    USING (public.has_role(auth.uid(), 'admin'));