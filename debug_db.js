
const { Client } = require('pg');

const ref = 'qjqicmkxyedwwnmutpkr';
const pass = 'Web-75031229';

const hosts = [
  `db.${ref}.supabase.co`, // Direct
  `aws-0-ap-northeast-1.pooler.supabase.com`, // Tokyo Pooler
  `aws-0-ap-southeast-1.pooler.supabase.com`, // Singapore Pooler
  `aws-0-us-east-1.pooler.supabase.com`,      // US East Pooler
  `aws-0-eu-central-1.pooler.supabase.com`    // EU Central Pooler
];

async function test() {
  console.log(`Testing connection for project: ${ref}`);
  
  for (const host of hosts) {
    const cs = `postgresql://postgres.${ref}:${pass}@${host}:5432/postgres`;
    console.log(`\nTrying ${host}...`);
    
    const client = new Client({ 
      connectionString: cs, 
      connectionTimeoutMillis: 5000,
      ssl: { rejectUnauthorized: false }
    });
    
    try {
      await client.connect();
      console.log(`✅ SUCCESS! Connected to ${host}`);
      await client.end();
      return; // Stop after first success
    } catch (e) {
      console.log(`❌ Failed: ${e.message}`);
      if (e.message.includes("password")) {
         console.log("   (Possible password issue)");
      }
    }
  }
}

test();
