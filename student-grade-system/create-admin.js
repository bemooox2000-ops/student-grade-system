const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = "https://wernsrrtvqzjiqmymmiy.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indlcm5zcnJ0dnF6amlxbXltbWl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2Njk3NjgsImV4cCI6MjA3MjI0NTc2OH0.5Z231dpbtOTxFc_h8Kka0U3KNiv0WUhRn0Lj5w10EDk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function createAdminUser() {
    const { data, error } = await supabase.auth.signUp({
        email: 'admin@grades.com',
        password: 'Admin123!',
        options: {
            data: {
                full_name: 'System Administrator',
                role: 'admin'
            }
        }
    });

    if (error) {
        console.error('Error creating admin user:', error.message);
        return;
    }

    console.log('Admin user created successfully:', data);

    // Add admin role
    const { error: roleError } = await supabase
        .from('user_roles')
        .insert([
            {
                user_id: data.user.id,
                role: 'admin'
            }
        ]);

    if (roleError) {
        console.error('Error adding admin role:', roleError.message);
        return;
    }

    console.log('Admin role added successfully');
}

createAdminUser();