// Payment providers behind one interface, so swapping gateways is credentials plus a flag.
//
//   id                       short name stored on the order
//   live                     false means test money only
//   create(order, env)       -> { redirect_url, provider_ref }
//   verify(request, env)     -> { ok, status, provider_ref, amount }
//
// PAY_PROVIDER selects the implementation (default: test). No live key belongs in this repo:
// a real provider reads its keys from env and refuses to run without them.
const enc = new TextEncoder();

const b64url = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

export async function sign(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode(data));
  return b64url(new Uint8Array(sig));
}

// ---- test provider: a local gateway page that can succeed, fail or cancel -------------------
const test = {
  id: 'test',
  live: false,
  async create(order, env) {
    const sig = await sign(env.AUTH_SECRET || 'dev', order.id + ':test');
    return { redirect_url: '/api/checkout/test?order=' + encodeURIComponent(order.id) + '&sig=' + sig, provider_ref: 'test-' + order.id };
  },
  async verify(request, env, bodyIn) {
    const url = new URL(request.url);
    let body = bodyIn || {};
    if (!bodyIn && request.method === 'POST') { try { body = await request.json(); } catch { body = {}; } }
    const orderId = String(body.order || url.searchParams.get('order') || '');
    const status = String(body.status || url.searchParams.get('status') || '');
    const sig = String(body.sig || url.searchParams.get('sig') || '');
    const expect = await sign(env.AUTH_SECRET || 'dev', orderId + ':test');
    if (!orderId || sig !== expect) return { ok: false, status: 'invalid', reason: 'bad_signature' };
    if (!['paid', 'failed', 'canceled'].includes(status)) return { ok: false, status: 'invalid', reason: 'bad_status' };
    return { ok: true, status, provider_ref: 'test-' + orderId, amount: null };
  }
};

// ---- sslcommerz adapter: written, not enabled, needs merchant credentials --------------------
const sslcommerz = {
  id: 'sslcommerz',
  live: true,
  async create(order, env) {
    if (!env.SSL_STORE_ID || !env.SSL_STORE_PASS) throw new Error('sslcommerz_not_configured');
    const base = env.SSL_SANDBOX === '1' ? 'https://sandbox.sslcommerz.com/gwprocess/v4/api.php' : 'https://securepay.sslcommerz.com/gwprocess/v4/api.php';
    const form = new URLSearchParams({
      store_id: env.SSL_STORE_ID, store_passwd: env.SSL_STORE_PASS,
      total_amount: String(order.amount), currency: order.currency,
      tran_id: order.id, success_url: env.PAY_BASE + '/api/checkout/callback',
      fail_url: env.PAY_BASE + '/api/checkout/callback', cancel_url: env.PAY_BASE + '/api/checkout/callback',
      product_name: order.course, product_category: 'education', product_profile: 'general',
      cus_name: 'Student', cus_email: 'student@example.com', cus_add1: 'Dhaka', cus_city: 'Dhaka', cus_country: 'Bangladesh', shipping_method: 'NO'
    });
    const res = await fetch(base, { method: 'POST', body: form });
    const j = await res.json();
    if (!j || !j.GatewayPageURL) throw new Error('sslcommerz_no_gateway_url');
    return { redirect_url: j.GatewayPageURL, provider_ref: j.sessionkey || '' };
  },
  async verify(request, env, bodyIn) {
    let body = bodyIn || {};
    if (!bodyIn) { try { body = await request.json(); } catch { body = {}; } }
    const orderId = String(body.tran_id || '');
    const valId = String(body.val_id || '');
    const status = String(body.status || '');
    if (!orderId || !valId) return { ok: false, status: 'invalid', reason: 'missing_fields' };
    if (status !== 'VALID' && status !== 'VALIDATED') return { ok: true, status: 'failed', provider_ref: valId, amount: null };
    const base = env.SSL_SANDBOX === '1' ? 'https://sandbox.sslcommerz.com' : 'https://securepay.sslcommerz.com';
    const q = new URLSearchParams({ val_id: valId, store_id: env.SSL_STORE_ID, store_passwd: env.SSL_STORE_PASS, format: 'json' });
    const res = await fetch(base + '/validator/api/validationserverAPI.php?' + q.toString());
    const j = await res.json().catch(() => null);
    const ok = j && String(j.status) === 'VALID' && String(j.tran_id) === orderId;
    return { ok: !!ok, status: ok ? 'paid' : 'failed', provider_ref: valId, amount: j ? Number(j.amount) : null };
  }
};

// ---- manual provider: a student sends money from their own bKash app and an admin confirms it --
// No redirect, no callback, no automatic confirmation. The order stays pending until a person
// marks it paid, which is recorded with who did it and when.
const manual = {
  id: 'bkash-manual',
  live: false,
  async create() { return { redirect_url: '', provider_ref: 'bkash-manual' }; },
  async verify() { return { ok: false, status: 'invalid', reason: 'manual_provider' }; }
};

export const PROVIDERS = { test, manual, sslcommerz };

export function provider(env) {
  const id = String(env.PAY_PROVIDER || 'test');
  const p = PROVIDERS[id];
  if (!p) throw new Error('unknown_provider_' + id);
  return p;
}
