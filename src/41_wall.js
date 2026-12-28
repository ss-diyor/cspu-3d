/* ============================== the six-legged robot on walls: it walks up a wall, along it, around its corners, over the edge onto the roof and back down again, and under a ceiling.
   Everything hangs on `go`: a point that slides over the surface of the world like an ant and takes its direction along around every edge. The centre, four feelers for the pose of the body and the places of the feet all use it ============================== */
{ const o = robot, PI = Math.PI, V3 = THREE.Vector3, QT = THREE.Quaternion, cl = THREE.MathUtils.clamp, hyp = Math.hypot, mix = (a, b, t) => a + (b - a) * t, { LEG, OFF, TRI, H0, IM, joints, pump, surf } = o, UP = new V3(0, 1, 0), ZZ = new V3(0, 0, 1), ONE = new V3(1, 1, 1), real = () => o.y + HT(o.x, o.z);
  const SK = .05, ST = .22, LI = 1.6, STEP = .9, M4 = new THREE.Matrix4(), qa = new QT(), qb = new QT(), va = new V3(), vb = new V3(), vc = new V3();
  /* ---------- feeling the world ---------- */
  const sol = (x, Y, z) => hitTop(x, Y - HT(x, z) - .05, z, .1) !== null;
  /* how far along d something solid begins; 0: already inside, -1: nothing */
  function cast(p, d, len) {
    const pr = PR; PR = SK; try { if (sol(p.x, p.y, p.z)) return 0; for (let a = 0; a < len;) { const q = Math.min(a + ST, len); if (sol(p.x + d.x * q, p.y + d.y * q, p.z + d.z * q)) { let hi = q; for (let i = 0; i < 7; i++) { const m = (a + hi) / 2; sol(p.x + d.x * m, p.y + d.y * m, p.z + d.z * m) ? hi = m : a = m; } return Math.max(hi, 1e-4); } a = q; } return -1; } finally { PR = pr; }
  }
  const at = (p, d, t) => new V3(p.x + d.x * t, p.y + d.y * t, p.z + d.z * t);
  /* which way the surface faces that a ray met at depth t: four more rays beside it */
  function face(p, d, t) {
    const u = Math.abs(d.y) < .9 ? new V3().crossVectors(d, UP).normalize() : new V3(1, 0, 0).addScaledVector(d, -d.x).normalize(), v = new V3().crossVectors(d, u), s0 = Math.max(0, t - .6), T = t - s0, e = .28, S = at(p, d, s0), n = d.clone().negate();
    for (const w of [u, v]) { const f = k => { const q = cast(vc.copy(S).addScaledVector(w, k), d, T + .7); return q > 0 ? (q - T) / k : null; }, a = f(e), b = f(-e), k = a !== null && b !== null ? Math.abs(a - b) < .25 ? (a + b) / 2 : Math.abs(a) < Math.abs(b) ? a : b : a ?? b ?? 0; n.addScaledVector(w, cl(k, -3, 3)); }
    n.normalize(); if (Math.abs(n.y) < .04) { n.y = 0; n.normalize(); } else if (n.y > .9995) n.set(0, 1, 0); return n;
  }
  const wetAt = (p, n) => { const x = p.x + n.x, z = p.z + n.z, y = p.y - HT(x, z); return y < .7 && y > -9 && inDeep(x, z); };
  /* an opening: a little below the surface something solid lies on both sides, along the way or across it */
  const GAP = 7.6, gap = (P, N, D, s) => { const c = at(at(P, D, s), N, -.35), X = new V3().crossVectors(N, D), w = (d, l) => { const q = cast(c, d, l); return q < 0 ? 99 : q; }; const a = w(D, GAP); if (a < 99 && a + w(D.clone().negate(), GAP) < GAP) return true; const b = w(X, GAP); return b < 99 && b + w(X.negate(), GAP) < GAP && (N.y < .7 || a < 99); };
  /* a crate, a barrel, a bench: the body goes over it */
  const over = (P, N, D, s) => { const h = at(P, N, 3); return cast(h, D, s + .5) < 0; };
  /* a foot needs something to stand on: beside an opening it takes the nearest edge */
  function hold(g) { if (!g.air) return g; const X = new V3().crossVectors(g.n, g.d), dn = g.n.clone().negate(), T = at(g.p, g.n, .8); for (const r of [.7, 1.3, 1.9, 2.6]) for (let i = 0; i < 8; i++) { const a = i * PI / 4, S = T.clone().addScaledVector(g.d, -Math.cos(a) * r).addScaledVector(X, Math.sin(a) * r), t = cast(S, dn, 1.5); if (t > 0) { g.p.copy(at(S, dn, t)); g.air = false; return g; } } return g; }
  /* slide from p (surface facing n) along d for the way r. strict: for the body, which cannot climb a pole or pass where the way is too low */
  function go(p, n, d, r, strict) {
    const P = p.clone(), N = n.clone(), D = d.clone().addScaledVector(n, -d.dot(n)).normalize(), q = new QT(); let stop = false, k = 0, air = false;
    const turn = m => { qa.setFromUnitVectors(N, m); D.applyQuaternion(qa); q.premultiply(qa); N.copy(m); D.addScaledVector(N, -D.dot(N)).normalize(); };
    while (r > 1e-4 && k++ < 26) {
      const s = Math.min(r, STEP), P0 = P.clone(), N0 = N.clone(), D0 = D.clone(), q0 = q.clone(); let li = LI, bk = .3, A = at(P, N, li), S = at(A, D, -bk), t = cast(S, D, s + bk);
      for (const h of [LI, .9, .35]) { if (t !== 0) break; li = h; bk = 0; S = A = at(P, N, li); t = cast(A, D, s); } if (t === 0) { if (strict && over(P, N, D, s)) { P.addScaledVector(D, s); r -= s; air = true; continue; } stop = 1; break; }
      if (t > 0) {      // a wall ahead: an inner corner
        const Q = at(S, D, t), m = face(S, D, t), dm = D.dot(m); if (m.dot(N) < .97 && dm < -.05) {
          const tc = cl(vb.subVectors(Q, P).dot(m) / dm, 0, Math.max(0, t - bk + .02)); if (strict) { const w = new V3().crossVectors(N, D), T = t - bk; let ok = false; for (const e of [1.5, -1.5]) if (cast(at(A, w, e), D, T + 1.7) >= 0) ok = true; if (!ok) { if (over(P, N, D, s)) { P.addScaledVector(D, s); r -= s; air = true; continue; } P.addScaledVector(D, Math.max(0, tc - .1)); stop = 2; break; } }
          P.addScaledVector(D, tc); r -= tc; turn(m); const e = Math.min(Math.max(r, .02), .12); P.addScaledVector(D, e); r -= e; { const pr = PR; PR = SK; for (let i = 0; i < 14; i++) { const a = at(P, N, LI); if (!sol(a.x, a.y, a.z)) break; P.addScaledVector(D, .2); r -= .2; } PR = pr; } continue; } }      // out of a sharp corner
      const B = at(A, D, s), dn = N.clone().negate(); let c; air = false; { const pr = PR; PR = SK; const a = at(B, dn, li - .04), b = at(B, dn, li + .04); c = !sol(B.x, B.y, B.z) && !sol(a.x, a.y, a.z) && sol(b.x, b.y, b.z) ? -2 : 0; PR = pr; }
      if (c === -2) { P.addScaledVector(D, s); r -= s; }      // flat, straight on
      else if ((c = cast(B, dn, li + 1.05)) >= 0) { if (c === 0) { stop = 3; break; } const m = face(B, dn, c), Q = at(B, dn, c), dm = D.dot(m), tc = Math.abs(dm) > .1 ? vb.subVectors(Q, P).dot(m) / dm : -1; if (tc > -.01 && tc < s) { P.addScaledVector(D, Math.max(0, tc)); r -= Math.max(0, tc); turn(m); const e = Math.min(Math.max(r, .02), .1); P.addScaledVector(D, e); r -= e; } else { P.copy(Q); r -= s; if (m.dot(N) < .9992) turn(m); } }      // a slope begins, or a step
      else if (gap(P, N, D, s)) { P.addScaledVector(D, s); r -= s; air = true; }      // a window or a narrow gap: the legs reach across
      else {
        const S2 = at(at(P, D, s), N, -.3), D2 = D.clone().negate(), t3 = cast(S2, D2, s + .6); if (t3 <= 0) { stop = 4; break; }      // an outer edge: the surface goes on around it
        const Q = at(S2, D2, t3), m = face(S2, D2, t3), dm = D.dot(m); if (m.dot(N) > .93 || dm < .15) { stop = 5; break; } const tc = cl(vb.subVectors(Q, P).dot(m) / dm, 0, s); P.addScaledVector(D, tc); r -= tc; turn(m); const e = cl(r, 0, .3); P.addScaledVector(D, e); r -= e; if (e < .02) P.addScaledVector(D, .02);
      }
      if (wetAt(P, N) && !wetAt(P0, N0) || !inPoly(P.x, P.z, LIMIT) || strict && N.y > .7 && busy(P, P0)) { P.copy(P0); N.copy(N0); D.copy(D0); q.copy(q0); stop = 6; break; }
    }
    return { p: P, n: N, d: D, q, stop, air, left: Math.max(0, r) };
  }
  /* on the flat other vehicles stand in the way */
  const busy = (P, P0) => { const y = P.y - HT(P.x, P.z); if (traffic.at(P.x, P.z, y) && !traffic.at(P0.x, P0.z, y)) return true; for (const q of drive.all) if (q !== o && !drive.away(q) && Math.abs(q.y - y) < 4 && drive.inBox(q, P.x, P.z, 2) && !drive.inBox(q, P0.x, P0.z, 2)) return true; return false; };

  /* ---------- the frame of the body: O under it on the surface, q its turn; C, N, F: where the centre really is ---------- */
  const side = (N, F) => new V3().crossVectors(N, F), basis = (n, f) => { const x = side(n, f).normalize(), z = new V3().crossVectors(x, n); return new QT().setFromRotationMatrix(M4.makeBasis(x, n, z)); };
  function pose(W) {
    const { C, N, F } = W, X = side(N, F), e = (d, r) => { const g = go(C, N, d, r); if (g.left > .01) g.p.addScaledVector(g.d, g.left * .6); return g; }, f = e(F, 3), b = e(va.copy(F).negate().clone(), 3), l = e(X, 2.3), r = e(va.copy(X).negate().clone(), 2.3); W.S = [f, b, l, r];
    const z = f.p.clone().sub(b.p), x = l.p.clone().sub(r.p), n = new V3().crossVectors(z, x).normalize(); if (!(n.dot(N) > .25)) n.copy(N); n.lerp(N, .12).normalize(); z.addScaledVector(n, -z.dot(n)); if (z.lengthSq() < .5) z.copy(F).addScaledVector(n, -F.dot(n)); z.normalize();
    const a = f.p.clone().add(b.p).add(l.p).add(r.p).multiplyScalar(.25).sub(C).dot(n); return [C.clone().addScaledVector(n, a > 0 ? a : a * .3), basis(n, z)];
  }
  /* which way a robot on a wall "looks" for the camera: towards the wall, on the flat ahead */
  const nq = new V3(), fq = new V3(), head = (q, was) => { nq.copy(UP).applyQuaternion(q); fq.copy(ZZ).applyQuaternion(q); const h = hyp(nq.x, nq.z), t = cl((h - .3) / .45, 0, 1), w = t * t * (3 - 2 * t), l = hyp(fq.x, fq.z) || 1, x = -nq.x / (h || 1) * w + fq.x / l * (1 - w), z = -nq.z / (h || 1) * w + fq.z / l * (1 - w); return hyp(x, z) < .12 ? was : Math.atan2(x, z); }; o.headOf = head;

  /* ---------- the legs, for mine and for a friend's ---------- */
  const inv = new QT(), J = new V3(), SC = new V3();
  function legs(G, W, want, dt, land, sq = 0) {
    const F = G.f, { C, N, O, q } = W, X = side(N, W.F); G.hh += (want - G.hh) * Math.min(1, 5 * dt); const wide = 1 + (H0 - G.hh) * .09, u = Math.max(hyp(W.v, W.vs), Math.abs(W.om) * 4.6), go1 = u > .35, k = Math.min(1, u / 15), sw = mix(.28, .4, Math.min(1, u / 9)), L = mix(1.7, 3.7, k), T = Math.min(1.7, L / ((1 - sw) * Math.max(u, .4)));
    const was = G.ph; if (go1) G.ph = (G.ph + dt / T) % 1; G.mv += ((go1 ? 1 : 0) - G.mv) * Math.min(1, 8 * dt); const step1 = G.ph < was ? G.ph + 1 : G.ph; inv.copy(q).invert(); G.x = O.x; G.y = O.y; G.z = O.z; G.h = 2 * Math.atan2(q.y, q.w); pump(G, was, go1, u);
    const vel = va.copy(W.F).multiplyScalar(W.v).addScaledVector(X, W.vs).clone(), home = (i, left, a) => { const off = new V3().addScaledVector(X, LEG[i][2] * wide).addScaledVector(W.F, LEG[i][3] * wide); if (W.om) off.applyQuaternion(qa.setFromAxisAngle(N, W.om * left)); const st = new V3().crossVectors(N, off).multiplyScalar(W.om).add(vel).multiplyScalar(a); if (st.length() > 2.2) st.setLength(2.2); off.addScaledVector(vel, left).add(st); const d = off.length(); return hold(go(C, N, off.divideScalar(d), d)); };
    const start = (f, d) => { if (f.t >= 0) return; f.t = 0; f.d = d; f.a = [f.x, f.y, f.z]; f.na = (f.nn || N).clone(); f.nb = f.na; f.n = 0; }; let busy1 = false; F.forEach(f => { f.ov = null; f.l = null; busy1 = busy1 || f.t >= 0; });
    if (W.fresh) { W.fresh = false; F.forEach((f, i) => { f.t = -1; start(f, .12 + (i % 3) * .05); }); }
    F.forEach((f, i) => {
      if (f.t < 0) { J.set(f.x, f.y, f.z).sub(O).applyQuaternion(inv); const far = hyp(J.x - LEG[i][2] * wide, J.z - LEG[i][3] * wide, Math.max(0, Math.abs(J.y) - 2)); if (go1) { const a = OFF[i] < was ? OFF[i] + 1 : OFF[i]; if (step1 > was && a >= was && a < step1) start(f, Math.max(.11, sw * T)); else if (far > L * .5 + 2) start(f, .16); } else if (!busy1 && TRI[i] === G.tri && far > .45 && (f.wt = (f.wt || 0) - dt) < 0) { f.wt = .5; const g = home(i, 0, 0); if (hyp(g.p.x - f.x, g.p.y - f.y, g.p.z - f.z) > .4) start(f, .32); } }
      if (f.t >= 0) {
        if (f.n === 0 || f.n === 1 && f.t > .5) { f.n++; const left = Math.max(0, 1 - f.t) * f.d, g = home(i, left, go1 ? (1 - sw) * T * .5 : 0); f.b = [g.p.x, g.p.y, g.p.z]; f.nb = g.n; }
        f.t += dt / f.d; if (f.t >= 1) { f.t = -1; [f.x, f.y, f.z] = f.b; f.nn = f.nb.clone(); if (land) land(f, u); } else {
          const e = f.t * f.t * (3 - 2 * f.t), up = J.copy(f.na).add(f.nb), dd = f.na.dot(f.nb), h = .62 + .3 * k + (1 - dd) * 1.15, w = Math.pow(Math.sin(PI * f.t), .8) * h; if (up.lengthSq() < .1) up.copy(N); up.normalize(); f.x = mix(f.a[0], f.b[0], e) + up.x * w; f.y = mix(f.a[1], f.b[1], e) + up.y * w; f.z = mix(f.a[2], f.b[2], e) + up.z * w; f.nn = (f.nn || new V3()).copy(f.na).lerp(f.nb, e).normalize(); }
      }
    });
    if (!go1 && !busy1) G.tri = 1 - (G.tri || 0);
    const m = G.mv, w = 2 * PI * G.ph, B = G.b; B.position.set(Math.sin(w) * .05 * m, G.hh - H0 + sq * 1.5 + Math.cos(2 * w) * .045 * m, 0); B.rotation.set(Math.sin(2 * w) * .008 * m, Math.sin(w) * .02 * m, Math.cos(w) * .018 * m); B.updateMatrix(); IM.copy(B.matrix).invert(); G.by = O.y + J.copy(UP).applyQuaternion(q).y * G.hh; G.bo = G.hh; G.rx = G.rz = G.tilt = G.cling = 0; G.fell = G.leapt = false; G.fr = W;
    joints(G, (f, P) => P.set(f.x, f.y, f.z).sub(O).applyQuaternion(inv), (f, Q) => Q.copy(inv).multiply(qa.setFromUnitVectors(UP, f.nn || N)));
    F.forEach((f, i) => { const s = f.t >= 0, e = s ? f.t : 0, n = f.nn || N; J.set(s ? mix(f.a[0], f.b[0], e) : f.x, s ? mix(f.a[1], f.b[1], e) : f.y, s ? mix(f.a[2], f.b[2], e) : f.z).addScaledVector(n, .05).sub(O).applyQuaternion(inv); G.blot.setMatrixAt(i, M4.compose(J, qb.copy(inv).multiply(qa.setFromUnitVectors(UP, n)), SC.setScalar(s && f.na.dot(f.nb) < .8 ? .001 : s ? 1 - .45 * Math.sin(PI * e) : 1))); }); G.blot.instanceMatrix.needsUpdate = true;
  }

  /* ---------- mine: onto the wall, along it, off again ---------- */
  const G = o.gait; let wait = 0, told = false, feel = 0, dry = 0;
  function on(C, N, F, O, q, fresh) { F = F.clone().addScaledVector(N, -F.dot(N)).normalize(); o.wl = { C: C.clone(), N: N.clone(), F, O: O.clone(), q: q.clone(), t: 0, v: o.v, vs: o.vs, om: 0, fresh, flat: false }; G.R = null; if (fresh) G.dO = null; G.cling = G.tilt = 0; if (fresh) for (const f of G.f) { const l = f.l || [f.x - O.x, f.y - O.y, f.z - O.z]; f.l && J.set(l[0], l[1], l[2]).applyQuaternion(q).add(O); if (f.l) { f.x = J.x; f.y = J.y; f.z = J.z; } f.nn = N.clone(); } else for (const f of G.f) { f.nn = N.clone(); f.na = f.nb = f.nn; } o.st = G.hh; return o.wl; }
  /* from the flat: the ground under the robot and the way it faces */
  function stand() { const p = new V3(o.x, real() + 1.2, o.z), t = cast(p, vb.set(0, -1, 0).clone(), 2.6), F = new V3(Math.sin(o.h), 0, Math.cos(o.h)); if (t === 0) return { C: new V3(o.x, real(), o.z), N: new V3(0, 1, 0), F }; if (t < 0) return null; const d = new V3(0, -1, 0), n = face(p, d, t); if (n.y < .75) return null; return { C: at(p, d, t), N: n, F }; }
  const begin = s => { const B = G.b, q = o.g.quaternion.clone().multiply(B.quaternion), hip = new V3(0, H0, 0).applyMatrix4(B.matrix).applyQuaternion(o.g.quaternion).add(o.g.position); on(s.C, s.N, s.F, hip.addScaledVector(J.copy(UP).applyQuaternion(q), -G.hh), q); G.dO = null; if (!told) { told = true; garage.say(coarse ? 'Robot devorga chiqadi. Sakrash tugmasi: devordan sakrash' : 'Robot devorga chiqadi. Probel: devordan sakrash'); } };
  /* called while it walks on the flat: is there a wall to go up, or an edge to go down */
  o.sense = (dt, load) => {
    const bk = o.bk; o.bk = 0; if ((wait -= dt) > 0) return; const k = walk.keys, J1 = walk.joy, th = (k.has('KeyW') || k.has('ArrowUp') || J1.y < -.3 ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') || J1.y > .3 ? 1 : 0), sd = (k.has('ArrowLeft') ? 1 : 0) - (k.has('ArrowRight') ? 1 : 0); if (!th && !sd || o.charge) return;
    if (bk === 1) { wait = .1; const s = stand(); if (!s) return; const X = side(s.N, s.F), d = th ? s.F.clone().multiplyScalar(th) : X.multiplyScalar(sd), g = go(s.C, s.N, d, 10.8, true); if (g.stop && g.left > 3.4 || g.p.y - s.C.y < 1.8) { wait = .2; return; } if (g.n.y < .6 && g.n.dot(d) > -.5) return; if (load) { wait = 3; return garage.say('Devorga chiqish uchun avval yukni qoʻying'); } return begin(s); }
    if ((feel -= dt) > 0 || hyp(o.v, o.vs) < .5 || load) return; feel = .07; const sp = hyp(o.v, o.vs), s0 = Math.sin(o.h), c0 = Math.cos(o.h), dx = (s0 * o.v + c0 * o.vs) / sp, dz = (c0 * o.v - s0 * o.vs) / sp, r = 3.3 + sp * .07, X = o.x + dx * r, Z = o.z + dz * r; if (surf(X, Z, real() - HT(X, Z), 1.4) + HT(X, Z) > real() - 2.4 - r * .5) return; const s = stand(); if (!s) return; const g = go(s.C, s.N, new V3(dx, 0, dz), r + .6); if (g.n.y < .6 && g.p.y < s.C.y - .1) begin(s);
  };
  /* the centre has just come over an edge: one step back, and down the wall */
  o.edge = (bx, bz) => { const l = hyp(bx, bz) || 1; o.x += bx * 1.5 + bx / l * .3; o.z += bz * 1.5 + bz / l * .3; const s = !(o.kit && o.kit.H) && stand(), d = new V3(-bx / l, 0, -bz / l), g = s && go(s.C, s.N, d, 3.6); if (g && g.n.y < .6 && !(g.stop && g.left > 2)) { begin(s); return true; } return false; };
  /* out of the air: catch the wall that stopped it. v0: how it flew */
  o.grab = (q, v0, sure) => {
    const hip = new V3(q.x, q.Y + H0, q.z), a0 = Math.atan2(v0[0], v0[1]), fast = hyp(...v0) > 1; let b = null; for (const a of fast ? [0, .4, -.4, .8, -.8] : [0, 1, 2, 3, 4, 5, 6, 7].map(i => i * PI / 4)) { const d = new V3(Math.sin(a0 + a), 0, Math.cos(a0 + a)), t = cast(hip, d, 6.2); if (t > 0 && (!b || t < b.t - .3)) b = { d, t }; } if (!b) return false; const n = face(hip, b.d, b.t); if (Math.abs(n.y) > .45) return false; const w = side(UP, b.d); for (const [i, j] of [[1.5, 0], [-1.5, 0], [0, 1.4], [0, -1.4]]) if (!(cast(at(at(hip, w, i), UP, j), b.d, b.t + 2) > 0)) return false;
    if (!sure && q.vy > 5) { const top = at(at(hip, UP, q.vy * q.vy / 48), b.d, b.t + .6), pr = PR; PR = SK; const free = !sol(top.x, top.y, top.z); PR = pr; if (free) return false; }      // it will clear the top
    const C = at(hip, b.d, b.t); if (wetAt(C, n)) return false; o.lp = null; o.v = o.vs = o.om = 0; on(C, n, UP, o.g.position.clone().set(q.x, q.Y, q.z), o.g.quaternion.clone(), true); audio.thump(8); for (let i = 0; i < 3; i++) audio.stomp(4, .6); drive.shake = .14; return true;
  };
  /* the centre got into a crack: from the hips, which hang free, it finds the nearest surface anew */
  function again(W) { const n = new V3(0, 1, 0).applyQuaternion(W.q), hip = W.O.clone().addScaledVector(n, G.hh); let b = null; for (const d of [n.clone().negate(), W.N.clone().negate(), new V3(0, -1, 0), new V3(0, 0, 1).applyQuaternion(W.q), new V3(0, 0, -1).applyQuaternion(W.q)]) { const t = cast(hip, d, 5); if (t > .2 && (!b || t < b[1] - .8)) b = [d, t]; } if (!b) return; const m = face(hip, b[0], b[1]); W.C.copy(at(hip, b[0], b[1])); qa.setFromUnitVectors(W.N, m); W.N.copy(m); W.F.applyQuaternion(qa); W.F.addScaledVector(m, -W.F.dot(m)).normalize(); }
  /* one step of the drive: o.v, o.vs and o.om are already set */
  o.crawl = (dt, run) => {
    const W = o.wl; W.t += dt; const cap = o.low ? 3.6 : run ? 12.5 : 8, e = Math.min(1, 6 * dt); for (const k of ['v', 'vs']) if (Math.abs(o[k]) > cap) o[k] -= (o[k] - Math.sign(o[k]) * cap) * e; let sp = hyp(o.v, o.vs); W.stop = false;
    if (sp > .02) { const X = side(W.N, W.F), d = W.F.clone().multiplyScalar(o.v / sp).addScaledVector(X, o.vs / sp), r0 = sp * dt * cl(1 - ((W.lag || 0) - 1.4) / 1.6, .15, 1); let hi = go(W.C, W.N, d, r0, true), kk = 1; if (hi.stop && hi.left > r0 * .6) for (const a of [.6, -.6, 1.15, -1.15]) { const e = d.clone().applyQuaternion(qa.setFromAxisAngle(W.N, a)), h = go(W.C, W.N, e, r0 * .6, true); if (!h.stop && go(h.p, h.n, h.d, .5, true).stop === false) { hi = h; kk = Math.cos(a); break; } } const room = hi.n.y > .7 ? cast(at(hi.p, hi.n, 1.4), hi.n, 3.4) : -1, low = room >= 0 && room < (W.room ?? 9) - .01 && W.S && W.S.every(s => s.n.y > .8) && cast(at(hi.p, hi.n, LI), hi.d, 4) < 0; if (hi.stop && hi.left > r0 * .6 || low) { if (hi.stop === 1) again(W); o.v = o.vs = sp = 0; W.stop = low ? 'past' : hi.stop; } else { W.C.copy(hi.p); W.N.copy(hi.n); W.F.applyQuaternion(hi.q); W.room = room < 0 ? 9 : room; W.air = hi.air; if (kk < 1) { W.slip = kk; } } }
    /* going nearly straight up or down a wall it lines up with the plumb line by itself */
    let om = o.om; if (Math.abs(W.N.y) < .3 && Math.abs(o.v) > 2 && Math.abs(om) < .05) { const X = side(W.N, W.F), a = Math.atan2(X.y, Math.abs(W.F.y)) * Math.sign(W.F.y || 1); if (Math.abs(a) < .7) om = cl(a * 3, -.7, .7); }
    W.F.applyQuaternion(qa.setFromAxisAngle(W.N, om * dt)); W.F.addScaledVector(W.N, -W.F.dot(W.N)).normalize(); W.v = o.v; W.vs = o.vs; W.om = om;
    const [O, q] = pose(W), n = J.copy(UP).applyQuaternion(W.q).clone(); W.O.add(va.copy(ZZ).multiplyScalar(o.v).add(vb.set(o.vs, 0, 0)).applyQuaternion(W.q).multiplyScalar(dt)); { const d = O.sub(W.O), l = W.lag = d.length(), m = Math.max(8, 1.1 * sp) * dt, k = 1 - Math.exp(-9 * dt); W.O.addScaledVector(d, l * k > m ? m / l : k); } W.q.premultiply(qa.setFromAxisAngle(n, om * dt)); { const a = W.q.angleTo(q), m = Math.max(3.4, sp * .3) * dt, k = 1 - Math.exp(-(W.t < .6 ? 7 : 9) * dt); W.q.slerp(q, a * k > m ? m / a : k); }
    if ((dry -= dt) < 0 && !W.air) { dry = .15; const t = cast(at(W.C, W.N, .6), W.N.clone().negate(), 1.4); if (t < 0) { o.lp = o.loose(); return; } }      // what it held on to has gone
    o.x = W.O.x; o.z = W.O.z; o.y = W.O.y - HT(o.x, o.z); o.h = head(W.q, o.h);
    /* flat all around: walk on as usual */
    const S = W.S; W.flat = W.N.y > .88 && S.every(s => s.n.y > .85 && !s.stop && Math.abs(s.p.y - W.C.y) < 1.7); if (W.flat && W.t > .35 && n.y > .93 && W.lag < .9 && Math.abs(surf(W.C.x, W.C.z, W.C.y - HT(W.C.x, W.C.z), 1.4) + HT(W.C.x, W.C.z) - W.C.y) < .7) { let far = true; if (sp > .3) { const d = W.F.clone().multiplyScalar(o.v / sp).addScaledVector(side(W.N, W.F), o.vs / sp), g = go(W.C, W.N, d, 5.2); far = !g.stop && g.n.y > .85 && Math.abs(g.p.y - W.C.y) < 2.4; } if (far) wallEnd(); }
  };
  function wallEnd() { const W = o.wl, O = W.O.clone(), h = Math.atan2(W.F.x, W.F.z); o.wl = null; G.fr = null; o.x = W.C.x; o.z = W.C.z; o.h = h; o.y = surf(o.x, o.z, W.C.y - HT(o.x, o.z), 1.4); G.x = o.x; G.y = real(); G.z = o.z; G.h = h; G.by = W.O.y + G.hh; G.vx = Math.sin(h) * o.v; G.vz = Math.cos(h) * o.v; const yaw = qb.setFromAxisAngle(UP, h).invert(); G.R = W.q.clone().multiply(yaw); G.dO = O.sub(J.set(o.x, G.y, o.z)).clone(); if (G.dO.length() > 3) G.dO.setLength(3); wait = .25; }
  /* let go: the frame of the wall becomes a turn that fades in the air. Returns the state of flight */
  o.loose = () => { const W = o.wl, n = new V3(0, 1, 0).applyQuaternion(W.q), hip = W.O.clone().addScaledVector(n, G.hh), l = hyp(W.q.y, W.q.w), h = l < .2 ? o.h : 2 * Math.atan2(W.q.y, W.q.w); inv.copy(W.q).invert(); for (const f of G.f) { J.set(f.x, f.y, f.z).sub(W.O).applyQuaternion(inv); f.l = [J.x, J.y, J.z]; f.t = -1; f.ov = null; } hip.addScaledVector(n, hyp(n.x, n.z) * 1.1); o.wl = null; G.fr = null; G.R = W.q.clone().multiply(qb.setFromAxisAngle(UP, h).invert()); const Y = hip.y - G.hh; o.x = hip.x; o.z = hip.z; o.y = Y - HT(o.x, o.z); o.h = Math.atan2(Math.sin(h), Math.cos(h)); G.x = o.x; G.y = Y; G.z = o.z; G.h = o.h; G.bo = G.hh; G.by = Y + G.hh; G.fell = true; G.leapt = true; G.tilt = G.cling = 0; return { x: o.x, z: o.z, Y, vx: n.x * 4, vy: n.y * 2, vz: n.z * 4, h: o.h, to: hyp(n.x, n.z) > .5 ? Math.atan2(n.x, n.z) : o.h, t: 0 }; };
  /* a leap from the wall: never into it; who looks at the wall jumps away from it */
  o.wallJump = (q, v) => { const W = o.wl, n = new V3(0, 1, 0).applyQuaternion(W.q), l = hyp(n.x, n.z), hip = W.O.clone().addScaledVector(n, G.hh + l * 1.1); q.x = hip.x; q.z = hip.z; q.Y = hip.y - G.hh; const m = hyp(q.vx, q.vz); if (l > .4) { const nx = n.x / l, nz = n.z / l, k = (q.vx * nx + q.vz * nz); if (k < m * .3) { q.vx -= 2 * Math.min(k, -m * .15) * nx; q.vz -= 2 * Math.min(k, -m * .15) * nz; } q.to = Math.atan2(q.vx, q.vz); } if (n.y < -.3) q.vy = Math.min(q.vy, -2); return q; };
  /* set down without ceremony: the rider leaves by force, or the map takes the robot elsewhere */
  o.wallOff = () => { const W = o.wl, n = J.copy(UP).applyQuaternion(W.q); const x = W.O.x + n.x * 5, z = W.O.z + n.z * 5, y = W.O.y - HT(x, z); o.wl = null; G.fr = null; G.R = G.dO = null; o.x = x; o.z = z; o.y = n.y < -.3 ? drive.floor(x, z, 0) : surf(x, z, y, 1.4); G.x = NaN; G.f.forEach(f => { f.l = null; f.t = -1; }); audio.servo(G, -1); };
  /* the rest of that turn, about the hips */
  const yq = new QT(), one = new QT(); o.right = dt => { const R = G.R; R.slerp(one, 1 - Math.exp(-(o.lp ? 4.5 : 8) * dt)); if (G.dO) G.dO.multiplyScalar(Math.exp(-8 * dt)); if (Math.abs(R.w) > .99995 && !(G.dO && G.dO.length() > .02)) { G.R = G.dO = null; return; } yq.setFromAxisAngle(UP, o.h); o.g.quaternion.copy(R).multiply(yq); const b = o.lp ? G.bo || H0 : 0; J.set(0, b, 0).applyQuaternion(o.g.quaternion); o.g.position.set(o.x - J.x, real() + b - J.y, o.z - J.z); if (G.dO) o.g.position.add(G.dO); };
  /* ---------- drawing, camera ---------- */
  o.wallPose = () => { const W = o.wl; o.g.position.copy(W.O); o.g.quaternion.copy(W.q); o.s.material.opacity = 0; J.copy(ZZ).applyQuaternion(W.q); nq.copy(UP).applyQuaternion(W.q); o.slope = cl(hyp(nq.x, nq.z) * J.y, -1, 1) * .42; };
  o.wallStep = (want, dt, land, mineOn) => { const W = o.wl; if (!mineOn) { W.v = W.vs = W.om = 0; } legs(G, W, want, dt, land, o.sq); o.g.position.copy(W.O); o.g.quaternion.copy(W.q); if (o.show) o.show(dt, mineOn); const e = G.hh - H0; o.eye[1] = 5.3 + e; o.ch = 4.6 + e * .8; o.st = Math.round(G.hh * 100) / 100; };
  o.wallCam = P => { const W = o.wl; if (!W) { if (G.dO) P.add(G.dO); return; } J.copy(UP).applyQuaternion(W.q); P.set(W.O.x + J.x * o.ch, W.O.y - HT(o.x, o.z) + J.y * o.ch, W.O.z + J.z * o.ch); };
  o.wallEye = (D, jx, jy) => { const W = o.wl, [f, u] = o.eye; J.set(jx, u + jy, f).applyQuaternion(W.q); camera.position.set(W.O.x + J.x, W.O.y - HT(o.x, o.z) + J.y, W.O.z + J.z); camera.quaternion.copy(W.q).multiply(qa.setFromEuler(new THREE.Euler(D.lookP - .04, PI + D.look, 0, 'YXZ'))); };

  /* ---------- a friend's robot on a wall: only its frame comes over the net, the feet are found here ---------- */
  o.wallPal = (p, t, A, want, dt, land) => {
    const n = new V3(0, 1, 0).applyQuaternion(p.q), O = new V3(p.x, p.y, p.z), c = cast(at(O, n, 2.6), n.clone().negate(), 5.5); if (c <= 0) return false; let W = A.wl; const C = at(at(O, n, 2.6), n, -c), F = new V3(0, 0, 1).applyQuaternion(p.q); if (!W || !A.fr) { W = A.wl = { C, N: n, F, O, q: p.q.clone(), v: 0, vs: 0, om: 0, fresh: true }; for (const f of A.f) { f.nn = f.nn || n.clone(); f.na = f.nb = f.nn; if (!(hyp(f.x - O.x, f.y - O.y, f.z - O.z) < 14)) { const g = [LEG[A.f.indexOf(f)][2], 0, LEG[A.f.indexOf(f)][3]]; J.set(...g).applyQuaternion(p.q).add(O); f.x = J.x; f.y = J.y; f.z = J.z; } } }
    if (dt > 1e-4) { const k = Math.min(1, 10 * dt), d = J.copy(O).sub(W.O).divideScalar(dt); if (d.length() < 60) { const X = side(n, F); W.v += (d.dot(F) - W.v) * k; W.vs += (d.dot(X) - W.vs) * k; const w = vb.crossVectors(va.copy(ZZ).applyQuaternion(W.q), F).dot(n) / dt; W.om += (cl(w, -2, 2) - W.om) * k; } } W.C = C; W.N = c > 0 ? n : W.N; W.F = F; W.O.copy(O); W.q.copy(p.q); { const d = n.clone().negate(), m = face(at(O, n, 2.6), d, c); if (m.dot(n) > .3) { W.N = m; W.F = F.clone().addScaledVector(m, -F.dot(m)).normalize(); } }
    if (o.pal) o.pal(p, t, A, A.h || 0, dt); legs(A, W, want, dt, land); t.g.position.copy(O); t.g.quaternion.copy(p.q); return true;
  };
  o.wall = { go, cast, face, sol, pose, stand, begin };
}
