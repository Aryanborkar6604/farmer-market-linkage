'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { after, before, test } = require('node:test');

process.env.JWT_SECRET = 'test-only-jwt-secret-for-api-tests-32-bytes';
process.env.MONGO_URI = '';
process.env.FRONTEND_ORIGINS = 'http://localhost:5173';

const { server } = require('../index');
let baseUrl;

before(async () => {
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, () => {
      server.removeListener('error', reject);
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });
});

after(async () => {
  if (!server.listening) return;
  server.closeAllConnections();
  await new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  });
});

async function postJson(route, body) {
  return fetch(`${baseUrl}${route}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
}

test('registration rejects passwords shorter than 12 characters', async () => {
  const response = await postJson('/api/auth/register', {
    email: 'farmer@example.com',
    password: 'short',
    name: 'Farmer'
  });

  assert.equal(response.status, 400);
});

test('public registration cannot assign the admin role', async () => {
  const response = await postJson('/api/auth/register', {
    email: 'farmer@example.com',
    password: 'a-safe-long-passphrase',
    name: 'Farmer',
    role: 'admin'
  });

  assert.equal(response.status, 400);
});

test('registration fails closed when the database is unavailable', async () => {
  const response = await postJson('/api/auth/register', {
    email: 'farmer@example.com',
    password: 'a-safe-long-passphrase',
    name: 'Farmer'
  });

  assert.equal(response.status, 503);
  assert.equal((await response.json()).token, undefined);
});

test('login does not issue a mock token when the database is unavailable', async () => {
  const response = await postJson('/api/auth/login', {
    email: 'anyone@example.com',
    password: 'any-password'
  });

  assert.equal(response.status, 503);
  assert.equal((await response.json()).token, undefined);
});

test('server refuses to load without a strong JWT secret', () => {
  const result = spawnSync(process.execPath, ['-e', "require('./index.js')"], {
    cwd: path.resolve(__dirname, '..'),
    encoding: 'utf8',
    env: { ...process.env, JWT_SECRET: '' }
  });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /JWT_SECRET must be configured with at least 32 bytes/);
});
