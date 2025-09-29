import { createClient } from '@supabase/supabase-js';

// الأن سنقوم بإعداد مشروع Supabase جديد
const SUPABASE_URL = 'https://wernssrtvqzjiqmymmiy.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indlcm5zcnJ0dnF6amlxbXltbWl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2Njk3NjgsImV4cCI6MjA3MjI0NTc2OH0.5Z231dpbtOTxFc_h8Kka0U3KNiv0WUhRn0Lj5w10EDk';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function setupDatabase() {
  console.log('🔧 بدء إعداد قاعدة البيانات...');

  try {
    // 1. إنشاء جدول المستخدمين
    console.log('\nإنشاء جدول الملفات الشخصية (profiles)...');
    const { error: profilesError } = await supabase.rpc('create_profiles_table');
    if (profilesError) {
      console.error('❌ خطأ في إنشاء جدول الملفات الشخصية:', profilesError.message);
    } else {
      console.log('✅ تم إنشاء جدول الملفات الشخصية بنجاح');
    }

    // 2. إنشاء جدول الأدوار
    console.log('\nإنشاء جدول الأدوار (user_roles)...');
    const { error: rolesError } = await supabase.rpc('create_user_roles_table');
    if (rolesError) {
      console.error('❌ خطأ في إنشاء جدول الأدوار:', rolesError.message);
    } else {
      console.log('✅ تم إنشاء جدول الأدوار بنجاح');
    }

    // 3. إنشاء جدول المجموعات
    console.log('\nإنشاء جدول المجموعات (groups)...');
    const { error: groupsError } = await supabase.rpc('create_groups_table');
    if (groupsError) {
      console.error('❌ خطأ في إنشاء جدول المجموعات:', groupsError.message);
    } else {
      console.log('✅ تم إنشاء جدول المجموعات بنجاح');
    }

    // 4. إنشاء جدول الطلاب
    console.log('\nإنشاء جدول الطلاب (students)...');
    const { error: studentsError } = await supabase.rpc('create_students_table');
    if (studentsError) {
      console.error('❌ خطأ في إنشاء جدول الطلاب:', studentsError.message);
    } else {
      console.log('✅ تم إنشاء جدول الطلاب بنجاح');
    }

    // 5. إنشاء جدول الدرجات
    console.log('\nإنشاء جدول الدرجات (grades)...');
    const { error: gradesError } = await supabase.rpc('create_grades_table');
    if (gradesError) {
      console.error('❌ خطأ في إنشاء جدول الدرجات:', gradesError.message);
    } else {
      console.log('✅ تم إنشاء جدول الدرجات بنجاح');
    }

    // 6. إعداد الوظائف والقواعد
    console.log('\nإعداد الوظائف والقواعد...');
    const { error: functionsError } = await supabase.rpc('setup_functions_and_policies');
    if (functionsError) {
      console.error('❌ خطأ في إعداد الوظائف والقواعد:', functionsError.message);
    } else {
      console.log('✅ تم إعداد الوظائف والقواعد بنجاح');
    }

    console.log('\n✅ تم إكمال إعداد قاعدة البيانات بنجاح');

  } catch (error) {
    console.error('\n❌ حدث خطأ أثناء إعداد قاعدة البيانات:', error.message);
  }
}

// تشغيل الإعداد
setupDatabase();