/* ============================== figures: only real players get one. The body comes from 42_b_body, here it gets its bones, its poses and its place ============================== */
const figures = (() => {
  const PI = Math.PI, J = BODY.J, HIP = J.hip, LT = J.hip - J.knee, LS = J.knee, NS = BODY.suits.length, NH = BODY.heads.length, I4 = new THREE.Matrix4(), MG = new THREE.Matrix4();
  const shT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 6, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })(), shG = new THREE.PlaneGeometry(2.3, 2).rotateX(-PI / 2);
  /* bones in the frame of the figure and not of the world: far from the middle of the map the numbers would be too coarse */
  class Bones extends THREE.Skeleton { constructor(b, g) { super(b, b.map(() => new THREE.Matrix4())); this.g0 = g; } update() { MG.copy(this.g0.matrixWorld).invert(); const a = this.boneMatrices; for (let i = 0; i < this.bones.length; i++) { I4.multiplyMatrices(MG, this.bones[i].matrixWorld).multiply(this.boneInverses[i]); I4.toArray(a, i * 16); } if (this.boneTexture !== null) this.boneTexture.needsUpdate = true; } }
  /* a person: feet at 0, looking along +z. A figure's number says both: suit + 10 * head */
  function make(code, kind = 'g') {
    code = Math.max(0, code | 0) % (NS * NH); const i = code % NS, h = Math.floor(code / NS), s = BODY.suit(i), hd = BODY.head(h), m = kind === 'g' ? SCULPT.mat : SCULPT.show, g = new THREE.Group(), root = new THREE.Group(), B = {}; g.name = 'tmp_fig'; g.add(root); const bone = (n, p, x, y, z) => { const o = B[n] = new THREE.Group(); o.position.set(x, y, z); p.add(o); return o; };
    root.position.y = HIP; bone('torso', root, 0, 0, 0); bone('head', B.torso, 0, J.neck - HIP, 0); bone('skirt', root, 0, 0, 0); for (const [n, k] of [['l', 1], ['r', -1]]) { bone('arm' + n, B.torso, k * J.sx, J.sy - HIP, 0); bone('fore' + n, B['arm' + n], 0, J.el - J.sy, 0); bone('leg' + n, root, k * J.hx, 0, 0); bone('shin' + n, B['leg' + n], 0, J.knee - HIP, 0); }
    g.updateMatrixWorld(true); const list = BODY.BONES.map(n => n === 'root' ? root : B[n]), sk = new Bones(list, g); list.forEach((b, j) => sk.boneInverses[j].copy(b.matrixWorld).invert());
    const put = (geo, mt) => { if (!geo) return null; const e = new THREE.SkinnedMesh(geo, mt); e.bindMode = 'detached'; e.bind(sk, new THREE.Matrix4()); e.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1.9, 0), 3.1); e.receiveShadow = true; g.add(e); return e; }, f = { g, root, B, sk, i: code, base: i, ph: 0, w: 0, mode: '', t: Math.random() * 9, look: 0 };
    f.body = put(s.body, m); f.arms = put(s.arms, m); f.lit = put(s.lit, BODY.lit); for (const [q, mt] of [[hd.solid, m], [hd.glass, BODY.glass], [hd.lit, BODY.lit]]) if (q) { const e = new THREE.Mesh(q, mt); e.receiveShadow = mt === m; e.scale.setScalar(1.09); B.head.add(e); }
    const sh = f.sh = new THREE.Mesh(shG, new THREE.MeshBasicMaterial({ map: shT, color: '#05070a', transparent: true, opacity: .5, depthWrite: false })); sh.position.y = .05; sh.renderOrder = 1; g.add(sh); return f;
  }
  /* how it stands: 'walk' (speed v), 'air', 'sit', 'fall', 'hang'; everything glides from one pose to the next */
  const P = {}, T = {};
  function pose(f, mode, v, dt, pitch = 0) {
    const dir = v < 0 ? -1 : 1; v = Math.abs(v);
    const B = f.B, r = f.root, run = Math.min(1, Math.max(0, (v - 9) / 9)), go = Math.min(1, v / 6); f.t += dt; f.w += (go - f.w) * Math.min(1, 9 * dt); f.ph += dir * dt * (v < .4 ? 0 : 6.5 + Math.min(v, 22) * .5); const s = Math.sin(f.ph), c = Math.cos(f.ph), w = f.w, a = (.62 + .42 * run) * w, br = Math.sin(f.t * 1.9) * .025;
    const q = { ll: 0, lr: 0, kl: 0, kr: 0, al: 0, ar: 0, el: 0, er: 0, zl: .115, zr: .115, sp: .04, tx: 0, ty: 0, rx: 0, ry: 0, y: null, hd: pitch };
    if (mode === 'walk') { q.ll = -s * a; q.lr = s * a; q.kl = (.08 + Math.max(0, c) * (.75 + .85 * run)) * w; q.kr = (.08 + Math.max(0, -c) * (.75 + .85 * run)) * w; q.al = s * a * .95; q.ar = -s * a * .95; q.el = q.er = -(.17 + (.25 + 1.15 * run) * w); q.tx = (.03 + .17 * run) * w; q.ty = s * .13 * w; q.zl = q.zr = .115 + br; q.sp = .03; }
    else if (mode === 'swim') { const m = Math.min(1, w * 1.4), u = f.t * 6.5; q.rx = .22 + 1.12 * m; q.y = 1.35 + .95 * m; q.ll = Math.sin(u) * .3 + .1; q.lr = -Math.sin(u) * .3 + .1; q.kl = .25 + .2 * Math.max(0, Math.cos(u)); q.kr = .25 + .2 * Math.max(0, -Math.cos(u)); const r = f.t * 4.2; q.al = -.5 - m * (1.1 + 1.45 * Math.sin(r)); q.ar = -.5 - m * (1.1 - 1.45 * Math.sin(r)); q.zl = .55 - .35 * m + (1 - m) * .3 * Math.sin(r); q.zr = .55 - .35 * m + (1 - m) * .3 * Math.sin(r + 2); q.el = q.er = -.35; q.hd = -.85 * m; q.ty = Math.sin(r) * .28 * m; }
    else if (mode === 'dive') { const m = Math.min(1, .35 + v * .12), u = f.t * (3.5 + v * .35); q.rx = 1.35 - pitch * .8; q.y = 1.1; q.ll = Math.sin(u) * .34 * m; q.lr = -Math.sin(u) * .34 * m; q.kl = .18 + .28 * m * Math.max(0, Math.cos(u)); q.kr = .18 + .28 * m * Math.max(0, -Math.cos(u)); q.al = q.ar = .18; q.el = q.er = -.35; q.zl = q.zr = .16; q.hd = -.75; }
    else if (mode === 'jet') { const l = Math.min(1, v / 46), e = Math.sin(f.t * 2.3) * .05; q.rx = .06 + .5 * l; q.y = HIP; q.ll = .12 + .22 * l + e; q.lr = .26 + .22 * l - e; q.kl = .5 + e; q.kr = .38; q.sp = .07; q.al = q.ar = -.12; q.el = q.er = -1.3; q.zl = q.zr = -.02; q.hd = pitch - .4 * l; }
    else if (mode === 'air') { q.ll = -.75; q.kl = 1.05; q.lr = .15; q.kr = .55; q.al = -.5; q.ar = .35; q.zl = q.zr = .55; q.el = q.er = -.5; q.tx = .08; }
    else if (mode === 'sit' || mode === 'rest') { q.ll = q.lr = -1.42; q.kl = q.kr = 1.3; q.sp = .13; q.al = q.ar = -1.02; q.el = q.er = -.32; q.zl = q.zr = -.04; q.y = .18; if (mode === 'rest') { q.al = q.ar = -.42 + br; q.el = q.er = -.72; q.zl = q.zr = -.02; } }
    else if (mode === 'fall') { const e = Math.sin(f.t * 5) * .05; q.rx = 1.45; q.y = 1.5; q.ll = .18 + e; q.lr = .18 - e; q.kl = q.kr = .75; q.sp = .36; q.al = q.ar = -.55 + e; q.zl = q.zr = 1.35; q.el = q.er = -1.0; q.hd = -.75; }
    else { const e = Math.sin(f.t * 1.7) * .1; q.y = 1.66; q.ll = -.32 + e; q.lr = -.2 - e; q.kl = .45; q.kr = .35; q.al = q.ar = -2.75; q.el = q.er = -.25; q.zl = q.zr = .2; }
    /* low behind cover: knees bent, one foot ahead */
    if (f.dk > .01 && mode === 'walk') { const k = f.dk; q.ll = q.ll * (1 - .45 * k) - 1.05 * k; q.lr = q.lr * (1 - .45 * k) - .3 * k; q.kl = q.kl * (1 - .4 * k) + 1.35 * k; q.kr = q.kr * (1 - .4 * k) + 1.55 * k; q.tx += .22 * k; }
    const e = f.mode ? Math.min(1, (mode === 'walk' && f.mode === 'walk' ? 24 : 9) * dt) : 1; f.mode = mode; const S = f.q || (f.q = { ...q, y: HIP }); if (q.y === null) q.y = NaN;
    for (const k in q) if (k !== 'y') S[k] += (q[k] - S[k]) * e;
    /* the lower foot stands on the ground */
    const ex = (l, k) => LT * Math.cos(l) + LS * Math.cos(l + k) + Math.max(0, Math.sin(l + k)) * .30 - Math.max(0, -Math.sin(l + k)) * .10, y = Number.isNaN(q.y) ? Math.max(ex(S.ll, S.kl), ex(S.lr, S.kr)) + (mode === 'air' ? .1 : Math.abs(c) * .14 * run * w) : q.y; S.y += (y - S.y) * (mode === 'walk' ? Math.min(1, e * 1.6) : e);
    r.position.y = S.y; r.rotation.x = S.rx; B.torso.rotation.set(S.tx, S.ty, 0); B.torso.scale.z = 1 + br * .5; B.head.rotation.set(S.hd - S.tx, -S.ty + f.look, 0, 'YXZ'); B.legl.rotation.set(S.ll, 0, S.sp); B.legr.rotation.set(S.lr, 0, -S.sp); B.shinl.rotation.x = S.kl; B.shinr.rotation.x = S.kr;
    B.arml.rotation.set(S.al, 0, S.zl); B.armr.rotation.set(S.ar, 0, -S.zr); B.forel.rotation.x = S.el; B.forer.rotation.x = S.er; f.sh.visible = mode === 'walk';
    if (f.wave > 0) { f.wave -= dt; const k = Math.max(0, Math.min(1, f.wave * 4, (2.4 - f.wave) * 5)); B.armr.rotation.x += (-2.75 - B.armr.rotation.x) * k; B.armr.rotation.z += (-.32 - B.armr.rotation.z) * k; B.forer.rotation.x += (-.25 - B.forer.rotation.x) * k; B.forer.rotation.z = Math.sin(f.t * 11) * .55 * k; } else B.forer.rotation.z = 0;
  }
  /* on foot at a place: `yaw` is where the person looks; walking sideways turns the body, the head stays */
  function stand(f, x, y, z, yaw, vel, dir, air, look, dt) {
    const go = vel > .5, d = go && dir !== undefined ? Math.atan2(Math.sin(dir - yaw), Math.cos(dir - yaw)) : 0, back = Math.abs(d) > 1.93, want = Math.max(-1.1, Math.min(1.1, back ? Math.atan2(Math.sin(d + PI), Math.cos(d + PI)) : d)); f.turn = (f.turn || 0) + (want - (f.turn || 0)) * Math.min(1, 9 * dt); f.look = -f.turn * .85;
    f.g.position.set(x, y, z); f.g.rotation.set(0, yaw + f.turn, 0); pose(f, air === 4 ? 'dive' : air === 3 ? 'jet' : air === 2 ? 'swim' : air ? 'air' : 'walk', go ? back ? -vel : vel : 0, dt, -Math.max(-.9, Math.min(.9, look))); f.sh.material.opacity = .2 + .3 * SKYU.uD.value;
  }
  return { list: BODY.suits, hats: BODY.heads, codes: NS * NH, make, pose, stand, HIP };
})();
