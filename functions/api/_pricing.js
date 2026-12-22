// One source of truth for the course price and any live offer.
// Change the numbers or the end date here (or set PAY_OFFER as JSON in the environment)
// and every page and every order follows, with no other code change.
export const OFFER = {
  base_bdt: 15000,
  discount_bdt: 5000,
  ends_at: '2027-01-31T23:59:59+06:00',
  label: {
    bn: 'নতুন সাইট ও ২০২৭ নতুন বছরের লঞ্চ অফার',
    en: 'New site and new year 2027 launch offer'
  }
};

export function offerConfig(env) {
  if (env && env.PAY_OFFER) {
    try {
      const o = JSON.parse(env.PAY_OFFER);
      if (o && typeof o === 'object') return { ...OFFER, ...o };
    } catch { /* keep the file values */ }
  }
  return OFFER;
}

// priceAt(when) -> what a student pays at that moment, and why.
export function priceAt(when, env) {
  const o = offerConfig(env);
  const base = Number(o.base_bdt) || 0;
  const discount = Math.max(0, Number(o.discount_bdt) || 0);
  const ends = Date.parse(o.ends_at);
  const t = typeof when === 'number' ? when : Date.now();
  const live = Number.isFinite(ends) && t < ends && discount > 0 && discount < base;
  const payable = live ? base - discount : base;
  return {
    base, discount: live ? discount : 0, payable, currency: 'BDT',
    offer_live: live, ends_at: o.ends_at, label: o.label || { bn: '', en: '' }
  };
}
