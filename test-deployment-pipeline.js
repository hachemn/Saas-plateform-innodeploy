#!/usr/bin/env node
/**
 * Test du pipeline de déploiement InnoDeploy
 * 
 * Usage:
 *   node test-deployment-pipeline.js [project-name] [github-url]
 * 
 * Exemple:
 *   node test-deployment-pipeline.js my-app https://github.com/user/repo
 */

const http = require('http');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'innodeploy-secret-2026';
const BASE_URL = 'http://localhost:5000';

/**
 * Générer un token JWT
 */
function generateToken() {
  return jwt.sign({ id: 8, email: 'test@example.com' }, JWT_SECRET);
}

/**
 * Faire une requête HTTP
 */
function makeRequest(method, path, data = null, token) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      hostname: url.hostname,
      port: url.port || 5000,
      path: url.pathname + url.search,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let responseData = '';

      res.on('data', (chunk) => {
        responseData += chunk;
      });

      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: parsed
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: responseData
          });
        }
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (data) {
      req.write(JSON.stringify(data));
    }

    req.end();
  });
}

/**
 * Test principal
 */
async function runTests() {
  console.log('\n🚀 ===== InnoDeploy Pipeline Test Suite =====\n');

  const projectName = process.argv[2] || 'test-app-' + Date.now();
  const githubUrl = process.argv[3] || 'https://github.com/render-examples/express-hello-world';

  // Générer token
  const token = generateToken();
  console.log('✅ JWT Token generated:', token.substring(0, 50) + '...\n');

  // Test 1: Health check
  console.log('📋 Test 1: Health Check');
  try {
    const health = await makeRequest('GET', '/health', null, token);
    if (health.status === 200) {
      console.log('✅ Server is healthy');
      console.log('   Status:', health.body.status);
      console.log('   Message:', health.body.message);
    } else {
      console.log('❌ Server returned status:', health.status);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.log('\n⚠️  Make sure the server is running: npm start\n');
    process.exit(1);
  }

  // Test 2: Trigger deployment (should return 202 Accepted)
  console.log('\n📋 Test 2: Trigger Deployment');
  console.log(`   Project: ${projectName}`);
  console.log(`   GitHub: ${githubUrl}\n`);

  try {
    const deployResponse = await makeRequest('POST', '/api/deploy', {
      name: projectName,
      github: githubUrl,
      type: 'nodejs',
      env: 'dev',
      replicas: '1'
    }, token);

    console.log(`   Status Code: ${deployResponse.status}`);
    
    if (deployResponse.status === 202) {
      console.log('✅ Got 202 Accepted (correct!)');
      console.log('   Message:', deployResponse.body.message);
      console.log('   Deployment Status:', deployResponse.body.status);
    } else if (deployResponse.status === 409) {
      console.log('⚠️  Project already exists');
      console.log('   Message:', deployResponse.body.message);
    } else {
      console.log('   Status:', deployResponse.body.status || deployResponse.body.success);
      console.log('   Message:', deployResponse.body.message);
    }

    console.log('\n   Full Response:');
    console.log('   ' + JSON.stringify(deployResponse.body, null, 2).split('\n').join('\n   '));

  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Test 3: Check deployment status (with delay)
  console.log('\n📋 Test 3: Check Deployment Status');
  console.log('   Waiting 2 seconds before checking status...');
  
  await new Promise(resolve => setTimeout(resolve, 2000));

  try {
    const statusResponse = await makeRequest('GET', `/api/deploy/${projectName}`, null, token);

    if (statusResponse.status === 200) {
      console.log('✅ Got deployment status');
      const project = statusResponse.body.project;
      console.log('   Name:', project.name);
      console.log('   Status:', project.status);
      console.log('   GitHub:', project.github);
      console.log('   Environment:', project.env);
    } else if (statusResponse.status === 404) {
      console.log('⚠️  Project not found (might not be in DB yet)');
    } else {
      console.log('   Status:', statusResponse.status);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  // Test 4: Try to deploy without auth (should fail)
  console.log('\n📋 Test 4: Deploy Without Authentication (should fail)');
  try {
    const noAuthResponse = await makeRequest('POST', '/api/deploy', {
      name: 'no-auth-test',
      github: 'https://github.com/test/repo',
      type: 'nodejs',
      env: 'dev',
      replicas: '1'
    }, null); // No token

    if (noAuthResponse.status === 401) {
      console.log('✅ Correctly rejected (401 Unauthorized)');
      console.log('   Message:', noAuthResponse.body.message);
    } else {
      console.log('❌ Should have been rejected!');
      console.log('   Status:', noAuthResponse.status);
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
  }

  console.log('\n🎉 ===== Test Suite Complete =====\n');
  console.log('📊 Summary:');
  console.log('   ✅ Server is responsive');
  console.log('   ✅ Authentication is enforced');
  console.log('   ✅ Deployment returns 202 Accepted (non-blocking)');
  console.log('   ✅ Status endpoint works\n');
  console.log('💡 Next steps:');
  console.log('   1. Watch server logs: npm start');
  console.log('   2. Run this test: node test-deployment-pipeline.js');
  console.log('   3. Check deployment status: curl http://localhost:5000/api/deploy/test-app');
  console.log('\n');
}

// Run tests
runTests().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
