import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://lyypdayhzqbdnzddgjrg.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indlcm5zcnJ0dnF6amlxbXltbWl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2Njk3NjgsImV4cCI6MjA3MjI0NTc2OH0.5Z231dpbtOTxFc_h8Kka0U3KNiv0WUhRn0Lj5w10EDk";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testConnection() {
  console.log('اختبار الاتصال بقاعدة البيانات...');
  
  try {
    // اختبار الاتصال بقاعدة البيانات
    const { data: version } = await supabase.rpc('version');
    console.log('✅ تم الاتصال بقاعدة البيانات بنجاح');
    
    // التحقق من وجود الجداول
    console.log('\nالتحقق من وجود الجداول...');
    
    const tables = ['profiles', 'user_roles', 'students', 'groups', 'grades'];
    for (const table of tables) {
      const { data, error } = await supabase
        .from(table)
        .select('count(*)', { count: 'exact' });
        
      if (error) {
        console.error(`❌ خطأ في الوصول لجدول ${table}:`, error.message);
      } else {
        console.log(`✅ جدول ${table} موجود - عدد السجلات: ${data[0].count}`);
      }
    }
    
    // التحقق من وجود المستخدم الرئيسي
    const { data: adminUser, error: adminError } = await supabase
      .from('user_roles')
      .select('user_id, role')
      .eq('role', 'admin')
      .single();
      
    if (adminError) {
      console.error('❌ خطأ في التحقق من وجود المستخدم الرئيسي:', adminError.message);
    } else if (adminUser) {
      console.log('\n✅ المستخدم الرئيسي موجود في النظام');
    } else {
      console.log('\n⚠️ تنبيه: لم يتم العثور على مستخدم رئيسي');
    }
    
  } catch (error) {
    console.error('❌ خطأ في الاتصال بقاعدة البيانات:', error.message);
  }
}

testConnection();