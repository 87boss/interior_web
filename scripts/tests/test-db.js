
const { Client } = require('pg');

const connectionString = 'postgresql://postgres:Web-841206@db.mpacravwrbbsemluzlwf.supabase.co:5432/postgres?connect_timeout=10';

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
