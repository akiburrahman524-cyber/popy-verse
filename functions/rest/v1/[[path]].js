// Progress and profile endpoints, shaped like the Supabase REST calls the site makes:
//   GET  /rest/v1/profiles?select=student_code,display_name,role&id=eq.<uid>
//   GET  /rest/v1/progress?select=course,item,done,score,total&user_id=eq.<uid>
//   POST /rest/v1/progress?on_conflict=user_id,course,item
import { json, bad, user, now, ensureSchema } from '../../_lib.js';

const uidFrom = (url) => {
  const v = url.searchParams.get('id') || url.searchParams.get('user_id') || '';
  return v.startsWith('eq.') ? v.slice(3) : v;
};

export async function onRequestGet({ request, env, params }) {
  const table = (params.path || []).join('/');
  await ensureSchema(env);
  const u = await user(request, env);
  if (!u) return json({ message: 'No signed-in user' }, 401);

  if (table === 'profiles') {
    const row = await env.DB.prepare('SELECT student_code, display_name, role FROM profiles WHERE id = ?').bind(u.id).first();
    return json(row ? [row] : []);
  }

  if (table === 'progress') {
    const rows = await env.DB.prepare('SELECT course, item, done, score, total FROM progress WHERE user_id = ?').bind(u.id).all();
    return json(rows.results || []);
  }

  return bad('Not found', 404);
}

export async function onRequestPost({ request, env, params }) {
  const table = (params.path || []).join('/');
  await ensureSchema(env);
  const u = await user(request, env);
  if (!u) return json({ message: 'No signed-in user' }, 401);
  if (table !== 'progress') return bad('Not found', 404);

  let rows;
  try { rows = await request.json(); } catch { return bad('Invalid request', 400); }
  if (!Array.isArray(rows)) rows = [rows];

  const stmt = env.DB.prepare(
    `INSERT INTO progress (user_id, course, item, done, score, total, updated_at)
     VALUES (?,?,?,?,?,?,?)
     ON CONFLICT(user_id, course, item) DO UPDATE SET
       done = excluded.done, score = excluded.score, total = excluded.total, updated_at = excluded.updated_at`
  );
  const ts = now();
  const batch = rows.slice(0, 60).map(r => stmt.bind(
    u.id,                                  // the token decides the owner, never the request body
    String(r.course || '').slice(0, 20),
    String(r.item || '').slice(0, 60),
    r.done ? 1 : 0,
    Number(r.score) || 0,
    Number(r.total) || 0,
    ts
  ));
  if (batch.length) await env.DB.batch(batch);
  return new Response(null, { status: 201 });
}
