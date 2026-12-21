// Account endpoints, shaped like the Supabase auth API the site already speaks:
//   POST /auth/v1/signup
//   POST /auth/v1/token?grant_type=password|refresh_token
//   POST /auth/v1/logout
import { json, bad, hashPassword, randomHex, code, session, user, readToken, now, sameHash, ensureSchema } from '../../_lib.js';

export async function onRequestPost({ request, env, params }) {
  const path = (params.path || []).join('/');
  try {
    await ensureSchema(env);
    if (path === 'signup') return await signup(request, env);
    if (path === 'token') return await token(request, env);
    if (path === 'logout') return await logout(request, env);
    return bad('Not found', 404, 'error');
  } catch (e) {
    return json({ msg: 'server_error', detail: String(e && e.message || e), hasDB: !!env.DB, hasSecret: !!env.AUTH_SECRET }, 500);
  }
}

async function signup(request, env) {
  let body;
  try { body = await request.json(); } catch { return bad('Invalid request', 400); }
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const meta = body.data || {};

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return bad('Unable to validate email address: invalid format', 400);
  if (password.length < 6) return bad('Password should be at least 6 characters', 422);

  const exists = await env.DB.prepare('SELECT id FROM users WHERE email = ?').bind(email).first();
  if (exists) return bad('User already registered', 422);

  const id = crypto.randomUUID();
  const salt = randomHex(16);
  const pw = await hashPassword(password, salt);
  const loginName = String(meta.login_name || email).slice(0, 60);
  const displayName = String(meta.display_name || '').slice(0, 60);
  const studentCode = 'STU-' + code(6);

  try {
    await env.DB.batch([
      env.DB.prepare('INSERT INTO users (id, email, login_name, display_name, pw_hash, pw_salt, tok_ver, created_at) VALUES (?,?,?,?,?,?,0,?)')
        .bind(id, email, loginName, displayName, pw, salt, now()),
      env.DB.prepare('INSERT INTO profiles (id, student_code, display_name, role, created_at) VALUES (?,?,?,?,?)')
        .bind(id, studentCode, displayName, 'student', now())
    ]);
  } catch (e) {
    return bad('User already registered', 422);
  }

  const row = { id, email, login_name: loginName, display_name: displayName, tok_ver: 0 };
  return json(await session(row, env));
}

async function token(request, env) {
  const grant = new URL(request.url).searchParams.get('grant_type');
  let body;
  try { body = await request.json(); } catch { return bad('Invalid request', 400); }

  if (grant === 'refresh_token') {
    const p = await readToken(env.AUTH_SECRET, body.refresh_token, 'refresh');
    if (!p) return bad('Invalid Refresh Token: Refresh Token Not Found', 400, 'error');
    const row = await env.DB.prepare('SELECT id, email, login_name, display_name, tok_ver FROM users WHERE id = ?').bind(p.sub).first();
    if (!row || row.tok_ver !== p.ver) return bad('Invalid Refresh Token: Refresh Token Not Found', 400, 'error');
    return json(await session(row, env));
  }

  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const row = await env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(email).first();
  if (!row) return bad('Invalid login credentials', 400, 'error_description');
  const hash = await hashPassword(password, row.pw_salt);
  if (!sameHash(hash, row.pw_hash)) return bad('Invalid login credentials', 400, 'error_description');
  return json(await session(row, env));
}

async function logout(request, env) {
  const u = await user(request, env);
  if (u) await env.DB.prepare('UPDATE users SET tok_ver = tok_ver + 1 WHERE id = ?').bind(u.id).run();
  return new Response(null, { status: 204 });
}

export async function onRequestGet({ params }) {
  const path = (params.path || []).join('/');
  if (path === 'settings' || path === 'health') return json({ ok: true });
  return bad('Not found', 404, 'error');
}
