// Test Supabase connection
const testSupabase = async () => {
  const { createClient } = require('@supabase/supabase-js');

  const supabase = createClient(
    'https://wernsrrtvqzjiqmymmiy.supabase.co',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indlcm5zcnJ0dnF6amlxbXltbWl5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2Njk3NjgsImV4cCI6MjA3MjI0NTc2OH0.5Z231dpbtOTxFc_h8Kka0U3KNiv0WUhRn0Lj5w10EDk'
  );

  console.log('Testing Supabase connection...');

  // Test auth
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: 'test@example.com',
    password: 'password123',
  });
  
  console.log('Auth test result:', { authData, authError });

  // Test database
  const { data: dbData, error: dbError } = await supabase
    .from('profiles')
    .select('*')
    .limit(1);
  
  console.log('Database test result:', { dbData, dbError });
};

testSupabase();