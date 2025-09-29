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

async function cleanupData() {
  try {
    console.log('🔄 بدء عملية تنظيف البيانات...\n');

    // 1. حذف جميع الدرجات
    console.log('📝 حذف جميع الدرجات...');
    const { error: gradesError } = await supabase
      .from('grades')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // حذف كل الدرجات

    if (gradesError) throw gradesError;
    console.log('✅ تم حذف جميع الدرجات بنجاح');

    // 2. حذف جميع الطلاب
    console.log('\n👨‍🎓 حذف جميع الطلاب...');
    const { error: studentsError } = await supabase
      .from('students')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // حذف كل الطلاب

    if (studentsError) throw studentsError;
    console.log('✅ تم حذف جميع الطلاب بنجاح');

    // 3. حذف جميع المجموعات
    console.log('\n👥 حذف جميع المجموعات...');
    const { error: groupsError } = await supabase
      .from('groups')
      .delete()
      .neq('id', '00000000-0000-0000-0000-000000000000'); // حذف كل المجموعات

    if (groupsError) throw groupsError;
    console.log('✅ تم حذف جميع المجموعات بنجاح');

    console.log('\n✨ تم تنظيف قاعدة البيانات بنجاح!');
    console.log(`
📋 ملخص العملية:
  - تم حذف جميع الدرجات
  - تم حذف جميع الطلاب
  - تم حذف جميع المجموعات
  - تم الاحتفاظ بحساب المدير

النظام جاهز الآن لاستقبال البيانات الفعلية 🚀
    `);

  } catch (error) {
    console.error('\n❌ حدث خطأ:', error.message);
    process.exit(1);
  }
}

// تشغيل عملية التنظيف
cleanupData();