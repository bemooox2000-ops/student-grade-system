import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const supabaseAdmin = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
);

async function verifyAdmin() {
  try {
    // Get admin user by email
    const { data: { users }, error: usersError } = await supabaseAdmin.auth.admin.listUsers();
    
    if (usersError) {
      throw usersError;
    }
    
    const adminUser = users.find(u => u.email === 'admin@gmail.com');
    if (!adminUser) {
      throw new Error('Admin user not found');
    }

    console.log('Admin user found:', adminUser);

    // Check admin role
    const { data: roleData, error: roleError } = await supabaseAdmin
      .from('user_roles')
      .select('role')
      .eq('user_id', adminUser.id)
      .single();

    if (roleError) {
      throw roleError;
    }

    console.log('Admin role:', roleData);

    // Ensure admin role is set correctly
    if (roleData?.role !== 'admin') {
      console.log('Setting admin role...');
      const { error: updateError } = await supabaseAdmin
        .from('user_roles')
        .upsert({
          user_id: adminUser.id,
          role: 'admin'
        }, {
          onConflict: 'user_id'
        });

      if (updateError) {
        throw updateError;
      }

      console.log('Admin role set successfully');
    }

  } catch (error) {
    console.error('Error:', error);
  }
}

verifyAdmin();