import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

async function promoteToAdmin(email) {
  try {
    // Get user by email
    const { data: { users }, error: usersError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (usersError) throw usersError;
    
    const user = users.find(u => u.email === email);
    if (!user) {
      throw new Error(`User with email ${email} not found`);
    }

    // Update or insert admin role
    const { error: roleError } = await supabaseAdmin
      .from('user_roles')
      .upsert({
        user_id: user.id,
        role: 'admin'
      }, {
        onConflict: 'user_id',
        ignoreDuplicates: false
      });

    if (roleError) throw roleError;

    console.log(`Successfully promoted ${email} to admin`);

  } catch (error) {
    console.error('Error:', error);
  }
}

promoteToAdmin('admin@gmail.com');