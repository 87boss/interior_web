
const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://pbrgmmvmlymasxtpdviu.supabase.co';
const SERVICE_KEY = 'sbp_f8a63e7909237c698c6e47266ece1d76a1f9203b';

const supabase = createClient(SUPABASE_URL, SERVICE_KEY);

async function testConnection() {
  console.log('Testing Supabase Connection...');
  
  // Try to list users (requires service role)
  const { data: users, error } = await supabase.auth.admin.listUsers();
  
  if (error) {
    console.error('❌ Auth Connection Failed:', error.message);
  } else {
    console.log('✅ Auth Connection Successful! User count:', users.users.length);
  }

  // Try to query a table
  const { data, error: dbError } = await supabase
    .from('User')
    .select('*')
    .limit(1);

  if (dbError) {
    console.error('❌ Database Query Failed:', dbError.message);
    // If table doesn't exist, it means schema is missing
    if (dbError.code === '42P01') {
      console.log('💡 Table "User" does not exist. Schema needs to be created.');
    }
  } else {
    console.log('✅ Database Query Successful!');
  }
}

testConnection();
