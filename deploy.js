
const { execSync } = require('child_process');
const https = require('https');
const fs = require('fs');
const path = require('path');

// Configuration
const VERCEL_TOKEN = 'PmbDat2rSA8dFNQ3XtZ4tKpu';
const PROJECT_NAME = 'interior-web';

// Helper for making API requests
function request(url, options, body = null) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          resolve(data);
        }
      });
    });
    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

function parseEnvFile(filename) {
  const envPath = path.join(__dirname, filename);
  if (!fs.existsSync(envPath)) return {};

  const content = fs.readFileSync(envPath, 'utf-8');
  const env = {};

  content.split('\n').forEach(line => {
    line = line.trim();
    if (!line || line.startsWith('#')) return;

    const eqIdx = line.indexOf('=');
    if (eqIdx > 0) {
      const key = line.substring(0, eqIdx);
      let value = line.substring(eqIdx + 1);

      // Remove quotes if present
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }

      env[key] = value;
    }
  });

  return env;
}

function parseEnv() {
  const env = parseEnvFile('.env');
  const localEnv = parseEnvFile('.env.local');

  // Merge, local overrides .env
  return { ...env, ...localEnv };
}

async function syncEnv() {
  console.log('🔄 Syncing environment variables to Vercel...');

  const localEnv = parseEnv();

  // Inject/Override NewebPay Credentials for Test Mode
  localEnv['NEWEBPAY_MERCHANT_ID'] = 'MS357603143';
  localEnv['NEWEBPAY_HASH_KEY'] = 'rnrZf22S2f2mC0H4YLrrbQWnpEPfWag0';
  localEnv['NEWEBPAY_HASH_IV'] = 'CKOsRGkEwK2rXY7P';
  localEnv['NEWEBPAY_API_URL'] = 'https://ccore.newebpay.com/MPG/mpg_gateway';

  // FORCE NEXTAUTH_URL for production (Crucial for Google Login)
  localEnv['NEXTAUTH_URL'] = 'https://87boss.com';

  const keys = Object.keys(localEnv);

  // Filter out localhost URLs to avoid breaking prod
  if (localEnv['HOST_URL'] && localEnv['HOST_URL'].includes('localhost')) {
    // delete localEnv['HOST_URL']; 
    // Fix: Set explicit HOST_URL for production redirects
    localEnv['HOST_URL'] = 'https://87boss.com';
  }
  if (localEnv['NEXTAUTH_URL'] && localEnv['NEXTAUTH_URL'].includes('localhost')) {
    delete localEnv['NEXTAUTH_URL'];
  }

  // 1. Get Project ID (needed for some API calls, though name works for some)
  // Actually name works for /v9/projects/:name/env

  // 2. Get existing envs to decide whether to create or update (Vercel API doesn't have upsert for envs easily, usually we decrypt/edit or create)
  // Easier strategy: Try to create, if error says exists, we ignore (or we'd need to delete and recreate)
  // For this script, we'll list first.

  console.log('   Fetching existing Vercel envs...');
  const existingData = await request(
    `https://api.vercel.com/v9/projects/${PROJECT_NAME}/env?limit=100`,
    { headers: { 'Authorization': `Bearer ${VERCEL_TOKEN}` } }
  );

  const existingKeys = new Set((existingData.envs || []).map(e => e.key));

  for (const [key, value] of Object.entries(localEnv)) {
    if (!value) continue;

    if (existingKeys.has(key)) {
      console.log(`   Detailed check for ${key}...`);
      // FORCE UPDATE for critical keys
      if (key.startsWith('NEWEBPAY_') || key === 'DATABASE_URL' || key === 'NEXTAUTH_SECRET' || key === 'NEXTAUTH_URL' || key === 'HOST_URL') {
        console.log(`   Force Updating ${key}...`);
        // To update, we usually need to delete then create, strictly speaking.
        // But simpler API V9 might not support PATCH env easily.
        // Let's delete it first.
        const envId = existingData.envs.find(e => e.key === key).id;
        await request(
          `https://api.vercel.com/v9/projects/${PROJECT_NAME}/env/${envId}`,
          { method: 'DELETE', headers: { 'Authorization': `Bearer ${VERCEL_TOKEN}` } }
        );
        // Then fall through to Create
      } else {
        console.log(`   Skipping ${key} (already exists)`);
        continue;
      }
    }

    console.log(`   Uploading ${key}...`);
    const res = await request(
      `https://api.vercel.com/v10/projects/${PROJECT_NAME}/env`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${VERCEL_TOKEN}`,
          'Content-Type': 'application/json'
        }
      },
      {
        key,
        value,
        type: 'encrypted',
        target: ['production', 'preview', 'development']
      }
    );

    if (res.error) {
      console.error(`   ❌ Failed to set ${key}:`, res.error.message);
    }
  }
  console.log('✅ Environment variables synced.');
}

async function main() {
  const command = process.argv[2];

  if (command === 'deploy') {
    console.log('🚀 Starting automated deployment...');

    // 0. Sync Env Vars
    await syncEnv();

    // 1. Commit and Push
    try {
      console.log('📦 Committing and pushing changes...');
      execSync('git add .');
      try {
        execSync('git commit -m "Auto-deploy via Trae script"');
      } catch (e) {
        console.log('  No changes to commit.');
      }
      execSync('git push origin HEAD:main');
      console.log('✅ Pushed to GitHub');
    } catch (e) {
      console.error('❌ Git push failed:', e.message);
      return;
    }

    // 2. Trigger Vercel Deployment (via Git hook, or manually if needed)
    console.log('⏳ Waiting for Vercel deployment to start...');
    // We can monitor deployment status here
    await monitorDeployment();

  } else if (command === 'status') {
    await monitorDeployment();
  } else {
    console.log('Usage: node deploy.js [deploy|status]');
  }
}

async function monitorDeployment() {
  console.log('🔍 Checking Vercel deployments...');
  const deployments = await request(
    `https://api.vercel.com/v6/deployments?projectId=${PROJECT_NAME}&limit=1`,
    {
      headers: {
        'Authorization': `Bearer ${VERCEL_TOKEN}`,
      }
    }
  );

  if (deployments.deployments && deployments.deployments.length > 0) {
    const latest = deployments.deployments[0];
    console.log(`Latest Deployment: ${latest.url}`);
    console.log(`State: ${latest.state}`);
    console.log(`Created: ${new Date(latest.created).toLocaleString()}`);

    if (latest.state === 'ERROR') {
      console.error('❌ Deployment Failed!');
      // Fetch logs would be complex via API without more IDs, but state is enough for now
    } else if (latest.state === 'READY') {
      console.log('✅ Deployment Successful!');
    } else {
      console.log('⏳ Deployment in progress...');
    }
  } else {
    console.log('No deployments found. Make sure project name matches Vercel project.');
  }
}

main();
