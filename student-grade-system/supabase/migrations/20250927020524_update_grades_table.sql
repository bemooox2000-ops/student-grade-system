-- تحديث جدول الدرجات
ALTER TABLE public.grades 
  ADD COLUMN exam_id uuid REFERENCES public.exams(id),
  ADD COLUMN week_number integer,
  ADD COLUMN topic varchar;

-- إنشاء جدول الاختبارات
CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar NOT NULL,
  description text,
  max_score integer NOT NULL DEFAULT 100,
  date date NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- تحديث السياسات
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view exams"
  ON public.exams
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Admins can manage exams"
  ON public.exams
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- إضافة مشغل تحديث الوقت
CREATE TRIGGER update_exams_updated_at
  BEFORE UPDATE ON public.exams
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();