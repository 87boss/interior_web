
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://pbrgmmvmlymasxtpdviu.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBicmdtbXZtbHltYXN4dHBkdml1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NTM3NjksImV4cCI6MjA4MTAyOTc2OX0.1Mac6BD3yHyHx-dCLi3tUIdTo2xUKnquBzWYCpCfsRc';

const supabase = createClient(supabaseUrl, supabaseKey);

async function testConnection() {
  console.log('Testing Supabase connection...');
  try {
    // Try to fetch something, even if table doesn't exist, connection should work
    const { data, error } = await supabase.from('User').select('*').limit(1);
    
    if (error) {
      console.error('Connection Error:', error.message);
    } else {
      console.log('Connection Successful!', data);
    }
  } catch (err) {
    console.error('Unexpected Error:', err);
  }
}

testConnection();
