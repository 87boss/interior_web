const https = require('https');

const VERCEL_TOKEN = 'PmbDat2rSA8dFNQ3XtZ4tKpu';
const PROJECT_ID = 'prj_87boss-projects_shoppy-store'; // I need to find the project ID or just list by name if possible, but list usually requires project ID or returns all.
// Actually, I can just list deployments for the user/team.

async function fetchDeployments() {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.vercel.com',
      path: '/v6/deployments?limit=10&state=BUILDING,QUEUED', // Filter for active ones
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${VERCEL_TOKEN}`,
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(data));
        } else {
          reject(`Status Code: ${res.statusCode}\n${data}`);
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.end();
  });
}

async function cancelDeployment(id) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.vercel.com',
      path: `/v12/deployments/${id}/cancel`,
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${VERCEL_TOKEN}`,
      },
    };

    const req = https.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(JSON.parse(data));
        } else {
          // If it's already canceled or finished, it might return 400, which is fine.
          resolve({ error: data, status: res.statusCode });
        }
      });
    });

    req.on('error', (e) => reject(e));
    req.end();
  });
}

async function main() {
  try {
    console.log('Fetching active deployments...');
    const response = await fetchDeployments();
    const deployments = response.deployments || [];

    if (deployments.length === 0) {
      console.log('No active deployments found.');
      return;
    }

    console.log(`Found ${deployments.length} active deployments.`);

    for (const dep of deployments) {
      console.log(`Cancelling deployment: ${dep.uid} (${dep.state}) - ${dep.name}`);
      const result = await cancelDeployment(dep.uid);
      console.log(`Result:`, result);
    }
    
    console.log('All active deployments processed.');
  } catch (error) {
    console.error('Error:', error);
  }
}

main();
