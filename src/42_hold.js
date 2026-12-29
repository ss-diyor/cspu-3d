/* ============================== holds: aircraft that carry vehicles. Open the ramp, drive in, step out, walk to the cockpit, fly away with the load ==============================
   Every carrier has o.hold (measures in units, from its own middle: f along, a to the left, height above its wheels) and o.gate(k) that shows the doors.
   On the ground the hold is a floor of the world like a bridge; vehicles in it are ordinary ones. While the machine flies they are fixed to it */
HOLD = (() => {
  const PI = Math.PI, $ = i => document.getElementById(i), B = document.body, V3 = THREE.Vector3, cl = THREE.MathUtils.clamp, LIST = [giant], H = {}, A = new V3(), Q = new THREE.Quaternion(), E = new THREE.Euler(0, 0, 0, 'YXZ'), nh = a => Math.atan2(Math.sin(a), Math.cos(a));
  const TON = new Map([[drive.all[0], 1.5], [drive.all[1], .1], [fleet.fire, 15], [fleet.amb, 3.5], [fleet.pat, 1.8], [fleet.arm, 9], [tank, 38]]), tall = v => v.high || (v.moto ? 2.4 : v === fleet.fire ? 6.8 : v === fleet.amb ? 5.4 : v === fleet.arm ? 5.8 : 3.4), fits = (o, v) => TON.has(v) && v.w <= o.hold.wide && tall(v) <= o.hold.high;
  for (const o of LIST) Object.assign(o.hold, { k: 0, want: 0, load: null, t: 0 });
  /* a place in the frame of the machine, and the height there of something Y above its wheels */
  const loc = (o, x, z) => { const dx = x - o.x, dz = z - o.z, s = Math.sin(o.h), c = Math.cos(o.h); return [dx * c - dz * s, dx * s + dz * c]; }, wy = (o, a, f, Y) => A.set(a, Y, f).applyQuaternion(o.g.quaternion).y + o.g.position.y;
  const near = (o, x, z, r = 60) => o.made && !o.hid && Math.abs(x - o.x) < r && Math.abs(z - o.z) < r, still = o => !o.flying && !(o.ghost > 0) && drive.v !== o && !(o.dz > 0);
  /* height of floor or ramp over the wheels at this point, or null */
  const floor = (o, a, f) => { const h = o.hold; return Math.abs(a) < h.hw + .3 && f >= h.f0 && f <= h.f1 ? h.y : h.k > .97 && Math.abs(a) < h.rw + .1 && f < h.f0 && f > h.f0 - h.rl - .4 ? Math.max(.03, h.y * (1 - (h.f0 - f) / h.rl)) : null; };
  H.deck = (x, z, y) => { if (y > 1e8) return null; for (const o of LIST) { if (!near(o, x, z) || !still(o)) continue; const [a, f] = loc(o, x, z), Y = floor(o, a, f); if (Y !== null) return wy(o, a, f, Y) - HT(x, z); } return null; };
  H.on = (o, x, z, y) => { if (!still(o)) return false; const [a, f] = loc(o, x, z), Y = floor(o, a, f); return Y !== null && Math.abs(wy(o, a, f, Y) - HT(x, z) - y) < 1.6; };
  /* a vehicle comes onto the ramp from its end and along it, not over the side */
  H.bars = (v, x, z, h, X, Z, y) => { for (const o of LIST) { if (!near(o, X, Z) || !still(o)) continue; const [a, f] = loc(o, X, Z), Y = floor(o, a, f); if (Y === null || Y < .35 || y < .2 && Y > 2.4 || wy(o, a, f, Y) - HT(X, Z) - y > 1) continue; const [ac, fc] = loc(o, x, z), q = o.hold, room = Math.max(.35, (fc < q.f0 ? q.rw : q.hw) + .45 - v.w / 2); return !fits(o, v) || Math.abs(ac) > room || Math.abs(Math.sin(h - o.h)) > (fc < q.f0 ? .34 : .5) && !(v.moto || v.track && fc > q.f0 + v.len / 2); } return false; };
  /* walls, ceiling, bulkhead, closed doors */
  H.hit = (x, fy, z, h) => {
    for (const o of LIST) { if (!near(o, x, z) || !still(o)) continue; const [a, f] = loc(o, x, z), q = o.hold, e = Math.abs(a), g = HT(x, z), lo = fy + g - wy(o, a, f, 0), hi = lo + h; if (lo >= q.top || hi < 2.6 || e > q.out + PR || f > o.len / 2 || f < q.tail) continue; const roof = () => wy(o, a, f, q.top) - g;
      if (f > q.f1 - PR) { if (e < q.out) return roof(); } else if (f > q.f0) { if (e > q.hw - PR || hi > q.roof) return roof(); } else if (q.k < .97) { if (f > q.f0 - 1.4 - PR || hi > 4 + (q.f0 - f) * .28) return roof(); } else if (hi > q.door && e < q.hw + 1) return roof(); } return null;
  };
  /* what stands in the way of somebody on the ground: the hull, but not the air under the tail */
  for (const o of LIST) o.solid = (x, z, m) => { const [a, f] = loc(o, x, z); return Math.abs(a) < o.w / 2 + m && f < o.len / 2 + m && f > (o.hold.k > .5 ? o.hold.f0 : o.hold.f0 - 8) - m; };

  /* ---------- the ramp ---------- */
  const inside = (o, v) => { if (!near(o, v.x, v.z)) return null; const [a, f] = loc(o, v.x, v.z), q = o.hold; if (Math.abs(a) > q.hw || f < q.f0 - q.rl - v.len / 2 || f > q.f1) return null; const Y = v.y + HT(v.x, v.z) - wy(o, a, f, 0); return Y > -.6 && Y < q.y + 2 ? [a, f, Y] : null; };
  const cars = o => { const l = []; for (const v of drive.all) { if (v === o || v.air || v.boat || drive.away(v) || v.dz > .1) continue; const p = inside(o, v); if (p) l.push([v, ...p]); } return l; }, onRamp = o => cars(o).find(([v, , f]) => f - v.len / 2 < o.hold.f0 - .4) || !drive.on && near(o, walk.p.x, walk.p.z) && (([a, f]) => Math.abs(a) < o.hold.rw + .6 && f < o.hold.f0 + .6 && f > o.hold.f0 - o.hold.rl && Math.abs(walk.p.y + HT(walk.p.x, walk.p.z) - wy(o, a, f, 0)) < 4)(loc(o, walk.p.x, walk.p.z));
  function ramp(o, v) { const q = o.hold; v = v ?? !q.want; if (v === q.want) return; if (v && o.flying) return garage.say('Rampa faqat yerda ochiladi'); if (!v) { const b = onRamp(o); if (b) return garage.say(b === true ? 'Rampadan tushing' : 'Rampada transport turibdi: ichkariga kiriting yoki tushiring'); } q.want = v ? 1 : 0; audio.hiss(); audio.gate('clang', 7, o.x, o.z); garage.say(v ? 'Rampa ochilyapti' : 'Rampa yopilyapti'); return true; } H.ramp = ramp;
  const tons = o => (o.hold.load || cars(o).map(([v]) => ({ v }))).reduce((s, l) => s + (TON.get(l.v) || 0), 0), T1 = t => String(Math.round(t * 10) / 10).replace('.', ',');

  /* ---------- the load is fixed for the flight ---------- */
  const busy = o => drive.v === o || drive.v === H.o && H.at === o || o.flying || o.ghost > 0;
  function fix(o) { const l = []; for (const [v, a, f] of cars(o)) if (f - v.len / 2 > o.hold.f0 - 1.2 && v !== drive.v) { l.push({ v, a, f, h: nh(v.h - o.h), x: v.x, z: v.z }); v.ghost = 1; v.held = true; v.v = v.st = 0; if (v.om) v.om = 0; } o.hold.load = l; if (l.length) drive.park(); mass(o); carry(o); }
  function free(o) { const l = o.hold.load || []; o.hold.load = null; for (const { v } of l) { v.ghost = 0; v.held = false; if (v.s) v.s.visible = true; v.px = v.pz = undefined; const Y = H.deck(v.x, v.z, v.y); if (Y !== null) v.y = Y; drive.pose(v); } mass(o); if (l.length) drive.park(); }
  function mass(o) { const t = o.hold.load ? tons(o) : 0; if (o.heavy) o.heavy(t); o.hold.tons = t; }
  function carry(o) {
    const l = o.hold.load; if (!l || !l.length) return; for (let i = l.length - 1; i >= 0; i--) { const c = l[i], v = c.v; if (v.x !== c.x || v.z !== c.z || v === drive.v || v.dz > .1 || v.hid) { v.held = false; if (v.s) v.s.visible = true; if (v !== drive.v) v.ghost = 0; l.splice(i, 1); drive.park(); mass(o); continue; }         // somebody called it away
      A.set(c.a, o.hold.y, c.f).applyQuaternion(o.g.quaternion).add(o.g.position); c.x = v.x = A.x; c.z = v.z = A.z; v.y = A.y - HT(A.x, A.z); v.h = nh(o.h + c.h); v.g.position.copy(A); v.g.quaternion.copy(o.g.quaternion).multiply(Q.setFromAxisAngle(UP, c.h)); v.g.visible = o.g.visible; }
  }
  const UP = new V3(0, 1, 0);
  for (const o of LIST) { const pose = o.pose, reset = o.reset; o.pose = () => { pose(); carry(o); }; o.reset = () => { if (o.made && !o.hold.load && !busy(o) && cars(o).length) fix(o); o.hold.want = 0; reset(); }; }
  giant.heavy = t => { const k = Math.min(1, t / 40), M = giant.M, M0 = giant.M0 || (giant.M0 = { climb: M.climb, acc: M.acc, vmax: M.vmax, sink: M.sink }); M.climb = M0.climb * (1 - .45 * k); M.acc = M0.acc * (1 - .38 * k); M.vmax = M0.vmax * (1 - .18 * k); M.sink = M0.sink * (1 - .2 * k); };

  /* ---------- at the controls ---------- */
  for (const o of LIST) {
    o.wait = () => { if (o.hold.tons > o.hold.max) return true; if (o.hold.want) ramp(o, false); return o.hold.k > .01; };
    o.tell = (k1, KB) => { const q = o.hold, n = (q.load || []).length; if (!o.flying) { if (q.tons > q.max) return `Yuk ogʻir: ${T1(q.tons)} t. Koʻpi bilan ${q.max} t koʻtaradi`; if (q.k > .01 && q.k < .99) return q.want ? 'Rampa ochilyapti' : 'Rampa yopilyapti, keyin uchasiz'; if (o.rpm > .82 || q.k > .5) return (n ? `Yuk: ${n} ta, ${T1(q.tons)} t · ` : '') + k1(KB('W') + 'koʻtarilish ' + KB('F') + (q.want ? 'rampani yopish ' : 'rampani ochish ') + KB('Q') + 'yuk boʻlimi ' + KB('E') + 'tushish', 'Yuqori: koʻtarilish'); return ''; } return o.air0 > 26 && o.air0 < 34 ? k1((n ? `Yuk: ${n} ta, ${T1(q.tons)} t · ` : '') + KB('Q') + 'yuk boʻlimiga oʻtish ' + KB('E') + 'parashut', '') : ''; };
  }
  const press = c => { if (!walk.on || bigMap.on || missions.open) return; const o = drive.on && LIST.includes(drive.v) ? drive.v : null; if (c === 'KeyF' && o && !o.dead) { if (ramp(o)) return; } if (c === 'KeyQ') { if (o && !o.dead) goIn(o); else if (drive.on && drive.v === H.o) back(); else if (!missions.on && !metro.on) { const v = drive.on ? drive.v : null, p = v || walk.p, c = !(v && (v.air || v.boat || v.pax)) && LIST.find(o => near(o, p.x, p.z) && still(o) && (([a, f]) => { const Y = p.y + HT(p.x, p.z) - wy(o, a, f, 0); return Math.abs(a) < o.hold.hw && f > o.hold.f0 && f < o.hold.f1 && Y > o.hold.y - 1 && Y < o.hold.roof; })(loc(o, p.x, p.z))); if (c) { if (v) { if (Math.abs(v.v) > 3) return garage.say('Avval toʻxtang'); drive.leaveNow([v.x, v.y + .1, v.z]); } drive.enter(c); } } } };
  addEventListener('keydown', e => { if (!e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey && !/INPUT|TEXTAREA/.test(e.target.tagName || '')) press(e.code); }); $('hdRamp').addEventListener('click', () => press('KeyF')); $('hdIn').addEventListener('click', () => press('KeyQ'));
  /* on foot: the box by the ramp, the way to the cockpit, and from outside anywhere round the tail */
  H.door = () => {
    if (drive.on || metro.on) return null; const p = walk.p; for (const o of LIST) { if (!near(o, p.x, p.z) || !still(o)) continue; const [a, f] = loc(o, p.x, p.z), q = o.hold, Y = p.y + HT(p.x, p.z) - wy(o, a, f, 0), R = { o, k: 'ramp', b: 'Rampa', s: q.want ? 'Rampani yopish' : 'Rampani ochish' };
      if (Y > q.y - 1 && Y < q.roof && Math.abs(a) < q.hw && f > q.f0 - .5) { if (f > q.f1 - 5.5) return { o, k: 'pit', b: 'Kabina', s: 'Kabinaga chiqish' }; if (Math.hypot(a - q.box[0], f - q.box[1]) < 4.2) return R; if (q.k < .5 && f < q.f0 + 5) return R; }
      else if (Y < 3 && f < q.f0 + 2 && f > q.tail - 12 && Math.abs(a) < 13) { if (q.k < .5 || Math.abs(a) > q.rw + .8 && Math.abs(a) < 9 && f > q.f0 - q.rl) return R; } } return null;
  };
  H.use = q => { if (q.k === 'pit') drive.enter(q.o); else ramp(q.o); };
  /* a driver behind the tail sounds the horn and the ramp opens */
  addEventListener('keydown', e => { if (e.code === 'KeyH' && !e.repeat) honk(); }); $('rideHorn').addEventListener('click', () => honk());
  const behind = v => { for (const o of LIST) { if (!near(o, v.x, v.z, 110) || !still(o)) continue; const [a, f] = loc(o, v.x, v.z); if (f < o.hold.f0 && f > o.hold.f0 - 75 && Math.abs(a) < 20 && Math.abs(v.y - o.y) < 5) return o; } return null; }, honk = () => { const v = drive.on && drive.v; if (!v || v.air || v.boat || v.pax || bigMap.on) return; const o = behind(v); if (o && !o.hold.want) fits(o, v) ? ramp(o, true) : garage.say('Bu transport yuk boʻlimiga sigʻmaydi'); };

  /* ---------- in the hold while it hangs in the air ---------- */
  const Pm = { a: 0, y: 0, f: 0, yl: 0, vy: 0, ground: true, bob: 0 }, P = H.o = { name: 'yuk boʻlimi', pax: true, len: 8, w: 4, x: 0, y: 0, z: 0, h: 0, v: 0, ty: 0, lamp: {}, tail: {}, call: '', dead: 0 }; H.at = null; let view = 0, lc = 0, cam0 = 0, orb = 0;
  const top = (a, y, f, h = PH) => { const q = H.at.hold, y0 = y + .02, y1 = y + h; let t = null; const put = v => { if (v > y0) t = t === null ? v : Math.max(t, v); }; if (Math.abs(a) > q.hw - PR || f > q.f1 - PR || f < q.f0 + PR || y1 > q.roof) return q.top; if (q.y > y0) put(q.y); for (const c of q.load || []) { const da = a - c.a, df = f - c.f, s = Math.sin(c.h), k = Math.cos(c.h), T = q.y + tall(c.v); if (Math.abs(da * k - df * s) < c.v.w / 2 + PR * .7 && Math.abs(da * s + df * k) < c.v.len / 2 + PR * .7 && T > y0) put(T); } return t; };
  function goIn(o) {
    const q = o.hold; let f = q.f1 - 3.4, a = 0; if (!o.flying) { const s = Math.sin(o.h), c = Math.cos(o.h), X = o.x + s * f, Z = o.z + c * f, Y = wy(o, 0, f, q.y); drive.leaveNow([X, Y - HT(X, Z) + .1, Z]); walk.yaw = o.h; return; }
    if (o.y - o.fy < 6) return garage.say('Avval balandroq koʻtariling'); if (o.V.length() > 60) return garage.say('Avval sekinlashing: Probel'); const D = drive, keep = { rpm: o.rpm, th: o.th, ph: o.ph }, V = o.V.clone(); D.on = false; o.exit(); Object.assign(o, keep); o.V.copy(V); o.held = true; H.at = o; cam0 = D.cam; D.cam = lc = 0; view = 0; Object.assign(Pm, { a, y: q.y + .1, f, yl: 0, vy: 0, ground: false }); D.enter(P); garage.say('Vertolyot havoda oʻzi turib turadi');
  }
  function back() { const o = H.at, D = drive; if (!o) return; const V = o.V.clone(), keep = { rpm: o.rpm, flying: o.flying }; D.on = false; P.exit(); D.cam = cam0; D.enter(o); Object.assign(o, keep); o.V.copy(V); o.air0 = 1; }
  P.enter = () => { B.classList.add('pax', 'train', 'inhold'); $('hdIn').textContent = 'Kabina'; }; P.exit = () => { B.classList.remove('pax', 'train', 'inhold'); $('hdIn').textContent = 'Yuk boʻlimi'; if (H.at) { H.at.held = false; audio.rotor(0, 0, 0); } H.at = null; if (camera.near !== .2) { camera.near = .2; camera.updateProjectionMatrix(); } };
  P.off = () => { if (Pm.f > H.at.hold.f1 - 9) back(); else garage.say('Kabina oldinda. Q bosilsa, darhol qaytasiz'); }; P.spot = () => null; P.warp = () => garage.say('Avval kabinaga qayting');
  P.tick = dt => {
    dt = Math.min(dt, .05); const o = H.at, D = drive, k = walk.keys; if (!o) return; o.hover(dt); if (o.dead || !o.flying) return back(); if (D.cam !== lc) { D.cam = lc; view = 1 - view; D.fresh = true; orb = 0; }
    const dl = D.fresh ? 0 : nh(walk.yaw - D.yaw); let f = 0, r = 0; if (k.has('KeyW') || k.has('ArrowUp')) f++; if (k.has('KeyS') || k.has('ArrowDown')) f--; if (k.has('KeyD') || k.has('ArrowRight')) r++; if (k.has('KeyA') || k.has('ArrowLeft')) r--; f -= walk.joy.y; r += walk.joy.x; const n = Math.hypot(f, r); if (n > 1) { f /= n; r /= n; }
    if (view) orb += dl; else { Pm.yl += dl; const sp = k.has('ShiftLeft') || k.has('ShiftRight') || n > .95 && Math.hypot(walk.joy.x, walk.joy.y) > .92 ? 15 : 8, s = Math.sin(Pm.yl), c = Math.cos(Pm.yl), dx = (-s * f + c * r) * sp * dt, dz = (-c * f - s * r) * sp * dt, m = Math.max(1, Math.ceil(Math.hypot(dx, dz) / .3)), mv = (a, b) => { const x = Pm.a + a, z = Pm.f + b, t = top(x, Pm.y, z); if (t === null) { Pm.a = x; Pm.f = z; } else if (t - Pm.y <= STEP && top(x, t, z) === null) { Pm.a = x; Pm.f = z; Pm.y = t; } }; for (let i = 0; i < m; i++) { mv(dx / m, 0); mv(0, dz / m); }
      if ((k.has('Space') || walk.jumpReq) && Pm.ground) { Pm.vy = 11; Pm.ground = false; } Pm.vy -= 38 * dt; const dy = Pm.vy * dt; if (dy < 0) { const t = top(Pm.a, Pm.y + dy, Pm.f, -dy + .05); if (t !== null && t <= Pm.y + .05) { Pm.y = t; Pm.vy = 0; Pm.ground = true; } else Pm.y += dy; } else if (top(Pm.a, Pm.y + dy, Pm.f) !== null) Pm.vy = 0; else Pm.y += dy; Pm.y = Math.max(o.hold.y, Pm.y); Pm.bob = n > .05 && Pm.ground ? Pm.bob + dt * sp * 1.3 : Pm.bob * .9; } walk.jumpReq = false;
    const pit = walk.pitch, H0 = HT(o.x, o.z); let yaw; if (!view) { camera.position.set(Pm.a, Pm.y + EYE + Math.sin(Pm.bob) * .07, Pm.f).applyQuaternion(o.g.quaternion).add(o.g.position); camera.position.y -= H0; camera.quaternion.copy(o.g.quaternion).multiply(Q.setFromEuler(E.set(pit, Pm.yl, 0))); yaw = o.h + Pm.yl; if (camera.near !== .2) { camera.near = .2; camera.updateProjectionMatrix(); } }
    else { yaw = o.h + PI + orb; const p = cl(.25 - pit, -.3, 1.3), L = 105; camera.position.set(o.x + Math.sin(yaw) * Math.cos(p) * L, Math.max(o.y + 14 + Math.sin(p) * L, 2), o.z + Math.cos(yaw) * Math.cos(p) * L); camera.rotation.set(-p * .84, yaw, 0, 'YXZ'); }
    A.set(Pm.a, Pm.y, Pm.f).applyQuaternion(o.g.quaternion).add(o.g.position); P.x = A.x; P.z = A.z; P.y = view ? o.y : A.y - HT(A.x, A.z); P.h = o.h; P.v = 0; walk.p.set(o.x, o.y, o.z); walk.ok = [o.x, o.z]; walk.ground = true; walk.vy = 0; walk.bob = 0; D.fresh = false; D.yaw = walk.yaw = yaw; D.look = 0;
    D.say(coarse ? '' : `<kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> yurish <kbd>${Pm.f > o.hold.f1 - 9 ? 'E' : 'Q'}</kbd> kabinaga qaytish <kbd>C</kbd> tashqaridan`); if ((walk.t += dt) > .25) { walk.t = 0; $('wkWhere').textContent = `Yuk boʻlimi · ${Math.max(0, Math.round((o.y - o.fy) / 2))} m`; mood('walk'); $('rideBtn').textContent = 'Kabina'; } drawMap(); navTick();
  };

  /* ---------- every frame ---------- */
  let hintT = 0;
  H.tick = dt => {
    const c = camera.position, on = drive.on && drive.v; B.classList.toggle('canhold', !!on && LIST.includes(on) && !on.dead); for (const o of LIST) {
      if (!o.made) continue; const q = o.hold, k0 = q.k; if (q.k !== q.want) { q.k = cl(q.k + Math.sign(q.want - q.k) * dt / 4.2, 0, 1); if (q.want ? q.k > 1 - 1e-3 : q.k < 1e-3) { q.k = q.want; audio.thump(q.want ? 16 : 11); if (q.want) plane.puff(10, 5, '#b9b3a8', o.x - Math.sin(o.h) * (q.rl - q.f0), o.y + .3, o.z - Math.cos(o.h) * (q.rl - q.f0)); } } if (q.k !== k0 || q.shown !== q.k) { q.shown = q.k; o.gate(q.k); }
      const d = Math.hypot(o.x - c.x, o.z - c.z), [a, f] = d < 90 ? loc(o, c.x, c.z) : [99, 0], mine = drive.v === P && H.at === o || Math.abs(a) < q.hw + 1 && f > q.f0 - 3 && f < q.f1 + 1; q.light(q.k, SKYU.uD.value, d < 520 && (q.k > .01 || mine));
      const b = busy(o); if (b && !q.load) fix(o); else if (!b && q.load && !(o.dz > 0)) free(o);
    }
    if ((hintT -= dt) < 0) { hintT = .4; const v = on; if (v && !v.air && !v.boat && !v.pax && !missions.on) { const o = behind(v) || LIST.find(o => near(o, v.x, v.z) && still(o) && inside(o, v)); if (!o) H.said = ''; else { const p = inside(o, v), s = p && p[1] - v.len / 2 > o.hold.f0 - .4 ? 'in' : !o.hold.want ? 'horn' : 'open'; if (s !== H.said && Math.abs(v.v) < 25) { H.said = s; if (s === 'horn') garage.say(fits(o, v) ? coarse ? 'Signal bering: rampa ochiladi' : 'H bosib signal bering: rampa ochiladi' : 'Bu transport yuk boʻlimiga sigʻmaydi'); else if (s === 'in') garage.say(coarse ? 'Ichkaridasiz. Toʻxtab, Tushish tugmasini bosing' : 'Ichkaridasiz. Toʻxtab, Q bilan kabinaga oʻting yoki E bilan tushing'); } } } }
  };

  /* ---------- friends: one number says how far the ramp is and what is on board ---------- */
  const KIND = [...TON.keys()]; H.flag = o => (o.hold.want ? 1 : 0) + (o.hold.load || []).reduce((s, l) => s + (2 << KIND.indexOf(l.v)), 0);
  const M1 = new THREE.Matrix4(), M2 = new THREE.Matrix4(), S1 = new V3();
  H.friend = (p, t, s, dt) => {
    let h = t.hold; if (!h) { const N = {}; for (const n of ['l', 'r', 'ramp', 'in']) t.g.traverse(q => { if (q.name === 'hold_' + n) N[n] = q; }); h = t.hold = { N, k: 0, at: new Map() }; } const fl = Math.round(s.f || 0), want = fl & 1; if (h.k !== want || !h.set) { h.set = true; h.k = cl(h.k + Math.sign(want - h.k) * dt / 4.2, 0, 1); if (Math.abs(h.k - want) < .02) h.k = want; t.o.gate(h.k, h.N); if (h.N.in) h.N.in.visible = h.k > .01; }
    KIND.forEach((v, i) => { const c = p.tw.get(net.VEH.indexOf(v)); if (!c) return; if (!(fl & 2 << i)) { if (h.at.delete(v)) c.idle = 0; return; } let L = h.at.get(v); t.g.updateMatrixWorld(); if (!L) { c.g.updateMatrixWorld(); L = M1.copy(t.g.matrixWorld).invert().multiply(c.g.matrixWorld).clone(); const e = L.elements; if (Math.abs(e[12]) > t.o.hold.hw || e[14] < t.o.hold.f0 || e[14] > t.o.hold.f1 || Math.abs(e[13] - t.o.hold.y) > 3) L.makeTranslation(0, t.o.hold.y, 0); h.at.set(v, L); } M2.multiplyMatrices(t.g.matrixWorld, L).decompose(c.g.position, c.g.quaternion, S1); c.idle = 0; c.g.visible = t.g.visible; });
  };
  { const h0 = drive.home; drive.home = () => { if (drive.on && drive.v === P) { const o = H.at; back(); drive.leaveNow(); o.reset(); } for (const o of LIST) { for (const { v } of o.hold.load || []) { v.ghost = 0; v.held = false; if (v.s) v.s.visible = true; } o.hold.load = null; o.hold.want = 0; } h0(); }; }
  H.list = LIST; H.cars = cars; H.loc = loc; H.Pm = Pm; H.goIn = goIn; H.back = back; H.tons = tons; return H;
})();
