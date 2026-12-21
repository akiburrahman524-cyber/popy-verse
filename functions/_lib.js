// Shared helpers for the A1 IELTS Life Skills account + progress API.
// Runs as Cloudflare Pages Functions; data lives in D1 (binding: DB).

const enc = new TextEncoder();

export function json(obj, status = 200) {
  return new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }
  });
}

export function bad(msg, status = 400, key = 'msg') {
  return json({ [key]: msg }, status);
}

const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export const hex = (bytes) => Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('');

function unhex(s) {
  const out = new Uint8Array(s.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(s.substr(i * 2, 2), 16);
  return out;
}

export function randomHex(n) {
  const b = new Uint8Array(n);
  crypto.getRandomValues(b);
  return hex(b);
}

export function code(len = 6) {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const b = new Uint8Array(len);
  crypto.getRandomValues(b);
  return Array.from(b, x => alphabet[x % alphabet.length]).join('');
}

export async function hashPassword(password, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt: unhex(saltHex), iterations: 150000, hash: 'SHA-256' },
    key,
    256
  );
  return hex(new Uint8Array(bits));
}

// Length-independent comparison, so a wrong password never leaks timing.
export function sameHash(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sign(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return b64url(new Uint8Array(sig));
}

export async function makeToken(secret, payload, ttlSeconds) {
  const body = b64url(enc.encode(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds })));
  return body + '.' + (await sign(secret, body));
}

export async function readToken(secret, token, type) {
  if (!token || typeof token !== 'string') return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  if (!sameHash(sig, await sign(secret, body))) return null;
  let payload;
  try {
    payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(body.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
  } catch { return null; }
  if (payload.exp * 1000 < Date.now()) return null;
  if (type && payload.typ !== type) return null;
  return payload;
}

export function bearer(req) {
  const h = req.headers.get('authorization') || '';
  const m = h.match(/^Bearer\s+(.+)$/i);
  return m ? m[1] : '';
}

// Resolve the signed-in user from the access token, or null.
export async function user(req, env) {
  const p = await readToken(env.AUTH_SECRET, bearer(req), 'access');
  if (!p) return null;
  const row = await env.DB.prepare('SELECT id, email, login_name, display_name, tok_ver FROM users WHERE id = ?').bind(p.sub).first();
  if (!row || row.tok_ver !== p.ver) return null;
  return row;
}

export function session(user, env) {
  return Promise.all([
    makeToken(env.AUTH_SECRET, { sub: user.id, ver: user.tok_ver, typ: 'access' }, 3600),
    makeToken(env.AUTH_SECRET, { sub: user.id, ver: user.tok_ver, typ: 'refresh' }, 60 * 60 * 24 * 60)
  ]).then(([access_token, refresh_token]) => ({
    access_token,
    token_type: 'bearer',
    expires_in: 3600,
    refresh_token,
    user: {
      id: user.id,
      email: user.email,
      user_metadata: { login_name: user.login_name, display_name: user.display_name || '' }
    }
  }));
}

export const now = () => new Date().toISOString();

// Creates the tables on first use in a fresh database, so no manual SQL step is needed.
let schemaReady = null;
export function ensureSchema(env) {
  if (!schemaReady) {
    schemaReady = env.DB.batch([
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, login_name TEXT NOT NULL, display_name TEXT DEFAULT '', pw_hash TEXT NOT NULL, pw_salt TEXT NOT NULL, tok_ver INTEGER NOT NULL DEFAULT 0, created_at TEXT NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS profiles (id TEXT PRIMARY KEY, student_code TEXT NOT NULL UNIQUE, display_name TEXT DEFAULT '', role TEXT NOT NULL DEFAULT 'student', created_at TEXT NOT NULL)`),
      env.DB.prepare(`CREATE TABLE IF NOT EXISTS progress (user_id TEXT NOT NULL, course TEXT NOT NULL, item TEXT NOT NULL, done INTEGER NOT NULL DEFAULT 0, score INTEGER NOT NULL DEFAULT 0, total INTEGER NOT NULL DEFAULT 0, updated_at TEXT NOT NULL, PRIMARY KEY (user_id, course, item))`),
      env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_progress_user ON progress(user_id)`)
    ]).catch(e => { schemaReady = null; throw e; });
  }
  return schemaReady;
}
