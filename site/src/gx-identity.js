import { isIP } from 'node:net';

const field = 'x-vercel-forwarded-for';

function canonical(value) {
  if (typeof value !== 'string' || value.length > 45 ||
      /[^a-fA-F0-9.:]/.test(value)) return null;
  const family = isIP(value);
  if (family === 4) return value;
  if (family !== 6) return null;
  // WHATWG serialization is local and compresses equivalent IPv6 spellings.
  const ip = new URL('http://[' + value + ']/').hostname.slice(1,-1);
  const mapped = /^::ffff:([\da-f]+):([\da-f]+)$/.exec(ip);
  if (!mapped) return ip;
  const high = parseInt(mapped[1],16);
  const low = parseInt(mapped[2],16);
  return [high >>> 8, high & 255, low >>> 8, low & 255].join('.');
}

function managedAddress(req) {
  const headers = req.headers ?? {};
  const names = Object.keys(headers).filter(name => name.toLowerCase() === field);
  if (names.length !== 1) return null;
  const value = headers[names[0]];
  // Check the original pairs too when exposed by the Node adapter.
  const raw = req.rawHeaders;
  if (raw !== undefined) {
    if (!Array.isArray(raw) || raw.length % 2) return null;
    let count = 0;
    for (let i=0; i<raw.length; i+=2) {
      if (typeof raw[i] !== 'string') return null;
      if (raw[i].toLowerCase() !== field) continue;
      if (++count > 1 || raw[i+1] !== value) return null;
    }
    if (count !== 1) return null;
  }
  return canonical(value);
}

export function clientAddress(req) {
  const { VERCEL, VERCEL_ENV } = process.env;
  if ((VERCEL === undefined && VERCEL_ENV === undefined) ||
      (VERCEL === '1' && VERCEL_ENV === 'development')) {
    return canonical(req.socket?.remoteAddress);
  }
  if (VERCEL === '1' && ['preview','production'].includes(VERCEL_ENV)) {
    return managedAddress(req);
  }
  return null;
}
