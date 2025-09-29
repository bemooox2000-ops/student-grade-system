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

async function createAdminUser() {
    try {
        const adminEmail = 'admin@grades.com';
        const adminPassword = 'Admin123!';

        console.log('👤 جاري إنشاء المستخدم الرئيسي...');

        // إنشاء المستخدم
        const { data: { user }, error: signUpError } = await supabase.auth.admin.createUser({
            email: adminEmail,
            password: adminPassword,
            email_confirm: true,
            user_metadata: {
                full_name: 'مدير النظام'
            }
        });

        if (signUpError) throw signUpError;
        
        console.log('✅ تم إنشاء المستخدم الرئيسي بنجاح');

        // إضافة دور المدير
        const { error: roleError } = await supabase
            .from('user_roles')
            .insert({
                user_id: user.id,
                role: 'admin'
            });

        if (roleError) throw roleError;

        console.log('✅ تم إضافة صلاحيات المدير بنجاح');
        
        console.log(`
🎉 تم إعداد المستخدم الرئيسي بنجاح!
----------------------------
معلومات تسجيل الدخول:
البريد الإلكتروني: ${adminEmail}
كلمة المرور: ${adminPassword}
`);

    } catch (error) {
        if (error.message.includes('User already registered')) {
            console.log('ℹ️ المستخدم الرئيسي موجود بالفعل');
        } else {
            console.error('❌ حدث خطأ:', error.message);
            process.exit(1);
        }
    }
}

// تشغيل الإعداد
createAdminUser();