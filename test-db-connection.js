const { Client } = require('pg');

// The exact string we hardcoded
const connectionString = "postgresql://postgres.mpacravwrbbsemluzlwf:Web-841206@aws-1-ap-south-1.pooler.supabase.com:6543/postgres?pgbouncer=true";

console.log("Trying to connect to:", connectionString);

const client = new Client({
    connectionString: connectionString,
    ssl: { rejectUnauthorized: false }
});

async function test() {
    try {
        console.log("Connecting...");
        await client.connect();
        console.log("✅ Connection established! Authentication is correct.");

        const res = await client.query('SELECT NOW() as now');
        console.log("✅ Database Time:", res.rows[0].now);

        await client.end();
        console.log("Test finished successfully.");
    } catch (err) {
        console.error("❌ Connection Failed!");
        console.error("Error Name:", err.name);
        console.error("Error Message:", err.message);
        if (err.code) console.error("Error Code:", err.code);
    }
}

test();
