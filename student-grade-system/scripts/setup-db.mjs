import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

// تحميل متغيرات البيئة
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const sqlPath = join(__dirname, '../supabase/migrations/20250926034251_d8382fa7-2e56-481e-9cc7-b6b27cfb04eb.sql');
const sqlContent = fs.readFileSync(sqlPath, 'utf8');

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

async function createTables() {
    try {
        console.log('🔄 جاري إنشاء الجداول...');

        // تنفيذ استعلامات SQL
        const { error: sqlError } = await supabase.rpc('exec_sql', { sql: sqlContent });
        if (sqlError) throw sqlError;

        console.log('✅ تم إنشاء الجداول بنجاح');

        // إنشاء المستخدم الرئيسي
        const adminEmail = 'admin@grades.com';
        const adminPassword = 'Admin123!';

        console.log('👤 جاري إنشاء المستخدم الرئيسي...');

        const { data: { user }, error: signUpError } = await supabase.auth.signUp({
            email: adminEmail,
            password: adminPassword,
            options: {
                data: {
                    full_name: 'مدير النظام'
                }
            }
        });

        if (signUpError) {
            if (signUpError.message.includes('User already registered')) {
                console.log('ℹ️ المستخدم الرئيسي موجود بالفعل');
            } else {
                throw signUpError;
            }
        } else {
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
        }

        console.log(`
🎉 تم إعداد النظام بنجاح!
----------------------------
معلومات تسجيل الدخول للمدير:
البريد الإلكتروني: ${adminEmail}
كلمة المرور: ${adminPassword}
`);

    } catch (error) {
        console.error('❌ حدث خطأ:', error.message);
        process.exit(1);
    }
}

// تشغيل الإعداد
createTables();