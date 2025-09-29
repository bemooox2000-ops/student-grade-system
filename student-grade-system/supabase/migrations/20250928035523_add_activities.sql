-- Create activities table
CREATE TABLE activities (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    type VARCHAR NOT NULL, -- 'grade_upload', 'student_add', 'group_create', etc.
    description TEXT NOT NULL,
    group_id UUID REFERENCES groups(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    status VARCHAR DEFAULT 'completed' NOT NULL,
    metadata JSONB -- For storing additional data like number of students, week number, etc.
);

-- Add RLS policies
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;

-- Allow read access to all authenticated users
CREATE POLICY "Allow read access for authenticated users"
    ON activities
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow insert access to admins only
CREATE POLICY "Allow insert for admins only"
    ON activities
    FOR INSERT
    TO authenticated
    WITH CHECK (
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role = 'admin'
        )
    );

-- Create function to automatically add activity
CREATE OR REPLACE FUNCTION add_activity(
    activity_type VARCHAR,
    activity_description TEXT,
    group_id UUID,
    activity_status VARCHAR DEFAULT 'completed',
    activity_metadata JSONB DEFAULT '{}'::jsonb
) RETURNS UUID AS $$
DECLARE
    new_activity_id UUID;
BEGIN
    INSERT INTO activities (type, description, group_id, status, metadata)
    VALUES (activity_type, activity_description, group_id, activity_status, activity_metadata)
    RETURNING id INTO new_activity_id;
    
    RETURN new_activity_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;