/* ============================== playing together: a room, a link, friends in the same city ============================== */
/* only places, names and chat lines go over the network; every computer builds the city itself. Without a room nothing here runs */
const net = (() => {
  const $ = i => document.getElementById(i), PI = Math.PI, SITE = 'https://ss-diyor.github.io/cspu-3d/', Q0 = new URLSearchParams(location.search), local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  const HOST = (local && Q0.get('server') || window.CSPU_NET || '').replace(/\/+$/, '').replace(/^http/, 'ws'), COL = ['#e4572e', '#1f9e5a', '#2f7de1', '#b23ac7', '#e0a100', '#0fa3a3', '#e0457b', '#6b5bd6', '#7a9a12', '#a35a2a'];
  const BUS = 90, METRO = 91, AWAY = 92, PAL = 93, EXTRA = -7, R2 = v => Math.round(v * 100) / 100, near01 = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem('cspu3d-' + k); localStorage.setItem('cspu3d-' + k, v); } catch (e) {} return null; };
  const M = { on: false, id: 0, code: '', name: (store('name') || '').slice(0, 16), fig: Math.min(figures.codes - 1, Math.max(0, +(store('fig2') || 0) | 0)), peers: new Map(), open: false, chat: false };
  const key = Array.from(crypto.getRandomValues(new Uint8Array(9)), b => (b % 36).toString(36)).join(''), t0 = performance.now(), ms = () => performance.now() - t0;
  let ws = null, tries = 0, again = 0, heard = 0, asked = 0, alone = true;

  /* --- connection --- */
  const OPEN = () => ws && ws.readyState === 1, put = s => { if (OPEN()) ws.send(s); };
  function connect(code) {
    clearTimeout(again); drop(); M.code = code; note('Ulanmoqda…'); let w; try { w = new WebSocket(`${HOST}/xona/${code}`); } catch (e) { return fail(); }
    ws = w; let was = false; w.onopen = () => { was = true; heard = ms(); w.send('j' + JSON.stringify({ n: M.name, c: M.fig % figures.list.length, k: key })); };
    w.onmessage = e => { if (w === ws) { heard = ms(); hear(e.data); } };
    w.onclose = e => { if (w !== ws) return; ws = null; if (e.code === 4001) { leave(); return note('Bu xona toʻla: unda allaqachon 10 kishi bor', 1); } if (e.code === 4000) { leave(); return note('Siz bu xonaga boshqa oynadan kirdingiz', 1); } fail(was); };
  }
  function drop() { const w = ws; ws = null; if (w) try { w.close(1000); } catch (e) {} for (const p of M.peers.values()) bye(p); M.peers.clear(); }
  function fail(was) {
    const had = M.on; for (const p of M.peers.values()) bye(p); M.peers.clear(); M.on = false; document.body.classList.remove('room'); ui();
    if ((had || tries) && tries < 7) { if (had) { tries = 0; line(null, 'Aloqa uzildi, qayta ulanmoqda…'); } tries++; note('Aloqa uzildi, qayta ulanmoqda…', 1); again = setTimeout(() => connect(M.code), Math.min(15000, 800 * 2 ** tries)); return; }
    if (tries) line(null, 'Qayta ulanib boʻlmadi. Oʻyin yolgʻiz davom etadi'); tries = 0; M.code = ''; ui(); note(navigator.onLine === false ? 'Internet yoʻq' : !local && location.protocol !== 'file:' && !location.hostname.endsWith('github.io') ? 'Birga oʻynash bu sahifada ishlamaydi. Oʻyinni saytda oching: ' + SITE : 'Serverga ulanib boʻlmadi. Bir ozdan keyin urinib koʻring. Kunlik bepul chegara tugagan boʻlsa, server ertalab soat 5 da yana ishlaydi', 1);
  }
  function leave() { clearTimeout(again); tries = 0; drop(); party.quiet(); M.on = false; M.code = ''; document.body.classList.remove('room'); link(); note(''); ui(); }
  function hear(m) {
    if (typeof m !== 'string') return; const k = m[0]; if (k === 'p') return; if (k === 'h' || k === 'j') { let q; try { q = JSON.parse(m.slice(1)); } catch (e) { return; }
      if (k === 'h') { const back = tries > 0; M.on = true; M.id = q.id; tries = 0; document.body.classList.add('room'); for (const p of q.p) { join(p); if (p.s) state(M.peers.get(p.id), p.s); } if (q.d) setDay(q.d[0], q.d[1]); else sendDay(); link(); note(''); ui(); line(null, back ? 'Aloqa tiklandi' : q.p.length ? `Xonaga kirdingiz. Bu yerda: ${q.p.map(p => p.n).join(', ')}` : 'Xona ochildi. Havolani doʻstlaringizga yuboring'); last = ''; }
      else { const p = M.peers.get(q.id); if (p && (p.n !== q.n || p.c !== q.c % figures.codes)) { p.n = q.n; p.tag.b.textContent = p.n; if (p.look === undefined) M.looks(p, q.c); } else if (!p) { join(q); line(M.peers.get(q.id), 'oʻyinga kirdi'); } last = ''; ui(); } return; }
    if (k === 'l') { const p = M.peers.get(+m.slice(1)); if (p) { line(p, 'chiqib ketdi'); bye(p); M.peers.delete(p.id); ui(); } return; }
    const i = m.indexOf(':'), id = +m.slice(1, i), s = m.slice(i + 1), p = M.peers.get(id);
    if (k === 's') p && state(p, s); else if (k === 'm') { line(p || { id: M.id, n: M.name }, s, true); if (p) { p.said = 7; p.tag.s.textContent = s; } } else if (k === 'd') { const [h, r] = s.split(',').map(Number); setDay(h, r); line(p, 'kun vaqtini oʻzgartirdi: ' + String(Math.floor(h)).padStart(2, '0') + ':' + String(Math.floor(h % 1 * 60)).padStart(2, '0')); }
  }

  /* --- where I am: [time, kind, x, y, z, three angles, speed, state, flag] --- */
  let last = '', lastT = -1e9, airT = 0; const EU = new THREE.Euler(0, 0, 0, 'YXZ');
  function mine() {
    if (!walk.on) return [AWAY, 0, 0, 0, 0, 0, 0, 0, 0, 0]; const p = walk.p; if (metro.on) { const [x, z, yaw, t, e] = metro.mine(); return [METRO, R2(p.x), 0, R2(p.z), R2(x), R2(z), +near01(0, yaw).toFixed(3), R2(t), e, 0]; } if (drive.on && drive.v === party.G) { const G = party.G; return [PAL, R2(G.x), R2(G.y + HT(G.x, G.z)), R2(G.z), G.host, G.seat, 0, R2(G.v), 0, 0]; }
    if (drive.on && drive.v === bag.drone) return bag.drone.mine(); if (drive.on && drive.v.sub) return SUBS.mine(drive.v); if (drive.on && drive.v === avia.def.o) return avia.def.o.mine();
    if (drive.on) { const o = drive.v === HOLD.o ? HOLD.at : drive.v === sling.W ? heli : drive.v, g = o.g; if (SHIP.r && o === SHIP.r.o) { const q = SHIP.r.mine(); if (q) return q.map((v, i) => i === 6 ? +v.toFixed(3) : R2(v)); } if (ROPE.r && o === ROPE.r.o) { const q = ROPE.r.mine(); if (q) return q.map((v, i) => i === 6 ? +v.toFixed(3) : R2(v)); } if (TRK.rail && o === TRK.rail.o) { const q = TRK.rail.mine(); if (q) return q.map((v, i) => i === 6 ? +v.toFixed(3) : R2(v)); } if (o.pax) { const [e, f, b] = buses.mine(); if (b) EU.setFromQuaternion(b.quaternion, 'YXZ'); else EU.set(0, o.h, 0); return [BUS, R2(o.x), b ? R2(b.position.y) : R2(o.y + HT(o.x, o.z)), R2(o.z), +EU.x.toFixed(3), +EU.y.toFixed(3), +EU.z.toFixed(3), R2(o.v), e, f]; }
      if (o === para) { EU.set(-o.th, o.h, o.ph); return [VEH.indexOf(o), R2(o.x), R2(o.y + HT(o.x, o.z)), R2(o.z), R2(EU.x), R2(EU.y), R2(EU.z), R2(o.v), o.open ? 1 : 0, 0]; }
      EU.setFromQuaternion(g.quaternion, 'YXZ'); return [VEH.indexOf(o), R2(g.position.x), R2(g.position.y), R2(g.position.z), +EU.x.toFixed(3), +EU.y.toFixed(3), +EU.z.toFixed(3), R2(o.v), R2(o.air ? o.rpm || 0 : o.st || 0), o === heli ? sling.flag() : o.hold ? HOLD.flag(o) : o.siren ? 1 : o.gk !== undefined ? (o.gk > 1.5 ? 2 : o.gk > .5 ? 1 : 0) : 0]; }
    return [-1, R2(p.x), R2(p.y + HT(p.x, p.z)), R2(p.z), R2(walk.pitch), +(walk.yaw % (2 * PI)).toFixed(3), 0, 0, bag.dive.on ? 4 : walk.swim ? 2 : bag.jet.on ? 3 : airT > .12 ? 1 : 0, bag.flag()];
  }
  /* ten times a second while a friend is near, less often when all are far away, nothing while alone */
  function send() {
    if (!OPEN() || !M.on) return; const t = ms(); if (t - asked > 25000) { asked = t; put('ping'); } if (t - heard > 70000) { const w = ws; ws = null; try { w.close(); } catch (e) {} return fail(true); }
    if (!M.peers.size) { last = ''; return; } const s = mine(); let d = 1e9; if (s[0] !== AWAY) for (const p of M.peers.values()) if (p.kind !== undefined && p.kind !== AWAY) d = Math.min(d, Math.hypot(p.x - s[1], p.z - s[3])); const gap = d < 1600 ? 95 : d < 7000 ? 195 : 480; if (t - lastT < gap - 8) return;
    const q = s.join(','); if (q === last && t - lastT < 4000) return; last = q; lastT = t; put('s' + Math.round(t) + ',' + q);
  }
  setInterval(send, 32);

  /* --- vehicles that stand somewhere without me: whoever called or left one, it stays there for everybody ---
     one message for one vehicle: at once when something changes, otherwise every few seconds, so that newcomers see them, too */
  const told = new Map(); let parkT = 0; const PARK = 33;
  const stands = o => { const h = o.stand || o.home; return !h || h[0] > 8e5 || Math.hypot(o.x - h[0], o.z - h[1]) > 2.5; };
  function parks() {
    if (!OPEN() || !M.on || !M.peers.size || !walk.on) return; const now = ms(); if (now - parkT < 190) return; let old = null, ot = 5200;
    for (let k = 0; k < VEH.length; k++) {
      const o = VEH[k], w = told.get(k); if (o === para || o === titan) continue; let m;
      if (drive.on && (drive.v === o || HOLD.at === o && drive.v === HOLD.o || drive.v === sling.W && o === heli) || o.held || o.ghost > 0 && !o.hid) m = w ? '1' : ''; else if (o.hid || !o.g || !stands(o)) m = w ? '0' : '';
      else { const f = o === heli ? sling.flag() : o.hold ? HOLD.flag(o) : o.p ? 1 : 0; m = [Math.round(o.x * 5) / 5, Math.round(o.z * 5) / 5, Math.round((o.y + HT(o.x, o.z)) * 5) / 5, o.h.toFixed(1), f].join(); }
      if (!m) continue; if (!w || w.m !== m) { if (w && m.length === 1 && w.m.length === 1) { w.m = m; continue; } const q = { m, at: now }; told.set(k, q); parkT = now; return tellPark(k, o, m, o.dz > 0); } if (m.length > 1 && now - w.at > ot) { ot = now - w.at; old = k; }
    }
    if (old !== null) { const w = told.get(old); w.at = now; parkT = now; tellPark(old, VEH[old], w.m, false); }
  }
  function tellPark(k, o, m, fresh) { if (m.length === 1) return M.extra(PARK, k, +m); const g = o.g; EU.setFromQuaternion(g.quaternion, 'YXZ'); put('s' + EXTRA + ',' + [PARK, k + (fresh ? 100 : 0), R2(o.x), R2(o.dz > 0 || !g.visible ? o.y + HT(o.x, o.z) : g.position.y), R2(o.z), +(o.dz > 0 || !g.visible ? 0 : EU.x).toFixed(3), +(g.visible ? EU.y : Math.atan2(Math.sin(o.h), Math.cos(o.h))).toFixed(3), +(o.dz > 0 || !g.visible ? 0 : EU.z).toFixed(3), +m.split(',')[4]].join(',')); }
  setInterval(parks, 100);
  function parked(p, v) {
    const k = v[1] % 100, o = VEH[k]; if (!o || o === para || o === titan) return; p.parks = p.parks || new Map(); const w = p.parks.get(k), t = p.tw.get(k); if (v.length < 9) { p.parks.delete(k); if (t) { t.pk = null; if (!v[2] && p.ride !== t) t.g.visible = false; else t.idle = 0; } return; }
    const [, , x, y, z, a, b, c, f] = v; if (Math.abs(x) > 1e5 || Math.abs(z) > 1e5 || Math.abs(y) > 3e4) return; if (w && Math.abs(w.x - x) + Math.abs(w.y - y) + Math.abs(w.z - z) < .06 && w.f === f && Math.abs(w.b - b) < .01) { w.at = ms(); return; }
    const q = Object.assign(Object.create(p), { x, y, z, q: new THREE.Quaternion().setFromEuler(EU.set(a, b, c)), vel: 0, dir: b }); p.parks.set(k, { k, o, x, y, z, b, f, q, s: { t: 0, kind: k, x, y, z, q: q.q, look: 0, a, b, c, v: 0, e: 0, f }, at: ms(), t: 0, n: 0, dz: v[1] > 99 ? 34 : 0, dv: -6 });
  }
  function showParks(p, dt, c, hid) {
    for (const w of p.parks.values()) {
      const t0 = p.tw.get(w.k); if (t0 && t0 === p.ride) { t0.pk = null; continue; } if (ms() - w.at > 32000) { p.parks.delete(w.k); if (t0) { t0.pk = null; t0.g.visible = false; } continue; }
      const far = w.o.air || w.o.far ? 9000 : 4200, on = !hid && Math.hypot(w.x - c.x, w.z - c.z) < far; if (!on) { if (t0) t0.g.visible = false; continue; } const t = twin(p, w.k); if (!t) continue; if (t.pk !== w) { t.pk = w; w.t = 0; w.n = 0; }
      w.t += dt; if (w.dz > 0) { w.dv -= 42 * dt; w.dz = Math.max(0, w.dz + w.dv * dt); } if (w.t < 9 || (w.n -= dt) < 0) { w.n = .5; move(w.q, t, w.s, dt); t.g.position.y += w.dz; } t.g.visible = true; t.idle = 0; if (t.man) t.man.g.visible = false;
      if (walk.on && !drive.on && !missions.on && ms() - (p.mineAt || -1e9) > 9000 && M.block(c.x, c.z, c.y, 3) && Math.hypot(w.x - c.x, w.z - c.z) < w.o.len / 2 + 4 && Math.abs(c.y + HT(c.x, c.z) - w.y) < 4) { p.mineAt = ms(); garage.say(`Bu transport ${p.n}niki. Oʻzingiznikini ${coarse ? 'transport tugmasi' : 'V'} bilan chaqirasiz`); }
    }
  }
  /* a friend sits in his copy of this machine, on the same spot as mine: then the door leads to him */
  M.sits = o => { const k = VEH.indexOf(o); for (const p of M.peers.values()) if (p.now && p.now.kind === k && Math.hypot(p.x - o.x, p.z - o.z) < 24) return true; return false; };
  /* does something of a friend stand here? foot: with the room its blades need */
  M.block = (x, z, y, m = .4, foot) => {
    if (!M.on) return false; for (const p of M.peers.values()) if (p.parks) for (const w of p.parks.values()) { const o = w.o, L = foot && o.foot ? o.foot[0] : o.len, W = foot && o.foot ? o.foot[1] : o.core ? o.core[1] : o.w, l0 = foot || !o.core ? L : o.core[0], dx = x - w.x, dz = z - w.z; if (Math.abs(dx) + Math.abs(dz) > L + W + 4 || o.hold && !foot || y !== null && Math.abs(y + HT(x, z) - w.y) > 4 || p.ride && p.ride === p.tw.get(w.k)) continue; const s = Math.sin(w.b), c = Math.cos(w.b); if (Math.abs(dx * s + dz * c) < l0 / 2 + m && Math.abs(dx * c - dz * s) < W / 2 + m) return true; }
    return false;
  };

  /* --- friends --- */
  function join(q) { const p = { id: q.id, n: q.n, c: q.c % figures.codes, S: [], x: 0, y: 0, z: 0, sp: 0, gap: .1, tw: new Map(), q: new THREE.Quaternion(), color: COL[(q.id - 1) % COL.length] }; const e = document.createElement('div'), b = document.createElement('b'), i = document.createElement('i'), s = document.createElement('span'); e.className = 'ptag'; e.style.setProperty('--c', p.color); e.append(s, b, i); $('pals').append(e); p.tag = { e, b, i, s }; b.textContent = p.n; const d = document.createElement('div'); d.className = 'pdot'; d.style.setProperty('--c', p.color); d.append(document.createElement('span')); d.firstChild.textContent = p.n; $('bmPals').append(d); p.dot = d; M.peers.set(p.id, p); for (const w of told.values()) w.at = -1e9; return p; }
  function bye(p) { party.bye(p); bag.drone.bye(p); bag.kite.bye(p); bag.portal.bye(p); bag.box.bye(p); bag.guns.leave(p); sling.bye(p); if (p.bus) p.bus.g.removeFromParent(); if (p.figM) p.figM.g.removeFromParent(); if (p.sit) p.sit.g.removeFromParent(); p.tag.e.remove(); p.dot.remove(); if (p.fig) p.fig.g.removeFromParent(); for (const t of p.tw.values()) t.g.removeFromParent(); }
  function state(p, s) {
    const v = s.split(',').map(Number); if (v[0] === EXTRA && v.length !== 11 && v.every(Number.isFinite)) return v[1] === PARK ? parked(p, v.slice(1)) : party.hear(p, v.slice(1)); if (v.length !== 11 || v.some(n => !Number.isFinite(n))) return; const [t, kind, x, y, z, a, b, c, sp, e, f] = v, now = ms(); if (Math.abs(x) > 1e5 || Math.abs(z) > 1e5 || Math.abs(y) > 3e4) return;
    const l = p.S[p.S.length - 1]; if (l && t <= l.t) { if (l.t - t < 3000) return; p.S.length = 0; p.off = undefined; }
    const o = now - t; if (p.off === undefined || o < p.off || o - p.off > 4000) p.off = o; else p.off += (o - p.off) * .01;
    const q = { t, kind, x, y, z, q: new THREE.Quaternion().setFromEuler(kind === -1 ? EU.set(0, b, 0) : EU.set(a, b, c)), look: a, a, b, c, v: sp, e, f }; p.now = q;
    if (l) { const g = (t - l.t) / 1000; if (g > .75) p.S.push({ ...l, t: t - 110 }); else p.gap += (g - p.gap) * .15; } p.S.push(q); while (p.S.length > 24) p.S.shift(); p.kind = kind; if (p.S.length < 2) { p.x = x; p.y = y; p.z = z; }
  }

  /* --- copies of the vehicles, so that my own ones stay free --- */
  const VEH = [...drive.all.filter(o => o !== tank && o !== robot && o !== giant && o !== titan && o !== sani && o !== semurg), para, tank, robot, giant, titan, sani, semurg].filter((o, i, a) => a.indexOf(o) === i);
  function twin(p, k) {
    let t = p.tw.get(k); if (t) return t; const o = VEH[k]; if (!o) return null; if (o.p && !o.made) jets.make(o); else if (o.make && !o.made) o.make(); const g = o.g.clone(true), at = new Map(), tmp = [], walkBoth = (a, b) => { at.set(a, b); a.children.forEach((c, i) => walkBoth(c, b.children[i])); }; walkBoth(o.g, g); g.traverse(q => { if (q.name.startsWith('tmp_')) tmp.push(q); }); for (const q of tmp) q.removeFromParent(); const C = q => at.get(q), n = o.net || {}, hide = q => { const c = C(q); if (c) c.visible = false; }, show = q => { const c = C(q); if (c) c.visible = true; };
    t = { o, g, spin: 0, wh: (o.wh || []).map(([w, q, f]) => [C(w), C(q), f]), fork: C(o.fork), prop: [], disc: [] }; if (o.tur) { t.tur = C(o.tur); t.arm = C(o.arm); t.flash = C(o.flash || gun.flash); t.flash.visible = false; } g.visible = true; g.rotation.order = 'YXZ'; hide(o.pit); hide(n.pit); hide(o.dash); hide(o.rider); (o.hull || n.hull || []).forEach(show); if (o.b && C(o.b)) { C(o.b).position.y = 0; C(o.b).rotation.set(0, 0, 0); }
    const own = q => { const m = C(q); if (m && m.material) m.material = m.material.clone(); return m; }; if (n.blade) t.prop.push([C(n.blade), 'z', C(n.blade)]); if (n.disc) t.disc.push([own(n.disc), .85]); if (n.rot) { t.prop.push([C(n.rot), 'y'], [C(n.tail), 'x']); t.disc.push([own(n.tdisc), .8]); } if (n.rots) for (const [r, d, k] of n.rots) { t.prop.push([C(r), 'y', null, k]); t.disc.push([own(d), .7]); }
    if (n.parts) { t.sg = {}; for (const k in n.parts) t.sg[k] = n.parts[k].map(q => Array.isArray(q) ? q.map(C) : C(q)); } if (o.fan) for (const q of o.fan) t.prop.push([C(q), 'z']); if (o.p) { for (const [q, bl, d] of o.disc) { t.prop.push([C(q), 'z', C(bl)]); t.disc.push([own(d), .8]); } t.gear = o.gears.map(([q]) => C(q)); t.flame = (o.flame || []).map(C); hide(o.vap); for (const q of t.gear) q.rotation.set(0, 0, 0); }
    if (o === para) { t.soft = o.g.children.slice(0, 2).map(C); t.can = C(o.g.children[2]); t.k = 0; } seat(p, t);
    /* lamps of its own: they burn at night although nobody drives my copy */
    for (const n of ['lamp', 'tail']) if (o[n] && o[n].isMaterial) { const m = t[n] = o[n].clone(); g.traverse(q => { if (q.material === o[n]) q.material = m; }); }
    g.traverse(q => { q.castShadow = false; }); LAYERS.ground.g.add(g); p.tw.set(k, t); return t;
  }
  /* the driver's seat of scooter and boats */
  const sitAt = o => { if (o.sitAt) return o.sitAt; if (!o.boat) return o.sitAt = [0, 1.62, -.4]; const b = o.rider.geometry; b.computeBoundingBox(); const q = b.boundingBox; return o.sitAt = [(q.min.x + q.max.x) / 2, q.max.y - 2.05, q.min.z + .28]; };
  /* the friend sits where the dark rider of the game would sit */
  function seat(p, t) { const o = t.o; if (t.man) t.man.g.removeFromParent(); t.man = null; if (o === para) { t.man = figures.make(p.c); t.g.add(t.man.g); return; } if (!o.rider) return; const f = t.man = figures.make(p.c); f.g.position.set(...sitAt(o)); (t.g.children[t.o.g.children.indexOf(o.b)] || t.g).add(f.g); }

  /* --- one frame: a little in the past, between two known places --- */
  const A = new THREE.Vector3(), V = new THREE.Vector3();
  function follow(p, dt) {
    const S = p.S; if (!S.length) return; const T = ms() - p.off - Math.max(170, p.gap * 1300 + 45); while (S.length > 2 && S[1].t <= T) S.shift(); const a = S[0], b = S[1] || a; let k = b === a ? 0 : (T - a.t) / (b.t - a.t); if (k < 0) k = 0; if (k > 1) { const e = T - b.t; k = 1 + (e < 220 ? e : Math.max(0, 440 - e)) / Math.max(50, b.t - a.t); }      // without news it goes on for a fifth of a second, then settles at the last known place
    const far = Math.hypot(b.x - a.x, b.z - a.z) > 420 || a.kind !== b.kind; if (far) k = k < 1 ? 0 : 1; const s = k < 1 ? a : b, x = a.x + (b.x - a.x) * k, y = a.y + (b.y - a.y) * k, z = a.z + (b.z - a.z) * k; p.q.copy(a.q).slerp(b.q, Math.min(1, k)); V.set(x - p.x, 0, z - p.z); const d = V.length() / Math.max(dt, .001); p.vel = far || d > 900 ? 0 : (p.vel || 0) + (d - (p.vel || 0)) * Math.min(1, 12 * dt); if (d > .3) p.dir = Math.atan2(V.x, V.z); p.x = x; p.y = y; p.z = z; p.s = s; return s;
  }
  let dots = 0, listT = 0;
  function tick(dt) {
    airT = walk.ground ? 0 : airT + dt; if (!M.on || !M.peers.size) return; clock(dt); const c = walk.on ? walk.p : camera.position, hid = metro.on || !walk.on && fp.on;
    for (const p of M.peers.values()) {
      const s = follow(p, dt); p.said = Math.max(0, (p.said || 0) - dt); if (!s) continue; const kind = s.kind, d = Math.hypot(p.x - c.x, p.z - c.z), foot = kind === -1; if (foot || !VEH[kind]) { if (p.ride) { const t = p.ride; p.ride = null; if (t.titan) titan.unfriend(t); if (t.o.air && !p.parks || t.o === para || t.o.titan || foot && Math.hypot(t.g.position.x - p.x, t.g.position.z - p.z) > 60) t.g.visible = false; else t.idle = 0; } }
      if (foot && d < 900 && !hid) { if (!p.fig) { p.fig = figures.make(p.c); LAYERS.ground.g.add(p.fig.g); } const f = p.fig; f.g.visible = true; figures.stand(f, p.x, p.y, p.z, 2 * Math.atan2(p.q.y, p.q.w) + PI, p.vel, p.dir, s.e, s.look, dt); bag.wear(f, s.f, dt); }
      else if (p.fig) p.fig.g.visible = false;
      if (VEH[kind]) { const t = d < (VEH[kind].air || VEH[kind].far ? 9000 : 4200) && !hid ? twin(p, kind) : p.tw.get(kind); if (t) { if (p.ride !== t) { if (p.ride) p.ride.g.visible = false; p.ride = t; t.k = 0; } move(p, t, s, dt); t.g.visible = d < (t.o.air || t.o.far ? 9000 : 4200) && !hid; if (t.titan && !t.g.visible) titan.unfriend(t); } }
      if (kind === BUS && d < 2600 && !hid) { if (!p.bus) p.bus = buses.ghost(); buses.follow(p.bus, p.x, p.y, p.z, p.q, s.v, s.e, s.f > 0, dt); } else if (p.bus) p.bus.g.visible = false;
      if (kind === METRO && metro.on || (kind === 94 || kind === 95 || kind === 96) && !hid) under(p, s, dt); else if (p.figM) { p.figM.g.visible = false; p.at = null; }
      if (p.parks) showParks(p, dt, c, hid); for (const t of p.tw.values()) if (t !== p.ride && t.g.visible && !t.pk && !t.waits && (t.idle += dt) > (p.parks ? 3 : 240)) t.g.visible = false; else if (t !== p.ride && t.man) t.man.g.visible = false;
    }
    party.tick(dt); if ((listT -= dt) < 0) { listT = .5; if (M.open) people(); }
  }
  /* a friend in the metro: on my platform, or in a car that I can see. He stands in the frame of that platform or car */
  function under(p, s, dt) {
    const n = p.now, rl = n.kind === 94 || n.kind === 95 || n.kind === 96; if (n.kind !== METRO && !rl) return; const k = Math.min(1, 9 * dt); let m = p.ml; if (!m || m.e !== n.e && (n.kind !== 96 || Math.abs(m.e - n.e) > 5) || Math.hypot(m.x - n.a, m.z - n.b) > 24) m = p.ml = { x: n.a, z: n.b, e: n.e, v: 0, d: 0 }; const dx = (n.a - m.x) * k, dz = (n.b - m.z) * k; m.x += dx; m.z += dz; if (n.kind === 96) m.e += (n.e - m.e) * k; m.v += (Math.hypot(dx, dz) / Math.max(dt, .001) - m.v) * Math.min(1, 10 * dt);
    const F = n.kind === 96 ? SHIP.r && SHIP.r.friend(m.e, m.x, m.z) : n.kind === 95 ? ROPE.r && ROPE.r.friend(m.e, m.x, m.z) : rl ? TRK.rail && TRK.rail.friend(m.e, m.x, m.z) : metro.friend(m.e, m.x, m.z); p.at = F; const f = p.figM && p.figM.i === p.c ? p.figM : (p.figM && p.figM.g.removeFromParent(), p.figM = figures.make(p.c, 'p')); f.g.visible = !!F; if (!F) return; const home = metro.under && !rl ? metro.scn : scene; if (f.g.parent !== home) home.add(f.g); if (m.v > .4) m.d = Math.atan2(dx, dz); if (rl && n.f > 0) { f.g.position.set(F[0], F[1] + .9, F[2]); f.g.rotation.set(0, F[3] + (n.f > 1 ? PI : 0), 0); figures.pose(f, 'sit', 0, dt, 0); return; } figures.stand(f, F[0], F[1], F[2], n.c + F[3] + PI, m.v, m.d + F[3], 0, 0, dt);
  }
  function move(p, t, s, dt) {
    const o = t.o, g = t.g; if (t.tur && !o.track) gun.friend(p, t, dt); if (t.lamp) t.lamp.emissiveIntensity = 9 * NIGHT.uNi.value; if (t.tail) t.tail.emissiveIntensity = 1.8 * NIGHT.uNi.value; g.position.set(p.x, p.y, p.z); g.quaternion.copy(p.q); if (o.track) tank.friend(p, t, s, dt); if (o.legs) robot.friend(p, t, s, dt); if (o.titan) titan.friend(p, t, s, dt); if (o.hold) HOLD.friend(p, t, s, dt); if (o === sani) sani.friend(p, t, s, dt); if (o === heli) sling.friend(p, t, s.f, dt); t.idle = 0; if (t.man) t.man.g.visible = true;
    if (t.wh.length) { t.spin += s.v * dt / (o.wr || (o.moto ? .52 : .64)); for (const [w, q, f] of t.wh) { q.rotation.x = t.spin; if (f) w.rotation.y = s.e; } if (t.fork) t.fork.rotation.y = s.e * .8; if (o.bars && s.f && drive.v !== o) fleet.flash({ bars: o.bars, siren: true }); }
    if (o === para) { t.k = s.e ? Math.min(1, t.k + dt / 1.6) : 0; const k = t.k * t.k * (3 - 2 * t.k); for (const q of t.soft) q.visible = false; t.can.visible = s.e > 0; t.can.position.set(0, 2.6, 0); t.can.rotation.set(0, 0, 0); t.can.scale.set(.1 + .9 * Math.pow(k, 1.4), .55 + .45 * Math.min(1, k * 2.2), .22 + .78 * k); figures.pose(t.man, s.e ? 'hang' : 'fall', 0, dt); }
    else if (t.man) figures.pose(t.man, 'sit', 0, dt);
    if (o.twin) o.twin(t, s.e, dt); if (o.air && o !== para) { t.spin += dt * (4 + 26 * s.e); const blur = Math.max(0, Math.min(1, (s.e - .2) * 2)); for (const [q, ax, bl, sp] of t.prop) { if (q) q.rotation[ax] = t.spin * (sp || (ax === 'x' ? 2.3 : 1)); if (bl) bl.visible = blur < .6; } for (const [m, a] of t.disc) if (m) { m.visible = blur > .02; m.material.opacity = a * blur; } if (t.gear) for (const q of t.gear) q.visible = (o.hold ? Math.floor(s.f / 512) & 1 : s.f > 0) && (q.fold ?? 1) > .03; if (t.flame) for (const q of t.flame) { const e = Math.max(0, (s.e - 1) / .24); q.visible = e > .02; q.scale.set(.8 + .2 * e, .8 + .2 * e, e); } }
  }
  /* names over the heads: after the picture is drawn, with the camera it was drawn with */
  const say = m => { const d = m / 2; return d < 1000 ? Math.round(d) + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'; };
  function tags() {
    if (!M.on) return; const mt = metro.on, hide = bigMap.on || missions.open || !walk.on && fp.on, W = innerWidth, H = innerHeight, c = camera.position, cy = c.y + LIFT;
    for (const p of M.peers.values()) { const e = p.tag.e, s = p.s; if (hide || p.hide || ARENA.tagOff(p) || !s || s.kind === AWAY || s.kind === PAL || drive.v === party.G && party.G.host === p.id || (s.kind === METRO ? !(mt && p.at) : mt)) { e.style.display = 'none'; continue; } const o = VEH[s.kind], up = o === para ? 11 : o ? Math.max(o.high || 0, o.moto ? 4.2 : o.boat ? 6 : o.air ? 8 : 4.4) : s.kind === BUS ? 8 : 3.95, at = mt ? p.at : null, X = at ? at[0] : p.x, Y = at ? at[1] : p.y, Z = at ? at[2] : p.z, d = Math.hypot(X - c.x, Y - (metro.under ? c.y : cy), Z - c.z); A.set(X, Y + (at ? 3.95 : up) + d * .004, Z).project(camera); if (A.z > 1 || Math.abs(A.x) > 1.05 || Math.abs(A.y) > 1.1) { e.style.display = 'none'; continue; }
      e.style.display = ''; e.style.transform = `translate(${((A.x + 1) / 2 * W).toFixed(1)}px,${((1 - A.y) / 2 * H).toFixed(1)}px) translate(-50%,-100%)`; const with1 = party.names(p.id), nm = p.n + (with1 ? ' + ' + with1 : ''), txt = d > 90 && !mt ? say(d) : s.kind === BUS ? 'avtobusda' : s.kind === 94 ? 'poyezdda' : s.kind === 95 ? 'osma yoʻlda' : s.kind === 96 ? 'kemada' : ''; if (p.tag.b.textContent !== nm) p.tag.b.textContent = nm; if (p.tag.i.textContent !== txt) p.tag.i.textContent = txt; e.classList.toggle('far', d > 240); e.classList.toggle('said', p.said > 0); }
  }
  /* round map in the corner: called by drawMap with its own turn and scale */
  function mini(x, px, pz, sc) { if (!M.on) return; const c = Math.cos(walk.yaw), q = Math.sin(walk.yaw); for (const p of M.peers.values()) { if (!p.s || p.hide || p.kind === AWAY || ARENA.dotOff(p)) continue; const a = (p.x - px) * sc, b = (p.z - pz) * sc, e = a * c - b * q, f = a * q + b * c, l = Math.hypot(e, f), k = Math.min(1, 150 / (l || 1)); x.setTransform(1, 0, 0, 1, 170 + e * k, 170 + f * k); x.fillStyle = p.color; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, k < 1 ? 8 : 11, 0, 7); x.stroke(); x.fill(); } }
  function big() { if (!M.on) return; for (const p of M.peers.values()) { const ok = p.S.length && !p.hide && p.kind !== AWAY; p.dot.style.display = ok ? '' : 'none'; if (!ok) continue; follow(p, .016); const [a, b] = bigMap.toS(p.x, p.z); p.dot.style.transform = `translate(${a.toFixed(1)}px,${b.toFixed(1)}px)`; } }

  /* --- same time of day for everybody --- */
  let D = null, busy = false; const dayNow = () => D ? (D.h + (ms() - D.at) / (D.run ? 6e4 : 36e5)) % 24 : 0, dist = (a, b) => { const d = Math.abs(a - b) % 24; return Math.min(d, 24 - d); };
  const to0 = day.to; day.to = h => { to0(h); if (!busy) sendDay(); };
  function sendDay() { if (!M.on || missions.on) return; D = { h: day.goal ?? day.h, run: !!day.run, at: ms() }; put('d' + D.h.toFixed(3) + ',' + (D.run ? 1 : 0)); }
  function setDay(h, r) { D = { h, run: !!r, at: ms() }; if (missions.on) return; busy = true; day.run = !!r; $('tmRun').checked = !!r; if (dist(day.goal ?? day.h, h) > .05) day.to(h); busy = false; }
  $('tmRange').addEventListener('change', sendDay); $('tmRun').addEventListener('change', sendDay);
  setInterval(() => { if (!M.on || !D || missions.on || day.goal !== null || document.activeElement === $('tmRange') && $('timePanel').classList.contains('show')) return; if (dist(day.h, dayNow()) > .15) { busy = true; day.to(dayNow()); busy = false; } }, 3000);

  /* --- one clock for the trains: the one with the lowest number in the metro keeps it --- */
  const clockOf = p => p.now.v + (ms() - p.off - p.now.t) / 1000;
  function clock(dt) { let w = null; for (const p of M.peers.values()) if (p.now && p.now.kind === METRO && p.off !== undefined && (!metro.on || p.id < M.id) && (!w || p.id < w.id)) w = p; if (!w || metro.busy) return; const d = clockOf(w) - metro.t; if (Math.abs(d) > 30000) return; metro.t += Math.abs(d) > .5 ? d : d * Math.min(1, 2 * dt); }

  /* --- go to a friend --- */
  function go(id) {
    const p = M.peers.get(id), no = s => { garage.say(s); return false; }; if (!p || !p.S.length) return no('Doʻstingizning joyi hali maʼlum emas'); if (missions.on) return no('Topshiriq paytida bir zumda oʻtib boʻlmaydi'); if (p.kind === AWAY) return no(`${p.n} hali shaharga kirmagan`); if (p.kind === PAL) { const h = p.now.a; if (h !== M.id && M.peers.has(h)) return go(h); return no(`${p.n} sizning yoningizda`); }
    if (p.kind === METRO) { const n = p.now; if (metro.on && metro.L.li === (n.e & 7) && metro.j === (n.e >> 3 & 63) && !metro.tr && !(n.e >> 9)) return no(`${p.n} shu bekatda`); if (!walk.on) enterWalk(); if (drive.on) drive.leaveNow(); metro.join(n.e, n.a, n.b, () => clockOf(p)); panel(false); return true; }
    if (!drive.on || drive.v === party.G) { const f = party.free(p); if (f) { metro.quit(); if (!walk.on) enterWalk(); if (drive.on) drive.leaveNow(); party.board(f); panel(false); return true; } } if (drive.on && drive.v === party.G) drive.leaveNow();
    const l = p.S[p.S.length - 1], { x, z } = l, y = l.y - HT(x, z); metro.quit(); if (!walk.on) enterWalk(); if (drive.on) { drive.warp(x, z); panel(false); return true; } let q = null;
    if (p.kind === -1) { for (const r of [2.6, 4, 1.4]) for (let i = 0; i < 8 && !q; i++) { const a = i * PI / 4, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r, Y = y + HT(x, z) - HT(X, Z); if (hitTop(X, Y + .3, Z) === null && (Y < .6 || hitTop(X, Y - 1, Z, .9) !== null) && !(Y < .5 && Y > -.5 && inWater(X, Z))) q = [X, Y + .35, Z]; } if (!q) q = [x, y + .3, z]; }
    else q = bigMap.spot(x, z); if (!q) return no('Yaqin atrofda tushadigan joy yoʻq'); walk.p.set(...q); walk.vy = 0; walk.ok = [q[0], q[2]]; walk.dry = null; walk.pitch = 0; walk.yaw = Math.atan2(-(x - q[0]), -(z - q[2])); panel(false); return true;
  }

  /* --- window and chat --- */
  const link = () => { try { const u = new URL(location.href); if (M.on && M.code) u.searchParams.set('xona', M.code); else u.searchParams.delete('xona'); if (u.protocol.startsWith('http')) history.replaceState(null, '', u); } catch (e) {} }, shareLink = () => (/^https?:$/.test(location.protocol) && (local || location.hostname.endsWith('github.io')) ? location.origin + location.pathname + (local && Q0.get('server') ? '?server=' + encodeURIComponent(Q0.get('server')) + '&' : '?') : SITE + '?') + 'xona=' + M.code;
  const note = (s, bad) => { const e = $('plNote'); e.textContent = s; e.classList.toggle('bad', !!bad); }, ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', fresh = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => ABC[b % 32]).join('');
  const place = p => !p.S.length || p.kind === AWAY ? 'hali shaharga kirmagan' : p.kind === METRO ? (e => `metroda · ${e.L ? e.L.name + ' yoʻli, ' + (e.L.n > e.j ? metro.st[e.L.st[e.j]].n : '') : ''}`)(metro.spotOf(p.now.e)) : p.kind === PAL ? (p.now.a === M.id ? 'sizning yoningizda' : (M.peers.get(p.now.a) || { n: 'doʻsti' }).n + ' bilan ketyapti') : `${p.kind === BUS ? 'avtobusda' : VEH[p.kind] ? (VEH[p.kind] === para ? 'parashutda' : (VEH[p.kind].name || 'transport')) : 'piyoda'} · ${placeAt(p.x, p.z).replace(/ yonida$/, '')}${walk.on ? ' · ' + say(Math.hypot(p.x - walk.p.x, p.z - walk.p.z)) : ''}`;
  function people() { const box = $('plList'), ids = [...M.peers.keys()].join(); if (box.dataset.ids !== ids) { box.dataset.ids = ids; box.textContent = ''; for (const p of M.peers.values()) { const r = document.createElement('div'), i = document.createElement('i'), t = document.createElement('div'), b = document.createElement('b'), s = document.createElement('small'), g = document.createElement('button'); i.style.background = p.color; t.append(b, s); g.textContent = 'Yoniga oʻtish'; g.onclick = () => go(p.id); r.append(i, t, g); box.append(r); p.row = [b, s, g]; } } for (const p of M.peers.values()) if (p.row) { p.row[0].textContent = p.n; const s = place(p); if (p.row[1].textContent !== s) p.row[1].textContent = s; const g = p.kind === METRO ? 'Metroga tushish' : (!drive.on || drive.v === party.G) && party.free(p) ? 'Yoniga oʻtirish' : 'Yoniga oʻtish'; if (p.row[2].textContent !== g) p.row[2].textContent = g; } $('plNone').style.display = M.peers.size ? 'none' : ''; }
  function ui() { $('plIn').style.display = M.on ? '' : 'none'; $('plOut').style.display = M.on ? 'none' : ''; const n = M.on ? M.peers.size + 1 : 0; for (const b of [$('palBtn'), $('palBtn2')]) { b.classList.toggle('on', M.on); b.querySelector('em').textContent = n || ''; } if (M.on) { $('plCode').textContent = M.code; $('plCount').textContent = `${n} kishi`; people(); } else $('plList').dataset.ids = '-'; $('plMake').disabled = $('plJoin').disabled = !HOST; if (!HOST) note('Server hali ulanmagan. U ishga tushgach, shu yerdan xona ochiladi.'); }
  /* the figures on one small picture of their own */
  let view = null; const NF = figures.list.length;
  function show3d(v) {
    if (!v) { if (view) { cancelAnimationFrame(view.raf); view.R.dispose(); view.R.forceContextLoss(); const c = view.R.domElement; view = null; c.replaceWith(Object.assign(document.createElement('canvas'), { id: 'plFig' })); } return; } if (view || STATIC && !window.__plFig) return; const cv = $('plFig'); let R; try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .9; const sc = new THREE.Scene(), W = 420, H = 226, cam = new THREE.OrthographicCamera(-7, 7, 7 * H / W, -7 * H / W, .1, 60), F = []; R.setPixelRatio(Math.min(2, devicePixelRatio || 1)); R.setSize(W, H, false); cam.position.set(0, 4.6, 20); cam.lookAt(0, -.35, 0); const L = new THREE.DirectionalLight('#fff4e0', 2.4); L.position.set(-5, 8, 9); sc.add(L, new THREE.HemisphereLight('#eaf2fb', '#a39b86', 1.2)); { const pm = new THREE.PMREMGenerator(R); sc.environment = pm.fromScene(new RoomEnvironment(R), .04).texture; }
    for (let i = 0; i < NF; i++) { const f = figures.make(i + NF * Math.floor(M.fig / NF), 'p'); f.g.position.set(((i % 5) - 2) * 2.75, i < 5 ? .1 : -3.6, 0); sc.add(f.g); F.push(f); } cv.onclick = e => { const r = cv.getBoundingClientRect(), i = Math.min(4, Math.floor((e.clientX - r.left) / r.width * 5)) + (e.clientY - r.top > r.height / 2 ? 5 : 0); M.dress(i + NF * Math.floor(M.fig / NF)); $('plFigN').textContent = figures.list[i]; };
    let t1 = performance.now(); view = { R, raf: 0 }; const step = now => { if (!view) return; view.raf = requestAnimationFrame(step); if (now - t1 < 30) return; const dt = Math.min(.1, (now - t1) / 1000); t1 = now; F.forEach((f, i) => { const on = i === M.fig % NF; f.g.scale.setScalar(f.sz = (f.sz || .82) + ((on ? 1 : .82) - (f.sz || .82)) * .2); f.g.rotation.y = on ? Math.sin(now / 1100) * .75 : .3; figures.pose(f, 'walk', on ? 7 : 0, dt); f.sh.material.opacity = on ? .5 : .28; }); R.render(sc, cam); }; view.raf = requestAnimationFrame(step); $('plFigN').textContent = figures.list[M.fig % NF];
  }
  /* another suit or hat, from here or from the wardrobe */
  M.dress = c => { M.fig = c; store('fig2', c); if (M.on) { hello(); lookT = 0; } };
  /* the room only knows small numbers, so the suit goes with the name and the whole look follows as a message of its own */
  let lookT = 0, lookN = 0; setInterval(() => { if (!M.on || !M.peers.size) { lookN = 0; return; } if (M.peers.size !== lookN || ms() - lookT > 12000) { lookN = M.peers.size; lookT = ms(); M.extra(40, M.fig); } }, 400); M.looks = (p, c, sure) => { c = Math.max(0, c | 0) % figures.codes; if (sure) p.look = c; if (p.c === c) return; p.c = c; if (p.fig) { p.fig.g.removeFromParent(); p.fig = null; } for (const t of p.tw.values()) seat(p, t); };
  const hello = () => put('j' + JSON.stringify({ n: M.name, c: M.fig % figures.list.length, k: key })), nameOk = () => { const n = $('plName').value.replace(/\s+/g, ' ').trim().slice(0, 16); if (!n) { $('plName').focus(); note('Avval ismingizni yozing', 1); return false; } M.name = n; store('name', n); return true; };
  let relock = false;
  function panel(v) { v = v ?? !M.open; if (v === M.open) return; if (v && (bigMap.on || missions.open)) return; M.open = v; $('palP').classList.toggle('show', v); document.body.classList.toggle('palpan', v); show3d(v); if (v) { relock = walk.locked; walk.keys.clear(); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} $('plName').value = M.name; ui(); if (!coarse && !M.on && HOST) setTimeout(() => (M.name ? $(want ? 'plJoin' : 'plMake') : $('plName')).focus(), 60); } else { if (document.activeElement && $('palP').contains(document.activeElement)) document.activeElement.blur(); if (relock && walk.on) lockPointer(); } }
  let want = (Q0.get('xona') || '').toUpperCase(); if (!/^[A-Z2-9]{4,10}$/.test(want)) want = '';
  $('plRoom').value = want; if (want) { $('plMake').classList.remove('pri'); $('plJoin').classList.add('pri'); }
  $('plMake').onclick = () => { if (nameOk()) { tries = 0; connect(fresh()); } }; $('plJoin').onclick = () => { const t = $('plRoom').value, c = ((/xona=([A-Za-z2-9]+)/.exec(t) || [])[1] || t).toUpperCase().replace(/[^A-Z2-9]/g, ''); if (c.length < 4 || c.length > 10) { $('plRoom').focus(); return note('Doʻstingiz yuborgan 6 belgili kodni yozing', 1); } if (nameOk()) { tries = 0; connect(c); } };
  $('plQuit').onclick = leave; $('plX').onclick = () => panel(false); $('plGo').onclick = () => { panel(false); if (!walk.on) enterWalk(); if (!coarse) lockPointer(); }; $('palBtn').onclick = $('palBtn2').onclick = e => { e.currentTarget.blur(); panel(); };
  $('plCopy').onclick = async () => { const u = shareLink(), b = $('plCopy'); let ok = false; try { await navigator.clipboard.writeText(u); ok = true; } catch (e) { const a = document.createElement('textarea'); a.value = u; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch (e) {} a.remove(); } b.textContent = ok ? 'Nusxalandi ✓' : u; setTimeout(() => b.textContent = 'Havolani nusxalash', ok ? 1800 : 12000); };
  $('plName').addEventListener('change', () => { if (M.on && nameOk()) hello(); });
  for (const i of ['plName', 'plRoom', 'chIn']) for (const t of ['keydown', 'keyup', 'keypress']) $(i).addEventListener(t, e => { e.stopPropagation(); if (t === 'keydown' && i !== 'chIn') { if (e.key === 'Enter') { if (i === 'plRoom' || want) $('plJoin').click(); else if (!M.on) $('plMake').click(); else $(i).blur(); } if (e.key === 'Escape') panel(false); } });
  /* chat: L opens the line, Enter sends */
  const log = $('chLog'); function line(p, s, chat) { const d = document.createElement('div'); if (p) { const b = document.createElement('b'); b.textContent = p.n + (chat ? ': ' : ' '); b.style.color = p.id === M.id ? '#ffe08a' : COL[(p.id - 1) % COL.length]; d.append(b); } d.append(document.createTextNode(s)); if (!chat) d.className = 'sys'; log.append(d); while (log.children.length > 7) log.firstChild.remove(); setTimeout(() => d.classList.add('old'), 11000); }
  function chat(v) { if (v && !M.on) return; M.chat = v; $('chat').classList.toggle('open', v); walk.keys.clear(); const i = $('chIn'); i.value = ''; if (v) i.focus(); else i.blur(); }
  $('chIn').addEventListener('keydown', e => { if (e.key === 'Enter') { const s = $('chIn').value.trim().slice(0, 120); if (s) put('m' + s); chat(false); } else if (e.key === 'Escape') chat(false); }); $('chIn').addEventListener('blur', () => { if (M.chat) chat(false); }); $('chBtn').onclick = () => chat(true);
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || bigMap.on || missions.open || ['plName', 'plRoom', 'chIn'].includes(e.target.id)) return; if (e.code === 'KeyK') { e.preventDefault(); panel(); } else if (e.code === 'KeyL' && walk.on && M.on && !M.open) { e.preventDefault(); chat(true); } else if (e.code === 'Escape' && M.open) { e.stopImmediatePropagation(); panel(false); } }, true);
  addEventListener('pagehide', () => { const w = ws; ws = null; if (w) try { w.close(1000); } catch (e) {} });
  ui(); if (want) { note(`${want} xonasiga taklif qilindingiz. Ismingizni yozing va kiring`); setTimeout(() => panel(true), STATIC ? 0 : 900); }
  return Object.assign(M, { sendDay, BUS, METRO, PAL, AWAY, COL, ms, sitAt, line, say, note, store, extra: (...a) => put('s' + EXTRA + ',' + a.map(R2).join(',')), tick, tags, mini, big, go, leave, panel, VEH, twin, connect(c, n, f) { if (n) M.name = n; if (f !== undefined) M.fig = f; connect(c); } });
})();
