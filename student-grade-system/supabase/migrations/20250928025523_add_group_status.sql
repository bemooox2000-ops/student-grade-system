-- Add is_active column to groups table
ALTER TABLE groups ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true;

-- Update existing groups to be active by default
UPDATE groups SET is_active = true WHERE is_active IS NULL;