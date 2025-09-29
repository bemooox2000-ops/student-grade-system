import { supabase } from '@/integrations/supabase/client';

// حذف جميع البيانات من الجداول
export const clearAllData = async () => {
  try {
    console.log('بدء عملية حذف البيانات...');
    
    // حذف الدرجات أولاً (لأنها تعتمد على الطلاب)
    await supabase.from('grades').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('✓ تم حذف الدرجات');

    // حذف الطلاب
    await supabase.from('students').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('✓ تم حذف الطلاب');

    // حذف المجموعات
    await supabase.from('groups').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    console.log('✓ تم حذف المجموعات');

    return { success: true, message: 'تم حذف جميع البيانات بنجاح' };
  } catch (error) {
    console.error('خطأ في حذف البيانات:', error);
    return { success: false, message: 'حدث خطأ أثناء حذف البيانات' };
  }
};