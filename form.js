/* Order forms, v1.1
   1. Keeps what the visitor typed while they look at other pages (this browser tab only, cleared once sent).
   2. Picks the "Interested in" option the link asked for (/quote?opt=...).
   3. Keeps the setup from "Build your helm" and "Check my boat" with the form on every page, until it is sent or removed.
   4. Shows "Sending" after a tap, so a slow boat connection doesn't cause double sends. */
(function () {
  var KEY = 'mfd-order-draft', SETUP = 'mfd-setup';
  function read() { try { return JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(d) { try { sessionStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} }
  if (/^\/thank-you/.test(location.pathname)) { try { sessionStorage.removeItem(KEY); sessionStorage.removeItem(SETUP); } catch (e) {} return; }
  var f = document.querySelector('form.form');
  if (!f) return;
  var names = ['name', 'phone', 'email', 'boat', 'engines', 'option', 'location', 'message'];
  var draft = read(), btn = f.querySelector('button[type=submit]'), label = btn.textContent;
  var opt = new URLSearchParams(location.search).get('opt');
  if (opt) { draft.option = opt; save(draft); }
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

  /* setup = { build: text, check: text }, shown above the form and sent with it */
  var setup = {}, box, hid;
  try { setup = JSON.parse(sessionStorage.getItem(SETUP) || '{}'); } catch (e) {}
  function showSetup() {
    try { sessionStorage.setItem(SETUP, JSON.stringify(setup)); } catch (e) {}
    var text = [setup.build, setup.check].filter(Boolean).join('\n\n');
    if (box) box.remove();
    if (hid) hid.remove();
    box = hid = null;
    if (!text) return;
    hid = document.createElement('input'); hid.type = 'hidden'; hid.name = 'setup'; hid.value = text; f.appendChild(hid);
    box = document.createElement('div'); box.className = 'setup-sum'; box.innerHTML = '<b>Your setup</b>';
    text.split('\n').forEach(function (l) { var p = document.createElement('div'); p.textContent = l || '\u00a0'; box.appendChild(p); });
    var x = document.createElement('button'); x.type = 'button'; x.textContent = 'Remove';
    x.setAttribute('aria-label', 'Remove this setup from my request');
    x.addEventListener('click', function () {
      setup = {}; showSetup();
      if (/[?&]setup=/.test(location.search)) history.replaceState(null, '', location.pathname);
      f.elements.name.focus();
    });
    box.appendChild(x); f.prepend(box);
  }
  // The builder on the pricing page calls this after each change.
  window.mfdSetup = function (kind, text) { setup[kind] = text; showSetup(); };
  var sent = new URLSearchParams(location.search).get('setup');
  if (sent) setup[/^Boat check/.test(sent) ? 'check' : 'build'] = sent;
  showSetup();

  f.addEventListener('input', keep);
  f.addEventListener('change', keep);
  f.addEventListener('submit', function () { btn.disabled = true; btn.textContent = 'Sending…'; });
  window.addEventListener('pageshow', function () { btn.disabled = false; btn.textContent = label; });
})();
