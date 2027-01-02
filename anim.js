/* MFD Alternative — page animations and the "Build your helm" configurator.
   Each element <div class="anim" data-anim="NAME"> gets an animated SVG.
   Animations pause when off screen and hold still for reduced-motion users. */
(function () {
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const C = { bg: '#0E2133', bg2: '#132B42', line: 'rgba(255,255,255,.12)', ink: '#E8EEF4', mute: '#9FB0C2', cy: '#38D1E0', am: '#F2A93B', gr: '#3DDC84', rd: '#FF5A5F' };
  const F = 'font-family="Inter,system-ui,sans-serif"';
  const q = (root, s) => root.querySelector(s);
  const pol = (cx, cy, r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = pol(cx, cy, r, a0), [x1, y1] = pol(cx, cy, r, a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  const frame = (w, h, inner) => `<svg viewBox="0 0 ${w} ${h}" role="img" ${F}><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="18" fill="${C.bg}" stroke="${C.line}"/>${inner}</svg>`;

  /* ---------- ENGINES: twin gauges, live data, an alarm that pops and clears ---------- */
  function engines(el) {
    const g = (x, id, lab) => `<path d="${arc(x, 150, 82, -135, 135)}" stroke="${C.bg2}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <path id="${id}a" stroke="${C.cy}" stroke-width="14" fill="none" stroke-linecap="round"/>
      <line id="${id}n" x1="${x}" y1="150" x2="${x}" y2="84" stroke="${C.ink}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="${x}" cy="150" r="9" fill="${C.ink}"/>
      <text x="${x}" y="205" text-anchor="middle" fill="${C.ink}" font-size="30" font-weight="800" id="${id}v"></text>
      <text x="${x}" y="226" text-anchor="middle" fill="${C.mute}" font-size="13" letter-spacing="1">${lab} RPM</text>`;
    const tile = (x, id, lab) => `<rect id="${id}r" x="${x}" y="252" width="140" height="52" rx="10" fill="${C.bg2}"/>
      <text id="${id}l" x="${x + 12}" y="272" fill="${C.mute}" font-size="12">${lab}</text><text id="${id}" x="${x + 12}" y="295" fill="${C.ink}" font-size="19" font-weight="700"></text>`;
    el.innerHTML = frame(480, 320, g(130, 'p', 'PORT') + g(350, 's', 'STBD') +
      tile(20, 'cool', 'Coolant') + tile(170, 'oil', 'Stbd oil pressure') + tile(320, 'fuel', 'Fuel rate') +
      `<g id="al" opacity="0"><rect x="90" y="18" width="300" height="38" rx="19" fill="${C.rd}"/><text x="240" y="43" text-anchor="middle" fill="#fff" font-size="15" font-weight="800">⚠ STBD OIL PRESSURE LOW</text></g>
       <g id="lg" opacity="0"><rect x="120" y="18" width="240" height="38" rx="19" fill="${C.bg2}" stroke="${C.gr}"/><text x="240" y="43" text-anchor="middle" fill="${C.gr}" font-size="14" font-weight="700">Alarm cleared · saved to log</text></g>`);
    const s = el.firstChild;
    return t => {
      const k = t % 12;
      [['p', 1850 + 40 * Math.sin(t * 1.3) + 15 * Math.sin(t * 3.1)], ['s', 1846 + 38 * Math.sin(t * 1.25 + .5) + 15 * Math.sin(t * 2.7)]].forEach(([id, rpm]) => {
        const a = -135 + 270 * rpm / 2600;
        q(s, `#${id}a`).setAttribute('d', arc(id === 'p' ? 130 : 350, 150, 82, -135, a));
        q(s, `#${id}n`).setAttribute('transform', `rotate(${a.toFixed(1)} ${id === 'p' ? 130 : 350} 150)`);
        q(s, `#${id}v`).textContent = Math.round(rpm).toLocaleString('en-US');
      });
      const low = k > 6 && k < 9.2, oil = low ? 18 + 2 * Math.sin(t * 4) : 62 + Math.sin(t);
      q(s, '#cool').textContent = (182 + Math.sin(t * .4)).toFixed(0) + ' °F';
      q(s, '#oil').textContent = oil.toFixed(0) + ' psi';
      q(s, '#oil').setAttribute('fill', low ? '#fff' : C.ink);
      q(s, '#oilr').setAttribute('fill', low ? C.rd : C.bg2);
      q(s, '#oill').setAttribute('fill', low ? '#fff' : C.mute);
      q(s, '#fuel').textContent = (18.4 + .3 * Math.sin(t * .7)).toFixed(1) + ' gph';
      q(s, '#al').setAttribute('opacity', low ? (Math.sin(t * 8) > -0.3 ? 1 : .35) : 0);
      q(s, '#lg').setAttribute('opacity', k >= 9.2 && k < 11.2 ? 1 : 0);
    };
  }

  /* ---------- POWER: solar / shore charging the bank, then loads at night ---------- */
  function power(el) {
    const node = (x, y, lab, id) => `<g><rect x="${x - 58}" y="${y - 28}" width="116" height="56" rx="12" fill="${C.bg2}"/><text x="${x}" y="${y - 5}" text-anchor="middle" fill="${C.mute}" font-size="12">${lab}</text><text id="${id}" x="${x}" y="${y + 16}" text-anchor="middle" fill="${C.ink}" font-size="16" font-weight="700"></text></g>`;
    el.innerHTML = frame(480, 320,
      `<path id="w1" d="M100 80 C170 80 170 160 205 160" fill="none" stroke="${C.line}" stroke-width="3"/>
       <path id="w2" d="M100 240 C170 240 170 160 205 160" fill="none" stroke="${C.line}" stroke-width="3"/>
       <path id="w3" d="M275 160 C320 160 320 160 380 160" fill="none" stroke="${C.line}" stroke-width="3"/>
       ${node(80, 80, 'Solar', 'sol')}${node(80, 240, 'Shore charger', 'sho')}${node(410, 160, 'House loads', 'lod')}
       <rect x="205" y="100" width="70" height="120" rx="10" fill="none" stroke="${C.ink}" stroke-width="3"/><rect x="225" y="90" width="30" height="10" rx="3" fill="${C.ink}"/>
       <rect id="fill" x="211" width="58" rx="6" fill="${C.gr}"/>
       <text id="soc" x="240" y="170" text-anchor="middle" fill="#04202a" font-size="20" font-weight="800"></text>
       <text id="volt" x="240" y="250" text-anchor="middle" fill="${C.ink}" font-size="16" font-weight="700"></text>
       <text id="amp" x="240" y="272" text-anchor="middle" font-size="14" font-weight="700"></text>
       <text id="mode" x="240" y="40" text-anchor="middle" fill="${C.cy}" font-size="14" font-weight="700" letter-spacing="1"></text>
       <g id="dots"></g>`);
    const s = el.firstChild, paths = ['#w1', '#w2', '#w3'].map(i => q(s, i)), L = paths.map(p => p.getTotalLength());
    return t => {
      const k = t % 14, day = k < 8, soc = day ? 72 + k * 2 : 88 - (k - 8) * 1.5;
      const h = 108 * soc / 100;
      q(s, '#fill').setAttribute('y', 214 - h); q(s, '#fill').setAttribute('height', h);
      q(s, '#fill').setAttribute('fill', soc > 50 ? C.gr : C.am);
      q(s, '#soc').textContent = Math.round(soc) + '%';
      q(s, '#volt').textContent = (day ? 13.6 : 12.9).toFixed(1) + ' V';
      const a = day ? 24 + 3 * Math.sin(t) : -(18 + 2 * Math.sin(t));
      q(s, '#amp').textContent = (a > 0 ? '+' : '') + a.toFixed(1) + ' A';
      q(s, '#amp').setAttribute('fill', a > 0 ? C.gr : C.am);
      q(s, '#mode').textContent = day ? 'CHARGING · SOLAR + SHORE' : 'AT ANCHOR · ON BATTERIES';
      q(s, '#sol').textContent = day ? '410 W' : '0 W';
      q(s, '#sho').textContent = day ? '30 A' : 'off';
      q(s, '#lod').textContent = (day ? 180 : 230) + ' W';
      const act = day ? [0, 1, 2] : [2];
      let d = '';
      act.forEach(i => { for (let j = 0; j < 4; j++) { const u = ((t * 0.45 + j / 4) % 1) * L[i], p = paths[i].getPointAtLength(u); d += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4" fill="${i === 2 ? C.am : C.gr}"/>`; } });
      q(s, '#dots').innerHTML = d;
    };
  }

  /* ---------- SYSTEMS: bilge pump, wipers, windlass switching on and off ---------- */
  function systems(el) {
    const card = (x, title, id) => `<g><rect x="${x}" y="24" width="140" height="272" rx="14" fill="${C.bg2}"/><text x="${x + 70}" y="52" text-anchor="middle" fill="${C.ink}" font-size="15" font-weight="800">${title}</text>
      <g id="${id}g" transform="translate(${x} 0)"></g>
      <rect id="${id}b" x="${x + 20}" y="236" width="100" height="40" rx="20"/><text id="${id}t" x="${x + 70}" y="262" text-anchor="middle" font-size="14" font-weight="800"></text>
      <circle id="${id}f" cx="${x + 70}" cy="256" r="22" fill="#fff" opacity="0"/></g>`;
    el.innerHTML = frame(480, 320, card(15, 'BILGE FWD', 'b') + card(170, 'WIPERS', 'w') + card(325, 'WINDLASS', 'a'));
    const s = el.firstChild;
    const on = (k, a, b) => k >= a && k < b;
    return t => {
      const k = t % 15, st = { b: on(k, 1, 5), w: on(k, 5.5, 10), a: on(k, 10.5, 14.5) };
      const tap = { b: [1, 5], w: [5.5, 10], a: [10.5, 14.5] };
      Object.keys(st).forEach(id => {
        q(s, `#${id}b`).setAttribute('fill', st[id] ? C.gr : C.bg);
        q(s, `#${id}t`).setAttribute('fill', st[id] ? '#04202a' : C.mute);
        q(s, `#${id}t`).textContent = st[id] ? 'ON' : 'OFF';
        const dt = Math.min(...tap[id].map(v => Math.abs(k - v)));
        q(s, `#${id}f`).setAttribute('opacity', dt < .35 ? (.45 * (1 - dt / .35)).toFixed(2) : 0);
      });
      // bilge: water level drops while pumping, drops of water out the side
      const lvl = st.b ? 170 - Math.min(1, (k - 1) / 3.5) * 50 : (k < 1 ? 170 : 120 + Math.min(1, ((k - 5 + 15) % 15) / 9) * 50);
      let bd = `<path d="M30 110 L30 200 Q70 225 110 200 L110 110" fill="none" stroke="${C.mute}" stroke-width="3"/><rect x="33" y="${lvl}" width="74" height="${205 - lvl}" fill="${C.cy}" opacity=".5"/>
        <rect x="60" y="180" width="20" height="18" rx="3" fill="${C.ink}"/><path d="M70 180 L70 95 L118 95" fill="none" stroke="${C.ink}" stroke-width="3"/>`;
      if (st.b) for (let j = 0; j < 3; j++) { const u = (t * 1.6 + j / 3) % 1; bd += `<circle cx="${122 + u * 8}" cy="${95 + u * 60}" r="3.5" fill="${C.cy}" opacity="${1 - u}"/>`; }
      bd += `<text x="70" y="226" text-anchor="middle" fill="${C.mute}" font-size="12">${st.b ? 'pumping' : 'auto · float'}</text>`;
      q(s, '#bg').innerHTML = bd;
      // wipers: arm sweeps across a windshield
      const ang = st.w ? -55 + 110 * (0.5 - 0.5 * Math.cos(t * 3.2)) : -55;
      q(s, '#wg').innerHTML = `<path d="M15 200 L30 100 L110 100 L125 200 Z" fill="${C.cy}" opacity=".12" stroke="${C.mute}" stroke-width="2"/>
        <g transform="rotate(${ang.toFixed(1)} 70 196)"><line x1="70" y1="196" x2="70" y2="112" stroke="${C.ink}" stroke-width="5" stroke-linecap="round"/></g><circle cx="70" cy="196" r="6" fill="${C.ink}"/>
        <text x="70" y="226" text-anchor="middle" fill="${C.mute}" font-size="12">${st.w ? 'fast' : 'parked'}</text>`;
      // windlass: chain runs down, footage counts up
      const run = st.a ? (k - 10.5) : (k < 10.5 ? 0 : 4);
      let ch = `<circle cx="70" cy="95" r="22" fill="none" stroke="${C.ink}" stroke-width="4"/><circle cx="70" cy="95" r="6" fill="${C.ink}"/>`;
      for (let j = 0; j < 7; j++) { const y = 120 + ((j * 14 + run * 30) % 98); ch += `<ellipse cx="70" cy="${y.toFixed(1)}" rx="${j % 2 ? 3 : 6}" ry="7" fill="none" stroke="${C.mute}" stroke-width="3"/>`; }
      ch += `<text x="70" y="226" text-anchor="middle" fill="${C.ink}" font-size="13" font-weight="700">${Math.round(run * 11)} ft out</text>`;
      q(s, '#ag').innerHTML = ch;
    };
  }

  /* ---------- HOW IT WORKS: data flows from the boat to every screen ---------- */
  function flow(el) {
    const src = ['Engines', 'GPS · compass', 'Autopilot', 'Victron', 'Radar · sonar'];
    const out = ['Helm screen', 'Second helm', 'Flybridge', 'Salon TV (wireless)'];
    let s = '';
    src.forEach((n, i) => { const y = 40 + i * 58; s += `<rect x="16" y="${y - 18}" width="120" height="36" rx="10" fill="${C.bg2}"/><text x="76" y="${y + 5}" text-anchor="middle" fill="${C.ink}" font-size="13" font-weight="600">${n}</text><path id="s${i}" d="M136 ${y} L176 ${y}" stroke="${C.line}" stroke-width="3"/>`; });
    s += `<line x1="178" y1="22" x2="178" y2="290" stroke="${C.cy}" stroke-width="5"/><text x="190" y="300" fill="${C.cy}" font-size="11" font-weight="700" letter-spacing="1">NMEA 2000</text>
      <path id="bb" d="M178 156 L222 156" stroke="${C.line}" stroke-width="3"/>
      <rect x="222" y="108" width="96" height="96" rx="14" fill="#0A1A2A" stroke="${C.cy}" stroke-width="2"/><text x="270" y="150" text-anchor="middle" fill="${C.ink}" font-size="13" font-weight="800">ALTERNATIV</text><text x="270" y="170" text-anchor="middle" fill="${C.mute}" font-size="11">helm computer</text><circle id="led" cx="300" cy="122" r="4" fill="${C.gr}"/>`;
    out.forEach((n, i) => { const y = 58 + i * 66; s += `<path id="o${i}" d="M318 156 C340 156 340 ${y} 362 ${y}" fill="none" stroke="${C.line}" stroke-width="3" ${i === 3 ? 'stroke-dasharray="5 5"' : ''}/><rect x="362" y="${y - 22}" width="104" height="44" rx="6" fill="#000" stroke="${C.mute}"/><rect id="sc${i}" x="368" y="${y - 16}" width="92" height="22" rx="2" fill="${C.bg2}"/><text x="414" y="${y + 17}" text-anchor="middle" fill="${C.mute}" font-size="10">${n}</text>`; });
    el.innerHTML = frame(480, 320, s + '<g id="pk"></g>');
    const sv = el.firstChild, P = [...src.map((_, i) => q(sv, `#s${i}`)), q(sv, '#bb'), ...out.map((_, i) => q(sv, `#o${i}`))], L = P.map(p => p.getTotalLength());
    return t => {
      let d = '';
      P.forEach((p, i) => { const u = ((t * 0.8 + i * 0.17) % 1), pt = p.getPointAtLength(u * L[i]); d += `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="4.5" fill="${i < 5 ? C.cy : i === 5 ? C.ink : C.gr}"/>`; });
      q(sv, '#pk').innerHTML = d;
      q(sv, '#led').setAttribute('opacity', Math.sin(t * 6) > 0 ? 1 : .3);
      out.forEach((_, i) => { const on = ((t * 0.8 + (6 + i) * 0.17) % 1) > 0.85; q(sv, `#sc${i}`).setAttribute('fill', on ? '#1d5d78' : '#0f3346'); });
    };
  }

  /* ---------- REPLACE: before / after slider (drag it) ---------- */
  function swap(el) {
    el.innerHTML = `<div class="ba"><img src="/img/mfd-display-real.webp" alt="MFD Alternative screen with engine dial, buttons and checklist (sample data)"><div class="ba-b"><img src="/img/before-original-cat-display.webp" alt="Small factory Caterpillar engine display"></div><span class="ba-l">Factory display</span><span class="ba-r">MFD Alternative, sample data</span><div class="ba-h"><i></i></div><input type="range" min="0" max="100" value="50" aria-label="Drag to compare the factory display and MFD Alternative"></div><p class="muted" style="font-size:14px;margin:0;padding:10px 14px">Two screens compared. We have not tested MFD Alternative as a replacement for a factory engine display.</p>`;
    const b = q(el, '.ba-b'), h = q(el, '.ba-h'), r = q(el, 'input');
    let user = false;
    const set = v => { b.style.clipPath = `inset(0 ${100 - v}% 0 0)`; h.style.left = v + '%'; };
    r.addEventListener('input', () => { user = true; set(r.value); });
    set(50);
    return t => { if (!user) { const v = 50 + 38 * Math.sin(t * 0.7); r.value = v; set(v); } };
  }

  const R = { engines, power, systems, flow, swap };
  const SAY = { engines: 'Animated demo: port and starboard RPM, coolant, oil pressure and fuel rate, with a low oil pressure alarm', power: 'Animated demo: solar and shore power charging a battery bank that feeds the house loads', systems: 'Animated demo: bilge pump, wipers and windlass switching on and off', flow: 'Diagram: engines, GPS, autopilot, Victron, radar and sonar feed the helm computer, which feeds every screen' };
  const live = [];
  document.querySelectorAll('.anim[data-anim]').forEach(el => {
    const f = R[el.dataset.anim]; if (!f) return;
    try { const up = f(el); if (SAY[el.dataset.anim]) el.firstChild.setAttribute('aria-label', SAY[el.dataset.anim]); const item = { el, up, vis: true }; live.push(item); up(RM ? 7.3 : 0); } catch (e) { console.error(e); }
  });
  if (!RM && live.length) {
    const io = new IntersectionObserver(es => es.forEach(e => { const it = live.find(x => x.el === e.target); if (it) it.vis = e.isIntersecting; }));
    live.forEach(it => io.observe(it.el));
    const t0 = performance.now();
    const loop = now => { const t = (now - t0) / 1000; live.forEach(it => { if (it.vis) it.up(t); }); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  /* ---------- BUILD YOUR HELM configurator (options page) ---------- */
  const B = document.getElementById('builder');
  if (B) {
    const BASE = 6490, EACH = 215;
    const items = [
      { id: 'dial', name: 'Autopilot dial', desc: 'Round touch screen and metal knob. 1 click = 1°. Add one per helm station.', max: 4 },
      { id: 'wifi', name: 'Wireless HDMI kit', desc: 'Put the helm screen on any TV aboard, no cable runs. Salon, cabin, flybridge.', max: 8 },
      { id: 'split', name: 'HDMI splitter (8 outputs)', desc: 'Mirror the main screen on up to 8 wired displays.', max: 2 },
      { id: 'pack', name: 'Power pack holder', desc: 'Mount that holds a USB power pack so a dial runs cordless anywhere aboard.', max: 4 },
    ];
    const st = { free: 'dial', q: { dial: 0, wifi: 0, split: 0, pack: 0 }, launch: true };
    try { Object.assign(st, JSON.parse(sessionStorage.getItem('mfd-build') || '{}')); } catch (e) {}
    const freeNames = { dial: 'Autopilot dial', wifi: 'Wireless HDMI kit', split: 'HDMI splitter' };
    B.innerHTML = `
      <div class="bld-viz" aria-hidden="true"><svg viewBox="0 0 520 360" ${F} id="bv"></svg></div>
      <div class="bld-form">
        <h3>1. Your box</h3>
        <div class="bld-row base"><div><b>MFD Alternative helm computer</b><span>Loaded and set up for your engines before it ships.</span></div><strong>$6,490</strong></div>
        <h3>2. Included option (pick one, free)</h3>
        <div class="bld-free" role="radiogroup" aria-label="Included option">${Object.entries(freeNames).map(([k, v]) => `<button type="button" role="radio" data-free="${k}">${v}</button>`).join('')}</div>
        <h3>3. Add-ons · $215 each</h3>
        ${items.map(it => `<div class="bld-row"><div><b>${it.name}</b><span>${it.desc}</span></div><div class="step"><button type="button" data-m="${it.id}" aria-label="Remove ${it.name}">−</button><output id="q-${it.id}">0</output><button type="button" data-p="${it.id}" aria-label="Add ${it.name}">+</button></div></div>`).join('')}
        <label class="bld-launch"><input type="checkbox" id="launch"> <span><b>Launch offer, first boat only:</b> up to 3 add-ons free and a free half-day on-board setup in San Diego County.</span></label>
        <div class="bld-total"><div><span id="tl">Your helm</span><strong id="tot"></strong><small id="sv"></small></div><a class="btn btn-pri" id="go" href="/quote">Request this setup</a></div>
        <p class="muted" style="font-size:13px;margin:8px 0 0">No payment now. We confirm your equipment fits, then your price and ship date.</p>
      </div>`;
    const viz = q(B, '#bv');
    // 8 wireless screens is the limit for one box, counting the included kit.
    const most = it => it.max - (it.id === 'wifi' && st.free === 'wifi' ? 1 : 0);
    function draw(touched) {
      items.forEach(it => { st.q[it.id] = Math.min(most(it), st.q[it.id]); });
      const n = { ...st.q }; n[st.free] = (n[st.free] || 0) + 1;
      const extras = Object.values(st.q).reduce((a, b) => a + b, 0);
      const freeX = st.launch ? Math.min(3, extras) : 0;
      const total = BASE + (extras - freeX) * EACH;
      q(B, '#tot').textContent = '$' + total.toLocaleString('en-US');
      q(B, '#sv').textContent = freeX ? `Launch offer saves $${(freeX * EACH).toLocaleString('en-US')} + free setup` : extras ? `${extras} add-on${extras > 1 ? 's' : ''}` : 'Box with your included option';
      items.forEach(it => q(B, `#q-${it.id}`).textContent = st.q[it.id]);
      B.querySelectorAll('[data-free]').forEach(b => { b.setAttribute('aria-checked', b.dataset.free === st.free); b.tabIndex = b.dataset.free === st.free ? 0 : -1; });
      q(B, '#launch').checked = st.launch;
      const lines = [`Included option: ${freeNames[st.free]}`, ...items.filter(it => st.q[it.id]).map(it => `${st.q[it.id]} × ${it.name}`), st.launch ? 'Launch offer: yes' : '', `Estimated total: $${total.toLocaleString('en-US')}`].filter(Boolean);
      q(B, '#go').href = '/quote?setup=' + encodeURIComponent(lines.join('\n'));
      if (touched && window.mfdSetup) window.mfdSetup('build', lines.join('\n'));
      try { sessionStorage.setItem('mfd-build', JSON.stringify(st)); } catch (e) {}
      // visual: box in the middle, everything you add wired to it
      let s = `<defs><linearGradient id="bx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3a55"/><stop offset="1" stop-color="#0c1f30"/></linearGradient></defs>
        <rect x="190" y="140" width="140" height="90" rx="14" fill="url(#bx)" stroke="${C.cy}" stroke-width="2"/><text x="260" y="182" text-anchor="middle" fill="${C.ink}" font-size="15" font-weight="800">ALTERNATIV</text><text x="260" y="202" text-anchor="middle" fill="${C.mute}" font-size="11">helm computer</text><circle cx="312" cy="156" r="4" fill="${C.gr}" class="blink"/>`;
      const place = [];
      for (let i = 0; i < n.dial; i++) place.push(['dial', 60 + i * 70, 300]);
      for (let i = 0; i < n.pack; i++) place.push(['pack', 60 + i * 70, 344]);
      for (let i = 0; i < n.wifi; i++) place.push(['wifi', 380 + (i % 2) * 70, 40 + Math.floor(i / 2) * 62, i + 1]);
      for (let i = 0; i < n.split; i++) place.push(['split', 60 + i * 110, 60]);
      place.forEach(([k, x, y, num]) => {
        const bx = k === 'wifi' ? 330 : k === 'split' ? 220 : 230, by = k === 'wifi' ? 160 : k === 'split' ? 140 : 230;
        s += `<path d="M${bx} ${by} C${bx} ${(by + y) / 2} ${x} ${(by + y) / 2} ${x} ${y}" fill="none" stroke="${k === 'wifi' ? C.cy : C.mute}" stroke-width="2" ${k === 'wifi' ? 'stroke-dasharray="4 5" class="flowdash"' : ''}/>`;
        if (k === 'dial') s += `<g class="pop"><circle cx="${x}" cy="${y}" r="24" fill="#9aa3ab"/><circle cx="${x}" cy="${y}" r="18" fill="#000"/><circle cx="${x}" cy="${y}" r="16" fill="none" stroke="${C.gr}" stroke-width="2"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">142</text></g>`;
        if (k === 'pack') s += `<g class="pop"><rect x="${x - 22}" y="${y - 10}" width="44" height="20" rx="5" fill="${C.bg2}" stroke="${C.am}"/><rect x="${x - 16}" y="${y - 5}" width="22" height="10" rx="2" fill="${C.am}"/></g>`;
        if (k === 'wifi') s += `<g class="pop"><rect x="${x - 30}" y="${y - 20}" width="60" height="38" rx="4" fill="#000" stroke="${C.mute}"/><rect x="${x - 25}" y="${y - 15}" width="50" height="28" fill="#0f3346"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="${C.cy}" font-size="9" font-weight="700">TV ${num}</text></g>`;
        if (k === 'split') { s += `<g class="pop"><rect x="${x - 40}" y="${y - 16}" width="80" height="32" rx="6" fill="${C.bg2}" stroke="${C.mute}"/><text x="${x}" y="${y + 4}" text-anchor="middle" fill="${C.ink}" font-size="10" font-weight="700">HDMI × 8</text></g>`; for (let j = 0; j < 8; j++) s += `<rect x="${x - 38 + j * 10}" y="${y - 36}" width="8" height="6" rx="1" fill="${C.cy}" opacity=".7"/>`; }
      });
      s += `<rect x="170" y="250" width="180" height="2" fill="none"/>`;
      viz.setAttribute('viewBox', '0 0 520 370');
      viz.innerHTML = s;
    }
    B.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.free) st.free = b.dataset.free;
      const it = items.find(x => x.id === (b.dataset.p || b.dataset.m));
      if (it) st.q[it.id] = Math.max(0, Math.min(most(it), st.q[it.id] + (b.dataset.p ? 1 : -1)));
      draw(true);
    });
    q(B, '.bld-free').addEventListener('keydown', e => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (!step) return;
      e.preventDefault();
      const ids = Object.keys(freeNames);
      st.free = ids[(ids.indexOf(st.free) + step + ids.length) % ids.length];
      draw(true);
      q(B, `[data-free=${st.free}]`).focus();
    });
    q(B, '#launch').addEventListener('change', e => { st.launch = e.target.checked; draw(true); });
    draw();
  }
})();
