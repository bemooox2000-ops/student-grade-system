DROP TABLE IF EXISTS grades CASCADE;
DROP TABLE IF EXISTS students CASCADE;
DROP TABLE IF EXISTS groups CASCADE;

-- إعادة إنشاء جدول المجموعات
CREATE TABLE groups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    day TEXT NOT NULL,
    time TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- إعادة إنشاء جدول الطلاب
CREATE TABLE students (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(255) NOT NULL UNIQUE,
    name TEXT NOT NULL,
    gender TEXT NOT NULL CHECK (gender IN ('male', 'female')),
    group_id UUID REFERENCES groups(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- إعادة إنشاء جدول الدرجات
CREATE TABLE grades (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
    week_number INTEGER NOT NULL CHECK (week_number BETWEEN 1 AND 35),
    grade NUMERIC(5,2) NOT NULL CHECK (grade BETWEEN 0 AND 100),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    UNIQUE(student_id, week_number)
);

-- تفعيل سياسات الأمان
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;

-- إعادة إنشاء السياسات
CREATE POLICY "Public can view groups" ON groups
    FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admins can manage groups" ON groups
    FOR ALL TO authenticated
    USING (auth.uid() IN (SELECT user_id FROM user_roles WHERE role = 'admin'));

CREATE POLICY "Public can view students" ON students
    FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admins can manage students" ON students
    FOR ALL TO authenticated
    USING (auth.uid() IN (SELECT user_id FROM user_roles WHERE role = 'admin'));

CREATE POLICY "Public can view grades" ON grades
    FOR SELECT TO PUBLIC USING (true);

CREATE POLICY "Admins can manage grades" ON grades
    FOR ALL TO authenticated
    USING (auth.uid() IN (SELECT user_id FROM user_roles WHERE role = 'admin'));