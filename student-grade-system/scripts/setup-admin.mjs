import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// Load environment variables
dotenv.config({ path: join(rootDir, '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Error: Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true
  }
});

async function setupAdminUser() {
  console.log('Starting admin user setup...\n');

  try {
    // التحقق من وجود المستخدم المسؤول
    const { data: existingData, error: checkError } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('role', 'admin')
      .single();

    if (!checkError && existingData?.user_id) {
      console.log('✅ Admin user already exists');
      return;
    }
    // 1. إنشاء مستخدم جديد
    const email = 'admin@grades.com';
    const password = 'admin123456';

    console.log('Creating admin user...');
    const { data: userData, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: 'Admin User',
          role: 'admin'
        }
      }
    });

    if (signUpError) throw signUpError;
    console.log('✅ Admin user created successfully');

    if (!userData.user) {
      throw new Error('No user data returned');
    }

    // 2. إضافة دور المسؤول
    console.log('\nAssigning admin role...');
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert([
        {
          user_id: userData.user.id,
          role: 'admin'
        }
      ]);

    if (roleError) throw roleError;
    console.log('✅ Admin role assigned successfully');

    // 3. إنشاء الملف الشخصي
    console.log('\nCreating admin profile...');
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([
        {
          user_id: userData.user.id,
          username: 'admin',
          full_name: 'Admin User'
        }
      ]);

    if (profileError) throw profileError;
    console.log('✅ Admin profile created successfully');

    console.log('\nAdmin setup completed successfully! 🎉');
    console.log('\nAdmin credentials:');
    console.log('Email:', email);
    console.log('Password:', password);
    console.log('\nPlease change the password after first login.');

    return userData.user;
  } catch (error) {
    console.error('Error setting up admin user:', error.message);
    throw error;
  }
}

// Run setup
setupAdminUser().catch(console.error);