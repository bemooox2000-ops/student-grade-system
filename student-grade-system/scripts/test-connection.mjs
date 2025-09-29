import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// تحميل متغيرات البيئة
dotenv.config();

// إعداد Supabase
const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
);

async function testConnection() {
    try {
        console.log('🔄 اختبار الاتصال بقاعدة البيانات...\n');

        // اختبار جدول المستخدمين
        console.log('📊 اختبار جدول الأدوار...');
        const { data: roles, error: rolesError } = await supabase
            .from('user_roles')
            .select('role')
            .limit(1);

        if (rolesError) throw rolesError;
        console.log('✅ تم الوصول لجدول الأدوار بنجاح');

        // اختبار جدول المجموعات
        console.log('\n📊 اختبار جدول المجموعات...');
        const { data: groups, error: groupsError } = await supabase
            .from('groups')
            .select('id, name')
            .limit(1);

        if (groupsError) throw groupsError;
        console.log('✅ تم الوصول لجدول المجموعات بنجاح');

        // اختبار جدول الطلاب
        console.log('\n📊 اختبار جدول الطلاب...');
        const { data: students, error: studentsError } = await supabase
            .from('students')
            .select('id, name')
            .limit(1);

        if (studentsError) throw studentsError;
        console.log('✅ تم الوصول لجدول الطلاب بنجاح');

        // اختبار جدول الدرجات
        console.log('\n📊 اختبار جدول الدرجات...');
        const { data: grades, error: gradesError } = await supabase
            .from('grades')
            .select('id, grade')
            .limit(1);

        if (gradesError) throw gradesError;
        console.log('✅ تم الوصول لجدول الدرجات بنجاح');

        console.log('\n🎉 تم اختبار الاتصال بقاعدة البيانات بنجاح!');
        
        // عرض إحصائيات بسيطة
        console.log('\n📈 إحصائيات النظام:');
        console.log(`المجموعات: ${groups?.length || 0} مجموعة`);
        console.log(`الطلاب: ${students?.length || 0} طالب`);
        console.log(`الدرجات: ${grades?.length || 0} درجة`);

    } catch (error) {
        console.error('\n❌ حدث خطأ:', error.message);
        process.exit(1);
    }
}

testConnection();