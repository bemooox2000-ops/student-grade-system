ALTER TABLE grades ADD COLUMN sequence_number integer DEFAULT 1;
ALTER TABLE grades DROP CONSTRAINT IF EXISTS grades_student_id_week_number_key;
ALTER TABLE grades ADD CONSTRAINT grades_student_id_week_number_sequence_number_key UNIQUE (student_id, week_number, sequence_number);

-- إضافة دالة لتحديث أرقام التسلسل
CREATE OR REPLACE FUNCTION update_grade_sequence() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.sequence_number IS NULL THEN
    SELECT COALESCE(MAX(sequence_number), 0) + 1 INTO NEW.sequence_number
    FROM grades
    WHERE student_id = NEW.student_id AND week_number = NEW.week_number;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- إنشاء محفز لتحديث أرقام التسلسل تلقائياً
DROP TRIGGER IF EXISTS set_grade_sequence ON grades;
CREATE TRIGGER set_grade_sequence
  BEFORE INSERT ON grades
  FOR EACH ROW
  EXECUTE FUNCTION update_grade_sequence();