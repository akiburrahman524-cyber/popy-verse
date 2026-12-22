// Launch-offer card. Original artwork drawn here as inline SVG, in the site's own colours.
// No IELTS, IDP or British Council mark appears in it, and nothing suggests an affiliation.
// Rules: shown at most once per visit, never again after it is closed, and never on the
// purchase page, a lesson, a quiz or the mock test, so it cannot sit on top of work.
(function () {
  var KEY = 'popy_promo', VER = '2027-launch-1', shownThisLoad = false;
  var SKIP = { buy: 1, lesson: 1, quiz: 1, mock: 1, speak: 1, listen: 1, session: 1, admin: 1, login: 1, certificate: 1 };

  function seen() { try { return localStorage.getItem(KEY) === VER; } catch (e) { return true; } }
  function mark() { try { localStorage.setItem(KEY, VER); } catch (e) {} }
  function en() { return !!(window.popyLang && window.popyLang() === 'en'); }
  function num(n) {
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return en() ? s : s.replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'[+d]; });
  }
  function price() {
    var p = window.PRICE;
    if (!p || !p.offer_live) return null;
    return p;
  }
  function endText(p) {
    var t = Date.parse(p.ends_at); if (!t) return '';
    var o = { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' };
    try { return new Date(t).toLocaleDateString(en() ? 'en-GB' : 'bn-BD', o); } catch (e) { return ''; }
  }

  // the artwork: a small original badge, not a photo and not a borrowed mark.
  // textLength pins each line inside the tile, so a font fallback cannot push it out.
  function art(small) {
    var n = en() ? '5,000' : '৫,০০০';
    var cap = en() ? 'OFF' : 'ছাড়';
    return '<svg class="promo-art" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="pg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16304F"/><stop offset="1" stop-color="#101D36"/></linearGradient></defs>' +
      '<rect x="0" y="0" width="96" height="96" rx="18" fill="url(#pg)"/>' +
      '<circle cx="78" cy="18" r="24" fill="#13B8A6" opacity=".22"/>' +
      '<path d="M0 78c18-9 34 5 52-2s28-14 44-7v27H0z" fill="#13B8A6" opacity=".30"/>' +
      '<path d="M12 12l2.6 6 6.4 2.1-6.4 2.1L12 28l-2.6-5.8L3 20.1l6.4-2.1z" fill="#F5B84B"/>' +
      '<text x="48" y="' + (small ? 60 : 54) + '" text-anchor="middle" textLength="62" lengthAdjust="spacingAndGlyphs" font-family="\'Noto Sans Bengali\',system-ui,sans-serif" font-size="' + (small ? 30 : 26) + '" font-weight="700" fill="#F5B84B">' + n + '</text>' +
      (small ? '' : '<text x="48" y="80" text-anchor="middle" textLength="34" lengthAdjust="spacingAndGlyphs" font-family="\'Noto Sans Bengali\',system-ui,sans-serif" font-size="14" font-weight="600" fill="#DCE7F3">' + cap + '</text>') +
      '</svg>';
  }

  function build(p) {
    var box = document.createElement('div');
    box.className = 'promo'; box.id = 'promoCard';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', en() ? 'Launch offer' : 'লঞ্চ অফার');
    var was = num(p.base), now = num(p.payable), end = endText(p);
    box.innerHTML =
      art(window.matchMedia('(max-width:640px)').matches) +
      '<div class="promo-tx">' +
        '<b>' + (en() ? 'New site, new year 2027' : 'নতুন সাইট, ২০২৭ নতুন বছর') + '</b>' +
        '<p class="promo-price"><s>৳ ' + was + '</s> <span class="promo-now">৳ ' + now + '</span>' +
          (end ? ' <span class="promo-end">· ' + (en() ? 'until ' : 'শেষ ') + end + '</span>' : '') +
        '</p>' +
      '</div>' +
      '<a class="btn sm promo-cta" href="#/buy">' + (en() ? 'See the course' : 'কোর্স দেখুন') + '</a>' +
      '<button class="promo-x" type="button" aria-label="' + (en() ? 'Close offer' : 'অফার বন্ধ করুন') + '">✕</button>';
    // in the page flow right under the header: a strip, so it can never sit on top of text
    var host = document.querySelector('header.top');
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling);
    else document.body.insertBefore(box, document.body.firstChild);
    requestAnimationFrame(function () { box.classList.add('on'); });
    function close() { mark(); box.classList.remove('on'); setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 220); }
    box.querySelector('.promo-x').onclick = close;
    box.querySelector('.promo-cta').onclick = function () { mark(); };
  }

  function maybe() {
    if (shownThisLoad || seen()) return;
    var route = (location.hash.replace(/^#\/?/, '').split('/')[0] || 'home');
    if (SKIP[route]) return;
    var p = price();
    if (!p) return;
    shownThisLoad = true;
    setTimeout(function () { if (!seen() && !document.getElementById('promoCard') && price()) build(price()); }, 1200);
  }

  function start() {
    if (window.PRICE) { maybe(); return; }
    // wait briefly for the price to arrive from the server; if it never does, no card
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (window.PRICE) { clearInterval(t); maybe(); }
      else if (tries > 20) clearInterval(t);
    }, 150);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.addEventListener('hashchange', function () {
    // never carry the strip onto a page it must not cover: a lesson, a quiz, the mock test or the purchase page
    setTimeout(function () {
      var route = (location.hash.replace(/^#\/?/, '').split('/')[0] || 'home');
      var box = document.getElementById('promoCard');
      if (box && SKIP[route]) box.parentNode.removeChild(box);
      maybe();
    }, 300);
  });
})();
