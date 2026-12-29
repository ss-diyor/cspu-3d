/* ============================== the player's bag: a row of six places, Tab opens it as a ring. Jetpack, binoculars, torch ============================== */
const bag = (() => {
  const $ = i => document.getElementById(i), B = document.body, PI = Math.PI, V3 = THREE.Vector3, cl = THREE.MathUtils.clamp, hyp = Math.hypot, { rod, ball, bx, S } = drive.kit, C = { look: false, eye: { x: 0, y: 0, z: 0, zoomT: '' } }, KB = s => `<kbd>${s}</kbd> `;
  const svg = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  /* place in the row: what lies there */
  const ITEMS = [
    { n: 'Jetpack', d: 'Probel: koʻtarilish, Shift: muallaq', t: 'Uchish', s: svg('<rect x="5.500" y="4" width="5" height="11" rx="2.500"/><rect x="13.500" y="4" width="5" height="11" rx="2.500"/><path d="M10.500 8h3M10.500 11.500h3M8 18v3M16 18v3M6.300 17.500l-.8 2M17.700 17.500l.8 2"/>') },
    { n: 'Durbin', d: 'Chap tugma: qarash, gʻildirak: yaqinlashtirish', t: 'Qarash', s: svg('<circle cx="6.500" cy="15.500" r="3.700"/><circle cx="17.500" cy="15.500" r="3.700"/><path d="M10.200 15a2 2 0 0 1 3.600 0M3.300 13.500 6 6.500a1.800 1.800 0 0 1 3.400 0l.6 7M20.700 13.500 18 6.500a1.800 1.800 0 0 0-3.400 0l-.6 7"/>') },
    { n: 'Fonar', d: 'Chap tugma: yoqish va oʻchirish', t: 'Yoqish', s: svg('<path d="M8 3h8v4l-2 3v10a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1V10L8 7zM8 7h8M12 13v2"/>') }], N = 6;
  let sel = ITEMS[+net.store('bag') - 1] ? +net.store('bag') : 0, torch = false, down = false, btn = false;
  const foot = () => walk.on && !drive.on && !metro.on, quiet = () => !foot() || bigMap.on || missions.open || net.open || net.chat || pause.on || B.classList.contains('garage');

  /* ---------- what is drawn on a figure; measures in the frame of its limbs ---------- */
  const vc = realize(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, metalness: .15 }), 0, { key: 'gear', keepR: true, frag: 'sR = .5;' }), BLK = '#1b1e22', STEEL = '#7d868d', WHT = '#e3e7ea', ORG0 = '#e8671c', M = l => mergeGeometries(l);
  const packG = M([bx(-.27, .27, .3, 1.16, -.5, -.27, '#2a3037'), bx(-.14, .14, .62, 1.0, -.62, -.48, BLK), bx(-.07, .07, .74, .88, -.635, -.61, '#4be08a'), ...[-1, 1].flatMap(s => [rod([s * .31, .24, -.52], [s * .31, 1.14, -.52], .185, .185, WHT, 20), ball([s * .31, 1.14, -.52], .185, .17, .185, WHT, 20), rod([s * .31, .84, -.52], [s * .31, .96, -.52], .192, .192, ORG0, 20), rod([s * .31, .34, -.52], [s * .31, .4, -.52], .192, .192, BLK, 20), ball([s * .31, .24, -.52], .185, .1, .185, STEEL, 20), rod([s * .31, .16, -.52], [s * .31, -.06, -.52], .08, .155, '#454b52', 18), rod([s * .31, -.02, -.52], [s * .31, -.07, -.52], .16, .165, STEEL, 18),
    bx(s * .3 - .055, s * .3 + .055, .2, 1.3, .262, .29, BLK), bx(s * .3 - .055, s * .3 + .055, 1.275, 1.305, -.32, .29, BLK), bx(s * .3 - .07, s * .3 + .07, .86, .94, .28, .305, ORG0)]), bx(-.51, .51, .16, .27, .262, .292, BLK), bx(-.08, .08, .14, .29, .285, .315, STEEL), bx(-.52, -.488, .16, .27, -.3, .29, BLK), bx(.488, .52, .16, .27, -.3, .29, BLK)]);
  const ctlG = M([-1, 1].flatMap(s => [rod([s * .4, .4, -.42], [s * .6, .36, -.2], .035, .035, STEEL, 8), rod([s * .6, .36, -.2], [s * .69, .33, .62], .035, .035, STEEL, 8), rod([s * .69, .3, .62], [s * .69, .56, .66], .05, .045, BLK, 10), ball([s * .69, .57, .66], .055, .04, .055, ORG0, 10)]));
  const binG = M([-1, 1].flatMap(s => [rod([s * .17, 0, -.02], [s * .17, 0, .22], .1, .115, BLK, 18), rod([s * .19, 0, .2], [s * .19, 0, .5], .135, .16, '#2f3a30', 20), rod([s * .19, 0, .47], [s * .19, 0, .52], .168, .168, BLK, 20), rod([s * .17, 0, -.06], [s * .17, 0, 0], .085, .1, '#3a3f45', 16), ball([s * .19, 0, .5], .14, .14, .03, '#29506e', 18)]).concat([bx(-.1, .1, -.05, .06, .06, .34, BLK), rod([0, .09, .12], [0, .09, .26], .04, .04, STEEL, 10)]));
  const strapG = M([-1, 1].map(s => rod([s * .16, .92, .33], [s * .3, 1.29, .1], .018, .018, BLK, 5))), torchG = M([rod([0, 0, 0], [0, -.5, 0], .062, .062, BLK, 14), rod([0, -.5, 0], [0, -.62, 0], .07, .115, BLK, 18), rod([0, -.62, 0], [0, -.72, 0], .12, .12, STEEL, 18), bx(-.02, .02, -.4, -.3, .05, .075, ORG0)]), clipG = M([bx(-.09, .09, -.1, .1, -.05, .06, BLK), rod([0, 0, .05], [0, 0, .13], .07, .085, STEEL, 14)]);
  const LON = new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 6.4, 5) }), LOFF = S('#b9c4cc', .1, .2), discY = new THREE.CircleGeometry(.105, 18).rotateX(PI / 2).translate(0, -.725, 0), discZ = new THREE.CircleGeometry(.07, 16).translate(0, 0, .135);
  const F1 = FIRE.jet([1.1, 1.5, 3.4], [2.6, .9, .16], [1, .2, .02]), F2 = FIRE.jet([3, 3.2, 4.6], [3.2, 1.5, .4], [1.3, .35, .04]), fl = [[.15, 1.7, F1], [.09, 1.05, F2]].map(([r, l, m]) => [new THREE.CylinderGeometry(r, r * .2, l, 14, 1, true).translate(0, -l / 2, 0), m]);
  const mesh = (g, m, p) => { const e = new THREE.Mesh(g, m); e.receiveShadow = true; p.add(e); return e; };
  function gear(f) {
    if (f.gear) return f.gear; const G = f.gear = {}, T = f.B.torso, grp = p => { const g = new THREE.Group(); g.visible = false; p.add(g); return g; };
    G.pack = grp(T); if (f.i === 0) G.pack.position.z = -.32; mesh(packG, vc, G.pack); G.ctl = mesh(ctlG, vc, G.pack); G.fire = [-1, 1].map(s => { const q = new THREE.Group(); q.position.set(s * .31, -.06, -.52); for (const [g, m] of fl) { const e = new THREE.Mesh(g, m); e.renderOrder = 5; q.add(e); } G.pack.add(q); return q; });
    G.chest = grp(T); { const q = mesh(binG, vc, G.chest); q.position.set(0, .86, .4); q.rotation.x = PI / 2; mesh(strapG, vc, G.chest); } G.eyes = grp(f.B.head); mesh(binG, vc, G.eyes).position.set(0, .45, .53);
    G.hand = grp(f.B.forer); G.hand.position.set(0, -.42, .06); mesh(torchG, vc, G.hand); G.hl = mesh(discY, LOFF, G.hand); G.clip = grp(T); G.clip.position.set(.33, 1.08, .31); mesh(clipG, vc, G.clip); mesh(discZ, LON, G.clip); return G;
  }
  /* bits: item (8), in use (8), torch burns (16) */
  const flag = () => sel + (sel === 1 && J.fire || sel === 2 && C.look ? 8 : 0) + (torch ? 16 : 0);
  C.flag = flag; C.wear = (f, n, dt) => {
    n = n | 0; if (!n && !f.gear) return; const G = gear(f), it = n & 7, act = !!(n & 8), lit = !!(n & 16), fly = f.mode === 'jet'; G.pack.visible = it === 1; G.ctl.visible = fly; G.chest.visible = it === 2 && !act; G.eyes.visible = it === 2 && act; G.hand.visible = it === 3; G.clip.visible = lit && it !== 3; G.hl.material = lit ? LON : LOFF;
    const k = f.fk = (f.fk || 0) + ((it === 1 && act ? 1 : 0) - (f.fk || 0)) * Math.min(1, 14 * dt); for (const [i, q] of G.fire.entries()) { q.visible = k > .03; q.scale.set(.75 + .25 * k, k * (.9 + .16 * Math.sin(f.t * 47 + i * 2)), .75 + .25 * k); }
    /* arms: glasses at the eyes, torch in front */
    const a = f.ga = (f.ga || 0) + ((it === 2 && act ? 1 : 0) - (f.ga || 0)) * Math.min(1, 12 * dt), b = f.gb = (f.gb || 0) + ((it === 3 && f.mode !== 'swim' ? 1 : 0) - (f.gb || 0)) * Math.min(1, 10 * dt), Q = f.B, to = (o, k, x, z) => { o.rotation.x += (x - o.rotation.x) * k; if (z !== undefined) o.rotation.z += (z - o.rotation.z) * k; }, up = Q.head.rotation.x;
    if (a > .01) { to(Q.arml, a, -1.32 + up * .8, -.42); to(Q.armr, a, -1.32 + up * .8, .42); to(Q.forel, a, -1.45); to(Q.forer, a, -1.45); } if (b > .01 && !(f.wave > 0)) { to(Q.armr, b, -.62 + up * .8, -.02); to(Q.forer, b, -.86); }
  };

  /* ---------- jetpack ---------- */
  const J = C.jet = { on: false, fuel: 1, fire: false, k: 0, vx: 0, vz: 0, t: 0, seen: 0 }, FULL = 25, UP = 17, FAST = 46, HIGH = 70, no = () => missions.on || party.race() && !party.race().over && party.race().me;
  function fly(dt, f, r, sy, cy) {
    const p = walk.p, k = walk.keys, up = k.has('Space') || (down || btn) && sel === 1, hov = !up && J.on && (k.has('ShiftLeft') || k.has('ShiftRight')); if (sel !== 1) { J.on = J.fire = false; return false; }
    J.t = up ? J.t + dt : 0; if (!J.on) { J.fire = false; if (!up || J.t < .16 || J.fuel <= .02) { if (up && J.t > .16 && J.fuel <= .02 && J.t - dt <= .16) garage.say('Yoqilgʻi tugadi: yerda oʻzi toʻladi'); return false; } if (no()) { if (J.t - dt <= .16) garage.say('Topshiriq va poygada jetpack ishlamaydi'); return false; } J.on = true; J.t0 = 0; J.vx = J.vz = 0; walk.vy = Math.max(walk.vy, 3); walk.ground = false; J.seen++; }
    J.t0 += dt; J.fire = (up || hov) && J.fuel > 0; if (J.fire) { J.fuel = Math.max(0, J.fuel - dt / FULL * (hov ? .55 : 1)); if (!J.fuel) { garage.say('Yoqilgʻi tugadi'); audio.tone(420, .4, .08); } }
    const want = hov ? 0 : UP; walk.vy += J.fire ? cl((want - walk.vy) * 2.6, -20, 36) * dt : -19.6 * (1 - Math.min(1, Math.abs(Math.min(0, walk.vy)) / 96) ** 2) * dt; const g = J.fire ? 1.5 : .45, tx = (-sy * f + cy * r) * FAST, tz = (-cy * f - sy * r) * FAST, e = Math.min(1, g * dt); if (J.fire || f || r) { J.vx += (tx - J.vx) * e; J.vz += (tz - J.vz) * e; } else { J.vx *= Math.exp(-.12 * dt); J.vz *= Math.exp(-.12 * dt); }
    const go = (dx, dz) => { const nx = p.x + dx, nz = p.z + dz, py = p.y + HT(p.x, p.z) - HT(nx, nz); if (!inPoly(nx, nz, LIMIT)) { walk.edge = 2.5; return false; } if (traffic.hit(nx, nz, py) || drive.hit(nx, nz, py)) return false; const top = hitTop(nx, py, nz); if (top !== null && (top - py > 1.1 || hitTop(nx, top, nz) !== null)) return false; p.x = nx; p.z = nz; p.y = top === null ? py : top; return true; };
    const n = Math.max(1, Math.ceil(hyp(J.vx, J.vz) * dt / .4)); for (let i = 0; i < n; i++) { if (!go(J.vx * dt / n, 0)) J.vx *= -.15; if (!go(0, J.vz * dt / n)) J.vz *= -.15; }
    const dy = walk.vy * dt; walk.ground = false; if (dy < 0) { const top = hitTop(p.x, p.y + dy, p.z, -dy + .05), g0 = Math.min(0, groundAt(p.x, p.z, p.y)); if (top !== null && top <= p.y + .05) land(top); else if ((p.y += dy) <= g0) land(g0); } else if (hitTop(p.x, p.y + dy, p.z) !== null) walk.vy = 0; else p.y += dy;
    if (J.fire && Math.random() < 16 * dt) plane.puff(1, 1.6, '#cfd3d6', p.x, p.y - .9, p.z); return true;
  }
  const below = () => { const p = walk.p; return p.y - Math.max(-9, para.surf(p.x, p.z, p.y)); };
  function land(y) { const p = walk.p, v = -walk.vy; p.y = y; walk.vy = 0; walk.ground = true; J.on = J.fire = false; if (v > 9) { audio.thump(Math.min(12, v * .22)); plane.puff(Math.min(14, Math.round(v * .4)), 5, '#b9b3a8', p.x, p.y + .2, p.z); } audio.touch(Math.min(1, v * .04)); }
  walk.fly = fly;
  /* E high up: the parachute */
  C.chute = () => { if (!J.on || below() < HIGH) return false; const p = walk.p; para.from(p.x, p.y, p.z, walk.yaw + PI, J.vx, walk.vy, J.vz); J.on = J.fire = false; return true; };

  /* ---------- binoculars ---------- */
  const ZOOM = [4, 8, 16]; let zoom = 0; const lens = i => { zoom = cl(i, 0, 2); sling.lens(ZOOM[zoom]); C.eye.zoomT = ` · ${ZOOM[zoom]}×`; };
  function look(v) { if (v === C.look) return; C.look = v; walk.slow = v; B.classList.toggle('obs', v); B.classList.toggle('bino', v); audio.clack(.35); if (v) lens(0); else { night.set(0); sling.lens(1); } }
  C.zoomTo = lens;

  /* ---------- torch: the light itself is in the shader of all surfaces ---------- */
  const T = { P: new V3(), D: new V3() }, hold = new THREE.Group(); { const t = mesh(torchG, vc, hold); t.rotation.x = PI / 2; t.position.z = -.05; const h = mesh(new THREE.BoxGeometry(.2, .2, .26).translate(0, -.02, -.26), realize(new THREE.MeshStandardMaterial({ color: '#cf9a70', roughness: .8 }), 0, { key: 'hand', keepR: true, frag: 'sR = .8;' }), hold), s = mesh(new THREE.BoxGeometry(.25, .25, .6).translate(.02, -.06, .1), S('#2f3f5a', .9, 0), hold); hold.h = h; hold.s = s; const d = mesh(discY, LON, hold); d.rotation.x = PI / 2; d.position.z = -.05; hold.d = d; hold.visible = false; LAYERS.ground.g.add(hold); } const FL = [], q1 = new THREE.Quaternion(), e1 = new THREE.Euler(0, 0, 0, 'YXZ');
  function shine(dt) {
    const U = NIGHT; let P = null, D = null; const p = walk.p, first = foot() && !(party.body && party.body.g.visible); if (torch && foot()) { e1.set(walk.pitch, walk.yaw, 0); q1.setFromEuler(e1); D = T.D.set(0, 0, -1).applyQuaternion(q1); P = T.P.set(p.x + Math.cos(walk.yaw) * .5, p.y + HT(p.x, p.z) + (first ? 2.75 : 2.1), p.z - Math.sin(walk.yaw) * .5); }
    else { let m = 420; for (const q of net.peers.values()) { const n = q.s; if (!n || n.kind !== -1 || !(n.f & 16) || !q.fig || !q.fig.g.visible) continue; const d = hyp(q.x - camera.position.x, q.z - camera.position.z); if (d < m) { m = d; e1.set(n.look || 0, 2 * Math.atan2(q.q.y, q.q.w), 0); q1.setFromEuler(e1); D = T.D.set(0, 0, -1).applyQuaternion(q1); P = T.P.set(q.x, q.y + 2.1, q.z); } } }
    U.uTI.value += ((P ? 1 : 0) - U.uTI.value) * Math.min(1, 18 * dt); if (U.uTI.value < .01) U.uTI.value = 0; if (P) { U.uTP.value.copy(P); U.uTD.value.copy(D); }
    hold.visible = first && sel === 3 && !walk.swim && !quiet(); if (hold.visible) { const c = camera, b = walk.bob; hold.quaternion.copy(c.quaternion); hold.position.set(.5 + Math.sin(b * .5) * .012, -.5 + Math.sin(b) * .014, -.72).applyQuaternion(c.quaternion).add(c.position); hold.position.y += HT(p.x, p.z); hold.d.material = torch ? LON : LOFF; hold.rotateY(.05); hold.rotateX(.03); }
  }

  /* ---------- choosing ---------- */
  function use() { if (quiet()) return; if (sel === 2) look(!C.look); else if (sel === 3) { torch = !torch; audio.clack(.4); if (torch && NIGHT.uNi.value < .25) garage.say('Fonar yondi. Kechasi yaxshi koʻrinadi'); } }
  let shown = 0; function pick(i, quietly) {
    if (i === sel) i = 0; if (J.on) return garage.say('Avval qoʻning'); if (i && !ITEMS[i - 1]) return; look(false); if (sel === 3 && i === 0) torch = false; sel = i; J.t = 0; down = btn = false; net.store('bag', String(i)); shown = 4; paint(); if (!quietly) audio.clack(.3);
  }
  C.pick = i => { if (i !== sel) pick(i); }; C.use = use;
  const bar = $('bag'), ring = $('bagRing'), slots = []; for (let i = 0; i < N; i++) { const b = document.createElement('button'), it = ITEMS[i]; b.innerHTML = it ? it.s + '<u><i></i></u>' : ''; b.className = it ? '' : 'e'; b.tabIndex = -1; if (it) { b.setAttribute('aria-label', it.n); b.addEventListener('click', () => { if (!quiet()) pick(i + 1); }); } bar.append(b); slots.push(b); } slots[0].classList.add('f');
  const name = $('bagName'), fuel = slots[0].querySelector('i'), hud = $('jetHud'), jf = $('jetF'), ja = $('jetA'), js = $('jetS'), jk = $('jetK'), useB = $('bagUse');
  function paint() { slots.forEach((b, i) => b.classList.toggle('on', i === sel - 1)); const it = ITEMS[sel - 1]; name.innerHTML = it ? `<b>${it.n}</b>${coarse ? '' : it.d}` : '<b>Boʻsh qoʻl</b>'; B.classList.toggle('hasbag', !!sel); if (it) useB.textContent = it.t; }
  /* ring: six places round the middle; the mouse points, letting go of Tab takes */
  const R0 = 74, R1 = 168, ang = i => (i * 60 - 90) * PI / 180, pt = (r, a) => `${(r * Math.cos(a)).toFixed(1)} ${(r * Math.sin(a)).toFixed(1)}`; let open = false, tabT = -1, mx = 0, my = 0, hot = -1;
  { let h = '<svg viewBox="-180 -180 360 360">'; for (let i = 0; i < N; i++) { const a = ang(i) - PI / 6 + .025, b = ang(i) + PI / 6 - .025; h += `<path data-i="${i}" class="${ITEMS[i] ? '' : 'e'}" d="M${pt(R0, a + .03)}L${pt(R1, a)}A${R1} ${R1} 0 0 1 ${pt(R1, b)}L${pt(R0, b - .03)}A${R0} ${R0} 0 0 0 ${pt(R0, a + .03)}Z"/>`; } h += '</svg>'; for (let i = 0; i < N; i++) if (ITEMS[i]) h += `<span data-i="${i}" style="left:${(50 + Math.cos(ang(i)) * 33.6).toFixed(2)}%;top:${(50 + Math.sin(ang(i)) * 33.6).toFixed(2)}%">${ITEMS[i].s}<b>${ITEMS[i].n}</b></span>`; ring.firstElementChild.innerHTML = h + '<p id="bagMid"></p>'; }
  const mid = $('bagMid'), heat = i => { if (i === hot) return; hot = i; for (const e of ring.querySelectorAll('[data-i]')) { e.classList.toggle('hot', +e.dataset.i === i); e.classList.toggle('on', +e.dataset.i === sel - 1); } const it = ITEMS[i]; mid.innerHTML = it ? `<b>${it.n}</b>${i === sel - 1 ? 'qoʻldan qoʻyish' : coarse ? 'tanlash' : it.d.split(',')[0]}` : `<b>Sumka</b>${coarse ? 'buyumni bosing' : 'buyum tomon suring'}`; if (it && open) audio.clack(.12); };
  function show(v) { if (v === open) return; if (v && J.on) return garage.say('Avval qoʻning'); open = v; look(false); mx = my = 0; hot = -2; heat(-1); ring.classList.toggle('show', v); walk.keys.clear(); down = false; }
  C.ring = show; Object.defineProperty(C, 'open', { get: () => open });
  addEventListener('keydown', e => { if (e.code !== 'Tab' || !walk.on || !foot() || /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || '') || e.ctrlKey || e.altKey || e.metaKey) return; if (quiet()) return; e.preventDefault(); if (e.repeat || tabT >= 0) return; tabT = 0; });
  const release = () => { if (tabT < 0) return; const was = open; tabT = -1; if (was) { const h = hot; show(false); if (ITEMS[h]) pick(h + 1); } else if (!quiet()) { const n = ITEMS.length + 1; pick((sel + 1) % n || sel); } };
  addEventListener('keyup', e => { if (e.code === 'Tab') release(); }); addEventListener('blur', () => { tabT = -1; show(false); down = btn = false; });
  addEventListener('mousemove', e => { if (!open || coarse) return; if (walk.locked) { mx += e.movementX; my += e.movementY; const l = hyp(mx, my); if (l > 130) { mx *= 130 / l; my *= 130 / l; } } else { mx = e.clientX - innerWidth / 2; my = e.clientY - innerHeight / 2; } e.stopImmediatePropagation(); const l = hyp(mx, my); heat(l < 34 ? -1 : (Math.round((Math.atan2(my, mx) * 180 / PI + 90) / 60) + 6) % 6); }, true);
  /* the ring under a finger */
  ring.addEventListener('click', e => { const q = e.target.closest('[data-i]'); if (!coarse) return; show(false); if (q && ITEMS[+q.dataset.i]) pick(+q.dataset.i + 1); });
  /* left button. Where the browser does not hold the mouse a short click counts, a long one looks around */
  let dn = null; addEventListener('mousedown', e => { if (e.button || quiet() || open || coarse || !sel) return; if (walk.locked) { if (sel === 1) down = true; else use(); e.preventDefault(); } else if (e.target === canvas && B.classList.contains('free')) dn = [e.clientX, e.clientY, performance.now()]; });
  addEventListener('mouseup', e => { if (e.button) return; down = false; if (dn && hyp(e.clientX - dn[0], e.clientY - dn[1]) < 5 && performance.now() - dn[2] < 280 && sel > 1) use(); dn = null; });
  addEventListener('wheel', e => { if (quiet() || open || coarse) return; if (C.look) return lens(zoom + (e.deltaY < 0 ? 1 : -1)); if (!walk.locked || e.ctrlKey || performance.now() - wheelT < 140) return; wheelT = performance.now(); const n = ITEMS.length + 1, i = (sel + (e.deltaY > 0 ? 1 : n - 1)) % n; i ? pick(i) : pick(sel); }, { passive: true }); let wheelT = 0;
  addEventListener('keydown', e => { if (C.look && e.code.startsWith('Shift') && !e.repeat && !quiet()) night.next(); });
  useB.addEventListener('pointerdown', e => { e.preventDefault(); if (sel === 1) btn = true; else use(); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) useB.addEventListener(n, () => btn = false); $('slNv').addEventListener('click', () => { if (C.look) night.next(); }); $('bagZoom').addEventListener('click', () => { if (C.look) lens((zoom + 1) % 3); });

  /* ---------- every frame, after the figures have taken their pose ---------- */
  let hudT = 0, was = false; paint();
  C.tick = dt => {
    dt = Math.min(dt, .1); const on = foot(); walk.jet = J.on; if (tabT >= 0) { tabT += dt; if (tabT > .17 && !open && !quiet()) show(true); if (quiet()) { tabT = -1; show(false); } } if (!on || quiet()) { if (C.look) look(false); if (open) show(false); down = btn = false; } if (!on) { J.on = J.fire = false; J.t = 0; }
    if (!J.on) J.fuel = Math.min(1, J.fuel + (walk.ground || !on ? dt / 6 : 0)); J.k += ((J.fire ? 1 : 0) - J.k) * Math.min(1, 9 * dt); audio.jetpack(J.k); const f = party.body; if (f && f.g.visible) C.wear(f, flag(), dt); if (C.look) { const p = walk.p; C.eye.x = p.x; C.eye.y = p.y; C.eye.z = p.z; } shine(dt);
    const ag = J.on ? below() : 0, ch = J.on && ag > HIGH; if (ch !== was) { was = ch; B.classList.toggle('chute', ch); if (ch && coarse) $('rideBtn').textContent = 'Parashut'; }
    shown = Math.max(0, shown - dt); name.classList.toggle('show', shown > 0 && !J.on && on); if ((hudT -= dt) > 0) return; hudT = .08; const pc = Math.round(J.fuel * 100); fuel.style.width = pc + '%'; bar.classList.toggle('low', J.fuel < .22); hud.classList.toggle('show', J.on); if (J.on) { jf.style.width = pc + '%'; ja.textContent = Math.max(0, Math.round(ag / 2)); js.textContent = Math.round(hyp(J.vx, J.vz) * 1.8); const s = coarse ? '' : ch ? KB('E') + 'parashut' : J.seen < 4 ? KB('Probel') + 'koʻtarilish ' + KB('Shift') + 'muallaq' : ''; if (jk.innerHTML !== s) jk.innerHTML = s; hud.classList.toggle('low', J.fuel < .22); }
  };
  Object.defineProperties(C, { sel: { get: () => sel }, torch: { get: () => torch }, zoom: { get: () => ZOOM[zoom] } }); return C;
})();
