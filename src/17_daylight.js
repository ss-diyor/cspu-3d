/* ============================== time of day: sun path of Chirchiq, sky, night lights ============================== */
const mixN = (a, b, t) => a + (b - a) * t, ramp = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const sunAt = h => { const la = 41.47 * D2R, d = 14 * D2R, H = (h - 12.4) * 15 * D2R, se = Math.sin(la) * Math.sin(d) + Math.cos(la) * Math.cos(d) * Math.cos(H); return { el: Math.asin(se) / D2R, az: 180 + Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(la) - Math.tan(d) * Math.cos(la)) / D2R }; };
const day = { h: 16, goal: null, run: false, envAt: 0, shadowAt: [0, 0, 0], inside: false };
const setDir = (v, az, el) => { const [x, z] = dirOf(az), c = Math.cos(el * D2R); return v.set(x * c, Math.sin(el * D2R), z * c); };
{
  const C1 = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t), farM = [], HZ0 = new THREE.Color(HAZE), farC = new THREE.Color(); farScene.traverse(o => { if (o.material && o.material.isMeshBasicMaterial) farM.push(o.material); });
  day.apply = force => {
    const { el, az } = sunAt(day.h), D = ramp(-9, 13, el), W = ramp(-12, -1, el) * (1 - ramp(6, 22, el)), N = 1 - ramp(-8, 0.5, el), moon = el < -2.5, h = day.h;
    setDir(SKYU.uS.value, az, el); if (moon) setDir(SUNV, 150, 44); else setDir(SUNV, az, Math.max(el, 2.5));
    day.sun = moon ? 0.55 * N : 3.9 * ramp(-2.5, 15, el); sun.color.copy(moon ? new THREE.Color('#9fb6e6') : C1('#ff8436', '#fff0dc', ramp(0, 24, el)));
    day.hemi = mixN(0.62, 1.5, D); hemi.color.copy(C1('#5f79ad', '#dde4ea', D)); day.gnd = C1('#2b2d38', '#b0a78e', D); day.exp = mixN(1.25, 0.86, D);
    const hz = SKYU.uH.value; hz.set(HAZE).multiplyScalar(mixN(0.012, 1, D)); hz.lerp(new THREE.Color(0.62, 0.30, 0.17), W * 0.62); if (N > 0.5) hz.lerp(new THREE.Color(0.012, 0.017, 0.034), ramp(0.5, 1, N)); scene.fog.color.copy(hz);
    SKYU.uD.value = D; SKYU.uW.value = W; SKYU.uM.value = N;
    for (const m of farM) m.color.setRGB(mixN(0.018, 1, D) + W * 0.10, mixN(0.026, 1, D) + W * 0.02, mixN(0.050, 1, D)).lerp(farC.setRGB(hz.r / HZ0.r, hz.g / HZ0.g, hz.b / HZ0.b), .8);
    NIGHT.uNi.value = N; NIGHT.uLit.value = h > 12 ? mixN(0.62, 0.3, ramp(21.5, 24, h)) : h < 5 ? 0.07 : 0.28; NIGHT.uMain.value = h > 6 && h < 22.6 ? 1 : 0.12;
    LAMPM.emissiveIntensity = 0.02 + 7 * N; for (const [m, a, b] of NIGHTM) m.emissiveIntensity = mixN(a, b, N);
    day.light(); const t = performance.now(), v = SUNV, s = day.shadowAt; if (force || Math.hypot(v.x - s[0], v.y - s[1], v.z - s[2]) > 0.012) { day.shadowAt = [v.x, v.y, v.z]; shade.r = 0; }
    if (force || t - day.envAt > 220) { day.envAt = t; skyEnv(); } day.ui && day.ui();
  };
  day.light = () => { const i = day.inside; sun.intensity = day.sun * (i ? 0.77 : 1) * (1 - .82 * WX.g); hemi.intensity = i ? 0.35 : day.hemi; hemi.groundColor.copy(i ? new THREE.Color('#c4b9a4') : day.gnd); if (i) hemi.color.set('#dde4ea'); else hemi.color.copy(new THREE.Color('#5f79ad').lerp(new THREE.Color('#dde4ea'), SKYU.uD.value)); scene.environment = i ? ENV.in : ENV.out; renderer.toneMappingExposure = i ? 0.6 : day.exp; NIGHT.uIn.value = i ? 1 : 0; };
  day.to = h => { day.goal = h; }; day.names = [[6.6, 'Tong'], [13, 'Kunduz'], [19.1, 'Shom'], [22, 'Tun']];
  day.next = () => { const n = day.names.map(a => a[0]), now = day.goal ?? day.h; day.to(n.find(a => a > now + 0.3) ?? n[0]); };
  day.tick = dt => {
    if (day.goal !== null) { let d = (day.goal - day.h + 24) % 24; if (d > 23.9) d = 0; const st = Math.max(0.02, Math.min(d, (0.6 + d * 1.9) * dt)); if (d < 0.03) { day.h = day.goal; day.goal = null; day.apply(true); } else { day.h = (day.h + st) % 24; day.apply(); } }
    else if (day.run) { day.h = (day.h + dt / 60) % 24; if ((day.acc = (day.acc || 0) + dt) > 0.25) { day.acc = 0; day.apply(); } }
  };
}
/* pools of lamp light and headlights, drawn from above into a small picture that every surface reads */
const lightMap = (() => {
  const S = 512, rt = new THREE.WebGLRenderTarget(S, S, { depthBuffer: false }), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100), sc = new THREE.Scene(), saved = new THREE.Color();
  const tx = (w, h, f) => { const d = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = Math.max(0, Math.min(1, f((i + .5) / w * 2 - 1, (j + .5) / h * 2 - 1))) * 255, k = (j * w + i) * 4; d[k] = d[k + 1] = d[k + 2] = v; d[k + 3] = 255; } const t = new THREE.DataTexture(d, w, h); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; };
  const mk = (map, n, color) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map, color, blending: THREE.AdditiveBlending, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }), Math.max(1, n)); m.frustumCulled = false; sc.add(m); return m; };
  const pool = mk(tx(64, 64, (x, y) => Math.pow(Math.max(0, 1 - Math.hypot(x, y)), 1.7)), LAMPS.length, new THREE.Color(0.9, 0.62, 0.34)); LAMPS.forEach((l, i) => pool.setMatrixAt(i, _m.compose(_p.set(l.x, 0, l.z), _q.identity(), _s.set(l.r * 2, 1, l.r * 2))));
  const pool2 = mk(pool.material.map, 900, new THREE.Color(0.9, 0.62, 0.34)); pool2.count = 0; let at2 = [1e9, 0, 0];
  const city = (x, z, R) => { if (Math.hypot(x - at2[0], z - at2[1]) < 30 && R === at2[2]) return; at2 = [x, z, R]; const L = tash.lamps(x, z, R + 60); pool2.count = Math.min(900, L.length); for (let i = 0; i < pool2.count; i++) { const l = L[i], r = l[3] * 3.5; pool2.setMatrixAt(i, _m.compose(_p.set(l[4], 0, l[5]), _q.identity(), _s.set(r, 1, r))); } pool2.instanceMatrix.needsUpdate = true; };
  const beam = mk(tx(64, 128, (x, y) => { const t = (y + 1) / 2, w = 0.12 + 0.75 * t; return Math.pow(Math.max(0, 1 - Math.abs(x) / w), 1.2) * Math.pow(1 - t, 1.3) * ramp(0, 0.06, t) * 1.6; }), 100, new THREE.Color(0.75, 0.75, 0.7)); beam.count = 0; const flash = mk(tx(32, 32, (x, y) => Math.pow(Math.max(0, 1 - Math.hypot(x, y)), 2)), 16, new THREE.Color(1, 1, 1)); flash.count = 0; const burn = mk(flash.material.map, 24, new THREE.Color(.5, .15, .032)); burn.count = 0; NIGHT.uLM.value = rt.texture;
  return { beam, flash, fires: [], stale() { at2[0] = 1e9; }, update(x, z, half) {
    const F = this.fires; burn.count = F.length; F.forEach(([a, b, k], i) => burn.setMatrixAt(i, _m.compose(_p.set(a, 0, b), _q.identity(), _s.set(64 * k, 1, 64 * k)))); if (F.length) burn.instanceMatrix.needsUpdate = true; F.length = 0;
    if (NIGHT.uNi.value < 0.01) return; city(x, z, half); const q = 2 * half / S; x = Math.round(x / q) * q; z = Math.round(z / q) * q; NIGHT.uLC.value.set(x, z, half, 0); { const h = HT(x, z); NIGHT.uGP.value.set(h, (HT(x + 60, z) - HT(x - 60, z)) / 120, (HT(x, z + 60) - HT(x, z - 60)) / 120); } Object.assign(cam, { left: -half, right: half, top: half, bottom: -half }); cam.updateProjectionMatrix(); cam.position.set(x, 50, z); cam.up.set(0, 0, -1); cam.lookAt(x, 0, z); cam.updateMatrixWorld();
    const t = renderer.getRenderTarget(), al = renderer.getClearAlpha(); renderer.getClearColor(saved); renderer.setClearColor(0, 1); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(t); renderer.setClearColor(saved, al);
  } };
})();
day.apply(true);
