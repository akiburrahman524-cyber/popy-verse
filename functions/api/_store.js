// Order storage for the checkout. Two implementations behind one interface:
//   d1     - the real tables in db/migrations/002_orders.sql (needs approval to apply)
//   memory - a per-worker Map, for test mode only, lost when the worker restarts
// The mode comes from env.PAY_STORE ('d1' or 'memory'), so switching is a flag.
const mem = { orders: new Map(), enroll: new Map() };

export function memoryStore() {
  return {
    mode: 'memory',
    async insert(order) { mem.orders.set(order.id, order); },
    async get(id) { return mem.orders.get(id) || null; },
    async update(id, patch) {
      const o = mem.orders.get(id); if (!o) return null;
      const next = { ...o, ...patch }; mem.orders.set(id, next); return next;
    },
    async listForUser(userId) {
      return [...mem.orders.values()].filter(o => o.user_id === userId).sort((a, b) => b.created_at.localeCompare(a.created_at));
    },
    async enroll(userId, course, orderId, at) {
      mem.enroll.set(userId + ':' + course, { user_id: userId, course, order_id: orderId, granted_at: at });
    },
    async enrollments(userId) {
      return [...mem.enroll.values()].filter(e => e.user_id === userId);
    }
  };
}

export function d1Store(env) {
  const db = env.DB;
  return {
    mode: 'd1',
    async insert(o) {
      await db.prepare('INSERT INTO orders (id,user_id,course,amount,base_amount,discount_amount,offer_ends_at,currency,provider,provider_ref,status,created_at,updated_at,paid_at,marked_by,marked_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
        .bind(o.id, o.user_id, o.course, o.amount, o.base_amount || o.amount, o.discount_amount || 0, o.offer_ends_at || '', o.currency, o.provider, o.provider_ref || '', o.status, o.created_at, o.updated_at, o.paid_at || '', o.marked_by || '', o.marked_at || '').run();
    },
    async get(id) {
      return await db.prepare('SELECT * FROM orders WHERE id = ?').bind(id).first();
    },
    async update(id, patch) {
      const keys = Object.keys(patch);
      const sets = keys.map(k => k + ' = ?').join(', ');
      const vals = keys.map(k => patch[k]);
      await db.prepare('UPDATE orders SET ' + sets + ' WHERE id = ?').bind(...vals, id).run();
      return await this.get(id);
    },
    async listForUser(userId) {
      const r = await db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC LIMIT 50').bind(userId).all();
      return r.results || [];
    },
    async enroll(userId, course, orderId, at) {
      await db.prepare('INSERT INTO enrollments (user_id,course,order_id,granted_at) VALUES (?,?,?,?) ON CONFLICT(user_id,course) DO UPDATE SET order_id = excluded.order_id, granted_at = excluded.granted_at')
        .bind(userId, course, orderId, at).run();
    },
    async enrollments(userId) {
      const r = await db.prepare('SELECT * FROM enrollments WHERE user_id = ?').bind(userId).all();
      return r.results || [];
    }
  };
}

export function store(env) {
  return String(env.PAY_STORE || 'memory') === 'd1' ? d1Store(env) : memoryStore();
}
