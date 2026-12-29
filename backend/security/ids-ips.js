'use strict';

const DETECTION_WINDOW_MS = 10 * 60 * 1000;
const BLOCK_DURATION_MS = 15 * 60 * 1000;
const BLOCK_THRESHOLD = 3;
const MAX_TRACKED_IPS = 10000;

function detectSuspiciousPath(pathname) {
  let decodedPath;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return 'malformed-path-encoding';
  }

  if (decodedPath.includes('\0')) return 'null-byte-path';

  const normalizedPath = decodedPath.replace(/\\/g, '/');
  if (/(?:^|\/)\.\.(?:\/|$)/.test(normalizedPath)) return 'path-traversal';
  if (/(?:^|\/)(?:\.env(?:\.[^/]+)?|\.git(?:\/|$)|wp-login\.php|phpmyadmin(?:\/|$)|phpunit(?:\/|$)|cgi-bin(?:\/|$))/i.test(normalizedPath)) {
    return 'sensitive-path-probe';
  }

  return null;
}

function createIntrusionProtection({
  now = Date.now,
  logEvent = event => console.warn(JSON.stringify(event))
} = {}) {
  const sources = new Map();

  return (req, res, next) => {
    const currentTime = now();
    const sourceIp = req.ip || req.socket?.remoteAddress || 'unknown';
    let source = sources.get(sourceIp);

    if (source?.blockedUntil > currentTime) {
      res.set('Retry-After', String(Math.ceil((source.blockedUntil - currentTime) / 1000)));
      return res.status(403).json({ error: 'Request blocked by security controls' });
    }

    if (source && (source.blockedUntil || currentTime - source.windowStartedAt > DETECTION_WINDOW_MS)) {
      sources.delete(sourceIp);
      source = undefined;
    }

    const rule = detectSuspiciousPath(req.path || '/');
    if (!rule) return next();

    if (!source) {
      if (sources.size >= MAX_TRACKED_IPS) {
        const oldestSourceIp = sources.keys().next().value;
        if (oldestSourceIp !== undefined) sources.delete(oldestSourceIp);
      }
      source = { count: 0, windowStartedAt: currentTime };
    } else if (currentTime - source.windowStartedAt > DETECTION_WINDOW_MS) {
      source.count = 0;
      source.windowStartedAt = currentTime;
    }

    source.count += 1;
    sources.delete(sourceIp);

    const event = {
      type: 'ids.alert',
      rule,
      sourceIp,
      method: req.method,
      repeatCount: source.count,
      occurredAt: new Date(currentTime).toISOString()
    };
    logEvent(event);

    if (source.count >= BLOCK_THRESHOLD) {
      source.blockedUntil = currentTime + BLOCK_DURATION_MS;
      logEvent({
        ...event,
        type: 'ips.block',
        blockedUntil: new Date(source.blockedUntil).toISOString()
      });
    }

    sources.set(sourceIp, source);
    return res.status(403).json({ error: 'Suspicious request blocked' });
  };
}

module.exports = { createIntrusionProtection };
