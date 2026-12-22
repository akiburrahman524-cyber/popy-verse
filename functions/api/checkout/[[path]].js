// Course checkout. Test mode by default: PAY_PROVIDER=test, PAY_STORE=memory.
// No live key lives here; a real provider reads its keys from env.
import { json, bad, user, now } from '../../_lib.js';
import { provider, sign } from '../_payments.js';
import { store } from '../_store.js';
import PAYCONFIG from '../_payconfig.js';
import { priceAt } from '../_pricing.js';

const COURSES = {
  'a1-live': { name: 'IELTS Life Skills A1 (লাইভ ক্লাস সহ)' }
};

function orderId() {
  const b = new Uint8Array(8); crypto.getRandomValues(b);
  const hex = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return 'ORD-' + hex.toUpperCase();
}

export async function onRequestPost({ request, env, params }) {
  const path = (params.path || []).join('/');
  try {
    if (path === 'create') return await create(request, env);
    if (path === 'callback') return await callback(request, env);
    if (path === 'mark-paid') return await markPaid(request, env);
    return bad('Not found', 404, 'error');
  } catch (e) {
    console.error('checkout error', e && e.message);
    return json({ error: 'checkout_failed', detail: String(e && e.message || '') }, 500);
  }
}

export async function onRequestGet({ request, env, params }) {
  const path = (params.path || []).join('/');
  const url = new URL(request.url);
  try {
    if (path === 'test') return await testGateway(request, env);
    if (path === 'status') return await status(request, env);
    if (path === 'orders') return await orders(request, env);
    if (path === 'entitlements') return await entitlements(request, env);
    if (path === 'instructions') return await instructions(request, env);
    if (path === 'price') return json(priceAt(Date.now(), env));
    if (path === 'all-orders') return await allOrders(request, env);
    if (path === 'callback') return await callback(request, env);
    return bad('Not found', 404, 'error');
  } catch (e) {
    console.error('checkout get error', e && e.message);
    return json({ error: 'checkout_failed', detail: String(e && e.message || '') }, 500);
  }
}

async function create(request, env) {
  const u = await user(request, env);
  if (!u) return json({ error: 'sign_in_required' }, 401);
  let body = {};
  try { body = await request.json(); } catch { body = {}; }
  const course = String(body.course || 'a1-live');
  const c = COURSES[course];
  if (!c) return bad('Unknown course', 400, 'error');
  let payCfg = PAYCONFIG;
  if (env.PAY_CONFIG) { try { payCfg = { ...PAYCONFIG, ...JSON.parse(env.PAY_CONFIG) }; } catch { /* keep the file config */ } }
  if (!payReady(payCfg)) return json({ error: 'payment_not_open' }, 409);

  const price = priceAt(Date.now(), env);

  const p = provider(env);
  const st = store(env);
  const id = orderId();
  const ts = now();
  const order = {
    id, user_id: u.id, course, amount: price.payable, currency: price.currency,
    base_amount: price.base, discount_amount: price.discount, offer_ends_at: price.offer_live ? price.ends_at : '',
    provider: p.id, provider_ref: '', status: 'pending', created_at: ts, updated_at: ts, paid_at: ''
  };
  const pay = await p.create(order, env);
  order.provider_ref = pay.provider_ref || '';
  await st.insert(order);
  return json({ order_id: id, amount: price.payable, base_amount: price.base, discount_amount: price.discount, currency: price.currency, offer_live: price.offer_live, offer_ends_at: price.ends_at, provider: p.id, test_mode: !p.live, redirect_url: pay.redirect_url, store: st.mode });
}

async function callback(request, env) {
  const p = provider(env);
  const st = store(env);
  // read the body once: the provider verifier and the order lookup both need it
  let body = {};
  if (request.method === 'POST') { try { body = JSON.parse(await request.text() || '{}'); } catch { body = {}; } }
  const v = await p.verify(request, env, body);
  if (!v.ok) return json({ ok: false, status: v.status, reason: v.reason || '' }, 400);
  const url = new URL(request.url);
  const id = String(url.searchParams.get('order') || body.order || body.tran_id || '');
  if (!id) return json({ ok: false, error: 'missing_order' }, 400);
  const order = await st.get(id);
  if (!order) return json({ ok: false, error: 'unknown_order' }, 404);
  if (order.status === 'paid') return json({ ok: true, status: 'paid', order_id: id, already: true });

  const ts = now();
  if (v.status === 'paid') {
    await st.update(id, { status: 'paid', provider_ref: v.provider_ref || order.provider_ref, updated_at: ts, paid_at: ts });
    await st.enroll(order.user_id, order.course, id, ts);
  } else {
    await st.update(id, { status: v.status === 'canceled' ? 'canceled' : 'failed', updated_at: ts });
  }
  return json({ ok: true, status: v.status, order_id: id });
}

async function status(request, env) {
  const u = await user(request, env);
  if (!u) return json({ error: 'sign_in_required' }, 401);
  const id = new URL(request.url).searchParams.get('order') || '';
  const st = store(env);
  const o = await st.get(id);
  if (!o || o.user_id !== u.id) return json({ error: 'not_found' }, 404);
  const en = await st.enrollments(u.id);
  return json({ order: { id: o.id, course: o.course, amount: o.amount, base_amount: o.base_amount, discount_amount: o.discount_amount, currency: o.currency, status: o.status, created_at: o.created_at, paid_at: o.paid_at }, enrolled: en.some(e => e.course === o.course), store: st.mode });
}

async function orders(request, env) {
  const u = await user(request, env);
  if (!u) return json({ error: 'sign_in_required' }, 401);
  const st = store(env);
  const list = await st.listForUser(u.id);
  return json({ orders: list.map(o => ({ id: o.id, course: o.course, amount: o.amount, base_amount: o.base_amount, discount_amount: o.discount_amount, currency: o.currency, status: o.status, created_at: o.created_at, paid_at: o.paid_at })), store: st.mode });
}

// A local stand-in for the provider's hosted page. Test money only.
async function testGateway(request, env) {
  const url = new URL(request.url);
  const order = url.searchParams.get('order') || '';
  const sig = url.searchParams.get('sig') || '';
  const expect = await sign(env.AUTH_SECRET || 'dev', order + ':test');
  if (!order || sig !== expect) return new Response('Invalid test link', { status: 400 });
  const html = `<!doctype html><html lang="bn"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>টেস্ট পেমেন্ট</title>
<style>body{font-family:system-ui,'Noto Sans Bengali',sans-serif;background:#F3F6FA;color:#18243B;display:flex;min-height:100vh;align-items:center;justify-content:center;margin:0;padding:20px}
.card{background:#fff;border:1px solid #DCE4EE;border-radius:18px;max-width:420px;width:100%;padding:24px}
h1{font-size:1.2rem;margin:0 0 6px}p{color:#5A6880;font-size:.95rem;line-height:1.6}
b{color:#101D36}button{display:block;width:100%;margin:8px 0 0;padding:14px;border-radius:12px;border:1px solid #DCE4EE;background:#fff;font-size:1rem;font-weight:700;cursor:pointer}
button.ok{background:#13B8A6;border-color:#13B8A6;color:#06231F}button.bad{color:#C0392B}.note{font-size:.82rem;color:#5A6880;margin-top:14px}</style></head>
<body><div class="card"><h1>টেস্ট পেমেন্ট গেটওয়ে</h1>
<p>অর্ডার <b>${order.replace(/[^A-Za-z0-9-]/g, '')}</b> · পরিমাণ <b>৳ ১৫,০০০</b></p>
<p>এটি টেস্ট মোড। কোনো আসল টাকা কাটা হবে না, কোনো কার্ড বা বিকাশ নম্বর লাগবে না।</p>
<button class="ok" data-s="paid">পেমেন্ট সফল (টেস্ট)</button>
<button class="bad" data-s="failed">পেমেন্ট ব্যর্থ (টেস্ট)</button>
<button class="bad" data-s="canceled">বাতিল করুন</button>
<p class="note">পেমেন্ট সফল হলে কোর্সটি আপনার অ্যাকাউন্টে খুলে যাবে এবং রসিদ ড্যাশবোর্ডে দেখা যাবে।</p></div>
<script>
document.querySelectorAll('button[data-s]').forEach(function(b){b.onclick=function(){
  b.disabled=true;
  fetch('/api/checkout/callback',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({order:${JSON.stringify(order)},status:b.dataset.s,sig:${JSON.stringify(sig)}})})
   .then(function(r){return r.json()})
   .then(function(j){location.href='/#/buy?order='+encodeURIComponent(${JSON.stringify(order)})+'&status='+encodeURIComponent(b.dataset.s)})
   .catch(function(){location.href='/#/buy?order='+encodeURIComponent(${JSON.stringify(order)})+'&status=error'});
}});
</script></body></html>`;
  return new Response(html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

// One place that grants access, used by both the provider callback and a manual mark-paid.
async function grant(st, order, ts, actor) {
  await st.update(order.id, { status: 'paid', updated_at: ts, paid_at: ts, marked_by: actor || '', marked_at: actor ? ts : '' });
  await st.enroll(order.user_id, order.course, order.id, ts);
}

async function isAdmin(env, userId) {
  if (env.ADMIN_IDS && String(env.ADMIN_IDS).split(',').map(s => s.trim()).includes(userId)) return true;
  if (!env.DB) return false;
  try {
    const r = await env.DB.prepare('SELECT role FROM profiles WHERE id = ?').bind(userId).first();
    return !!(r && r.role === 'admin');
  } catch { return false; }
}

// Admin only, checked here on the server. Records who marked it and when.
async function markPaid(request, env) {
  const u = await user(request, env);
  if (!u) return json({ error: 'sign_in_required' }, 401);
  if (!(await isAdmin(env, u.id))) return json({ error: 'not_allowed' }, 403);
  let body = {};
  try { body = await request.json(); } catch { body = {}; }
  const id = String(body.order_id || '');
  if (!id) return bad('order_id required', 400, 'error');
  const st = store(env);
  const o = await st.get(id);
  if (!o) return json({ error: 'unknown_order' }, 404);
  if (o.status === 'paid') return json({ ok: true, order_id: id, status: 'paid', already: true, marked_by: o.marked_by || '' });
  const ts = now();
  await grant(st, o, ts, u.id);
  const after = await st.get(id);
  return json({ ok: true, order_id: id, status: 'paid', marked_by: after.marked_by, marked_at: after.marked_at, enrolled: true });
}

async function allOrders(request, env) {
  const u = await user(request, env);
  if (!u) return json({ error: 'sign_in_required' }, 401);
  if (!(await isAdmin(env, u.id))) return json({ error: 'not_allowed' }, 403);
  const st = store(env);
  if (st.mode === 'd1') {
    const r = await env.DB.prepare('SELECT id,user_id,course,amount,base_amount,discount_amount,status,created_at,paid_at,marked_by,marked_at FROM orders ORDER BY created_at DESC LIMIT 100').all();
    return json({ orders: r.results || [], store: st.mode });
  }
  return json({ orders: [], store: st.mode, note: 'memory store lists only the signed-in student' });
}

async function entitlements(request, env) {
  const u = await user(request, env);
  if (!u) return json({ courses: [] });
  const st = store(env);
  const list = await st.enrollments(u.id);
  return json({ courses: list.map(e => e.course) });
}

// An order may only be taken when every detail a student has to see before sending money is
// filled in. A placeholder left as SET-ME would put a student in front of an account they
// cannot identify, so it counts as not ready.
function payReady(cfg) {
  if (!cfg) return false;
  const need = ['number', 'account_name', 'institution_name', 'institution_address', 'support'];
  return need.every(k => {
    const v = String(cfg[k] || '').trim();
    return v && v.toUpperCase() !== 'SET-ME';
  });
}

function instructions(request, env) {
  let cfg = PAYCONFIG;
  // An environment override is a patch on top of the file, not a replacement: setting only the
  // number must not wipe the instruction text or the names.
  if (env.PAY_CONFIG) { try { cfg = { ...PAYCONFIG, ...JSON.parse(env.PAY_CONFIG) }; } catch { /* keep the file config */ } }
  const p = priceAt(Date.now(), env);
  const ready = payReady(cfg);
  return json({ ...cfg, price: p, ready });
}
