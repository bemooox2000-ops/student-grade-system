-- Create system_settings table
CREATE TABLE system_settings (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    total_weeks INTEGER NOT NULL DEFAULT 35,
    max_grade INTEGER NOT NULL DEFAULT 100,
    pass_grade INTEGER NOT NULL DEFAULT 60,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_by UUID REFERENCES auth.users(id)
);

-- Add RLS policies
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Allow read access for authenticated users
CREATE POLICY "Allow read access for authenticated users"
    ON system_settings
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow update access for admin users only
CREATE POLICY "Allow update for admins only"
    ON system_settings
    FOR UPDATE
    TO authenticated
    USING (
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role = 'admin'
        )
    )
    WITH CHECK (
        auth.uid() IN (
            SELECT user_id FROM user_roles WHERE role = 'admin'
        )
    );

-- Insert default settings
INSERT INTO system_settings (total_weeks, max_grade, pass_grade)
VALUES (35, 100, 60);