import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

async function cleanupDataForce() {
  try {
    console.log('🔄 بدء عملية تنظيف البيانات بشكل كامل...\n');

    // 1. حذف جميع الدرجات بشكل كامل
    console.log('📝 حذف جميع الدرجات...');
    await supabase.from('grades').delete().gt('id', '0');
    console.log('✅ تم حذف جميع الدرجات بنجاح');

    // 2. حذف جميع الطلاب بشكل كامل
    console.log('\n👨‍🎓 حذف جميع الطلاب...');
    await supabase.from('students').delete().gt('id', '0');
    console.log('✅ تم حذف جميع الطلاب بنجاح');

    // 3. حذف جميع المجموعات بشكل كامل
    console.log('\n👥 حذف جميع المجموعات...');
    await supabase.from('groups').delete().gt('id', '0');
    console.log('✅ تم حذف جميع المجموعات بنجاح');

    // 4. التحقق من حذف البيانات
    console.log('\n🔍 التحقق من حذف البيانات...');
    
    const { count: gradesCount } = await supabase.from('grades').select('*', { count: 'exact' });
    const { count: studentsCount } = await supabase.from('students').select('*', { count: 'exact' });
    const { count: groupsCount } = await supabase.from('groups').select('*', { count: 'exact' });

    console.log(`
📊 نتائج التحقق:
  - عدد الدرجات المتبقية: ${gradesCount || 0}
  - عدد الطلاب المتبقين: ${studentsCount || 0}
  - عدد المجموعات المتبقية: ${groupsCount || 0}
    `);

    if ((gradesCount || 0) === 0 && (studentsCount || 0) === 0 && (groupsCount || 0) === 0) {
      console.log('✨ تم تنظيف قاعدة البيانات بنجاح!');
    } else {
      throw new Error('لم يتم حذف جميع البيانات بشكل كامل');
    }

  } catch (error) {
    console.error('\n❌ حدث خطأ:', error.message);
    process.exit(1);
  }
}

// تشغيل عملية التنظيف
cleanupDataForce();