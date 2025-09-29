import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

async function setupAdmin() {
  try {
    // 1. Create admin user
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: 'admin@gmail.com',
      password: 'Admin123!',
      user_metadata: {
        full_name: 'System Administrator'
      },
      email_confirm: true
    });

    if (authError) {
      console.error('Error creating auth user:', authError.message);
      console.error('Full error:', JSON.stringify(authError, null, 2));
      return;
    }

    const userId = authData.user?.id;
    if (!userId) {
      console.error('No user ID returned');
      return;
    }

    // 2. Create profile
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .insert({
        user_id: userId,
        full_name: 'System Administrator',
        username: 'admin'
      });

    if (profileError) {
      console.error('Error creating profile:', profileError.message);
    }

    // 3. Add admin role
    const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .insert({
        user_id: userId,
        role: 'admin'
      });

    if (roleError) {
      console.error('Error setting admin role:', roleError.message);
    }

    console.log('Admin setup completed successfully');
    console.log('Email: admin2@grades.com');
    console.log('Password: Admin123!');

  } catch (error) {
    console.error('Unexpected error:', error);
  }
}

setupAdmin();