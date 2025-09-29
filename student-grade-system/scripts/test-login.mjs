import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = join(__dirname, '..');

// Load environment variables
dotenv.config({ path: join(rootDir, '.env') });

const SUPABASE_URL = process.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('Error: Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function testLogin() {
  try {
    console.log('Testing admin login...');
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: 'admin@gmail.com',
      password: 'Admin123!'
    });

    if (error) throw error;

    console.log('✅ Login successful');
    console.log('User:', data.user);
    
    // Test fetching user role
    const { data: roleData, error: roleError } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', data.user.id)
      .single();

    if (roleError) throw roleError;

    console.log('User role:', roleData.role);

  } catch (error) {
    console.error('Error:', error);
  }
}

testLogin().catch(console.error);