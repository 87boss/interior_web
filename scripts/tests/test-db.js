
require('dotenv').config();
const { Client } = require('pg');

// Use DIRECT_URL for direct connection test, or DATABASE_URL if you want to test pooler
const connectionString = process.env.DIRECT_URL || process.env.DATABASE_URL;

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false } // Allow self-signed certs (Supabase uses valid certs but this is safer for testing)
});

console.log('Connecting to database...');

client.connect()
  .then(() => {
    console.log('✅ Connected successfully!');
    return client.query('SELECT NOW()');
  })
  .then(res => {
    console.log('✅ Query result:', res.rows[0]);
    client.end();
  })
  .catch(err => {
    console.error('❌ Connection error:', err);
    client.end();
  });
