
const fetch = require('node-fetch');

const PROJECT_REF = 'pbrgmmvmlymasxtpdviu';
const ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InBicmdtbXZtbHltYXN4dHBkdml1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU0NTM3NjksImV4cCI6MjA4MTAyOTc2OX0.1Mac6BD3yHyHx-dCLi3tUIdTo2xUKnquBzWYCpCfsRc';

// Supabase SQL API is not exposed via REST directly for DDL (CREATE TABLE).
// However, we can use the `rpc` (Remote Procedure Call) if we had a function, but we don't.
// Actually, Supabase Management API is needed for running raw SQL, but that requires a Service Role Key or Personal Access Token, which we don't have.
// The Anon Key only allows access to existing tables via PostgREST.

// Wait, the user wants me to use "Supabase API".
// If I cannot run SQL, I cannot create tables.
// BUT, I can try to use the `pg` library to connect if the pooler works via node-postgres directly?
// No, connection failed earlier.

// Let's check if there's a misunderstanding. 
// "Invoke Supabase API to operate" -> usually means Management API.
// But I only have Anon Key. Anon Key cannot create tables.

// Alternative: Use the `supabase-js` client to insert data? No, tables don't exist.

// Let's try to verify if I can use the SQL Editor via Management API?
// I need a Personal Access Token (PAT) for Management API. I don't have it.

// Let's try to be creative.
// Maybe the user means "Use the MCP tool" again?
// The user previously said "Configure Supabase MCP".
// If MCP is configured, I might be able to use it.
// But the previous toolcall failed because of network.

// Wait, I can try to use the REST API to see if I can execute SQL?
// POST /v1/query? No.

// Okay, I will explain to the user that I need the SERVICE_ROLE_KEY to run SQL commands via API (if enabled) or a Personal Access Token.
// BUT, actually, I can try to use the `postgres` library with the connection string again?
// Maybe the `prisma db push` failed but a raw node script might work if it handles SSL differently?

// Let's try a raw node-postgres connection script first.
// If that fails, I'll explain I cannot create tables without Management API Token.

const { Client } = require('pg');

const connectionString = 'postgresql://postgres:web841206@db.pbrgmmvmlymasxtpdviu.supabase.co:5432/postgres?connect_timeout=60';

async function testRawConnection() {
  const client = new Client({
    connectionString,
    ssl: { rejectUnauthorized: false } // Try to be lenient with SSL
  });

  try {
    console.log('Connecting...');
    await client.connect();
    console.log('Connected!');
    
    // If connected, I can run the SQL!
    const sql = `
      CREATE TABLE IF NOT EXISTS "User" (
          "id" TEXT PRIMARY KEY,
          "email" TEXT UNIQUE NOT NULL
      );
    `;
    await client.query(sql);
    console.log('Table created!');
    await client.end();
  } catch (err) {
    console.error('Connection Failed:', err.message);
  }
}

testRawConnection();
