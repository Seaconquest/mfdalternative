/* Order forms, v1.0
   1. Keeps what the visitor typed while they look at other pages (this browser tab only, cleared once sent).
   2. Picks the "Interested in" option the link asked for (/quote?opt=...).
   3. Shows "Sending" after a tap, so a slow boat connection doesn't cause double sends. */
(function () {
  var KEY = 'mfd-order-draft';
  function read() { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(d) { try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  if (/^\/thank-you/.test(location.pathname)) { try { sessionStorage.removeItem(KEY); } catch (e) {} return; }
  var f = document.querySelector('form.form');
  if (!f) return;
  var names = ['name', 'phone', 'email', 'boat', 'engines', 'option', 'location', 'message'];
  var draft = read(), btn = f.querySelector('button[type=submit]'), label = btn.textContent;
  var opt = new URLSearchParams(location.search).get('opt');
  if (opt) draft.option = opt;
  names.forEach(function (n) {
    var el = f.elements[n];
    if (!el || !draft[n]) return;
    if (el.tagName !== 'SELECT') { el.value = draft[n]; return; }
    for (var i = 0; i < el.options.length; i++) if (el.options[i].text === draft[n]) el.selectedIndex = i;
  });
  function keep() {
    var d = read();
    names.forEach(function (n) { if (f.elements[n]) d[n] = f.elements[n].value; });
    save(d);
  }
  f.addEventListener('input', keep);
  f.addEventListener('change', keep);
  f.addEventListener('submit', function () { btn.disabled = true; btn.textContent = 'Sending…'; });
  window.addEventListener('pageshow', function () { btn.disabled = false; btn.textContent = label; });
})();
