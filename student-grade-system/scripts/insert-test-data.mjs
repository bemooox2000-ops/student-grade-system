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

async function insertTestData() {
  console.log('Starting to insert test data...\n');

  // تسجيل الدخول كمستخدم مسؤول
  console.log('Signing in as admin...');
  const { data: authData, error: signInError } = await supabase.auth.signInWithPassword({
    email: 'admin@grades.com',
    password: 'admin123456'
  });

  if (signInError) {
    throw new Error(`Login failed: ${signInError.message}`);
  }

  if (!authData.user) {
    throw new Error('Login successful but no user data returned');
  }

  console.log('✅ Successfully signed in as admin\n');

  try {
    // 1. التحقق من وجود مستخدم مسؤول
    const { data: adminData, error: adminError } = await supabase
      .from('user_roles')
      .select('*')
      .eq('role', 'admin')
      .single();

    if (adminError || !adminData) {
      throw new Error('No admin user found. Please run setup-admin.mjs first.');
    }

    // 2. إضافة مجموعة تجريبية
    console.log('Adding test group...');
    const { data: groupData, error: groupError } = await supabase
      .from('groups')
      .insert([
        {
          name: 'مجموعة تجريبية',
          day: 'الأحد والثلاثاء',
          time: '4:00 مساء'
        }
      ])
      .select()
      .single();

    if (groupError) throw groupError;
    console.log('✅ Test group added successfully');

    // 3. إضافة طالب تجريبي
    console.log('\nAdding test student...');
    const { data: studentData, error: studentError } = await supabase
      .from('students')
      .insert([
        {
          name: 'طالب تجريبي',
          code: 'TEST001',
          gender: 'male',
          group_id: groupData.id
        }
      ])
      .select()
      .single();

    if (studentError) throw studentError;
    console.log('✅ Test student added successfully');

    // 4. إضافة درجة تجريبية
    console.log('\nAdding test grade...');
    const { data: gradeData, error: gradeError } = await supabase
      .from('grades')
      .insert([
        {
          student_id: studentData.id,
          week_number: 1,
          grade: 85,
          notes: 'درجة تجريبية'
        }
      ])
      .select()
      .single();

    if (gradeError) throw gradeError;
    console.log('✅ Test grade added successfully');

    console.log('\nAll test data inserted successfully! 🎉');
    
    return {
      group: groupData,
      student: studentData,
      grade: gradeData
    };

  } catch (error) {
    console.error('Error inserting test data:', error.message);
    throw error;
  }
}

// Run the test
insertTestData().catch(console.error);