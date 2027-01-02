/* Lead source tracking, v1.0 (2027-01-01).
   1. Remembers, for this browser tab only, which ad or link brought the visitor.
   2. Adds that to the order form as hidden fields, so the email says where the lead came from.
   3. Counts taps on the phone number as the Google Analytics event "phone_click".
   4. Lets /thank-you count a lead once, and only after a real form send.
   Visitors in Europe: nothing is remembered unless they said yes to analytics. */
(function () {
  var KEYS = ['gclid', 'gbraid', 'wbraid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'];
  var STORE = 'mfd-lead-source', SENT = 'mfd-form-sent';

  function get(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  // consent.js switches this flag on for visitors in Europe who have not said yes.
  function allowed() { return !window['ga-disable-G-DT504ZXCT4']; }
  function clip(s) { return String(s || '').slice(0, 200); }

  function current() {
    var q = new URLSearchParams(location.search), d = {}, hit = false;
    KEYS.forEach(function (k) { var v = q.get(k); if (v) { d[k] = clip(v); hit = true; } });
    d.first_page = location.pathname;
    try {
      var r = document.referrer && new URL(document.referrer);
      if (r && r.hostname !== location.hostname) d.referrer = r.hostname;
    } catch (e) {}
    return { data: d, hit: hit };
  }

  function remember() {
    if (!allowed()) return;
    var c = current();
    if (c.hit || !get(STORE)) set(STORE, JSON.stringify(c.data));
  }

  function fill(form) {
    if (!allowed()) return;
    var d = {};
    try { d = JSON.parse(get(STORE) || '{}'); } catch (e) {}
    d.form_page = location.pathname;
    Object.keys(d).forEach(function (k) {
      var name = 'lead_' + k, i = form.querySelector('input[name="' + name + '"]');
      if (!i) { i = document.createElement('input'); i.type = 'hidden'; i.name = name; form.appendChild(i); }
      i.value = d[k];
    });
  }

  // Called by /thank-you. True once after a form send.
  window.mfdLeadOnce = function () {
    if (get(SENT) !== '1') return false;
    del(SENT);
    return true;
  };

  remember();
  document.addEventListener('submit', function (e) {
    var f = e.target;
    if (!f || (f.getAttribute('action') || '').indexOf('web3forms.com') === -1) return;
    fill(f);
    set(SENT, '1');
  }, true);
  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest && e.target.closest('a[href^="tel:"]');
    if (a && window.gtag) window.gtag('event', 'phone_click', { page_path: location.pathname });
  }, true);
})();
