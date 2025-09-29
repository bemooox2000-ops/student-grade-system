-- إنشاء نوع للأدوار
CREATE TYPE app_role AS ENUM ('admin', 'user');

-- إنشاء جدول الملفات الشخصية
CREATE TABLE profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- إنشاء جدول الأدوار
CREATE TABLE user_roles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(user_id)
);

-- إنشاء جدول المجموعات
CREATE TABLE groups (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  day TEXT NOT NULL,
  time TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- إنشاء جدول الطلاب
CREATE TABLE students (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  gender TEXT CHECK (gender IN ('male', 'female')) NOT NULL,
  group_id UUID REFERENCES groups(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- إنشاء جدول الدرجات
CREATE TABLE grades (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  student_id UUID REFERENCES students(id) ON DELETE CASCADE NOT NULL,
  week_number INTEGER NOT NULL,
  grade NUMERIC(5,2) CHECK (grade >= 0 AND grade <= 100) NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
  UNIQUE(student_id, week_number)
);

-- إنشاء وظيفة للتحقق من دور المستخدم
CREATE OR REPLACE FUNCTION get_user_role(user_id UUID)
RETURNS app_role AS $$
BEGIN
  RETURN (
    SELECT role
    FROM user_roles
    WHERE user_id = $1
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- إنشاء وظيفة للتحقق من صلاحية المستخدم
CREATE OR REPLACE FUNCTION has_role(_role app_role, _user_id UUID)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM user_roles
    WHERE user_id = _user_id
    AND role = _role
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- إنشاء سياسات الأمان
-- الملفات الشخصية
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- الأدوار
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only admins can manage roles"
  ON user_roles
  USING (has_role('admin', auth.uid()));

-- المجموعات
ALTER TABLE groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view groups"
  ON groups FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can manage groups"
  ON groups
  USING (has_role('admin', auth.uid()));

-- الطلاب
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view students"
  ON students FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can manage students"
  ON students
  USING (has_role('admin', auth.uid()));

-- الدرجات
ALTER TABLE grades ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view grades"
  ON grades FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Only admins can manage grades"
  ON grades
  USING (has_role('admin', auth.uid()));