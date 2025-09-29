import { createClient } from '@supabase/supabase-js'
import * as dotenv from 'dotenv'
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// تحميل متغيرات البيئة
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const supabaseUrl = 'https://wernssrtvqzjiqmymmiy.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indlcm5zcnJ0dnF6amlxbXltbWl5Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NjY2OTc2OCwiZXhwIjoyMDcyMjQ1NzY4fQ.5Z231dpbtOTxFc_h8Kka0U3KNiv0WUhRn0Lj5w10EDk';

// إنشاء عميل Supabase
const supabase = createClient(supabaseUrl, supabaseKey);

async function initializeDatabase() {
    try {
        console.log('🔄 جاري تهيئة قاعدة البيانات...');

        // قراءة ملف SQL
        const { data: initResult, error: initError } = await supabase
            .rpc('initialize_database');

        if (initError) {
            throw initError;
        }

        console.log('✅ تم تهيئة قاعدة البيانات بنجاح');

        // إنشاء المستخدم الرئيسي
        const adminEmail = 'admin@grades.com';
        const adminPassword = 'Admin123!';

        console.log('👤 جاري إنشاء المستخدم الرئيسي...');

        // إنشاء حساب المستخدم
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email: adminEmail,
            password: adminPassword,
            options: {
                data: {
                    full_name: 'مدير النظام'
                }
            }
        });

        if (authError) {
            if (authError.message.includes('User already registered')) {
                console.log('ℹ️ المستخدم الرئيسي موجود بالفعل');
            } else {
                throw authError;
            }
        } else {
            console.log('✅ تم إنشاء المستخدم الرئيسي بنجاح');

            // إضافة دور المدير
            const { error: roleError } = await supabase
                .from('user_roles')
                .insert({
                    user_id: authData.user.id,
                    role: 'admin'
                });

            if (roleError) {
                throw roleError;
            }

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

// تشغيل التهيئة
initializeDatabase();