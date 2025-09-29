-- Add row_number column to grades table
ALTER TABLE grades 
ADD COLUMN IF NOT EXISTS row_number integer DEFAULT 1;

-- Drop the old unique constraint
ALTER TABLE grades 
DROP CONSTRAINT IF EXISTS grades_student_id_week_number_key;

-- Add new unique constraint including row_number
ALTER TABLE grades 
ADD CONSTRAINT grades_student_id_week_number_row_number_key 
UNIQUE (student_id, week_number, row_number);