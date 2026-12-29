/* ============================== what the robot can do besides walking: long leaps, a rope that pulls it up, front legs that carry things, a greeting and a dance.
   Space: hold and let go to leap · left button: rope, or throw what it carries · right button: take and put down · X: greeting, twice: dance ============================== */
{ const o = robot, PI = Math.PI, $ = i => document.getElementById(i), B = document.body, V3 = THREE.Vector3, cl = THREE.MathUtils.clamp, hyp = Math.hypot, mix = (a, b, t) => a + (b - a) * t, nh = a => Math.atan2(Math.sin(a), Math.cos(a)), K = gun.kit, { surf, H0, LEG, paint: { metal, T, M, rod, ball } } = o, box = drive.kit.box;
  const GR = 24, REACH = 112, VR = 36, mine = () => drive.on && drive.v === o, real = () => o.y + HT(o.x, o.z), ground = LAYERS.ground.g;

  /* ---------- through the air: the same steps draw the arc before the leap and fly it ---------- */
  const TRY = [[0, 0], [2.3, 1.2], [2.3, -1.2], [-2.3, 1.2], [-2.3, -1.2]], CARRY = [[0, 0], [1.7, 1.2], [1.7, -1.2], [-1.7, 1.2], [-1.7, -1.2]];
  const solid = (x, Y, z, h, few) => { const s = Math.sin(h), c = Math.cos(h); for (let i = 0; i < (few ? 3 : 5); i++) { const [f, l] = TRY[i], X = x + s * f + c * l, Z = z + c * f - s * l, y = Y - HT(X, Z); if (y < -2.7 || hitTop(X, y + .95, Z, 4.6) !== null || !inPoly(X, Z, LIMIT)) return true; } return false; };
  const bed = (x, Y, z, h) => { const s = Math.sin(h), c = Math.cos(h), a = CARRY.map(([f, l]) => { const X = x + s * f + c * l, Z = z + c * f - s * l, H = HT(X, Z); return surf(X, Z, Y - H, .9) + H; }).sort((p, q) => q - p); return a[2]; };
  /* q: x, z, Y, vx, vy, vz, h. Returns true when it has come down */
  function move(q, dt, few) {
    const n = Math.max(1, Math.ceil(hyp(q.vx, q.vy, q.vz) * dt / (few ? 1.6 : .8))), d = dt / n; for (let i = 0; i < n; i++) {
      if (!q.pull) q.vy -= GR * d; if (q.push) { q.vx = q.push[0]; q.vz = q.push[1]; } const dx = q.vx * d, dz = q.vz * d, y1 = q.Y + (q.vy > 0 ? q.vy * d : 0);
      if (!solid(q.x + dx, y1, q.z + dz, q.h, few)) { q.x += dx; q.z += dz; } else { q.hit = true; const up = q.vy > 0 && !q.pull; if (!solid(q.x + dx, y1, q.z, q.h, few)) { q.x += dx; if (!up) q.vz *= .5; } else if (!solid(q.x, y1, q.z + dz, q.h, few)) { q.z += dz; if (!up) q.vx *= .5; } else if (!up) { q.vx *= .2; q.vz *= .2; } }
      q.Y += q.vy * d; if (q.vy <= 0 || q.pull) { const b = bed(q.x, q.Y - Math.min(0, q.vy * d), q.z, q.h); if (q.Y <= b) { q.Y = b; if (!q.pull || q.vy <= 0) return true; } }
    } return false;
  }
  const wet = (x, Y, z) => { const y = Y - HT(x, z); return y < .5 && y > -1.5 && inDeep(x, z); };
  const aimed = () => { const D = drive, a = (D.hs ?? o.h) + (D.look || 0), e = cl(.76 + (D.lookP || 0) * .75, .42, 1.3); return [a, e]; }, power = c => mix(12, 38, Math.sqrt(cl(c, 0, 1)));
  const start = c => { const [a, e] = aimed(), v = power(c); const q = { x: o.x, z: o.z, Y: real(), vx: Math.sin(a) * Math.cos(e) * v, vz: Math.cos(a) * Math.cos(e) * v, vy: Math.sin(e) * v, h: o.h, to: a }; return o.wl ? o.wallJump(q, v) : q; };

  /* ---------- arc and landing ring ---------- */
  const glow = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: .85, depthWrite: false, fog: false, toneMapped: false }), dotM = glow('#7ed491'), ringM = glow('#7ed491'), dots = new THREE.InstancedMesh(new THREE.SphereGeometry(.24, 8, 6), dotM, 26), ring = new THREE.Mesh(mergeGeometries([new THREE.RingGeometry(2.7, 3.1, 48), new THREE.RingGeometry(.5, .8, 24), ...[0, 1, 2, 3].map(i => new THREE.PlaneGeometry(.22, 1.1).translate(0, 2.0, 0).rotateZ(i * PI / 2))].map(g => g.toNonIndexed())).rotateX(-PI / 2), ringM); dots.frustumCulled = ring.frustumCulled = false; dots.visible = ring.visible = false; dots.renderOrder = ring.renderOrder = 6; ground.add(dots, ring);
  const M4 = new THREE.Matrix4(); let arcT = 0, plan = null, chg = 0, held = false;
  function arc(c) { const q = start(c), P = [[q.x, q.Y + 2.2, q.z]]; let t = 0, down = false; while (t < 5 && !down) { down = move(q, .05, true); t += .05; P.push([q.x, q.Y + 1, q.z]); } plan = { q, ok: down && !wet(q.x, q.Y, q.z) }; for (let i = 0; i < 26; i++) { const k = i / 26 * (P.length - 1), j = Math.floor(k), f = k - j, a = P[j], b = P[Math.min(P.length - 1, j + 1)]; dots.setMatrixAt(i, M4.makeTranslation(mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f))); } dots.instanceMatrix.needsUpdate = true; ring.position.set(q.x, q.Y + .14, q.z); const u = (a, b) => bed(q.x + a, q.Y + 1, q.z + b, 0); ring.rotation.set(cl(Math.atan2(u(0, -1.5) - u(0, 1.5), 3), -.7, .7), 0, cl(Math.atan2(u(1.5, 0) - u(-1.5, 0), 3), -.7, .7)); for (const m of [dotM, ringM]) m.color.set(plan.ok ? '#7ed491' : '#ff5a4a'); }
  function leap(c) { const q = start(c); if (plan && !plan.ok) { garage.say('Suvga sakrab boʻlmaydi'); return; } if (o.wl) o.loose(); o.lp = q; audio.hiss(); audio.thump(6 + 8 * c); drive.shake = .12; dust(o.x, real(), o.z, 8 + Math.round(c * 12)); }
  const dust = (x, Y, z, n) => { K.near(x, z); const road = drive.onRoad(x, z) ? .6 : 1; for (let i = 0; i < n * road; i++) { const a = Math.random() * 6.283, r = 1.5 + Math.random() * 3; K.bit(x + Math.cos(a) * r, Y + .3, z + Math.sin(a) * r, [Math.cos(a) * 5, 1 + Math.random() * 2, Math.sin(a) * 5], .7 + Math.random() * .7, 1.5, K.DUST, .4, 1.4, 3.4); } K.wake(); };
  o.fall = () => { const s = Math.sin(o.h), c = Math.cos(o.h); o.lp = { x: o.x, z: o.z, Y: real(), vx: s * o.v + c * o.vs, vz: c * o.v - s * o.vs, vy: 0, h: o.h, to: o.h }; };
  o.fly = dt => {
    const q = o.lp; if (q.pull) tug(q, dt); q.h = o.h; q.hit = false; const vy = q.vy, v0 = [q.vx, q.vz], down = move(q, dt), d = nh((q.to ?? o.h) - o.h); o.om = 0; o.vs = 0; o.h += d * Math.min(1, 5 * dt); o.x = q.x; o.z = q.z; o.y = q.Y - HT(q.x, q.z); o.v = hyp(q.vx, q.vz); q.t = (q.t || 0) + dt; if (!down && q.hit && !q.pull && !q.push && q.t > .25 && !H && o.grab(q, v0)) return;
    if (!down && q.t < 14) return; const v = o.v; o.lp = null; o.v = 0; if (wet(q.x, q.Y, q.z)) { audio.splash(); K.near(o.x, o.z); for (let i = 0; i < 60; i++) K.bit(o.x + K.R(3), q.Y + .2, o.z + K.R(3), [K.R(6), 6 + Math.random() * 9, K.R(6)], .8 + Math.random() * .5, 17, K.WATER, .5, 1.2, 2.2); K.wake(); if (safe) [o.x, o.z, o.y, o.h] = safe; o.gait.x = NaN; drive.fresh = true; garage.say('Robot suvda yura olmaydi, qirgʻoqqa qaytarildi'); return; }
    const p = cl(-vy / 36, 0, 1); o.soft = .12 + .3 * p; o.v = Math.cos((q.to ?? o.h) - o.h) > .8 ? Math.min(v * .4, 8) : 0; audio.thump(5 + 12 * p); for (let i = 0; i < 3; i++) audio.stomp(4, .5 + .4 * p); if (p > .2) { drive.shake = .1 + .25 * p; dust(o.x, q.Y, o.z, 6 + Math.round(16 * p)); }
  };
  let safe = null, safeT = 0;

  /* ---------- the rope ---------- */
  const lineG = new THREE.CylinderGeometry(.055, .055, 1, 6).rotateX(PI / 2).translate(0, 0, .5), lineM = drive.kit.S('#d8b13a', .6, .2), clawG = M([T(new THREE.CylinderGeometry(.13, .1, .5, 10).rotateX(PI / 2).translate(0, 0, -.2), '#3b4147'), ...[0, 1, 2].map(i => M([rod([0, 0, 0], [0, .42, .12], .05, .05, '#8b9195', 7), rod([0, .42, .12], [0, .22, .62], .05, .02, '#8b9195', 7)]).rotateZ(i * PI * 2 / 3))]);
  const cable = G => G.cable || (G.cable = (() => { const l = new THREE.Mesh(lineG, lineM), c = new THREE.Mesh(clawG, metal); l.frustumCulled = c.frustumCulled = false; l.visible = c.visible = false; ground.add(l, c); return { l, c }; })()), A = new V3(), D = new V3(), C = new V3();
  function string(G, x, Y, z, h, p) { const { l, c } = cable(G); l.visible = c.visible = !!p; if (!p) return; const s = Math.sin(h), k = Math.cos(h); if (G.fr) A.set(0, G.hh + 1.2, 2.7).applyQuaternion(G.fr.q).add(G.fr.O); else A.set(x + s * 2.7, G.by + 1.2, z + k * 2.7); C.set(...p); l.position.copy(A); l.lookAt(C); l.scale.set(1, 1, Math.max(.1, A.distanceTo(C))); c.position.copy(C); c.quaternion.copy(l.quaternion); }
  let rp = null, look = null, lookT = 0;
  /* what the cross points at behind the robot */
  const sightAt = () => { camera.updateMatrixWorld(); camera.getWorldDirection(D); A.copy(camera.position); A.y += HT(walk.p.x, walk.p.z); const skip = drive.cam ? 4 : hyp(A.x - o.x, A.z - o.z) * .9 + 4; A.addScaledVector(D, skip); const h = gun.ray(A, D, REACH + 20); return h && hyp(h.x - o.x, h.y - real() - 3, h.z - o.z) < REACH ? h : null; };
  function shoot() {
    const cling = o.lp && o.lp.hang || o.wl; if (rp && !cling) return cut(true); const h = sightAt(); if (!h) return garage.say('Arqon yetmaydi: yaqinroq joyni nishonga oling'); if (h.k === 'suv') return garage.say('Suvga ilinmaydi'); if (h.k === 'car' || h.k === 'mark') return garage.say('Bunga ilib boʻlmaydi'); const d = hyp(h.x - o.x, h.z - o.z, h.y - real() - 3); if (d < (cling ? 5 : 7) && h.y < real() + 5) return garage.say('Juda yaqin');
    rp = { p: [h.x, h.y, h.z], t: 0, T: d / 170, on: false, k: h.k, n: h.n }; audio.tone(1150, .1, .1); audio.tone(1500, .16, .07, .05); audio.hiss(); tellT = 0;
  }
  const cut = hop => { if (!rp) return; rp = null; tellT = 0; const q = o.lp; if (q && q.pull) { q.pull = null; o.gait.cling = 0; if (q.hang) { q.hang = false; const a = q.to ?? o.h; q.vx = -Math.sin(a) * 5; q.vz = -Math.cos(a) * 5; q.vy = 3; return; } if (hop) { q.vy = Math.max(q.vy, 6); } } };
  function tug(q, dt) {
    const G = o.gait; if (q.hang) { q.vx = q.vy = q.vz = 0; G.cling = 1; q.t = 0; return; }
    const [X, Y, Z] = q.pull, dx = X - q.x, dy = Y - q.Y - 1.5, dz = Z - q.z, d = hyp(dx, dy, dz) || 1, f = hyp(dx, dz) || 1; q.w = (q.w || 0) + dt; const e = Math.min(1, 3.2 * dt), v = VR * cl(d / 14, .45, 1); q.vx += (dx / d * v - q.vx) * e; q.vy += (dy / d * v - q.vy) * e; q.vz += (dz / d * v - q.vz) * e; q.to = f > 3 ? Math.atan2(dx, dz) : q.to;
    G.cling = q.wall ? cl(1.25 - d / 13, 0, 1) : 0;
    /* no way on for a moment: it hangs under something */
    q.s = (q.s ?? 0) * (1 - 2 * dt) + hyp(q.x - (q.lx ?? q.x), q.Y - (q.lY ?? q.Y), q.z - (q.lz ?? q.z)) * 2; q.lx = q.x; q.lY = q.Y; q.lz = q.z; if (d < 5.2 || f < 4.8 && Math.abs(dy) < 2.6 || q.w > 1 && q.s < 3 || q.w > 7) over(q, dx / f, dz / f);
  }
  /* at the wall: with one more push over the edge, if a roof lies within reach */
  function over(q, ux, uz) {
    const [X, , Z] = q.pull; let top = null; for (const k of [1.5, 3, 5]) { const x = X + ux * k, z = Z + uz * k, H = HT(x, z), y = q.Y - H, pr = PR; PR = .2; const a = hitTop(x, y - 1, z, 15); PR = pr; const r = Math.max(roofY(x, z), a ?? -1e9); if (r > y - 1.5 && r < y + 15) top = Math.max(top ?? -1e9, r + H); }
    /* a bare wall and no edge in reach: it holds on with its feet and waits for the next rope */
    if (top === null && q.wall && q.Y > bed(q.x, q.Y, q.z, q.h) + 3) { if (!H && o.grab(q, [ux, uz], true)) { q.pull = null; rp = null; tellT = 0; return; } q.hang = true; q.vx = q.vy = q.vz = 0; q.to = Math.atan2(ux, uz); o.gait.cling = 1; audio.stomp(3, .8); audio.stomp(5, .7); tellT = 0; return; }
    q.pull = null; rp = null; tellT = 0; o.gait.cling = 0;
    if (top !== null) { q.vy = Math.sqrt(2 * GR * Math.max(1.2, top + 2.4 - q.Y)); q.push = [ux * 8.5, uz * 8.5]; q.to = Math.atan2(ux, uz); q.t = 0; audio.hiss(); } else { q.vx *= .35; q.vz *= .35; q.vy = Math.min(q.vy, 5); }
  }

  /* ---------- things to carry: crate, barrel, block of concrete ---------- */
  const WD = '#b98a52', W2 = '#8d6536', KIND = [
    { n: 'Yogʻoch quti', x: 1.15, z: 1.15, h: 2.2, v: 26, g: () => { const l = [T(box(-1.05, 1.05, .08, 2.12, -1.05, 1.05), WD)]; for (const s of [-1, 1]) { for (const y of [0, 1.95]) l.push(T(box(-1.15, 1.15, y, y + .25, s * 1.02 - .13, s * 1.02 + .13), W2), T(box(s * 1.02 - .13, s * 1.02 + .13, y, y + .25, -1.15, 1.15), W2)); for (const t of [-1, 1]) l.push(T(box(s * 1.02 - .13, s * 1.02 + .13, .1, 2.1, t * 1.02 - .13, t * 1.02 + .13), W2)); l.push(T(new THREE.BoxGeometry(.24, 2.45, .1).rotateZ(.78).translate(0, 1.1, s * 1.08), W2), T(new THREE.BoxGeometry(.1, 2.45, .24).rotateX(.78).translate(s * 1.08, 1.1, 0), W2)); for (let i = 0; i < 3; i++) l.push(T(box(-1.06, 1.06, .62 + i * .5, .645 + i * .5, s * 1.052 - .01, s * 1.052 + .01), '#6f4f2b'), T(box(s * 1.052 - .01, s * 1.052 + .01, .62 + i * .5, .645 + i * .5, -1.06, 1.06), '#6f4f2b')); } return M(l); } },
    { n: 'Metall bochka', x: .8, z: .8, h: 2.15, v: 28, g: () => M([T(new THREE.CylinderGeometry(.74, .74, 2.1, 26).translate(0, 1.07, 0), '#2f6fa8'), ...[.04, .72, 1.42, 2.1].map(y => T(new THREE.TorusGeometry(.75, .055, 8, 28).rotateX(PI / 2).translate(0, y, 0), '#27598a')), T(new THREE.CylinderGeometry(.13, .13, .08, 12).translate(.4, 2.14, 0), '#c9ced1'), T(new THREE.CylinderGeometry(.755, .755, .3, 26, 1, true).translate(0, 1.07, 0), '#e9e4d6')]) },
    { n: 'Beton blok', x: 1.6, z: .8, h: 1.5, v: 17, g: () => M([T(box(-1.6, 1.6, .02, 1.5, -.8, .8), '#a9a59b'), T(box(-1.62, -1.1, .3, 1.2, -.82, .82), '#918d84'), T(box(1.1, 1.62, .3, 1.2, -.82, .82), '#918d84'), ...[-.6, .6].map(x => T(new THREE.TorusGeometry(.17, .045, 6, 14, PI).translate(x, 1.5, 0), '#3b4147'))]) },
    /* only the giant can lift this one */
    { n: 'Yuk konteyneri', x: 2.44, z: 12.1, h: 5.2, v: 74, g: () => { const c = '#1d6f86', d = '#155567', l = [T(box(-2.36, 2.36, .3, 5.1, -12, 12), c), T(box(-2.44, 2.44, 0, .36, -12.1, 12.1), d)]; for (const s of [-1, 1]) { for (const e of [-1, 1]) { l.push(T(box(s * 2.24 - .2, s * 2.24 + .2, 0, 5.2, e * 11.9 - .2, e * 11.9 + .2), d)); } l.push(T(box(s * 2.24 - .2, s * 2.24 + .2, 4.85, 5.2, -12.1, 12.1), d), T(box(-2.44, 2.44, 4.85, 5.2, s * 11.9 - .2, s * 11.9 + .2), d)); for (let i = -14; i <= 14; i++) l.push(T(box(s * 2.4 - .07, s * 2.4 + .07, .4, 4.85, i * .8 - .2, i * .8 + .2), d)); l.push(T(box(s * 1.2 - .06, s * 1.2 + .06, .5, 4.8, 12, 12.16), '#c9ced1'), T(box(s * .35 - .06, s * .35 + .06, .5, 4.8, 12, 12.16), '#c9ced1')); } return M(l); } }];
  const L = [], geo = k => KIND[k].geo || (KIND[k].geo = KIND[k].g()), CELL = 9; let uid = 1, skip = null;
  /* own 0 is mine, otherwise the friend's number */
  function make(k, x, Y, z, h, own = 0, id = uid++) { const m = new THREE.Mesh(geo(k), metal); m.receiveShadow = true; ground.add(m); const c = { id, own, k, x, z, Y, h, v: [0, 0, 0], live: true, m, K: KIND[k], ty: 0, len: KIND[k].z * 2, w: KIND[k].x * 2 }; L.push(c); set(c); yard(); return c; }
  const set = c => { c.m.position.set(c.x, c.Y, c.z); c.m.rotation.set(0, c.h, 0); c.y = c.Y - HT(c.x, c.z); }, drop = c => { c.m.removeFromParent(); const i = L.indexOf(c); if (i >= 0) L.splice(i, 1); yard(); };
  const yard = () => { drive.loads = L.filter(c => !c.live && !c.held); CARGO = L.length ? touch : null; drive.park(); };
  function touch(x, fy, z, h) { let t = null; for (const c of L) { if (c === skip || c.held) continue; const dx = x - c.x, dz = z - c.z; if (Math.abs(dx) > c.K.x + c.K.z + 1.5 || Math.abs(dz) > c.K.x + c.K.z + 1.5) continue; const s = Math.sin(c.h), k = Math.cos(c.h); if (Math.abs(dx * k - dz * s) > c.K.x + PR || Math.abs(dx * s + dz * k) > c.K.z + PR) continue; const y = c.Y - HT(x, z); if (y < fy + h && y + c.K.h > fy + .02) t = Math.max(t ?? -1e9, y + c.K.h); } return t; }
  /* what lies under a thing with these half sizes */
  const under = (x, Y, z, h, a, b, up = .7) => { const s = Math.sin(h), c = Math.cos(h), pr = PR; let t = -1e9; PR = .02; for (const [i, j] of [[0, 0], [.85, .85], [.85, -.85], [-.85, .85], [-.85, -.85]]) { const X = x + s * b * j + c * a * i, Z = z + c * b * j - s * a * i, H = HT(X, Z), y = Y - H; let g = drive.floor(X, Z, y); const d = deckAt(X, Z, y); if (d !== null && d > g && d < y + 1) g = d; const q = hitTop(X, y - 1.6, Z, 1.6 + up); if (q !== null && q > g && q <= y + up) g = q; const r = roofY(X, Z); if (r > g && r <= y + up) g = r; t = Math.max(t, g + H); } PR = pr; return t; };
  function fallAll(dt) {
    for (const c of [...L]) { if (c.held || !c.live) continue; skip = c; const v = c.v; v[1] -= 38 * dt; const n = Math.max(1, Math.ceil(hyp(...v) * dt / .8)); let end = false; for (let i = 0; i < n && !end; i++) { const X = c.x + v[0] * dt / n, Z = c.z + v[2] * dt / n, wall = hitTop(X, c.Y + .8 - HT(X, Z), Z, c.K.h - 1) !== null || !inPoly(X, Z, LIMIT); if (wall) { v[0] *= -.25; v[2] *= -.25; } else { c.x = X; c.z = Z; } c.Y += v[1] * dt / n; const g = under(c.x, c.Y - Math.min(0, v[1] * dt / n), c.z, c.h, c.K.x, c.K.z); if (c.Y <= g) { c.Y = g; const hit = -v[1]; if (hit > 5) { const d = hyp(c.x - walk.p.x, c.z - walk.p.z); if (d < 220) { audio.stomp(d, .5 + Math.min(.6, hit * .02)); if (c.k === 1) audio.ping(d); if (hit > 12) dust(c.x, g, c.z, 7); } } v[1] = hit > 7 ? hit * .22 : 0; v[0] *= .55; v[2] *= .55; if (!v[1] && hyp(v[0], v[2]) < .8) end = true; } } skip = null;
      if (wet(c.x, c.Y, c.z)) { if (hyp(c.x - walk.p.x, c.z - walk.p.z) < 200) audio.splash(); if (!c.own) send22(c, -1); drop(c); continue; } if (end) { c.live = false; c.v = [0, 0, 0]; if (!c.own) send22(c); yard(); } set(c); }
  }
  /* three things come along when the robot is called */
  function gift() {
    for (const c of L.filter(c => !c.own && !c.held && hyp(c.x - o.x, c.z - o.z) > 700)) { send22(c, -1); drop(c); } if (L.filter(c => !c.own && hyp(c.x - o.x, c.z - o.z) < 60).length > 2) return; for (const c of L.filter(c => !c.own && !c.held).slice(0, -6)) { send22(c, -1); drop(c); } let k = 0; const Y0 = real();
    for (const road of [0, 1]) for (let r = 9; r < 27 && k < 3; r += 3) for (let i = 0; i < 12 && k < 3; i++) { const a = o.h + i * PI / 6 + r, x = o.x + Math.sin(a) * r, z = o.z + Math.cos(a) * r, y = Y0 - HT(x, z), g = drive.floor(x, z, y); if (Math.abs(g - y) > 1.6 || g < .5 && inWater(x, z) || g < -.2 || !road && drive.onRoad(x, z) || traffic.at(x, z, g) || hitTop(x, g + .2, z, 30) !== null || roofY(x, z) > 1 || hyp(x - walk.p.x, z - walk.p.z) < 4 || L.some(c => hyp(c.x - x, c.z - z) < 4) || drive.all.some(v => v !== o && !drive.away(v) && drive.inBox(v, x, z, 2)) || [1.6, -1.6].some(e => hitTop(x + e, g + .2, z + e, 3) !== null)) continue; make(k, x, g + HT(x, z) + 26 + k * 5, z, a + k); k++; }
  }

  /* ---------- the front legs as hands ---------- */
  const CARS = [drive.all[0], drive.all[1], fleet.pat], size = c => c.K ? { x: c.K.x, z: c.K.z, h: c.K.h, veh: false } : { x: c.w / 2, z: c.len / 2, h: c.moto ? 2.2 : 2.6, veh: true }; let H = null, best = null, bestT = 0;
  const yOf = c => c.K ? c.Y : c.y + HT(c.x, c.z);
  /* nearest thing in front */
  function near() { const s = Math.sin(o.h), c = Math.cos(o.h); let b = null, m = 1e9; for (const q of [...L.filter(q => !q.live && !q.held && q.k !== 3), ...CARS.filter(v => !drive.away(v) && !(v.dz > .1))]) { const dx = q.x - o.x, dz = q.z - o.z; if (Math.abs(dx) > 14 || Math.abs(dz) > 14) continue; const f = dx * s + dz * c, l = dx * c - dz * s, S = size(q), e = Math.max(0, f - (S.veh ? S.z : 0)); if (f < 2 || e > 8.2 || Math.abs(l) > 4.4 || Math.abs(yOf(q) - real()) > 4.6) continue; const d = e + Math.abs(l) * 1.4; if (d < m) { m = d; b = q; } } return b; }
  /* where it is held: centre in front of the bow. Sideways things are turned to the nearest side */
  const hold = (S, x, by, z, h) => { const f = S.veh ? 3.5 + S.z : 5.0, s = Math.sin(h), c = Math.cos(h); return [x + s * f, by - (S.veh ? 1.0 : .7), z + c * f]; };
  const reach = (S, P, h, f) => { const s = Math.sin(h), c = Math.cos(h), w = (S.side ? S.z : S.x) + .12, b = S.veh ? -(S.z - 1.4) : 0, y = P[1] + S.h * (S.veh ? .34 : .5); for (const [i, l] of [[0, 1], [3, -1]]) f[i].ov = [P[0] + s * b + c * l * w, y, P[2] + c * b - s * l * w]; };
  function take() {
    if (o.lp || o.dz > .1) return; if (o.wl) return garage.say('Devorda yuk olib boʻlmaydi'); if (H) return put(); const q = near(); if (!q) return garage.say('Oldinda koʻtaradigan narsa yoʻq'); const S = size(q), a = nh(q.h - o.h), n = S.veh ? Math.round(a / PI) * PI : Math.round(a / (PI / 2)) * PI / 2; S.side = !S.veh && Math.abs(Math.round(a / (PI / 2)) % 2) === 1; if (q.own) { const p = q; net.extra(23, p.own, p.id); const c = make(p.k, p.x, p.Y, p.z, p.h); c.live = false; drop(p); return grab(c, S, n); } grab(q, S, n);
  }
  function grab(q, S, n) { q.held = true; if (q.K) { q.live = false; send22(q, -1); } else q.ghost = 1; H = { q, S, n, t: -.35, a: [q.x, yOf(q), q.z], ah: q.h, out: null }; yard(); audio.hiss(); garage.say((q.K ? q.K.n : q.moto ? 'Skuter' : 'Mashina') + ' koʻtarildi'); tellT = 0; gest = null; }
  function put() {
    if (H.t < 1 || H.out) return; const S = H.S, s = Math.sin(o.h), c = Math.cos(o.h), f = (S.veh ? 3.9 + S.z : 5.4), x = o.x + s * f, z = o.z + c * f, h = o.h + H.n, a = S.x, b = S.z, Y = under(x, real() + 3.2, z, h, a, b, 2), g = Y - real(), pr = PR; PR = .1; const full = [[0, 0], [.9, .9], [-.9, .9], [.9, -.9], [-.9, -.9]].some(([i, j]) => { const X = x + Math.sin(h) * b * j + Math.cos(h) * a * i, Z = z + Math.cos(h) * b * j - Math.sin(h) * a * i; return hitTop(X, Y + .3 - HT(X, Z), Z, S.h - .4) !== null || traffic.at(X, Z, Y - HT(X, Z)) || wet(X, Y, Z); }); PR = pr;
    if (full || g > (S.veh ? 1.4 : 4.8) || g < -4) return garage.say('Bu yerga qoʻyib boʻlmaydi'); H.out = [x, Y, z]; H.oh = h; H.t = 1; audio.hiss();
  }
  function release(v) { const q = H.q; q.held = false; H = null; o.gait.f[0].ov = o.gait.f[3].ov = null; tellT = 0; if (q.K) { q.live = true; q.v = v || [0, 0, 0]; } else { q.ghost = 0; q.y = Math.max(drive.seat(q, q.x, q.z), 0) ; q.y = drive.floor(q.x, q.z, q.y); { const d = deckAt(q.x, q.z, real() - HT(q.x, q.z)); if (d !== null && d > q.y) q.y = d; } q.v = 0; q.px = q.pz = undefined; drive.pose(q); q.sv = -2.5; } yard(); }
  function toss() { if (H.t < 1 || H.out) return; if (!H.q.K) return garage.say('Mashinani otib boʻlmaydi, oʻng tugma bilan qoʻying'); const [a] = aimed(), e = cl(.5 + (drive.lookP || 0) * .8, .1, 1.1), v = H.q.K.v; audio.hiss(); audio.thump(6); o.soft = .15; release([Math.sin(a) * Math.cos(e) * v, Math.sin(e) * v, Math.cos(a) * Math.cos(e) * v]); }
  /* a load in the hands needs room, too */
  o.load = (x, z, h, B0) => { if (!H || H.t < .5) return false; const S = H.S, s = Math.sin(h), c = Math.cos(h), P = hold(S, x, 0, z, h), a = S.side ? S.z : S.x, b = S.side ? S.x : S.z, was = hold(S, o.x, 0, o.z, o.h), s0 = Math.sin(o.h), c0 = Math.cos(o.h); for (const j of S.veh ? [-.6, 0, .6, 1] : [0, 1]) for (const i of [-1, 0, 1]) { const X = P[0] + s * b * j + c * a * i, Z = P[2] + c * b * j - s * a * i, X0 = was[0] + s0 * b * j + c0 * a * i, Z0 = was[2] + c0 * b * j - s0 * a * i, f = (X, Z, b0) => hitTop(X, b0 + 1.9 - HT(X, Z), Z, 2) !== null || HT(X, Z) - b0 > 3; if (f(X, Z, B0) && !f(X0, Z0, real())) return true; } return false; };
  function carry(dt) {
    const G = o.gait, q = H.q, S = H.S, e = t => t * t * (3 - 2 * t), at = P => { if (q.K) { [q.x, q.Y, q.z] = P; q.m.position.set(...P); q.m.rotation.set(0, q.h, 0); } else { q.x = P[0]; q.z = P[2]; q.y = P[1] - HT(P[0], P[2]); q.g.position.set(...P); q.g.quaternion.setFromAxisAngle(UP, q.h); q.g.visible = true; q.s.visible = false; } }; let P;
    if (H.out) { H.t -= dt / .8; const k = e(cl(1 - H.t, 0, 1)), a = hold(S, o.x, G.by, o.z, o.h); P = [mix(a[0], H.out[0], k), mix(a[1], H.out[1], k) + Math.sin(k * PI) * .4, mix(a[2], H.out[2], k)]; q.h = H.oh; if (H.t <= 0) { at(H.out); if (!q.K) q.s.visible = true; release(); return; } }
    else { H.t = Math.min(1, H.t + dt / (H.t < 0 ? 1 : .75)); const k = e(cl(H.t, 0, 1)), b = hold(S, o.x, G.by, o.z, o.h); P = k >= 1 ? b : [mix(H.a[0], b[0], k), mix(H.a[1], b[1], k) + Math.sin(k * PI) * .5, mix(H.a[2], b[2], k)]; q.h = k >= 1 ? o.h + H.n : H.ah + nh(o.h + H.n - H.ah) * k; }
    at(P); reach(S, P, o.h, G.f);
  }
  const UP = new V3(0, 1, 0);

  /* ---------- greeting and dance ---------- */
  let gest = null; const TUNE = [392, 523, 659, 523, 440, 587, 698, 587, 392, 523, 659, 784, 698, 587, 523, 0], BEAT = .36;
  function greet() { if (H || o.lp || o.wl || rp || o.dz > .1) return; if (gest && gest.k === 1) { gest = { k: 2, t: 0, n: -1 }; garage.say('Robot raqsga tushyapti'); } else if (!gest) { gest = { k: 1, t: 0 }; audio.hiss(); audio.tone(660, .16, .14); audio.tone(880, .22, .14, .16); } tellT = 0; }
  /* the same for a friend's robot */
  function act(G, g, x, Y, z, h, loud) {
    const s = Math.sin(h), c = Math.cos(h), at = (l, f, y) => [x + s * f + c * l, Y + y, z + c * f - s * l], F = G.f; if (g.k === 1) { const t = g.t; F[3].ov = t > 2.3 ? null : at(-2.9 + Math.sin(t * 9) * .9, 4.4, 6.6); G.sway = [Math.sin(cl(t / 2.4, 0, 1) * PI) * .25, 0, 0, Math.sin(cl(t / 2.4, 0, 1) * PI) * .1]; return t < 2.5; }
    const n = Math.floor(g.t / BEAT), u = g.t / BEAT, w = Math.sin(u * PI), T = 26; if (n !== g.n && n < T) { g.n = n; if (loud) { const f = TUNE[n % 16]; if (f) audio.tone(f, .3, .13 * loud); audio.tone(n % 2 ? 98 : 131, .22, .2 * loud); audio.stomp(6 / loud, .45); } }
    const fade = Math.min(1, u / 2, Math.max(0, T - u) / 2); G.sway = [Math.sin(u * PI / 2) * .65 * fade, -Math.abs(w) * .5 * fade, Math.sin(u * PI / 2) * .26 * fade, Math.sin(u * PI / 2) * -.16 * fade]; for (const f of F) f.ov = null; if (u < T - 1) { const m = Math.floor(u / 4) % 3, up = Math.max(0, w); if (m === 0) { const i = [0, 3][n % 2]; F[i].ov = at(Math.sign(LEG[i][2]) * 3.4, 4.6, 1.2 + 3.2 * Math.abs(w)); } else if (m === 1) { const i = [1, 4, 2, 5][n % 4]; F[i].ov = at(LEG[i][2] * 1.05, LEG[i][3], .4 + 1.8 * Math.abs(w)); } else { F[0].ov = at(2.6 + Math.sin(u * PI) * .8, 4.2, 6.4); F[3].ov = at(-2.6 + Math.sin(u * PI) * .8, 4.2, 6.4); } }
    return u < T;
  }
  const calm = G => { G.sway = null; for (const f of G.f) f.ov = null; };

  /* ---------- keys, buttons, bar ---------- */
  const ok = () => mine() && walk.on && !bigMap.on && !missions.open && !net.open; let free = false; document.addEventListener('pointerlockerror', () => free = true);
  const left = () => { if (!ok() || o.dz > .1) return; if (H) toss(); else shoot(); }, right = () => { if (ok()) take(); };
  addEventListener('mousedown', e => { if (!ok() || !(walk.locked || free && e.target === canvas)) return; if (e.button === 0) left(); if (e.button === 2) right(); if (e.button !== 1) e.preventDefault(); }); addEventListener('contextmenu', e => { if (mine() && walk.on) e.preventDefault(); });
  addEventListener('keydown', e => { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || !ok()) return; if (e.code === 'KeyX') greet(); });
  for (const [id, f] of [['rbRope', left], ['rbArm', right], ['rbHi', greet]]) $(id).addEventListener('pointerdown', e => { e.preventDefault(); f(); }); const bar = $('rbBar');
  o.wish = (dt, on) => {
    if (on && !o.lp && !o.wl && !(o.dz > .1)) o.sense(dt, H);
    if (o.dz > 20 && !o.given) { o.given = true; o.due = true; } if (!(o.dz > .1)) { if (o.due) { o.due = false; gift(); } o.given = false; }
    const press = on && (walk.keys.has('Space') || walk.brake) && !(o.dz > .1); if (press && !o.lp && !gest) { if (!held) { chg = 0; plan = null; } held = true; chg = Math.min(1, chg + dt / 1.05); o.charge = Math.max(.01, chg); } else { if (held && !press && !o.lp && on) leap(chg); held = press; o.charge = 0; if (press && gest) { gest = null; calm(o.gait); } }
    if (press && o.lp && o.lp.pull) cut(true); o.soft = Math.max(0, o.soft - dt);
    const show = on && o.charge > .06; if (show) { if ((arcT -= dt) < 0) { arcT = .07; arc(o.charge); } } dots.visible = ring.visible = show && !!plan; if (show || on && bar.style.display === 'block') { bar.style.display = show ? 'block' : 'none'; bar.firstElementChild.style.width = Math.round(o.charge * 100) + '%'; bar.lastElementChild.textContent = show && plan ? Math.round(hyp(plan.q.x - o.x, plan.q.z - o.z) / 2) + ' m' : ''; }
    if (on && !o.lp && !(o.dz > 0) && (safeT -= dt) < 0) { safeT = .4; if (!wet(o.x, real(), o.z)) safe = [o.x, o.z, o.y, o.h]; }
    if (rp) { rp.t += dt; if (!rp.on && rp.t >= rp.T) { rp.on = true; const d = hyp(...rp.p.map((v, i) => v - [o.x, 0, o.z][i] * (i === 1 ? 0 : 1)).filter((_, i) => i !== 1)); audio.thump(5); audio.ping(8); if (o.wl) { o.loose(); o.gait.cling = 0; } const q = o.lp || { x: o.x, z: o.z, Y: real(), vx: 0, vy: 0, vz: 0, h: o.h }; if (!o.lp) q.vy = 9; q.pull = rp.p; q.hang = false; q.wall = rp.k === 'devor' && rp.n && Math.abs(rp.n.y) < .5; q.w = 0; q.s = 9; q.t = 0; q.push = null; q.to = Math.atan2(rp.p[0] - o.x, rp.p[2] - o.z); q.lx = undefined; o.lp = q; } if (!on) cut(); }
    const G = o.gait; if (H) carry(dt); G.grip += ((H ? 1 : 0) - G.grip) * Math.min(1, 9 * dt); if (gest) { gest.t += dt; if (!on || o.lp || H) { gest = null; calm(G); } else { if (gest.k === 2 && gest.t > 3 && gest.t < 7.2) o.h += 1.5 * dt; if (!act(G, gest, o.x, real(), o.z, o.h, 1)) { gest = null; calm(G); } } }
    /* what the hands could take now */
    if (on && (bestT -= dt) < 0) { bestT = .2; best = !H && !o.lp && !o.wl ? near() : null; const T = coarse ? '' : o.wl && !rp ? o.wl.flat ? '' : '<kbd>W</kbd><kbd>S</kbd> devor boʻylab <kbd>Probel</kbd> devordan sakrash' : H ? H.q.K ? '<kbd>Oʻng tugma</kbd> qoʻyish <kbd>Chap tugma</kbd> otish' : '<kbd>Oʻng tugma</kbd> qoʻyish' : best ? `<kbd>Oʻng tugma</kbd> olish: ${best.K ? best.K.n.toLowerCase() : best.name}` : o.lp && o.lp.hang ? '<kbd>Chap tugma</kbd> balandroqqa arqon <kbd>Probel</kbd> tushish' : rp ? '<kbd>Chap tugma</kbd> arqonni uzish' : ''; o.hint = T; B.classList.toggle('rbload', !!H); $('rbArm').textContent = H ? 'Qoʻyish' : 'Olish'; $('rbRope').textContent = H ? 'Otish' : rp && !(o.lp && o.lp.hang) ? 'Uzish' : 'Arqon'; $('rbArm').classList.toggle('lit', !!H || !!best); }
  };
  o.show = dt => { const p = rp && (rp.on ? rp.p : (() => { const k = cl(rp.t / rp.T, 0, 1); return [mix(o.x, rp.p[0], k), mix(o.gait.by + 1, rp.p[1], k), mix(o.z, rp.p[2], k)]; })()); string(o.gait, o.x, 0, o.z, o.h, p); };
  o.left = () => { if (H) { const q = H.q; if (!q.K) q.s.visible = true; release(); } cut(); gest = null; calm(o.gait); o.hint = ''; held = false; dots.visible = ring.visible = false; bar.style.display = 'none'; B.classList.remove('rbload'); if (o.wl) o.wallOff(); if (o.lp) { o.lp = null; o.y = surf(o.x, o.z, o.y, 1.4); } };
  o.halt = () => { cut(); if (o.wl) o.wallOff(); if (o.lp) { o.lp = null; o.y = drive.floor(o.x, o.z, o.y); } o.gait.cling = 0; };
  o.clear = () => { o.left(); string(o.gait, 0, 0, 0, 0, null); }; o.live = dt => { if (L.length) fallAll(dt); chat(dt); for (const G of PALS) if (net.ms() - G.seen > 500) { PALS.delete(G); string(G, 0, 0, 0, 0, null); if (G.box) G.box.removeFromParent(); G.box = null; G.kn = 0; calm(G); } };

  /* ---------- friends: 21 what my robot does, 22 where my things lie, 23 I take one of yours ---------- */
  let tellT = 0, told = '', peers = 0, turn = 0, turnT = 0; const send22 = (c, k) => { if (net.on) net.extra(22, c.id, k ?? c.k, c.x, c.Y, c.z, c.h); };
  function chat(dt) {
    if (!net.on) { if (L.some(c => c.own)) for (const c of L.filter(c => c.own)) drop(c); return; } const k = H ? H.q.K ? 1 + H.q.k : 10 + net.VEH.indexOf(H.q) : 0, g = gest ? gest.k : 0, m = [rp ? o.gait.cling > .5 ? 2 : 1 : 0, ...(rp ? rp.p : [0, 0, 0]), k, g, H ? H.n : 0], s = m.map(v => Math.round(v * 10)).join(); if ((tellT -= dt) < 0 && (s !== told || k || rp) && net.peers.size) { tellT = 1.2; told = s; net.extra(21, ...m); }
    if (net.peers.size !== peers) { peers = net.peers.size; turn = 0; for (const c of L.filter(c => c.own && !net.peers.has(c.own))) drop(c); told = ''; } const my = L.filter(c => !c.own && !c.live && !c.held); if (my.length && (turnT -= dt) < 0) { turnT = turn < my.length * 2 ? .3 : 9; send22(my[turn++ % my.length]); }
  }
  o.hear = (p, v) => {
    if (v[0] === 21) { const [, on, x, y, z, k, g, n] = v, a = p.rb || (p.rb = {}); a.rope = on ? [x, y, z] : null; a.wall = on === 2; a.k = k; a.n = n; if (g && a.g !== g) a.gest = { k: g, t: 0, n: -1 }; a.g = g; if (!g) a.gest = null; a.at = net.ms(); return; }
    if (v[0] === 22) { const [, id, k, x, Y, z, h] = v; let c = L.find(c => c.own === p.id && c.id === id); if (k < 0) { if (c) drop(c); return; } if (!KIND[k] || L.length > 60) return; if (!c) { c = make(k, x, Y, z, h, p.id, id); c.live = false; } else if (hyp(c.x - x, c.Y - Y, c.z - z) > .05) { [c.x, c.Y, c.z, c.h] = [x, Y, z, h]; } set(c); yard(); return; }
    if (v[0] === 23 && v[1] === net.id) { const c = L.find(c => !c.own && c.id === v[2]); if (c && !c.held) { send22(c, -1); drop(c); } }
  };
  const PALS = new Set(); o.pal = (p, t, G, h, dt) => {
    const a = p.rb; if (!a) return; PALS.add(G); G.seen = net.ms(); if (a.gest) { a.gest.t += dt; const d = hyp(p.x - walk.p.x, p.z - walk.p.z); if (!act(G, a.gest, p.x, p.y, p.z, h, d < 90 ? Math.max(.15, 1 - d / 90) : 0)) a.gest = null; if (!a.gest) calm(G); }
    if (a.k !== G.kn) { if (G.box) G.box.removeFromParent(); G.box = null; G.kn = a.k; if (a.k) { if (a.k < 10) { const c = KIND[a.k - 1]; if (c) { G.box = new THREE.Mesh(geo(a.k - 1), metal); G.S = { x: c.x, z: c.z, h: c.h, veh: false }; } } else { const c = net.VEH[a.k - 10]; if (c) { G.box = c.g.clone(true); G.box.visible = true; G.S = size(c); } } if (G.box) { ground.add(G.box); G.S.side = !G.S.veh && Math.abs(Math.round((a.n || 0) / (PI / 2)) % 2) === 1; } } else { G.f[0].ov = G.f[3].ov = null; } }
    if (G.box) { const P = hold(G.S, p.x, G.by, p.z, h); G.box.position.set(...P); G.box.quaternion.setFromAxisAngle(UP, h + (a.n || 0)); reach(G.S, P, h, G.f); G.box.visible = t.g.visible; } G.grip += ((G.box ? 1 : 0) - G.grip) * Math.min(1, 8 * dt); string(G, p.x, 0, p.z, h, t.g.visible ? a.rope : null); G.cling = a.wall ? 1 : 0;
  };
  o.kit = { L, KIND, geo, under, yard, send22, make, leap, arc, shoot, take, toss, greet, near, sightAt, move, bed, solid, get H() { return H; }, get rp() { return rp; }, get plan() { return plan; }, get gest() { return gest; }, gift };
}
