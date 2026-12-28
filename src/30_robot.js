/* ============================== walking robot: own design, two seats in a cage of tubes, six legs that step like those of a beetle.
   1 unit = 0.5 m: 5.7 m from foot to foot, 3 m high. Every foot finds its own place on the ground; the body hangs between the feet ============================== */
const robot = (() => {
  const PI = Math.PI, { S, box, mk, add, tint, rod, ball, lamps } = drive.kit, V2 = THREE.Vector2, V3 = THREE.Vector3, cl = THREE.MathUtils.clamp, hyp = Math.hypot, mix = (a, b, t) => a + (b - a) * t;
  /* hip height, then the lengths of the three parts of a leg: hip arm, thigh, shin */
  const H0 = 2.5, CX = .55, FE = 2.5, TI = 3.9, LOW = 1.5, HIGH = 3.6;
  /* hip x, z and the place of the foot at rest: left front, middle, rear, then right. off: when in the cycle the leg lifts. Three legs always carry; on each side the wave runs from the back to the front */
  const LEG = [1, -1].flatMap(s => [[1.35, 2.2, 3.8, 4.3], [1.72, 0, 5.05, 0], [1.35, -2.2, 3.8, -4.3]].map(([x, z, a, b]) => [s * x, z, s * a, b])), OFF = [.1, .55, 0, .6, .05, .5], TRI = [0, 1, 0, 1, 0, 1];

  /* ---------- paint and parts ---------- */
  const vcM = (r, m) => realize(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: r, metalness: m }), 0, { key: 'vc', keepR: true, frag: `sR = ${r};` });
  const metal = vcM(.44, .5), soft = vcM(.72, .02), [lampM, tailM] = lamps(), glass = S('#0b1a20', .06, .6), scr = S('#0d2a30', .3, .1, { emissive: '#39c6d6', emissiveIntensity: .5 });
  const LT = '#b3b8bb', MD = '#8b9195', DK = '#3b4147', BK = '#17191c', RD = '#b3201c', RS = '#c22a22', YE = '#d99a2b', CH = '#dfe4e7';
  /* a side view [z, y] with holes, drawn out from x0 to x1 */
  const ex = (P, x0, x1, holes = [], bev = 0) => { const s = new THREE.Shape(P.map(p => new V2(...p))); for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new V2(...p)))); return new THREE.ExtrudeGeometry(s, { depth: x1 - x0 - bev * 2, bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, bevelOffset: -bev }).rotateY(-PI / 2).translate(x1 - bev, 0, 0); };
  const pin = (z, y, r, w, c, n = 14) => tint(new THREE.CylinderGeometry(r, r, w, n).rotateZ(PI / 2).translate(0, y, z), c), T = (g, c) => tint(g, c), both = f => [-1, 1].flatMap(f), M = l => mergeGeometries(l);
  const line = (P, r, c, k = 8) => P.slice(1).flatMap((p, i) => [rod(P[i], p, r, r, c, k), ball(p, r * 1.02, r * 1.02, r * 1.02, c, 8)]);

  /* ---------- a leg, every part along +z ---------- */
  const FEM = [[-.16, -.16], [.05, -.24], [1.25, .1], [2.42, -.26], [2.66, -.12], [2.68, .1], [1.78, .74], [.98, .74], [-.1, .2]], FH = [[[.32, .04], [.86, .52], [.86, .1]], [[.98, .14], [.98, .6], [1.36, .62]], [[1.1, .16], [1.52, .6], [1.62, .12]], [[1.72, .08], [1.72, .56], [2.28, .06]]];
  const TIB = [[-.62, .14], [-.58, .36], [-.4, .42], [.2, .26], [1.3, .26], [1.6, .08], [1.55, -.18], [.3, -.26], [-.14, -.22]], TH = [[[.3, -.12], [.3, .14], [.72, .14]], [[.42, -.14], [.86, .14], [1.0, -.12]], [[-.42, .2], [-.38, .3], [-.02, .2], [-.12, .02]]];
  const geo = {
    coxa: M([T(new THREE.CylinderGeometry(.2, .2, .74, 16).translate(0, 0, 0), DK), T(new THREE.CylinderGeometry(.27, .27, .1, 16).translate(0, .4, 0), MD), T(new THREE.CylinderGeometry(.27, .27, .1, 16).translate(0, -.4, 0), MD), ...both(s => [T(ex([[-.42, .62], [-.36, .94], [-.1, .9], [.3, .3], [.74, .16], [.74, -.16], [-.1, -.3], [-.16, .3]], s > 0 ? .25 : -.33, s > 0 ? .33 : -.25), LT)]), pin(CX, 0, .13, .74, BK), pin(-.25, .8, .09, .72, BK)]),
    femur: M([...both(s => [T(ex(FEM, s > 0 ? .15 : -.22, s > 0 ? .22 : -.15, FH), LT)]), pin(0, 0, .17, .5, DK), pin(FE, 0, .2, .56, DK), pin(1.25, .62, .09, .5, BK), pin(1.38, .66, .09, .5, BK), T(box(-.15, .15, .1, .16, .9, 1.2), MD), T(box(-.15, .15, -.05, .02, 2.0, 2.16), MD), pin(FE, 0, .1, .62, YE), rod([.12, .1, .1], [.12, .66, .95], .035, .035, BK, 6), rod([.12, .66, .95], [.12, .2, 2.3], .035, .035, BK, 6)]),
    tibia: M([...both(s => [T(ex(TIB, s > 0 ? .06 : -.13, s > 0 ? .13 : -.06, TH), LT)]), pin(0, 0, .15, .34, DK), pin(-.48, .26, .09, .4, BK), T(ex([[1.05, .14], [1.5, .2], [2.3, .24], [3.0, .1], [3.72, .06], [3.72, -.07], [3.0, -.12], [2.2, -.22], [1.05, -.16]], -.15, .15, [], .035), MD), T(ex([[1.5, .02], [2.3, .06], [2.9, .01], [2.3, -.06]], -.17, .17), DK),
      T(new THREE.TubeGeometry(new (class extends THREE.Curve { getPoint(t, v = new V3()) { const a = t * 2 * PI * 8; return v.set(Math.cos(a) * .15, .5 + Math.sin(a) * .15, .24 + t * 1.02); } })(), 130, .034, 6), RD), rod([0, .5, .1], [0, .5, 1.42], .05, .05, CH, 8), T(box(-.14, .14, .2, .62, .12, .2), DK), T(box(-.14, .14, .16, .62, 1.3, 1.38), DK), rod([0, 0, 3.62], [0, 0, TI - .12], .07, .06, CH)]),
    foot: M([ball([0, .16, 0], .13, .13, .13, BK, 12), T(new THREE.CylinderGeometry(.16, .4, .12, 18).translate(0, .1, 0), DK), T(new THREE.CylinderGeometry(.44, .46, .06, 18).translate(0, .03, 0), BK), ...Array.from({ length: 6 }, (_, i) => T(new THREE.BoxGeometry(.05, .1, .3).translate(0, .1, .26).rotateY(i * PI / 3), MD))]),
    barrel: M([T(new THREE.CylinderGeometry(.115, .115, .9, 14).rotateX(PI / 2).translate(0, 0, .5), BK), T(new THREE.CylinderGeometry(.135, .135, .1, 14).rotateX(PI / 2).translate(0, 0, .92), DK), T(new THREE.CylinderGeometry(.13, .13, .08, 14).rotateX(PI / 2).translate(0, 0, .1), DK), T(new THREE.BoxGeometry(.07, .1, .14).translate(0, .14, .24), YE)]),
    piston: M([T(new THREE.CylinderGeometry(.055, .055, 1.12, 10).rotateX(PI / 2).translate(0, 0, -.56), CH), pin(0, 0, .11, .16, DK)])
  };

  /* ---------- body ---------- */
  const o = mk({ name: 'robot', len: 7, w: 6, base: 5, max: 8.5, run: 17, rev: 7, acc: 15, home: [9e5, 9e5, 0], pts: [], eye: [.35, 5.3], cd: 18, ch: 4.6, tone: .58, legs: true, high: 6.4, horn: 6 });
  Object.assign(o, { call: 'Robotga chiqish', hid: true, air: false, om: 0, vs: 0, sl: 0, sr: 0, wh: [], lamp: lampM, tail: tailM, core: [6, 3.3], sitAt: [.62, 3.12, -.3], paxAt: [-.62, 3.12, -.3], hh: LOW, tall: false }); o.g.visible = false; o.s.scale.setScalar(.72);
  { const p = [], R = .085, A = [[.7, 3.05], [1.35, 2.35], [1.62, 1.1], [1.62, -1.1], [1.35, -2.35], [.8, -3.2]], ring = y => { const q = [...A.map(([x, z]) => [x, y, z]), ...A.slice().reverse().map(([x, z]) => [-x, y, z])]; return [...q, q[0]]; };
    p.push(...line(ring(2.12), R, DK), ...line(ring(2.92), R, DK)); for (const [x, z] of A) for (const s of [-1, 1]) p.push(rod([s * x, 2.12, z], [s * x, 2.92, z], .065, .065, DK, 7));
    for (const s of [-1, 1]) { for (const [a, b] of [[0, 1], [2, 1], [2, 3], [4, 3], [4, 5]]) p.push(rod([s * A[a][0], 2.12, A[a][1]], [s * A[b][0], 2.92, A[b][1]], .05, .05, MD, 6));
      /* cage: front and back pillar, roof, the frame of the engine */
      p.push(...line([[s * 1.45, 2.92, 1.7], [s * 1.36, 4.2, 1.15], [s * 1.02, 5.92, .28], [s * 1.02, 5.92, -1.25], [s * 1.3, 4.2, -1.55], [s * 1.55, 2.92, -1.6]], .09, MD), ...line([[s * 1.02, 5.92, -1.25], [s * .95, 4.62, -3.0], [s * .85, 2.92, -3.2]], .07, DK), rod([s * 1.02, 5.92, .28], [-s * 1.02, 5.92, -1.25], .045, .045, DK, 6), rod([s * 1.36, 4.2, 1.15], [s * 1.3, 4.2, -1.55], .05, .05, DK, 7), rod([s * 1.3, 4.2, -1.55], [s * .95, 4.62, -3.0], .05, .05, DK, 7));
      /* the bow in front of the feet */
      p.push(...line([[s * 1.35, 2.92, 2.35], [s * 1.05, 3.55, 2.5], [s * .45, 3.78, 2.62], [0, 3.8, 2.64]], .08, MD), rod([s * .7, 2.92, 3.05], [s * .45, 3.78, 2.62], .05, .05, DK, 6), rod([s * 1.05, 3.55, 2.5], [s * 1.36, 4.2, 1.15], .05, .05, DK, 6)); }
    for (const [y, z] of [[5.92, .28], [5.92, -1.25], [4.2, -1.55], [4.62, -3.0]]) p.push(rod([y > 5 ? -1.02 : y > 4.5 ? -.95 : -1.3, y, z], [y > 5 ? 1.02 : y > 4.5 ? .95 : 1.3, y, z], .07, .07, DK, 8));
    /* hip brackets */
    for (const [x, z] of LEG) { const s = Math.sign(x); for (const y of [-.5, .5]) p.push(T(new THREE.CylinderGeometry(.34, .34, .09, 18).translate(x, H0 + y, z), MD), T(box(Math.min(x, x - s * .55), Math.max(x, x - s * .55), H0 + y - .045, H0 + y + .045, z - .3, z + .3), MD)); p.push(T(new THREE.CylinderGeometry(.1, .1, 1.12, 10).translate(x, H0, z), BK)); }
    /* floor, engine, radiator, tank for the oil, pump, exhaust */
    p.push(T(ex([[2.95, 2.1], [2.95, 2.16], [-3.1, 2.16], [-3.1, 2.1]], -1.3, 1.3), DK)); for (let i = 0; i < 9; i++) p.push(T(box(-1.1, 1.1, 2.16, 2.18, -.2 + i * .32, -.12 + i * .32), MD));
    p.push(T(ex([[-1.75, 2.3], [-2.95, 2.3], [-2.95, 3.5], [-2.75, 3.72], [-1.9, 3.72], [-1.75, 3.6]], -.72, .72, [], .05), BK), T(box(-.5, .5, 3.7, 3.86, -2.6, -2.05), DK), T(box(-.8, .8, 2.45, 4.35, -3.1, -2.98), DK)); for (let i = 0; i < 8; i++) p.push(T(box(-.72, .72, 2.56 + i * .22, 2.66 + i * .22, -3.14, -3.09), BK));
    for (const i of [-1, 0, 1]) p.push(rod([.72, 3.35, -2.35 + i * .3], [.96, 3.3, -2.35 + i * .3], .055, .055, '#6d5236', 7)); p.push(...line([[.96, 3.3, -1.95], [.96, 3.3, -2.7], [.96, 4.75, -2.85]], .075, '#6d5236'), T(new THREE.CylinderGeometry(.3, .3, 1.15, 18).rotateX(PI / 2).translate(-1.02, 3.35, -2.35), YE), T(new THREE.CylinderGeometry(.31, .31, .07, 18).rotateX(PI / 2).translate(-1.02, 3.35, -2.65), DK), T(new THREE.CylinderGeometry(.31, .31, .07, 18).rotateX(PI / 2).translate(-1.02, 3.35, -2.05), DK), T(box(-.45, .45, 2.2, 2.6, -1.6, -1.15), MD));
    for (const [x, z] of LEG) { const s = Math.sign(x); for (const q of [-.07, .07]) p.push(...line([[s * .3, 2.42, -1.35 + q], [s * (.75 + q), 2.3, z * .55 + q], [x - s * .5, 2.56, z + q], [x - s * .12, 3.06, z + q]], .035, q > 0 ? BK : '#5b2420', 6)); }
    /* pedals, sticks, console */
    p.push(T(ex([[1.75, 2.2], [2.15, 2.2], [2.05, 3.25], [1.62, 3.42], [1.52, 3.3], [1.8, 3.12]], -.5, .5, [], .03), DK)); for (const s of [-1, 1]) { p.push(T(box(s * 1.2 - .13, s * 1.2 + .13, 2.95, 3.5, -.35, .55), DK), rod([s * 1.2, 3.5, .4], [s * 1.2, 3.86, .46], .035, .03, BK, 7), ball([s * 1.2, 3.92, .47], .075, .1, .075, s > 0 ? RS : BK, 10), T(box(s * .1 + .05 + .45, s * .1 + .2 + .45, 2.18, 2.5, 2.1, 2.2), MD)); }
    p.push(T(box(-1.0, 1.0, 5.98, 6.1, .2, .42), BK), rod([-.7, 5.95, -1.25], [-.74, 7.3, -1.4], .02, .01, BK, 5)); add(o.b, M(p), metal);
    /* seats */
    const s = []; for (const x of [-.62, .62]) { s.push(T(ex([[.62, 2.86], [.66, 3.08], [.5, 3.16], [-.45, 3.06], [-.62, 3.1], [-.62, 2.8]], x - .46, x + .46, [], .06), RS), T(ex([[-.42, 3.0], [-.62, 4.35], [-.8, 4.4], [-.86, 4.3], [-.68, 2.95]], x - .44, x + .44, [], .06), RS), T(ex([[-.62, 4.42], [-.66, 4.95], [-.8, 5.0], [-.88, 4.9], [-.84, 4.42]], x - .24, x + .24, [], .05), RS), T(box(x - .5, x + .5, 2.2, 2.82, -.55, .5), DK)); for (const q of [-1, 1]) s.push(T(ex([[.6, 3.0], [.6, 3.24], [-.5, 3.2], [-.5, 2.95]], x + q * .42 - .07, x + q * .42 + .07, [], .04), '#8f1a16'), T(ex([[-.34, 3.2], [-.5, 4.2], [-.66, 4.2], [-.56, 3.15]], x + q * .41 - .06, x + q * .41 + .06, [], .035), '#8f1a16'), T(box(x + q * .18 - .04, x + q * .18 + .04, 3.3, 4.36, -.52, -.5).rotateX(0), BK)); } add(o.b, M(s), soft);
    add(o.b, M([...both(q => [new THREE.CylinderGeometry(.2, .17, .16, 18).rotateX(PI / 2).translate(q * .5, 3.36, 2.86)]), ...Array.from({ length: 6 }, (_, i) => box(-.9 + i * .31, -.66 + i * .31, 6.0, 6.08, .42, .45))].map(g => { g = g.index ? g.toNonIndexed() : g; return g; })), lampM); add(o.b, M(both(q => [box(q * .62 - .14, q * .62 + .14, 4.44, 4.56, -3.14, -3.08)])), tailM); add(o.b, box(-.38, .38, -.2, .2, -.01, .01).rotateX(-.68).translate(0, 3.33, 1.55), scr);
    o.rider = new THREE.Mesh(new THREE.BufferGeometry(), metal); o.rider.visible = false; o.b.add(o.rider); }

  /* ---------- the moving parts: one mesh for all six legs ---------- */
  const inst = (to, g, m, n, name) => { const e = new THREE.InstancedMesh(g, m, n); e.frustumCulled = false; e.receiveShadow = true; e.name = name; to.add(e); return e; };
  for (const [k, n] of [['coxa', 6], ['femur', 6], ['tibia', 6], ['foot', 6], ['barrel', 12], ['piston', 12]]) inst(o.b, geo[k], metal, n, k);
  const blot = o.s.material.clone(); inst(o.g, new THREE.PlaneGeometry(1.5, 1.5).rotateX(-PI / 2), blot, 6, 'blot').renderOrder = 1;

  /* what carries the robot at x, z when it is at height y (from the ground there): ground, bridge, and high up a roof or a crate, not more than `up` above it */
  const surf = (x, z, y, up = 1, hi = up) => {
    let g = drive.floor(x, z, y); const d = deckAt(x, z, y); if (d !== null && d > g && d < y + (deckSolid ? 4 : up)) g = d;
    if (y > g + 1.5) { const pr = PR; PR = .2; const t = hitTop(x, y - 2.4, z, 2.4 + up); PR = pr; if (t !== null && t > g && t <= y + up) g = t; const r = roofY(x, z); if (r > g && r <= y + hi) g = r; } return g;
  };
  /* ---------- where a foot can stand: ground, bridge, or something low to step on. Real height or null ---------- */
  const soil = (x, z, y) => {
    const H = HT(x, z), y0 = y - H; let g = surf(x, z, y0, 1.4, 2.9); if (Math.abs(g - y0) > 4.2 || g < .5 && g > -.2 && inDeep(x, z)) return null; const pr = PR; PR = .28; let t = hitTop(x, g + .05, z, 1.95);
    if (t !== null) { if (t > g + 2 || t > y0 + 2.3 || hitTop(x, t + .04, z, 1.3) !== null) { PR = pr; return null; } g = t; } PR = pr; return g + H;
  };
  const QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), UP = new V3(0, 1, 0), XX = new V3(1, 0, 0), ZZ = new V3(0, 0, 1), M4 = new THREE.Matrix4(), IM = new THREE.Matrix4(), ONE = new V3(1, 1, 1), P1 = new V3(), P2 = new V3(), SC = new V3();
  /* state of one robot, mine or a friend's */
  const gait = g => { const b = g.children[o.g.children.indexOf(o.b)], f = (p, n) => p.children.find(q => q.name === n); return { g, b, m: Object.fromEntries(['coxa', 'femur', 'tibia', 'foot', 'barrel', 'piston'].map(k => [k, f(b, k)])), blot: f(g, 'blot'), f: LEG.map(() => ({ x: 0, y: 0, z: 0, a: [0, 0, 0], b: [0, 0, 0], t: -1, d: .3, up: .8, n: 0, ov: null, l: null })), x: NaN, ph: 0, vx: 0, vz: 0, om: 0, by: 0, rx: 0, rz: 0, mv: 0, hh: H0, bo: H0, sway: null, grip: 0, tilt: 0, cling: 0 }; };
  /* place of foot i for a body at x, z with heading h: near a wall it is drawn in */
  function spot(i, x, y, z, h, w, dx, dz) {
    const s = Math.sin(h), c = Math.cos(h), [hx, hz, fx, fz] = LEG[i]; for (const k of [1, .84, .68, .52]) { const l = hx + (fx * w - hx) * k, f = hz + (fz * w - hz) * k, X = x + s * f + c * l + dx * k, Z = z + c * f - s * l + dz * k, Y = soil(X, Z, y); if (Y !== null) return [X, Y, Z]; }
    const l = hx + (fx - hx) * .6, f = hz + (fz - hz) * .6; return [x + s * f + c * l, y, z + c * f - s * l];
  }
  /* one step in time. x, y, z: the ground under the body in real height; dz: how high it still hangs in the air; want: hip height */
  function live(G, x, y, z, h, dz, want, sq, dt, land, air) {
    const F = G.f, fresh = !(hyp(x - G.x, z - G.z) < 14) || Math.abs(y - G.y) > 12, s = Math.sin(h), c = Math.cos(h); G.hh += (want - G.hh) * Math.min(1, 5 * dt); const wide = 1 + (H0 - G.hh) * .09;
    if (fresh) { G.vx = G.vz = G.om = G.mv = 0; G.hh = want; } else if (dt > 1e-4) { const k = Math.min(1, 12 * dt), t = Math.atan2(Math.sin(h - G.h), Math.cos(h - G.h)); G.vx += ((x - G.x) / dt - G.vx) * k; G.vz += ((z - G.z) / dt - G.vz) * k; G.om += (t / dt - G.om) * k; }
    G.x = x; G.y = y; G.z = z; G.h = h;
    /* legs used as hands, or raised for a greeting: they follow a given point and carry nothing */
    const hands = () => F.forEach((f, i) => { if (!f.ov) return; f.t = -1; f.was = true; const k = fresh ? 1 : Math.min(1, 11 * dt); f.x += (f.ov[0] - f.x) * k; f.y += (f.ov[1] - f.y) * k; f.z += (f.ov[2] - f.z) * k; f.b = [f.x, y, f.z]; });
    if (!air) G.tilt = G.cling = 0;
    if ((air || dz > .25) && G.sv) pump(G, 0, false, 0);
    if (air) {      // a leap: the legs push off, fold, and reach for the ground again
      G.tilt += (G.cling - G.tilt) * Math.min(1, 6 * dt); const ta = G.tilt * 1.42, ts = Math.sin(ta), tc = Math.cos(ta), [R, Q, S1] = G.cling > .3 ? [.92, .1, 0] : air > 11 ? [.82, -1.0, -.9] : air > -7 ? [.64, 1.1, .1] : [1.06, -.5, .5], k = Math.min(1, 8 * dt); F.forEach((f, i) => { if (f.ov) return; if (!f.l) { const dx = f.x - x, dq = f.z - z; f.l = [dx * c - dq * s, f.y - y, dx * s + dq * c]; } const l = f.l; l[0] += (LEG[i][2] * R - l[0]) * k; l[1] += (Q - l[1]) * k; l[2] += (LEG[i][3] * R + S1 - l[2]) * k; const q = l[2] * tc + (H0 - l[1]) * ts, u = H0 + l[2] * ts - (H0 - l[1]) * tc; f.x = x + s * q + c * l[0]; f.z = z + c * q - s * l[0]; f.y = y + u; f.t = -1; f.b = [f.x, y, f.z]; });
      if (!G.fell) G.bo = G.by - y; G.bo += (H0 - G.bo) * Math.min(1, 5 * dt); G.by = y + G.bo; G.rx += (cl(-air * .011, -.36, .32) - G.rx) * Math.min(1, 5 * dt); G.rz *= 1 - Math.min(1, 4 * dt); G.mv *= 1 - Math.min(1, 6 * dt); G.fell = true; G.leapt = true; hands();
    } else if (dz > .25) { F.forEach((f, i) => { const l = LEG[i][2] * .86, q = LEG[i][3] * .86; f.x = x + s * q + c * l; f.z = z + c * q - s * l; f.y = y + dz + .1 + Math.min(.5, dz * .03); f.t = -1; f.b = [f.x, y, f.z]; }); G.by = y + dz + H0 + .2; G.rx = G.rz = 0; G.fell = true; }
    else {
      if (fresh || G.fell) { const soft = G.leapt && !fresh; G.fell = G.leapt = false; F.forEach((f, i) => { f.l = null; if (f.ov) return; const q = spot(i, x, y, z, h, wide, 0, 0); if (soft) { f.a = [f.x, f.y, f.z]; f.b = q; f.t = 0; f.d = .07; f.n = 1; } else { [f.x, f.y, f.z] = f.b = q; f.t = -1; } }); if (soft && !(G.vx * G.vx + G.vz * G.vz < 1)) G.vx = G.vz = 0; if (fresh) G.by = F.reduce((a, f) => a + f.y, 0) / 6 + G.hh; }
      const v = hyp(G.vx, G.vz), u = Math.max(v, Math.abs(G.om) * 4.6), go = u > .35, k = Math.min(1, u / 15), sw = mix(.28, .4, Math.min(1, u / 9)), L = mix(1.7, 3.7, k), T = Math.min(1.7, L / ((1 - sw) * Math.max(u, .4)));
      const was = G.ph; if (go) G.ph = (G.ph + dt / T) % 1; G.mv += ((go ? 1 : 0) - G.mv) * Math.min(1, 8 * dt); pump(G, was, go, u);
      const start = (f, d) => { if (f.t >= 0) return; f.t = 0; f.d = d; f.a = [f.x, f.y, f.z]; f.n = 0; }, step1 = G.ph < was ? G.ph + 1 : G.ph;
      hands(); F.forEach(f => { if (!f.ov && f.was) { f.was = false; start(f, .36); } }); let busy = false; F.forEach(f => busy = busy || f.t >= 0);
      F.forEach((f, i) => { if (f.ov) return;
        const [hx, hz, fx, fz] = LEG[i], hX = x + s * fz * wide + c * fx * wide, hZ = z + c * fz * wide - s * fx * wide, far = hyp(f.x - hX, f.z - hZ);
        if (f.t < 0) { if (go) { const a = OFF[i] < was ? OFF[i] + 1 : OFF[i]; if (step1 > was && a >= was && a < step1) start(f, Math.max(.11, sw * T)); else if (far > L * .5 + 1.5) start(f, .16); } else if (!busy && TRI[i] === G.tri && far > .3) start(f, .34); }
        if (f.t >= 0) {
          f.t += dt / f.d; if (f.n++ % 2 === 0 || f.t >= 1) { const left = Math.max(0, 1 - f.t) * f.d, a = go ? (1 - sw) * T * .5 : 0, h1 = h + G.om * left, X = x + G.vx * left, Z = z + G.vz * left, rx = hX - x, rz = hZ - z; f.b = spot(i, X, y, Z, h1, wide, cl((G.vx + G.om * rz) * a, -2.2, 2.2), cl((G.vz - G.om * rx) * a, -2.2, 2.2)); }
          if (f.t >= 1) { f.t = -1; [f.x, f.y, f.z] = f.b; if (land) land(f, u); } else { const e = f.t * f.t * (3 - 2 * f.t), r = f.b[1] - f.a[1], q = r > 0 ? Math.min(1, e * 2) : Math.max(0, e * 2 - 1); f.x = mix(f.a[0], f.b[0], e); f.z = mix(f.a[2], f.b[2], e); f.y = f.a[1] + r * q + (.62 + .3 * k + Math.min(.6, Math.abs(r) * .3)) * Math.pow(Math.sin(PI * f.t), .8); }
        }
      });
      if (!go && !busy) G.tri = 1 - (G.tri || 0);
      /* the body hangs between the feet */
      let Y = 0, a = 0, b = 0, aa = 0, bb = 0; const N = F.filter(f => !f.ov).length || 1; F.forEach((f, i) => { if (f.ov) return; const q = f.t >= 0 ? f.b[1] : f.y; Y += q / N; }); F.forEach((f, i) => { if (f.ov) return; const q = (f.t >= 0 ? f.b[1] : f.y) - Y, l = LEG[i][2], w = LEG[i][3]; a += q * w; aa += w * w; b += q * l; bb += l * l; });
      const e = Math.min(1, 8 * dt), t1 = fresh ? 1 : e; G.by += (Math.max(Y, y - .6) + G.hh - G.by) * t1; G.rx += (-Math.atan(a / aa) * .85 - G.rx) * t1; G.rz += (Math.atan(b / bb) * .85 - G.rz) * t1;
    }
    const m = G.mv, w = 2 * PI * G.ph, B = G.b, W = G.sway || [0, 0, 0, 0], tl = G.tilt * 1.42; B.position.set(W[0] + Math.sin(w) * .05 * m, G.by - (y + dz) - H0 + (sq || 0) * 1.5 + W[1] + Math.cos(2 * w) * .045 * m + H0 * (1 - Math.cos(tl)), H0 * Math.sin(tl));/* tilted it turns about the hips, not about the ground */ B.rotation.set(G.rx * (1 - G.tilt) - G.tilt * 1.42 + Math.sin(2 * w) * .008 * m, W[2] + Math.sin(w) * .02 * m, G.rz + W[3] + Math.cos(w) * .018 * m); B.updateMatrix(); IM.copy(B.matrix).invert();
    joints(G, (f, P) => { const dx = f.x - x, dq = f.z - z; return P.set(dx * c - dq * s, f.y - (y + dz), dx * s + dq * c); }, null);
    F.forEach((f, i) => { const dx = f.x - x, dq = f.z - z, q = cl(1 - (f.y - (f.t >= 0 ? f.b[1] : f.y) + dz) * .5, .2, 1); G.blot.setMatrixAt(i, M4.compose(P2.set(dx * c - dq * s, (f.t >= 0 ? mix(f.a[1], f.b[1], cl(f.t, 0, 1)) : f.y) - y - dz + .05, dx * s + dq * c), QB.identity(), SC.setScalar(f.ov || air ? .001 : q))); }); G.blot.instanceMatrix.needsUpdate = true;
  }
  /* two-part legs: the knee lies above the line from hip to foot. loc gives a foot as the group sees it, turn (if any) how its pad lies there; IM is the inverse of the body's own matrix */
  function joints(G, loc, turn) {
    G.f.forEach((f, i) => {
      loc(f, P1).applyMatrix4(IM); const [hx, hz] = LEG[i], X = P1.x - hx, Z = P1.z - hz, r = Math.max(.2, hyp(X, Z) - CX), dy = P1.y + .14 - H0, psi = Math.atan2(X, Z), sy = Math.sin(psi), cy = Math.cos(psi), D = cl(hyp(r, dy), 1.5, FE + TI - .02), al = Math.atan2(dy, r) + Math.acos(cl((FE * FE + D * D - TI * TI) / (2 * FE * D), -1, 1)), kr = CX + Math.cos(al) * FE, ky = Math.sin(al) * FE, be = Math.atan2(dy - ky, r + CX - kr);
      const at = (n, k, r, y, a) => { QA.setFromAxisAngle(UP, psi); QB.setFromAxisAngle(XX, -a); G.m[n].setMatrixAt(k, M4.compose(P2.set(hx + sy * r, H0 + y, hz + cy * r), QA.multiply(QB), ONE)); }, on = (r, y, a, u, v) => [r + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
      at('coxa', i, 0, 0, 0); at('femur', i, CX, 0, al); at('tibia', i, kr, ky, be); QA.setFromRotationMatrix(IM); if (turn) QA.multiply(turn(f, QB)); if (f.ov && G.grip > .02) QA.multiply(QB.setFromAxisAngle(ZZ, -Math.sign(LEG[i][2]) * PI / 2 * G.grip)); G.m.foot.setMatrixAt(i, M4.compose(P2.set(P1.x, P1.y, P1.z), QA, ONE));
      const jack = (k, A, E) => { const a = Math.atan2(E[1] - A[1], E[0] - A[0]); at('barrel', k, A[0], A[1], a); at('piston', k, E[0], E[1], a); }; jack(i, [-.25, .8], on(CX, 0, al, 1.25, .62)); jack(i + 6, on(CX, 0, al, 1.38, .66), on(kr, ky, be, -.48, .26));
    });
    for (const k in G.m) G.m[k].instanceMatrix.needsUpdate = true;
  }
  /* sound of the hydraulics: one part of it for each set of three legs that swings */
  const pump = (G, was, go, u) => { if (go) { if (Math.floor(G.ph * 2) !== Math.floor(was * 2) || !G.sv) { G.sv = 1; audio.servo(G, G.ph < .5 ? 0 : 1, hyp(G.x - walk.p.x, G.z - walk.p.z, (G.y - walk.p.y - HT(walk.p.x, walk.p.z)) || 0), u); } } else if (G.sv) { G.sv = 0; audio.servo(G, -1); } };

  /* ---------- can the body be here: walls and trees stop it, kerbs, benches and steep slopes do not ---------- */
  const CORE = [-2.9, -1.45, 0, 1.45, 2.9].flatMap(f => [-1.35, 0, 1.35].map(l => [f, l])), OUT = [[3.9, 2.9], [3.9, -2.9], [0, 3.5], [0, -3.5], [-3.9, 2.9], [-3.9, -2.9], [4.1, 0], [-4.1, 0]];
  o.block = (x, z, h) => {
    const s = Math.sin(h), c = Math.cos(h), s0 = Math.sin(o.h), c0 = Math.cos(o.h), jump = hyp(x - o.x, z - o.z) > 6, on = (X, Z) => surf(X, Z, jump ? o.y : o.y + HT(o.x, o.z) - HT(X, Z), 1.4, 2.7), B = on(x, z) + HT(x, z), clr = Math.max(.7, G.hh - .85); if (!jump && B - o.y - HT(o.x, o.z) > 2.2) return 1;      // up a wall it cannot walk; down from an edge it jumps
    if (o.load && !jump && o.load(x, z, h, B)) return 1;
    for (const [L, core] of [[CORE, 1], [OUT, 0]]) for (const [f, l] of L) {
      const X = x + s * f + c * l, Z = z + c * f - s * l, H = HT(X, Z), y = on(X, Z), X0 = o.x + s0 * f + c0 * l, Z0 = o.z + c0 * f - s0 * l; if (!inPoly(X, Z, LIMIT) || (jump ? Math.abs(y + H - B) : y + H - B) - hyp(f, l) * .85 > 1.2 || y < .5 && y > -.5 && inDeep(X, Z)) return 1;
      { const y1 = core ? clr : 2.1, h1 = core ? 6 - clr : 1.6, B0 = o.y + HT(o.x, o.z); if (hitTop(X, B - H + y1, Z, h1) !== null && (jump || hitTop(X0, B0 - HT(X0, Z0) + y1, Z0, h1) === null)) return 1; }      // sat down on something: it can still walk off if (traffic.at(X, Z, y) && !traffic.at(X0, Z0, o.y)) return 2; for (const q of drive.all) if (q !== o && !drive.away(q) && drive.inBox(q, X, Z, .3) && !drive.inBox(q, X0, Z0, .3)) return 1;
    } return 0;
  };
  /* getting off: down between the legs */
  o.spot = () => { if (o.wl) return null; const s = Math.sin(o.h), c = Math.cos(o.h); for (const [f, l] of [[2.1, 2.7], [2.1, -2.7], [-2.1, 2.7], [-2.1, -2.7], [5, 0], [-5, 0], [0, 6.4], [0, -6.4]]) { const X = o.x + s * f + c * l, Z = o.z + c * f - s * l, y = drive.seat(o, X, Z); if (hitTop(X, y + .3, Z, 3) === null && !(y < .5 && inDeep(X, Z)) && Math.abs(y + HT(X, Z) - o.y - HT(o.x, o.z)) < 3.5) return [X, y + .4, Z]; } return null; };

  /* ---------- mine ---------- */
  const G = o.gait = gait(o.g), $ = i => document.getElementById(i), B = document.body; let awake = 0, lx = 0, lz = 0;
  const land = (f, u) => { const d = hyp(f.x - walk.p.x, f.z - walk.p.z); audio.stomp(d, .5 + Math.min(.5, u * .03)); if (u > 6 && d < 90 && Math.random() < .4 && !drive.onRoad(f.x, f.z)) plane.puff(2, 2, SKYU.uD.value > .5 ? '#a89f8c' : '#2b2a28', f.x, f.y - HT(f.x, f.z) + .1, f.z); };
  const quiet = () => {};
  o.step = dt => {
    if (o.hid || dt <= 0) return; const on = drive.v === o, dz = o.dz || 0; o.rider.visible = on && !drive.cam; if (on || dz > 0 || o.dv || Math.abs(o.sq || 0) > .003 || hyp(o.x - lx, o.z - lz) > .01) awake = 2.5; lx = o.x; lz = o.z; if ((awake -= dt) < 0) return;
    if (o.wish) o.wish(dt, on); const low = on && (walk.keys.has('KeyZ') || o.charge > 0 || o.dive), want = dz > .25 ? H0 : on ? o.charge > 0 ? mix(H0, LOW - .1, Math.min(1, o.charge * 1.4)) : o.soft > 0 ? LOW : low ? LOW : o.tall ? HIGH : H0 : LOW + .25; o.low = low; o.gk = o.wl ? 2 : o.lp ? 1 : 0; if (o.wl) { o.wallStep(want, dt, drive.cam && on ? (f, u) => audio.stomp(3, .4 + Math.min(.4, u * .02)) : land, on); return; } o.g.quaternion.setFromAxisAngle(UP, o.h);
    live(G, o.x, o.y + HT(o.x, o.z), o.z, o.h, dz, want, o.sq, dt, drive.cam && on ? (f, u) => audio.stomp(3, .4 + Math.min(.4, u * .02)) : land, o.lp ? o.lp.vy || .01 : 0); if (G.R) o.right(dt); if (o.show) o.show(dt, on); const e = G.by - (o.y + HT(o.x, o.z)) - H0; o.eye[1] = 5.3 + e; o.ch = 4.6 + e * .8; o.st = R2(G.hh);
  };
  const R2 = v => Math.round(v * 100) / 100;
  o.after = () => { if (o.wl) return o.wallPose(); o.g.quaternion.setFromAxisAngle(UP, o.h); o.s.material.opacity *= .62; if (o.lp) { o.s.position.y = surf(o.x, o.z, o.y) - o.y + .05; o.s.material.opacity *= Math.max(.25, 1 - Math.abs(o.s.position.y) / 40); } };
  o.enter = () => { B.classList.add('robot', 'cansiren'); $('rideSiren').textContent = 'Baland'; $('jumpBtn').textContent = 'Sakrash'; o.vs = 0; }; o.exit = () => { B.classList.remove('robot', 'cansiren'); $('rideSiren').textContent = 'Sirena'; o.rider.visible = false; o.om = o.vs = o.charge = 0; o.dive = false; if (o.left) o.left(); awake = 3; };
  o.reset = () => { o.hid = true; o.g.visible = false; o.x = o.z = 9e5; o.v = o.st = o.lean = o.dip = o.y = o.om = o.vs = 0; o.tall = o.dive = false; o.lp = null; o.charge = o.soft = 0; if (o.clear) o.clear(); G.x = NaN; };
  const lift = () => { if (drive.on && drive.v === o) { if (coarse && o.tall) { o.tall = false; o.dive = true; } else if (o.dive) o.dive = false; else o.tall = !o.tall; audio.hiss(); garage.say(o.tall ? 'Robot koʻtarildi' : o.dive ? 'Robot choʻkdi' : 'Oddiy balandlik'); } };
  addEventListener('keydown', e => { if (e.code === 'KeyF' && walk.on && !bigMap.on && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) lift(); }); $('rideSiren').addEventListener('click', lift);
  /* a friend's robot walks here with its own feet; it tells only where its body is and how high it stands */
  o.friend = (p, t, s, dt) => { const A = t.gait || (t.gait = gait(t.g)), h = 2 * Math.atan2(p.q.y, p.q.w), near = hyp(p.x - walk.p.x, p.z - walk.p.z) < 160; if (dt > 0) { A.vy = mix(A.vy || 0, cl((p.y - (A.py ?? p.y)) / dt, -50, 50), Math.min(1, 10 * dt)); A.py = p.y; } if (s.f > 1.5 && o.wallPal(p, t, A, cl(s.e || H0, LOW, HIGH), Math.min(dt, .1), near ? land : quiet)) return; A.fr = null; if (o.pal) o.pal(p, t, A, h, dt); t.g.quaternion.setFromAxisAngle(UP, h); live(A, p.x, p.y, p.z, h, 0, cl(s.e || H0, LOW, HIGH), 0, Math.min(dt, .1), near ? land : quiet, s.f > 0 ? A.vy || .01 : 0); };
  Object.assign(o, { LEG, OFF, TRI, IM, joints, pump, surf, H0, LOW, HIGH, CORE, paint: { metal, soft, T, M, rod, ball, line }, lp: null, charge: 0, soft: 0, gk: 0 }); drive.all.push(o); drive.park(); return o;
})();
