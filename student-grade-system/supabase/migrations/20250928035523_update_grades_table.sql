-- تحديث جدول الدرجات
DROP TABLE IF EXISTS public.grades;

CREATE TABLE IF NOT EXISTS public.grades (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id uuid REFERENCES public.students(id) ON DELETE CASCADE NOT NULL,
    week_number integer NOT NULL CHECK (week_number > 0 AND week_number <= 35),
    grade numeric(5,2) NOT NULL CHECK (grade >= 0 AND grade <= 100),
    created_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

-- تفعيل RLS
ALTER TABLE public.grades ENABLE ROW LEVEL SECURITY;

-- إنشاء سياسات الأمان
CREATE POLICY "Anyone can view grades"
    ON public.grades
    FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can manage grades"
    ON public.grades
    USING (public.has_role(auth.uid(), 'admin'));