'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const { createIntrusionProtection } = require('./ids-ips');

function makeRequest(path, ip = '203.0.113.10') {
  return { path, ip, method: 'GET' };
}

function makeResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    set(name, value) {
      this.headers[name] = value;
      return this;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    }
  };
}

function invoke(middleware, req) {
  const res = makeResponse();
  let continued = false;
  middleware(req, res, () => { continued = true; });
  return { res, continued };
}

test('allows ordinary application paths', () => {
  const middleware = createIntrusionProtection({ logEvent: () => assert.fail('unexpected alert') });
  const { res, continued } = invoke(middleware, makeRequest('/api/listings'));

  assert.equal(continued, true);
  assert.equal(res.statusCode, 200);
});

test('detects path traversal and emits a sanitized alert', () => {
  const events = [];
  const middleware = createIntrusionProtection({ logEvent: event => events.push(event) });
  const { res, continued } = invoke(middleware, makeRequest('/api/%2e%2e/.env'));

  assert.equal(continued, false);
  assert.equal(res.statusCode, 403);
  assert.equal(events[0].rule, 'path-traversal');
  assert.equal(events[0].sourceIp, '203.0.113.10');
  assert.equal(Object.hasOwn(events[0], 'path'), false);
});

test('temporarily blocks repeat probes and releases the source after the ban', () => {
  let currentTime = 1_800_000_000_000;
  const events = [];
  const middleware = createIntrusionProtection({
    now: () => currentTime,
    logEvent: event => events.push(event)
  });

  for (let i = 0; i < 3; i += 1) {
    assert.equal(invoke(middleware, makeRequest('/.git/config')).res.statusCode, 403);
  }

  const blocked = invoke(middleware, makeRequest('/api/listings'));
  assert.equal(blocked.res.statusCode, 403);
  assert.equal(blocked.res.headers['Retry-After'], '900');
  assert.equal(events.filter(event => event.type === 'ips.block').length, 1);

  currentTime += 15 * 60 * 1000 + 1;
  const released = invoke(middleware, makeRequest('/api/listings'));
  assert.equal(released.continued, true);
  assert.equal(released.res.statusCode, 200);
});

test('blocks malformed encoded paths', () => {
  const middleware = createIntrusionProtection({ logEvent: () => {} });
  const { res, continued } = invoke(middleware, makeRequest('/%E0%A4%A'));

  assert.equal(continued, false);
  assert.equal(res.statusCode, 403);
});
