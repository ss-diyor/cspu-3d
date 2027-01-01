/* ============================== together: my own figure, riding along with a friend, races, waving ============================== */
const party = (() => {
  const $ = i => document.getElementById(i), PI = Math.PI, cl = THREE.MathUtils.clamp, [car, moto] = drive.all, P = {}, HORN = 3, WAVE = 4;

  /* ---------- my own figure ---------- */
  let me = null, meI = -1, tp = net.store('tp') === '1', px = 0, pz = 0, vel = 0, dir, airT = 0, R = 0, own = null; const RIDERS = [moto, robot, heli, sani, ...boats.list], bare = new THREE.BufferGeometry();
  function dress() {
    if (meI === net.fig) return me; meI = net.fig; if (me) me.g.removeFromParent(); me = figures.make(meI); me.g.visible = false; LAYERS.ground.g.add(me.g);
    for (const o of RIDERS) { const s = net.sitAt(o); if (o.man) o.man.g.removeFromParent(); o.rider.geometry = bare; o.man = figures.make(meI); o.man.g.position.set(...s); o.rider.add(o.man.g); figures.pose(o.man, 'sit', 0, 1); }
    if (para.man) para.man.g.removeFromParent(); para.man = figures.make(meI); para.man.g.visible = false; para.g.add(para.man.g); if (own) { own.g.removeFromParent(); own = null; } return me;
  }
  const soft = para.g.children.slice(0, 2), V = new THREE.Vector3(), Q = new THREE.Vector3(), E = new THREE.Euler(0, 0, 0, 'YXZ'), qv = new THREE.Quaternion(), qb = new THREE.Quaternion();
  const car0 = (x, z, y) => { const c = traffic.at(x, z, y); return c ? y < (traffic.TYPES[c.ty].high || [3.1, 3.8, 5.8][c.ty] || 4) + .7 : drive.parked.some(o => y < o.y + (o.high || 3.4) + .5 && drive.inBox(o, x, z, .4)); };
  /* the camera moves back from the head until something is in the way */
  function behind(dt) {
    const p = walk.p, y = walk.yaw, a = cl(walk.pitch, -1.25, 1.1), h = HT(p.x, p.z), top = p.y + (walk.dive ? 1.9 : walk.swim ? 4.9 : 4.1), L = 8.6; Q.set(Math.sin(y) * Math.cos(a), -Math.sin(a), Math.cos(y) * Math.cos(a)); let r = L;
    for (let q = .5; q < L; q += .35) { const X = p.x + Q.x * q, Z = p.z + Q.z * q, Y = top + Q.y * q + h - HT(X, Z); if (SEA.room) { if (!SEA.room.at(X, Y + .3, Z) || !SEA.room.at(X, Y - .6, Z)) { r = Math.max(.4, q - .55); break; } continue; } if (walk.dive) { if (Y > -.4 || Y < .5 - bag.dive.at(X, Z) || SEA.solid(X, Y, Z, .2)) { r = Math.max(.4, q - .55); break; } continue; } if (Y < .4 + Math.min(0, groundAt(X, Z, Y)) || hitTop(X, Y - .35, Z, .7) !== null || Y < 7 && car0(X, Z, Y)) { r = Math.max(.4, q - .55); break; } }
    R = r < R ? r : R + (r - R) * Math.min(1, 6 * dt); camera.position.set(p.x + Q.x * R, top + Q.y * R, p.z + Q.z * R); camera.rotation.set(a, y, 0, 'YXZ');
  }
  /* my own body when I look down: chest, legs and boots without the head; the arms only while the hands are empty */
  let low = null; function below(show, dt) {
    const p = walk.p, on = !show && walk.on && !drive.on && !metro.on && !bag.look && !walk.swim && !bag.dive.on && !bag.drone.on && !document.body.classList.contains('garage'); if (!on) { if (low) low.g.visible = false; return; }
    if (!low || low.i !== net.fig) { if (low) low.g.removeFromParent(); low = figures.make(net.fig); low.B.head.visible = false; LAYERS.ground.g.add(low.g); } const y = walk.yaw + PI, jet = bag.jet.on, dn = cl(-walk.pitch, 0, 1.5), dk = Math.min(1, dn / 1.1), back = .26 + .08 * dk; low.dk = walk.duck || 0; figures.stand(low, p.x, p.y + HT(p.x, p.z), p.z, y, vel, dir, jet ? 3 : airT > .12, 0, dt); low.g.position.x -= Math.sin(y) * back; low.g.position.z -= Math.cos(y) * back; low.g.visible = walk.pitch < -.32; low.arms.visible = !bag.sel; if (jet) low.root.rotation.x = Math.min(.12, low.root.rotation.x); /* the chest leans back a little, otherwise it would hide the legs */ low.root.rotation.x -= .17 * dk; low.B.torso.rotation.x -= .22 * dk; low.B.arml.rotation.x += .1 * dk; low.B.armr.rotation.x += .1 * dk;
  }
  /* after my own step, before the picture */
  P.frame = dt => {
    dress(); const p = walk.p, d = Math.hypot(p.x - px, p.z - pz) / Math.max(dt, .001); if (d > .3) dir = Math.atan2(p.x - px, p.z - pz); px = p.x; pz = p.z; vel += ((d > 200 ? 0 : d) - vel) * Math.min(1, 12 * dt); airT = walk.ground ? 0 : airT + dt;
    const show = tp && !drive.on && !metro.on && !bag.look; if (show) { behind(dt); me.g.visible = R > 1.5; if (me.g.visible) (me.dk = walk.duck || 0, figures).stand(me, p.x, p.y + HT(p.x, p.z), p.z, walk.yaw + PI, vel, dir, bag.dive.on ? 4 : walk.swim ? 2 : bag.jet.on ? 3 : airT > .12, walk.pitch, dt); } else { me.g.visible = false; R = 0; } below(show, dt);
    const o = drive.on ? drive.v : null; if (o && o.man && o !== para && o.rider.visible) figures.pose(o.man, 'sit', 0, dt);
    if (o === para) { for (const q of soft) q.visible = false; para.man.g.visible = !drive.cam; if (!drive.cam) figures.pose(para.man, para.open ? 'hang' : 'fall', 0, dt); } else if (para.man) para.man.g.visible = false;
  };
  Object.defineProperty(P, 'body', { get: () => me }); P.away = () => { if (me) me.g.visible = false; if (low) low.g.visible = false; }; P.low = () => low;
  P.view = v => { tp = v ?? !tp; net.store('tp', tp ? '1' : '0'); R = 0; if (!tp && me) me.g.visible = false; };
  const free0 = e => walk.on && !bigMap.on && !missions.open && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey;
  addEventListener('keydown', e => {
    if (!free0(e)) return; if (e.code === 'KeyC' && !drive.on && !metro.on) P.view(); if (e.code === 'KeyX' && !(drive.on && (drive.v === heli || drive.v === bag.drone || drive.v === avia.def.o))) wave(); if (e.code === 'KeyH' && drive.on && drive.v !== G && !drive.v.pax) honk();
  });
  $('rideCam').addEventListener('click', () => { if (!drive.on && !metro.on) P.view(); }); $('rideHorn').addEventListener('click', () => { if (drive.on && drive.v !== G) honk(); });

  /* ---------- greeting ---------- */
  let hornT = -1e9, waveT = -1e9;
  function honk() { if (!net.on || net.ms() - hornT < 350) return; hornT = net.ms(); net.extra(HORN); }
  function wave() {
    if (net.ms() - waveT < 1500) return; waveT = net.ms(); dress(); for (const f of [me, own, ...RIDERS.map(o => o.man), para.man]) if (f) f.wave = 2.4; if (net.on) { net.extra(WAVE); if (!tp || metro.on) garage.say('Qoʻl siltadingiz'); } else if (!tp) garage.say('Qoʻl siltadingiz. Oʻzingizni koʻrish uchun C ni bosing');
  }
  const manOf = p => [p.fig, p.figM, p.sit, ...[...p.tw.values()].map(t => t.man)];

  /* ---------- riding along ---------- */
  /* places beside the driver, in the frame of the driver's seat or of the vehicle: x, height over the driver's seat, z, turn */
  const DECK = [[[.8, 0, -1.25], [0, 0, -3.65]], [[1.05, 0, -.4], [-1, 0, -3.75], [1, 0, -3.75]], [[2.15, -.1, -1.5, -PI / 2], [2.15, -.1, -3.2, -PI / 2], [2.15, -.1, -4.8, -PI / 2], [-2.2, -.1, -6.1]]];
  const seats = o => o.sub ? (o.SEATS || []).length : o === moto || o.legs ? 1 : o.boat ? DECK[boats.list.indexOf(o)].length : o === para ? 0 : o === plane ? 3 : o === heli ? heli.SEATS.length : o === sani ? 3 : o === giant ? 12 : o === semurg ? 8 : o === titan ? 6 : o.p ? (o.p.ab ? 0 : 9) : o === fleet.fire ? 5 : 3, BUSN = 4;
  const G = P.G = { name: 'yoʻlovchi', pax: true, host: 0, seat: 0, kind: 0, len: 8, w: 4, ty: 0, x: 0, y: 0, z: 0, h: 0, v: 0, V: new THREE.Vector3(), lamp: {}, tail: {}, call: '', flying: false };
  const taken = P.taken = (id, but) => [...net.peers.values()].filter(q => q.id !== but && q.now && q.now.kind === net.PAL && q.now.a === id).map(q => q.now.b);
  /* a free seat with this friend: [friend, seat] or null */
  P.free = p => { const n = p.now; if (!n) return null; const c = n.kind === net.BUS ? BUSN : net.VEH[n.kind] ? seats(net.VEH[n.kind]) : 0, t = taken(p.id); for (let i = 0; i < c; i++) if (!t.includes(i)) return [p, i]; return null; };
  P.names = id => { const l = [...net.peers.values()].filter(q => q.now && q.now.kind === net.PAL && q.now.a === id).map(q => q.n); if (drive.on && drive.v === G && G.host === id) l.push('siz'); return l.join(', '); };
  const nameOf = k => k === net.BUS ? 'avtobus' : net.VEH[k].name;
  P.call = f => `${f[0].n.replace(/[&<>]/g, '')} bilan ketish: ${nameOf(f[0].now.kind)}`;
  /* standing next to a friend's vehicle that is not moving fast */
  P.door = best => {
    if (!net.on || !net.peers.size || drive.on || metro.on || missions.on && !missions.cur.team) return null; const w = walk.p; let r = null, m = Math.min(5.2, best);
    for (const p of net.peers.values()) { const n = p.now; if (sling.near(p)) { const f = P.free(p); if (f) return f; } if (!n || n.kind < 0 || n.kind > net.BUS || Math.abs(n.v) > 7 || Math.hypot(p.x - w.x, p.z - w.z) > 70) continue; const o = net.VEH[n.kind], bus = n.kind === net.BUS; if (!o && !bus || bus && !n.f) continue; if (Math.abs(p.y - w.y - HT(w.x, w.z)) > 4) continue; const h = E.setFromQuaternion(p.q, 'YXZ').y, dx = w.x - p.x, dz = w.z - p.z, s = Math.sin(h), c = Math.cos(h), d = Math.hypot(Math.max(0, Math.abs(dx * s + dz * c) - (bus ? 24 : o.len) / 2), Math.max(0, Math.abs(dx * c - dz * s) - (bus ? 6.4 : o.w) / 2)) - (o && o.boardR || 0); if (d < m) { const f = P.free(p); if (f) { m = d; r = f; } } } return r;
  };
  /* the machine I ride in: usually with my friend at the controls, but a helicopter also waits while he is down on the rope */
  const VI = net.VEH.indexOf(heli), CR = { q: new THREE.Quaternion() }, craft = p => { if (!p || !p.now || p.now.kind !== -1) return p; const w = p.wait, t = p.tw.get(VI); return w && t && net.ms() - w.at < 4500 ? Object.assign(CR, { x: w.x, y: w.Y, z: w.z, ride: t, n: p.n, now: { kind: VI, v: 0, e: 1, f: w.f } }, (CR.q.setFromAxisAngle(Q.set(0, 1, 0), w.h), {})) : p; };
  /* the next free place in the same machine */
  P.swap = d => { if (drive.v !== G || !G.o || !G.o.SEATS) return; const n = seats(G.o), t = taken(G.host); for (let i = 1; i < n; i++) { const s = (G.seat + d * i + n * i) % n; if (!t.includes(s)) { G.seat = s; garage.say(G.o === sani ? ['Oldingi oʻrindiq, haydovchi yonida', 'Orqa oʻrindiq, chapda', 'Orqa oʻrindiq, oʻngda'][s] : s === 6 ? 'Old kabina: uchuvchi oldidagi oʻrindiq' : `Salon: ${s + 1}-oʻrindiq`); return; } } garage.say('Boshqa boʻsh joy yoʻq'); };
  addEventListener('keydown', e => { if (free0(e) && drive.on && drive.v === G && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) P.swap(e.code === 'ArrowRight' ? 1 : -1); });
  P.board = ([p, i]) => { const o = net.VEH[p.now.kind]; Object.assign(G, { host: p.id, seat: i, kind: p.now.kind, o, len: o ? o.len : 24, w: o ? o.w : 6.4, v: 0, x: p.x, z: p.z, y: p.y - HT(p.x, p.z), h: E.setFromQuaternion(p.q, 'YXZ').y }); G.V.set(0, 0, 0); G.cam0 = drive.cam; drive.cam = o && !o.SEATS ? 0 : 1; G.t = G.lost = 0; G.vk = ''; drive.enter(G); garage.say(`${p.n} bilan ketyapsiz`); };
  G.enter = () => document.body.classList.add('guest'); G.exit = () => { document.body.classList.remove('guest'); drive.cam = G.cam0 || 0; audio.engine(false, false, 0, 0, false, 1); audio.boat(false, 0, 0, 0); if (own) own.g.visible = false; if (camera.near !== .2) { camera.near = .2; camera.updateProjectionMatrix(); } };
  G.warp = (x, z) => { const q = bigMap.spot(x, z); drive.leaveNow(q ? [q[0], q[1] + .3, q[2]] : undefined); };
  function drop(s) { if (G.flying) para.jump(); if (drive.v === G) drive.leaveNow(); garage.say(s); }
  G.off = () => {
    if (G.o === heli && G.flying && net.peers.get(G.host)) { const q = sling.down(net.peers.get(G.host)); if (q) { drive.leaveNow(q); return garage.say('Arqondan tushdingiz'); } }
    if (G.flying) { para.jump(); if (drive.v === G) garage.say('Sakrash uchun hali past. 75 metrdan balandda sakrash mumkin'); return; } const p = net.peers.get(G.host); if (G.kind === net.BUS && p && !(p.now.f && Math.abs(p.now.v) < 1)) return garage.say('Avtobus bekatda toʻxtab, eshigini ochganda tushasiz'); if (Math.abs(G.v) > 9) return garage.say('Transport toʻxtaganda tushasiz');
    drive.softLeave(); if (drive.v === G) garage.say(G.o && G.o.boat ? 'Qirgʻoq yoki pristan yonida tushish mumkin' : 'Bu yerda tushib boʻlmaydi');
  };
  G.tick = dt => {
    const D = drive, p = craft(net.peers.get(G.host)), n = p && p.now; walk.jumpReq = false; if (!p) return drop('Doʻstingiz oʻyindan chiqdi'); if (n.kind !== G.kind && G.o === heli && G.flying && (G.lost += dt) < 2.5) return; if (n.kind === G.kind) G.lost = 0; else return drop(`${p.n} transportdan tushdi`); if (taken(G.host).includes(G.seat) && [...net.peers.values()].some(q => q.id < net.id && q.now && q.now.kind === net.PAL && q.now.a === G.host && q.now.b === G.seat)) { const f = P.free(p); if (!f) return drop('Joy band boʻlib qoldi'); G.seat = f[1]; }
    const o = G.o, x0 = G.x, z0 = G.z, w0 = G.y + HT(G.x, G.z), H = HT(p.x, p.z); G.x = p.x; G.z = p.z; G.y = p.y - H; G.h = o && o.headOf ? o.headOf(p.q, G.h) : E.setFromQuaternion(p.q, 'YXZ').y; G.v = n.v; if (dt > .001 && Math.hypot(G.x - x0, G.z - z0) < 90) { V.set((G.x - x0) / dt, (p.y - w0) / dt, (G.z - z0) / dt); G.V.lerp(V, Math.min(1, 4 * dt)); } const fl = D.floor(G.x, G.z); G.flying = !!(o && o.air && G.y - fl > 14); G.t += dt;
    /* cars of my own street make room for the friend's vehicle */
    if (!(o && (o.air || o.boat))) for (let i = traffic.cars.length - 1; i >= 0; i--) { const c = traffic.cars[i]; if (Math.hypot(c.x - G.x, c.z - G.z) < G.len / 2 + 5) traffic.cars.splice(i, 1); }
    let dl = walk.yaw - D.yaw, dp = walk.pitch - (D.pit || 0); if (D.fresh) { dl = dp = 0; D.hs = G.h; } if (Math.abs(walk.joy.x) > .2) dl -= walk.joy.x * 1.6 * dt; D.look = Math.atan2(Math.sin(D.look + dl), Math.cos(D.look + dl)); D.lookP = cl(D.lookP + dp, -1.1, 1.1); D.hs += Math.atan2(Math.sin(G.h - D.hs), Math.cos(G.h - D.hs)) * Math.min(1, 4 * dt); const st = o && o.SEATS ? o.SEATS[G.seat] : null; if (st && D.cam) { const k = 's' + G.seat; if (G.vk !== k) { G.vk = k; D.look = st[3]; D.lookP = 0; } } else if (st && G.vk) { G.vk = ''; D.look = 0; } const y = D.hs + PI + D.look, eye = !D.cam ? null : st ? [st[0] + Math.sin(st[3]) * .22, st[1] + 1.83, st[2] + Math.cos(st[3]) * .22] : o && o.air ? null : !o ? buses.SEATS[(G.seat + 2) % 5] : o.moto ? [0, 3.75, -1.35] : o.boat ? (d => [d[0], net.sitAt(o)[1] + d[1] + 1.75, d[2]])(DECK[boats.list.indexOf(o)][G.seat]) : o.eye ? [0, o.eye[1], o.eye[0]] : [0, 2.62, 2.1];
    if (eye) { if (o && o.titan) o.at3(p.ride, G.seat, V); else { V.set(...eye); if (!o) V.multiplyScalar(2); V.applyQuaternion(p.q); } camera.position.set(G.x + V.x, G.y + V.y, G.z + V.z); camera.quaternion.copy(p.q).multiply(qb.setFromEuler(E.set(D.lookP - .03, PI + D.look, 0))); if (!o) buses.glass(.14); }
    else {
      const len = o ? o.len : 24, L = !o ? 34 : o.moto ? 9.4 : o.cam ? o.cam[0] : o === plane ? 26 : o.air ? Math.max(o.cd || 0, len * 1.15, 26) : o.cd || 13.5, up = !o ? 4.4 : o.moto ? 2.9 : o.boat ? (o.cam ? o.cam[1] : 3.1) : o.air ? Math.min(9, len * .16 + 2) : o.ch || 2.6, a = cl(.27 - D.lookP, -.2, 1.35); V.set(G.x, G.y + up, G.z); if (o && o.headOf) { V.set(0, up, 0).applyQuaternion(p.q); V.x += G.x; V.y += G.y; V.z += G.z; } Q.set(Math.sin(y) * Math.cos(a), Math.sin(a), Math.cos(y) * Math.cos(a)); let r = L; if (G.y < 70) { gates.skip = true; for (let q = Math.min(L * .4, len / 2 + 1); q < L; q += .7) { const X = V.x + Q.x * q, Z = V.z + Q.z * q, Y = V.y + Q.y * q + H - HT(X, Z); if (o && o.sub ? Y > -.6 || Y < .6 - bag.dive.at(X, Z) || SEA.solid(X, Y, Z, .4) : Y < .5 + Math.min(0, groundAt(X, Z, Y)) || hitTop(X, Y - .4, Z, .8) !== null) { r = Math.max(2.4, q - .8); break; } } gates.skip = false; }
      D.r = D.fresh || !(D.r > 0) ? r : D.r + (r - D.r) * Math.min(1, (r < D.r ? 14 : 2.5) * dt); camera.position.copy(V).addScaledVector(Q, D.r); camera.rotation.set(-a * .84, y, 0, 'YXZ'); if (!o) buses.glass(.42);
    }
    const nr = eye ? .2 : cl(G.y * .02, .2, 1.5); if (Math.abs(nr - camera.near) > .08 * nr) { camera.near = nr; camera.updateProjectionMatrix(); }
    D.fresh = false; D.yaw = walk.yaw = y; D.pit = walk.pitch = 0; walk.p.set(G.x, G.y, G.z); walk.ok = [G.x, G.z]; walk.ground = true; walk.vy = 0; walk.bob = 0;
    const v = Math.abs(G.v); if (!o || !o.air && !o.boat) audio.engine(!(o && o.legs), !!(o && o.moto), v, .3, false, o ? o.tone : .62); else if (o.boat) audio.boat(true, boats.list.indexOf(o), .4, v); const km = Math.round(v * 1.8); if (km !== D.km) { D.km = km; $('rideKm').textContent = km; } D.say(coarse || G.t > 7 ? '' : `<kbd>E</kbd> ${G.flying ? 'parashut bilan sakrash' : 'tushish'}${o && o.air && !st ? '' : ' <kbd>C</kbd> kamera'}${st ? ' <kbd>←</kbd><kbd>→</kbd> joy almashtirish' : ''}`); if (coarse) $('rideBtn').textContent = G.flying ? 'Sakrash' : 'Tushish';
    if ((walk.t += dt) > .25) { walk.t = 0; $('wkWhere').textContent = (G.flying ? 'Osmonda · ' : '') + placeAt(G.x, G.z); mood('walk'); } drawMap(); navTick();
  };
  /* people on scooters, boats and in buses can be seen; other cars have dark windows */
  function place(f, o, seat, parent, scale) {
    if (f.g.parent !== parent) parent.add(f.g); f.g.scale.setScalar(scale); let q, r = 0;
    if (!o) { const e = buses.SEATS[seat % 5]; q = [e[0] * .86, e[1] - .82, e[2] - .1]; } else if (o.titan) { q = o.PAX[seat % 6]; r = 0; } else if (o.legs) q = o.paxAt; else if (o.SEATS) { q = o.SEATS[seat % 7]; r = q[3]; q = q.slice(0, 3); } else if (o.moto) q = [0, 1.72, -1.16]; else { const s = net.sitAt(o), d = DECK[boats.list.indexOf(o)][seat]; q = [d[0], s[1] + d[1], d[2]]; r = d[3] || 0; } f.g.position.set(...q); f.g.rotation.set(0, r, 0);
  }
  const hall = p => { p = craft(p); if (!p) return null; const s = p.now; if (s.kind === net.BUS) return p.bus && p.bus.g.visible ? [null, p.bus.b, .5] : null; const t = p.ride, o = net.VEH[s.kind]; if (o && o.titan) return t && t.titan && t.g.visible ? [o, t.titan.R.tor, 1 / o.KS] : null; return t && t.o === o && t.g.visible && (o.moto || o.boat || o.legs || o.SEATS) ? [o, t.g.children[o.g.children.indexOf(o.b)] || t.g, 1] : null; };
  function people(dt) {
    for (const p of net.peers.values()) {
      const n = p.now; if (!n) continue; const pal = n.kind === net.PAL, id = pal ? n.a : 0;
      if (id !== (p.on || 0)) { if (id === net.id) net.line(p, 'yoningizga oʻtirdi'); else if (p.on === net.id) net.line(p, 'tushdi'); p.on = id; }
      let at = null, seat = 0; if (pal) { const h = craft(net.peers.get(id)); if (h) { p.x = h.x; p.y = h.y; p.z = h.z; at = hall(h); } else if (id === net.id && (drive.on && drive.v === sling.W || sling.waits)) { p.x = heli.x; p.z = heli.z; p.y = heli.y + HT(heli.x, heli.z); at = [heli, heli.g, 1]; } else if (id === net.id && drive.on) { const o = drive.v; p.x = o.x; p.z = o.z; p.y = o.y + HT(o.x, o.z); at = o.pax ? (buses.ride && buses.ride.u ? [null, buses.ride.u.b, .5] : null) : o.titan ? [o, o.rig.tor, 1 / o.KS] : o.SEATS ? [o, o.g, 1] : o.moto || o.boat || o.legs ? [o, o.b, 1] : null; } seat = n.b + (at && !at[0] ? 2 : 0); } else if (n.kind === net.BUS) { at = hall(p); seat = 1; }
      if (!at || metro.on) { if (p.sit) p.sit.g.visible = false; continue; } if (!p.sit || p.sit.i !== p.c) { if (p.sit) p.sit.g.removeFromParent(); p.sit = figures.make(p.c); } p.sit.g.visible = true; place(p.sit, at[0], seat, at[1], at[2]); figures.pose(p.sit, at[0] && at[0].moto ? 'sit' : 'rest', 0, dt); if (at[0] && at[0].sub) SUBS.flat(p.sit, at[0]);
    }
    const mine = drive.on && drive.v === G ? hall(net.peers.get(G.host)) : null; if (mine && !drive.cam) { if (!own || own.i !== net.fig) { if (own) own.g.removeFromParent(); own = figures.make(net.fig); } own.g.visible = true; place(own, mine[0], G.seat + (mine[0] ? 0 : 2), mine[1], mine[2]); figures.pose(own, mine[0] && mine[0].moto ? 'sit' : 'rest', 0, dt); if (mine[0] && mine[0].sub) SUBS.flat(own, mine[0]); } else if (own) own.g.visible = false;
  }
  P.metro = () => net.on && [...net.peers.values()].some(p => p.now && p.now.kind === net.METRO);

  /* ---------- sounds of their machines ---------- */
  function sounds() {
    const near = [], far = []; for (const p of net.peers.values()) { const n = p.now; if (!n || metro.on) continue; if (n.kind === net.BUS) { near.push({ x: p.x, z: p.z, v: Math.abs(n.v), ty: 2, h: 0, t0: 0 }); continue; } const o = net.VEH[n.kind]; if (!o || o === para || o === sani) continue; const v = Math.abs(n.v); if (drive.v === G && G.host === p.id && !o.air) { if (n.f && o.siren !== undefined) near.push({ x: p.x, z: p.z, v, ty: o.ty, h: G.h, t0: 0, siren: true }); continue; }
      if (o.air) { if (n.e > .03) far.push({ k: o === heli || o === giant || o === semurg ? 'heli' : o === plane || o.p && o.p.prop ? 'prop' : 'jet', x: p.x, y: p.y, z: p.z, v, r: n.e }); } else if (o.boat || o.moto) far.push({ k: o.moto ? 'moto' : 'boat', n: boats.list.indexOf(o), x: p.x, y: p.y, z: p.z, v, r: 0 }); else if (!o.legs) near.push({ x: p.x, z: p.z, v, ty: o.ty, h: E.setFromQuaternion(p.q, 'YXZ').y, t0: 0, siren: !!n.f && o.siren !== undefined }); }
    audio.extra = near; audio.pals(far);
  }

  /* ---------- race: one calls, whoever wants comes along; everybody drives the same course at the same moment ---------- */
  const COURSE = [['halqa', 'Shahar halqasi', 'mashina'], ['tungi', 'Tungi Gʻazalkent', 'mashina'], ['dovon', 'Dovon yoʻli', 'mashina'], ['yotoq', 'Yotoqxonalar boʻylab', 'skuter'], ['togon', 'Toʻgʻon ustida yugurish', 'piyoda'], ['zirh', 'Dala va adirlar', 'zirhli mashina'], ['slalom', 'Buylar orasida', 'kater'], ['chorvoq', 'Chorvoq osmonida', 'samolyot']], LEAD = 6500;
  let r = null; const idx = c => missions.list.findIndex(m => m.id === COURSE[c][0]), lead = c => missions.list[idx(c)].air ? 4300 : LEAD, in3 = s => s === 1 || s === 2, fmt = t => Math.floor(t / 60) + ':' + (t % 60 < 10 ? '0' : '') + (t % 60).toFixed(1).replace('.', ',');
  P.race = () => r; const rc = $('rcCard'), hud = $('rcHud'), part = id => r.who.get(id), nm = id => id === net.id ? net.name : (net.peers.get(id) || r.who.get(id) || { n: '?' }).n, colr = id => net.COL[(id - 1) % net.COL.length];
  const fresh = (id, owner, c, at) => ({ id, owner, c, at, who: new Map(), me: false, up: false, over: false, first: 0, sent: 0, told: 0 }), busy = () => r && !r.over && (r.me || net.ms() < r.at + 2000);
  P.announce = c => {
    if (!net.on) return; if (P.team && P.team.busy()) return net.note('Hozir jamoaviy topshiriq ketyapti', 1); if (busy()) return net.note('Hozir bitta poyga ketyapti. U tugagach yangisini boshlang', 1); if (!net.peers.size) return net.note('Poyga uchun xonada kamida ikki kishi kerak', 1);
    r = fresh(1 + Math.floor(Math.random() * 99998), net.id, c, net.ms() + 16000); tell(); join(); net.line({ id: net.id, n: net.name }, `poygaga chorlayapti: ${COURSE[c][1]} (${COURSE[c][2]})`); net.panel(false);
  };
  const tell = () => { r.told = net.ms(); net.extra(1, r.id, r.c, Math.round(r.at - net.ms())); }, mineNow = () => { const w = part(net.id); r.sent = net.ms(); if (w) net.extra(2, r.id, w.st, w.i, Math.round(w.d), w.t); };
  function join() { if (!r || r.me || r.over || net.ms() > r.at - lead(r.c)) return; r.me = true; r.who.set(net.id, { n: net.name, st: 1, i: 0, d: 0, t: 0 }); mineNow(); audio.tone(660, .12, .16); if (walk.on && !drive.on) setTimeout(() => { if (r && r.me && !r.up) missions.build(missions.list[idx(r.c)]); }, 350); }
  function refuse() { if (!r) return; r.no = true; card(''); }
  P.hear = (p, v) => {
    const [k, id, a, b, c, d] = v;
    if (k === HORN) { const o = net.VEH[p.now && p.now.kind]; audio.horn({ x: p.x, z: p.z, ty: o ? o.horn || 0 : 0 }); return; } if (k === WAVE) { for (const f of manOf(p)) if (f) f.wave = 2.4; p.said = 2.6; p.tag.s.textContent = '👋'; return; }
    if (k === 6) return gun.hear(p, id, a, b); if (k === 7) return tank.hear(p, id, a, b, c, d); if (k === 8) return TRK.rail && TRK.rail.hear(id); if (k === 9) return ROPE.r && ROPE.r.hear(id); if (k === 20) return SHIP.r && SHIP.r.hear(p, v); if (k > 20 && k < 24) return robot.hear(p, v); if (k === 24) return sling.hear(p, v); if (k === 25) return bag.drone.hear(p, v); if (k === 26) return bag.smoke.hear(p, v); if (k === 27) return bag.fw.hear(p, v); if (k === 28) return bag.kite.hear(p, v); if (k === 29) return bag.balloon.hear(p, v); if (k === 30) return bag.sky.hear(p, v); if (k === 31) return bag.portal.hear(p, v); if (k === 32) return bag.box.hear(p, v); if (k === 35) return avia.hear(v); if (k === 36) return avia.hearGate(v); if (k === 37 || k === 38) return avia.def.hear(p, v); if (k === 34) return semurg.hear(p, v); if (k === 39) return bag.guns.hear(p, v); if (k === 41) return SUBS.hear(p, v); if (k === 42) return ARENA.hear(p, v); if (k === 40) return net.looks(p, id, true); if (k >= 10 && k < 20) return P.team && P.team.hear(p, v);
    if (k === 1) { if (!COURSE[a] || !(b > -5000 && b < 60000)) return; if (!r || r.id !== id) { if (busy() && r.me) return; r = fresh(id, p.id, a, net.ms() + b); if (b < lead(a)) r.no = true; else { net.line(p, `poygaga chorlayapti: ${COURSE[a][1]} (${COURSE[a][2]})`); audio.tone(880, .14, .18); audio.tone(1175, .2, .16, .14); } } else if (Math.abs(net.ms() + b - r.at) > 160) r.at = net.ms() + b; return; }
    if (!r || r.id !== id) return; if (k === 5) { if (p.id === r.owner && !r.up) { r = null; card(''); garage.say('Poyga bekor qilindi: hech kim qoʻshilmadi'); } return; }
    if (k === 2 && a >= 1 && a <= 4) { const w = part(p.id) || {}; const old = w.st; r.who.set(p.id, Object.assign(w, { n: p.n, st: a, i: b, d: c, t: d })); if (a === 1 && old !== 1 && p.id !== r.owner) net.line(p, 'poygaga qoʻshildi'); if (a === 3 && old !== 3) net.line(p, `marraga yetdi: ${fmt(d)}`); }
  };
  P.bye = p => { if (P.team) P.team.bye(p); if (r && !r.over) { const w = part(p.id); if (w && in3(w.st)) w.st = 4; if (p.id === r.owner && !r.up && net.ms() < r.at - lead(r.c)) { r = null; card(''); } } };
  const order = () => [...r.who].sort(([, a], [, b]) => (a.st === 4) - (b.st === 4) || (b.st === 3) - (a.st === 3) || (a.st === 3 ? a.t - b.t : b.i - a.i || a.d - b.d));
  P.rank = () => { if (!r) return ''; const o = order(), k = o.findIndex(([id]) => id === net.id); return `${k + 1}-oʻrin, ${o.length} kishidan`; };
  P.left = () => { if (!r || !r.me) return; const w = part(net.id); if (w && in3(w.st)) { w.st = 4; mineNow(); } };
  P.done = (q, t, text) => { if (!r || !r.me) return; const w = part(net.id); if (!w) return; if (t === null) { w.st = 4; garage.say(text || 'Poygadan chiqdingiz'); } else { w.st = 3; w.t = t = Math.round(t * 10) / 10; w.i = 99; [523, 659, 784, 1047].forEach((f, k) => audio.tone(f, .22, .22, k * .13)); net.line({ id: net.id, n: net.name }, `marraga yetdi: ${fmt(t)}`); } mineNow(); };
  /* start: everybody on the grid */
  function mount() {
    r.up = true; if (!walk.on) enterWalk(); net.panel(false); bigMap.close(false); const ids = [...r.who].filter(([, w]) => w.st === 1).map(([i]) => i).sort((a, b) => a - b); missions.start(idx(r.c), { at: r.at, slot: Math.max(0, ids.indexOf(net.id)) }); const w = part(net.id); w.st = 2; mineNow();
  }
  let last = '', cardS = ''; const esc = s => String(s).replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
  function card(h) { if (h === cardS) return; cardS = h; rc.innerHTML = h; rc.classList.toggle('show', !!h); }
  const table = l => l.map(([id, w], k) => `<li class="${id === net.id ? 'me' : ''}"><em>${w.st === 4 ? '–' : k + 1}</em><i style="background:${colr(id)}"></i><b>${esc(nm(id))}</b><span>${w.st === 3 ? fmt(w.t) : w.st === 4 ? 'chiqdi' : w.st === 1 ? '' : w.i || w.d ? `${w.i + 1}-belgi · ${net.say(w.d)}` : ''}</span></li>`).join('');
  function race() {
    if (!r) { if (cardS) card(''); if (last) { last = ''; hud.innerHTML = ''; hud.classList.remove('show'); } return; } if (!net.on) { r = null; return; } const t = net.ms(), left = r.at - t, L = lead(r.c), name = `${COURSE[r.c][1]} · ${COURSE[r.c][2]}`;
    if (!r.up && !r.over) {
      if (r.owner === net.id) { if (r.who.size > net.peers.size && r.who.size > 1 && left > 8600) { r.at = t + 8000; tell(); } if (t - r.told > 2000) tell(); if (left < L + 700 && r.who.size < 2) { net.extra(5, r.id); r = null; card(''); return garage.say('Hech kim qoʻshilmadi. Poyga bekor qilindi'); } }
      if (left < L) { if (r.me) mount(); else if (left < 0) { r.up = true; r.watch = true; if (!r.who.size) r = null; } card(''); if (!r) return; }
      else if (r.no) card(''); else card(`<b>${r.owner === net.id ? 'Poyga eʼlon qilindi' : esc(nm(r.owner)) + ' poygaga chorlayapti'}</b><p>${name}</p><p class="s">Qatnashadi: ${[...r.who.keys()].map(i => esc(nm(i))).join(', ') || 'hali hech kim'}. Startgacha ${Math.ceil(left / 1000)} soniya</p>${r.me ? '' : `<div class="row"><button data-r="in" class="pri">Qatnashaman${coarse ? '' : ' <kbd>U</kbd>'}</button><button data-r="no">Yoʻq${coarse ? '' : ' <kbd>I</kbd>'}</button></div>`}`);
    }
    if (r.up && !r.over) {
      const w = part(net.id); if (r.me && w.st === 2 && missions.on && missions.race) { const s = missions.steps[missions.i], p = drive.on ? drive.v : walk.p; w.i = missions.i; w.d = s ? Math.hypot(p.x - s.x, p.z - s.z) : 0; w.t = Math.max(0, missions.time); if (t - r.sent > 480) mineNow(); } else if (r.me && w.st === 2 && t > r.at && !missions.race) { w.st = 4; mineNow(); }
      const l = [...r.who.values()]; if (l.some(q => q.st === 3) && !r.first) r.first = t; const slow = r.first && t - r.first > 120000; if (t > r.at + 1500 && (!l.some(q => in3(q.st)) || slow)) { if (slow) { for (const q of l) if (in3(q.st)) q.st = 4; if (missions.race) { missions.quit(); garage.say('Poyga vaqti tugadi'); } } over(); }
      const h = r && !r.over && r.me ? `<h4>${COURSE[r.c][1]}</h4><ol>${table(order())}</ol>` : ''; if (h !== last) { last = h; hud.innerHTML = h; hud.classList.toggle('show', !!h); }
    }
    if (r.over) { if (last) { last = ''; hud.innerHTML = ''; hud.classList.remove('show'); } if (t > r.end) { r = null; card(''); } }
  }
  function over() {
    r.over = true; const o = order(), win = o[0] && o[0][1].st === 3; r.end = net.ms() + (r.me ? 25000 : 0); if (win && !r.me) net.line(null, `Poyga tugadi. Gʻolib: ${nm(o[0][0])}, ${fmt(o[0][1].t)}`);
    if (r.me) card(`<b>${win ? (o[0][0] === net.id ? 'Siz yutdingiz!' : esc(nm(o[0][0])) + ' yutdi') : 'Poyga tugadi'}</b><p>${name1()}</p><ol>${table(o)}</ol><div class="row"><button data-r="again" class="pri">Yana poyga${coarse ? '' : ' <kbd>U</kbd>'}</button><button data-r="no">Yopish${coarse ? '' : ' <kbd>I</kbd>'}</button></div>`);
  }
  const name1 = () => `${COURSE[r.c][1]} · ${COURSE[r.c][2]}`;
  const yes = () => { if (!r || !cardS) return; if (r.over) { const c = r.c; r = null; card(''); P.announce(c); } else if (!r.me) join(); }, no = () => { if (!r || !cardS) return; if (r.over) { r = null; card(''); } else if (!r.me) refuse(); };
  rc.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; b.blur(); b.dataset.r === 'no' ? no() : yes(); if (walk.on && !coarse && !net.open) lockPointer(); });
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !cardS || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return; if (e.code === 'KeyU') { e.stopImmediatePropagation(); yes(); } else if (e.code === 'KeyI') { e.stopImmediatePropagation(); no(); } }, true);
  { const s = $('rcSel'); COURSE.forEach(([, n, v], i) => s.add(new Option(`${n} (${v})`, i))); $('rcGo').onclick = () => P.announce(+s.value); for (const t of ['keydown', 'keyup']) s.addEventListener(t, e => { if (e.key !== 'Escape') e.stopPropagation(); }); }
  setInterval(() => { if (r || cardS || last) race(); }, 100);

  let sT = 0; P.tick = dt => { people(dt); if ((sT -= dt) < 0) { sT = .1; sounds(); } }; P.quiet = () => { audio.extra = []; audio.pals([]); };
  return Object.assign(P, { get tp() { return tp; }, join, refuse, wave, honk, step: race, COURSE, get me() { return me; }, get own() { return own; } });
})();
