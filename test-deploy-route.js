#!/usr/bin/env node
/**
 * Test script to verify the /api/deploy route
 */
const jwt = require('jsonwebtoken');
const http = require('http');

// Generate a test token
const JWT_SECRET = 'innodeploy-secret-2026';
const token = jwt.sign({ id: 8, email: 'test@example.com' }, JWT_SECRET);

console.log('🔑 Generated JWT Token:', token);
console.log('🌐 Testing POST /api/deploy endpoint...\n');

const postData = JSON.stringify({
  name: 'test-app',
  github: 'https://github.com/render-examples/express-hello-world',
  type: 'nodejs',
  env: 'dev',
  replicas: '1'
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/deploy',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(postData),
    'Authorization': `Bearer ${token}`
  },
  timeout: 30000 // 30 second timeout
};

const req = http.request(options, (res) => {
  console.log(`✅ Response received! Status: ${res.statusCode}`);
  console.log(`📋 Headers:`, res.headers);
  
  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
    process.stdout.write('.');
  });

  res.on('end', () => {
    console.log('\n\n📦 Response Body:');
    try {
      console.log(JSON.stringify(JSON.parse(data), null, 2));
    } catch (e) {
      console.log(data);
    }
    process.exit(0);
  });
});

req.on('error', (error) => {
  console.error('❌ Request error:', error.message);
  process.exit(1);
});

req.on('timeout', () => {
  console.error('❌ Request timeout after 30 seconds');
  req.destroy();
  process.exit(1);
});

console.log('📤 Sending request with headers:');
console.log('  - Authorization: Bearer ' + token.substring(0, 20) + '...');
console.log('  - Content-Type: application/json');
console.log('\n⏳ Waiting for response...\n');

req.write(postData);
req.end();
