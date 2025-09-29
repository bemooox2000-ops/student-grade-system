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

async function setupFullSystem() {
  try {
    console.log('🚀 بدء عملية إعداد النظام الكامل...\n');

    // 1. إنشاء المستخدم المدير
    console.log('👤 إنشاء حساب المدير...');
    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email: 'admin@grades.com',
      password: 'Admin123!',
      email_confirm: true,
      user_metadata: {
        full_name: 'مدير النظام'
      }
    });

    if (userError) throw userError;
    console.log('✅ تم إنشاء حساب المدير بنجاح');

    // 2. إضافة دور المدير
    console.log('\n👑 إضافة دور المدير...');
    const { error: roleError } = await supabase
      .from('user_roles')
      .insert([
        {
          user_id: userData.user.id,
          role: 'admin'
        }
      ]);

    if (roleError) throw roleError;
    console.log('✅ تم إضافة دور المدير بنجاح');

    // 3. إنشاء المجموعات التجريبية
    console.log('\n👥 إنشاء المجموعات...');
    const groups = [
      { name: 'مجموعة السبت صباحاً', day: 'السبت', time: '10:00 صباحاً' },
      { name: 'مجموعة السبت مساءً', day: 'السبت', time: '4:00 مساءً' },
      { name: 'مجموعة الأحد صباحاً', day: 'الأحد', time: '10:00 صباحاً' },
      { name: 'مجموعة الأحد مساءً', day: 'الأحد', time: '4:00 مساءً' }
    ];

    const { data: groupsData, error: groupsError } = await supabase
      .from('groups')
      .insert(groups)
      .select();

    if (groupsError) throw groupsError;
    console.log(`✅ تم إنشاء ${groupsData.length} مجموعات بنجاح`);

    // 4. إنشاء الطلاب التجريبيين
    console.log('\n👨‍🎓 إنشاء الطلاب...');
    const studentNames = [
      'أحمد محمد', 'محمد علي', 'علي إبراهيم', 'عمر خالد',
      'خالد عمر', 'إبراهيم أحمد', 'يوسف محمد', 'محمود علي',
      'سارة أحمد', 'نور محمد', 'فاطمة علي', 'مريم خالد',
      'ليلى عمر', 'رنا إبراهيم', 'هدى يوسف', 'أسماء محمود'
    ];

    const students = studentNames.map((name, index) => ({
      name,
      code: `STU${(index + 1).toString().padStart(3, '0')}`,
      gender: index < 8 ? 'male' : 'female',
      group_id: groupsData[index % groupsData.length].id
    }));

    const { data: studentsData, error: studentsError } = await supabase
      .from('students')
      .insert(students)
      .select();

    if (studentsError) throw studentsError;
    console.log(`✅ تم إنشاء ${studentsData.length} طالب بنجاح`);

    // 5. إضافة درجات تجريبية
    console.log('\n📝 إضافة درجات تجريبية...');
    const grades = [];
    for (const student of studentsData) {
      for (let week = 1; week <= 4; week++) {
        grades.push({
          student_id: student.id,
          week_number: week,
          grade: Math.floor(Math.random() * 31) + 70, // درجات بين 70 و 100
          notes: 'درجة تجريبية'
        });
      }
    }

    const { error: gradesError } = await supabase
      .from('grades')
      .insert(grades);

    if (gradesError) throw gradesError;
    console.log(`✅ تم إضافة ${grades.length} درجة بنجاح`);

    console.log('\n🎉 تم إكمال عملية الإعداد بنجاح!');
    console.log(`
📊 ملخص البيانات:
  - تم إنشاء حساب المدير (admin@grades.com)
  - تم إنشاء ${groupsData.length} مجموعات
  - تم إنشاء ${studentsData.length} طالب
  - تم إضافة ${grades.length} درجة
    `);

  } catch (error) {
    console.error('\n❌ حدث خطأ:', error.message);
    process.exit(1);
  }
}

// تشغيل عملية الإعداد
setupFullSystem();