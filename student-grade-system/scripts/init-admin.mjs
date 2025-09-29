import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// Load environment variables
dotenv.config({ path: join(rootDir, '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.VITE_SUPABASE_SERVICE_KEY || process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Error: Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: {
    autoRefreshToken: true,
    persistSession: true
  },
  db: {
    schema: 'public'
  }
});

async function disableRLS() {
  console.log('Temporarily disabling RLS...');
  await supabase.rpc('disable_rls');
  console.log('✅ RLS disabled');
}

async function enableRLS() {
  console.log('Re-enabling RLS...');
  await supabase.rpc('enable_rls');
  console.log('✅ RLS enabled');
}

async function setupAdmin() {
  try {
    // التحقق من وجود مستخدم مسؤول
    console.log('Checking for existing admin...');
    const { data: existingAdmin } = await supabase
      .from('user_roles')
      .select('user_id')
      .eq('role', 'admin')
      .maybeSingle();

    if (existingAdmin) {
      console.log('✅ Admin user already exists');
      return;
    }

    // تعطيل RLS مؤقتاً
    await disableRLS();

    // إنشاء مستخدم مسؤول جديد
    console.log('\nCreating new admin user...');
    const { data: { user }, error: createError } = await supabase.auth.signUp({
      email: 'admin@grades.com',
      password: 'admin123456',
      options: {
        data: {
          full_name: 'Admin User'
        }
      }
    });

    if (createError) throw createError;
    console.log('✅ Admin user created');

    // إضافة الملف الشخصي
    const { error: profileError } = await supabase
      .from('profiles')
      .insert([{
        user_id: user.id,
        username: 'admin',
        full_name: 'Admin User'
      }]);

    if (profileError) throw profileError;
    console.log('✅ Admin profile created');

    // إضافة دور المسؤول
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert([{
        user_id: user.id,
        role: 'admin'
      }]);

    if (roleError) throw roleError;
    console.log('✅ Admin role assigned');

    console.log('\nAdmin setup completed successfully! 🎉');
    console.log('Email: admin@grades.com');
    console.log('Password: admin123456');

  } catch (error) {
    console.error('Error:', error);
  } finally {
    // إعادة تفعيل RLS
    await enableRLS();
  }
}

// تشغيل الإعداد
setupAdmin().catch(console.error);