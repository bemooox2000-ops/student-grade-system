import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import fs from 'fs';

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

async function verifyDatabaseConnection() {
  try {
    console.log('Checking database connection...');
    const { data, error } = await supabase.from('profiles').select('count');
    
    if (error) throw error;
    
    console.log('✅ Database connection successful');
    return true;
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    return false;
  }
}

async function verifyTables() {
  const tables = ['profiles', 'user_roles', 'groups', 'students', 'grades'];
  const results = [];

  console.log('\nVerifying required tables...');
  
  for (const table of tables) {
    try {
      const { data, error } = await supabase.from(table).select('count');
      
      if (error) {
        console.error(`❌ Table '${table}' verification failed:`, error.message);
        results.push({ table, exists: false, error: error.message });
      } else {
        console.log(`✅ Table '${table}' exists and is accessible`);
        results.push({ table, exists: true });
      }
    } catch (error) {
      console.error(`❌ Error checking table '${table}':`, error.message);
      results.push({ table, exists: false, error: error.message });
    }
  }

  return results;
}

async function verifyRLSPolicies() {
  const tables = ['profiles', 'user_roles', 'groups', 'students', 'grades'];
  console.log('\nVerifying RLS policies...');

  for (const table of tables) {
    try {
      // Try to read from table as anon user
      const { data: anonData, error: anonError } = await supabase
        .from(table)
        .select('count');

      console.log(`Table '${table}':`);
      if (anonError) {
        console.log(`  ✅ Anonymous access restricted (Expected)`);
      } else {
        console.log(`  ℹ️ Anonymous access allowed`);
      }
    } catch (error) {
      console.error(`  ❌ Error checking RLS for '${table}':`, error.message);
    }
  }
}

async function verifyDatabaseState() {
  console.log('Starting database verification...\n');

  // Check connection
  const isConnected = await verifyDatabaseConnection();
  if (!isConnected) {
    console.error('Database verification failed: Could not connect to database');
    process.exit(1);
  }

  // Verify tables
  const tableResults = await verifyTables();
  const missingTables = tableResults.filter(result => !result.exists);
  
  if (missingTables.length > 0) {
    console.error('\nMissing or inaccessible tables:');
    missingTables.forEach(({ table, error }) => {
      console.error(`  - ${table}: ${error}`);
    });
  }

  // Verify RLS policies
  await verifyRLSPolicies();

  console.log('\nDatabase verification complete!');
}

// Run verification
verifyDatabaseState().catch(error => {
  console.error('Verification failed:', error);
  process.exit(1);
});