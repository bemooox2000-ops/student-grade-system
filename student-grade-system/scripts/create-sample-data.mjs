import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'

// تحميل متغيرات البيئة
dotenv.config();

// إعداد Supabase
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

// بيانات المجموعات التجريبية
const groups = [
  {
    name: 'مجموعة السبت صباحاً',
    day: 'السبت',
    time: '10:00 صباحاً'
  },
  {
    name: 'مجموعة السبت مساءً',
    day: 'السبت',
    time: '4:00 مساءً'
  },
  {
    name: 'مجموعة الأحد صباحاً',
    day: 'الأحد',
    time: '10:00 صباحاً'
  },
  {
    name: 'مجموعة الأحد مساءً',
    day: 'الأحد',
    time: '4:00 مساءً'
  }
];

// بيانات الطلاب التجريبية
const studentNames = [
  'أحمد محمد', 'محمد علي', 'علي إبراهيم', 'عمر خالد',
  'خالد عمر', 'إبراهيم أحمد', 'يوسف محمد', 'محمود علي',
  'سارة أحمد', 'نور محمد', 'فاطمة علي', 'مريم خالد',
  'ليلى عمر', 'رنا إبراهيم', 'هدى يوسف', 'أسماء محمود'
];

async function createSampleData() {
  try {
    console.log('🔄 جاري إنشاء البيانات التجريبية...\n');

    // إضافة المجموعات
    console.log('👥 إضافة المجموعات...');
    const { data: groupsData, error: groupsError } = await supabase
      .from('groups')
      .insert(groups)
      .select();

    if (groupsError) throw groupsError;
    console.log(`✅ تم إضافة ${groupsData.length} مجموعات بنجاح`);

    // إضافة الطلاب
    console.log('\n👨‍🎓 إضافة الطلاب...');
    const students = studentNames.map((name, index) => {
      const groupIndex = index % groupsData.length;
      return {
        name,
        code: `STU${(index + 1).toString().padStart(3, '0')}`,
        gender: index < 8 ? 'male' : 'female',
        group_id: groupsData[groupIndex].id
      };
    });

    const { data: studentsData, error: studentsError } = await supabase
      .from('students')
      .insert(students)
      .select();

    if (studentsError) throw studentsError;
    console.log(`✅ تم إضافة ${studentsData.length} طالب بنجاح`);

    // إضافة درجات عشوائية
    console.log('\n📝 إضافة درجات عشوائية...');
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

    const { data: gradesData, error: gradesError } = await supabase
      .from('grades')
      .insert(grades)
      .select();

    if (gradesError) throw gradesError;
    console.log(`✅ تم إضافة ${gradesData.length} درجة بنجاح`);

    // عرض ملخص
    console.log(`
🎉 تم إضافة البيانات التجريبية بنجاح!
----------------------------------------
📊 ملخص البيانات:
  - المجموعات: ${groupsData.length} مجموعات
  - الطلاب: ${studentsData.length} طالب
  - الدرجات: ${gradesData.length} درجة
    `);

  } catch (error) {
    console.error('\n❌ حدث خطأ:', error.message);
    process.exit(1);
  }
}

// تشغيل السكربت
createSampleData();