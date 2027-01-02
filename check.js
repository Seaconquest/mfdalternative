/* Check my boat, v1.1
   Six questions. Every answer adds one line to the checklist: ok (green), check (amber) or no (red).
   It states only what the site already says elsewhere. It never promises a fit: a person confirms that before an order. */
(function () {
  var root = document.getElementById('chk'); if (!root) return;
  var GW = '/engine-data-to-nmea-2000';
  var A = {
    want: { t: 'What you want',
      together: ['ok', 'This is what it is built for', 'Engines, batteries, autopilot and navigation data on the same screens.'],
      screens: ['ok', 'Up to 12 screens', '4 wired and 8 wireless HDMI screens, all from one box.'],
      tz: ['ok', 'Made to run TimeZero Professional', 'The engine dial sits on top of your charts. The license is separate.'],
      dead: ['no', 'Not tested as an engine display replacement', 'We have not tested it in place of a factory engine display. <a href="/discontinued-engine-displays">See your options</a> and talk to us first.'] },
    eng: { t: 'Engine data',
      n2k: ['ok', 'Engine data is already on the network', 'The box reads it from NMEA 2000. We confirm your engine model before you order.'],
      elec: ['ck', 'You will probably need a gateway', 'About $250 to $330 each, and some boats need one per engine. <a href="' + GW + '">Which gateway fits</a>'],
      analog: ['ck', 'You need an analog converter', 'About $615, plus time to calibrate it. <a href="' + GW + '">How it works</a>'],
      unsure: ['ck', 'We need your engine model', 'Send the model, year and serial number and we tell you what it puts out.'] },
    nav: { t: 'Charts',
      tz: ['ok', 'Your TimeZero Professional works with it', 'You keep the copy you have.'],
      mfd: ['ok', 'Keep your chartplotter', 'MFD Alternative adds to it. Charts on our box need a TimeZero Professional license, sold separately.'],
      pc: ['ck', 'We check your chart program', 'It is designed for TimeZero Professional. Tell us which program you run.'],
      none: ['ck', 'Charts are extra', 'You would need a TimeZero Professional license, sold separately.'] },
    scr: { t: 'Screens',
      hdmi: ['ok', 'Your HDMI screens work', 'Touch works too, if the screen has a USB connection.'],
      none: ['ck', 'Add a screen to your budget', 'Any HDMI display works. Screens are sold separately.'],
      unsure: ['ck', 'Look for an HDMI socket', 'Check the back of each screen, or send us a photo of its label.'] },
    who: { t: 'Installation',
      self: ['ok', 'Ready-to-install box, $6,490', 'Comes with connection instructions and phone support.'],
      you: ['ok', '$6,490 plus the install', 'You get the install price before any work starts. San Diego, and elsewhere by arrangement.'],
      unsure: ['ok', 'Box alone or installed', 'The box is $6,490 either way. <a href="/options-and-pricing#compare">Compare the two</a>'] },
    where: { t: 'Where you keep the boat',
      us: ['ok', 'We ship within 72 hours', 'We confirm your ship date with your order.'],
      eu: ['no', 'Not on sale in Europe yet', 'Tell us about your boat and we reply, but we can’t take an order or promise a date.'],
      other: ['ck', 'Ask us about shipping', 'We confirm whether we can ship to you before you order.'] }
  };
  var keys = Object.keys(A), list = root.querySelector('.res ul'), count = document.getElementById('cnt'),
      h = document.getElementById('vh'), p = document.getElementById('vp'), go = document.getElementById('go'), done = false;
  function pick(k) { var i = root.querySelector('input[name=' + k + ']:checked'); return i && { v: i.value, label: i.parentNode.textContent.trim(), r: A[k][i.value] }; }
  function draw() {
    var n = 0, ck = 0, no = false, lines = [], got = {};
    list.innerHTML = keys.map(function (k) {
      var a = pick(k);
      if (!a) return '<li><i></i><div><b style="font-weight:500;color:#9FB0C2">' + A[k].t + '</b></div></li>';
      n++; got[k] = a.v; if (a.r[0] === 'ck') ck++; if (a.r[0] === 'no') no = true;
      lines.push(A[k].t + ': ' + a.label);
      var m = { ok: ['✓', 'Good'], ck: ['!', 'To check'], no: ['×', 'Problem'] }[a.r[0]];
      return '<li class="' + a.r[0] + '"><i role="img" aria-label="' + m[1] + '">' + m[0] + '</i><div><b>' + a.r[1] + '</b><span>' + a.r[2] + '</span></div></li>';
    }).join('');
    count.textContent = n + ' / ' + keys.length + ' answered';
    if (got.where === 'eu') { h.textContent = 'Not on sale in Europe yet'; p.textContent = 'You can still tell us about your boat and we reply.'; }
    else if (got.want === 'dead') { h.textContent = 'Talk to us before you order'; p.textContent = 'Send your engine and display model. We tell you plainly what we can and can’t show.'; }
    else if (n < keys.length) { h.textContent = n ? 'Keep going, ' + (keys.length - n) + ' left' : 'Your result builds here'; p.textContent = n ? 'You can also send what you have so far.' : 'Each answer ticks a line, like the checklist on the real helm screen.'; }
    else if (!ck) { h.textContent = 'This looks like a good match'; p.textContent = 'Send it to us. We confirm your equipment fits before you order.'; }
    else { h.textContent = 'It can work, with ' + ck + (ck > 1 ? ' things' : ' thing') + ' to sort out'; p.textContent = 'Send it to us. We check the yellow ' + (ck > 1 ? 'lines' : 'line') + ' for your boat and tell you the full cost first.'; }
    go.hidden = !n;
    var opt = got.want === 'dead' ? 'Replacing an obsolete display' : { self: 'Ready-to-install box', you: 'Installed on my boat' }[got.who];
    go.href = '/quote?setup=' + encodeURIComponent('Boat check\n' + lines.join('\n')) + (opt ? '&opt=' + encodeURIComponent(opt) : '');
    if (n === keys.length && !done) { done = true; if (window.gtag) window.gtag('event', 'boat_check_complete', { result: no ? 'blocked' : ck ? 'check' : 'match' }); }
  }
  root.addEventListener('change', draw);
  draw();
  // Coming back with the browser's Back button: it restores the ticks after this script ran, so draw again.
  window.addEventListener('pageshow', function () { done = done || keys.every(pick); draw(); });
})();
