-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Insert admin user into auth.users
INSERT INTO auth.users (
    instance_id,
    id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at,
    confirmation_token,
    email_change,
    email_change_token_new,
    recovery_token
) VALUES (
    '00000000-0000-0000-0000-000000000000',
    uuid_generate_v4(),
    'authenticated',
    'authenticated',
    'admin@grades.com',
    crypt('Admin123!', gen_salt('bf')),
    NOW(),
    '{"provider":"email","providers":["email"]}',
    '{"full_name":"System Administrator"}',
    NOW(),
    NOW(),
    '',
    '',
    '',
    ''
) ON CONFLICT (email) DO NOTHING;

-- Get the user id of the admin
DO $$
DECLARE
    v_user_id UUID;
BEGIN
    -- Get the user id
    SELECT id INTO v_user_id FROM auth.users WHERE email = 'admin@grades.com';
    
    -- Insert into profiles if not exists
    INSERT INTO public.profiles (user_id, username, full_name)
    VALUES (
        v_user_id,
        'admin',
        'System Administrator'
    ) ON CONFLICT (user_id) DO NOTHING;
    
    -- Insert admin role
    INSERT INTO public.user_roles (user_id, role)
    VALUES (
        v_user_id,
        'admin'
    ) ON CONFLICT (user_id, role) DO NOTHING;
END $$;