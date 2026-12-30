/* ============================== service vehicles you can drive: fire engine, ambulance, road patrol, armoured vehicle. They wait in the garage until called ============================== */
const fleet = (() => {
  const { mk, add } = drive.kit, { M } = service.kit, [A, P, FI, AR] = service.types, PI = Math.PI, mats = service.mats, S = drive.kit.S;
  const cut = (g, from, to) => { const o = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k]; if (a) o.setAttribute(k, new THREE.BufferAttribute(a.array.slice(from * a.itemSize, (to ?? a.count) * a.itemSize), a.itemSize)); } return o; };
  const common = { glass: S('#0c1217', .04, .5), dark: S('#141516', .85, 0), rim: S('#b9bdc1', .3, .9), plate: S('#f2f2f0', .5, 0) };
  function make(name, call, T, ty, spec) {
    const n = Math.round((T.len - 1.6) / 2.1), hw = spec.w / 2 - .35, pts = []; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) pts.push([-T.len / 2 + .8 + (T.len - 1.6) * i / n, s * hw]);
    const o = mk({ name, len: T.len, base: 5.15, rev: 11, home: [9e5, 9e5, 0], pts, ...spec }); Object.assign(o, { ty, call, horn: ty, hid: true, air: false }); o.g.visible = false;
    const own = {}; for (const k of ['lamp', 'tail']) own[k] = S(k === 'lamp' ? '#aebac3' : '#8d0f0f', .1, .3, { emissive: k === 'lamp' ? '#fff4dc' : '#ff0c10', emissiveIntensity: 0 }); o.lamp = own.lamp; o.tail = own.tail; o.bars = {};
    const W = {}, geo = ty === 4 ? { ...T.g, dark: carGeo(W).dark, rim: null } : { ...T.g, rim: null }, k = T.wk; o.wh = [];
    const wheel = (x, y, z, f, parts) => { const p = new THREE.Group(), q = new THREE.Group(); p.position.set(x, y, z); p.add(q); for (const [g, m] of parts) add(q, g, m); o.g.add(p); o.wh.push([p, q, f]); };
    if (k) {
      geo.dark = cut(T.g.dark, k.skip); const r = k.r, tyre = [new THREE.CylinderGeometry(r, r, .5, 28).rotateZ(PI / 2)], rim = k.knob ? null : new THREE.CylinderGeometry(r * .62, r * .62, .54, 18).rotateZ(PI / 2), nut = []; for (let i = 0; i < 7; i++) if (!k.knob) tyre.push(new THREE.BoxGeometry(.56, r * .2, r * .13).translate(0, r * .4, 0).rotateX(i / 7 * PI * 2)); if (k.knob) { tyre.push(new THREE.CylinderGeometry(.74, .74, .56, 18).rotateZ(PI / 2)); for (let i = 0; i < 22; i++) tyre.push(new THREE.BoxGeometry(.6, .1, .17).translate(0, r + .015, 0).rotateX(i / 22 * PI * 2)); }
      if (k.knob) { // hub caps belong to the wheel, not to the hull
        const g = T.g.sand, a = g.attributes.position.array, keep = [], hub = []; for (let i = 0; i < a.length; i += 9) { const x = (a[i] + a[i + 3] + a[i + 6]) / 3, y = (a[i + 1] + a[i + 4] + a[i + 7]) / 3, z = (a[i + 2] + a[i + 5] + a[i + 8]) / 3; (Math.abs(x) > 2.43 && k.z.some(q => Math.hypot(z - q, y - r) < .72) ? hub : keep).push(i / 3); }
        const pick = l => { const o = new THREE.BufferGeometry(); for (const [n, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const b = g.attributes[n].array, d = new Float32Array(l.length * 3 * s); l.forEach((i, j) => d.set(b.subarray(i * s, (i + 3) * s), j * 3 * s)); o.setAttribute(n, new THREE.BufferAttribute(d, s)); } return o; }; geo.sand = pick(keep); nut.push(hub, pick); }
      const tg = M(tyre); k.z.forEach((z, zi) => { for (const s of [-1, 1]) { const x = s * (k.W / 2 - .2), parts = [[tg, common.dark]]; if (rim) parts.push([rim, common.rim]); if (nut.length) { const [hub, pick] = nut, a = T.g.sand.attributes.position.array; parts.push([pick(hub.filter(i => Math.sign(a[i * 3]) === s && Math.abs(a[i * 3 + 2] - z) < 1)).translate(-x, -k.r, -z), mats.sand]); } wheel(x, k.r, z, zi === 0 ? 1 : 0, parts); } }); o.wr = k.r;
    } else for (const [x, z, f] of [[1.5, 2.6, 1], [-1.5, 2.6, 1], [1.5, -2.55, 0], [-1.5, -2.55, 0]]) wheel(x, .64, z, f, [[W.tyre, common.dark], [W.rim, common.rim]]);
    for (const q in geo) { if (!geo[q]) continue; let m = own[q] || common[q] || mats[q]; if (/^bar/.test(q)) { m = mats[q].clone(); m.emissiveIntensity = 0; o.bars[q] = m; } const e = add(o.b, geo[q], m); if (/Side$|^aHood|Front$|Back$/.test(q)) e.renderOrder = 3; }
    if (o.eye) { const [f, u] = o.eye, d = o.dash = new THREE.Group(), w = o.w / 2 - .3, B = (a, b, c, e, g, h, m) => add(d, new THREE.BoxGeometry(b - a, e - c, h - g).translate((a + b) / 2, (c + e) / 2, (g + h) / 2), m), K = S('#1c1e21', .9, 0), K2 = S('#0e0f11', .6, .1); B(-w, w, u - 1.9, u - .95, f + .85, f + 1.9, K); B(-.55, .55, u - .95, u - .8, f + 1.05, f + 1.7, K2); B(-w, -.75, u - 1.02, u - .92, f + .8, f + 1.0, K2); B(.75, w, u - 1.02, u - .92, f + .8, f + 1.0, K2); const q = o.rul = new THREE.Group(); q.position.set(0, u - .86, f + .78); q.rotation.x = .5; d.add(q); add(q, new THREE.TorusGeometry(.4, .035, 10, 32), K2); add(q, new THREE.BoxGeometry(.74, .07, .03), K2); add(q, new THREE.BoxGeometry(.07, .4, .03).translate(0, -.2, 0), K2); add(q, new THREE.CylinderGeometry(.1, .1, .05, 14).rotateX(PI / 2), K); d.visible = false; o.b.add(d); }
    o.reset = () => { o.hid = true; o.g.visible = false; o.x = o.z = 9e5; o.v = o.st = o.lean = o.dip = o.y = 0; if (o.siren) o.siren = false; };
    o.enter = () => document.body.classList.toggle('cansiren', o.siren !== undefined); o.exit = () => { if (o.siren) o.siren = false; flash(o); document.body.classList.remove('cansiren', 'siren'); }; if (o.siren !== undefined) o.siren = false; drive.all.push(o); return o;
  }
  const F = {
    fire: make('oʻt oʻchirish mashinasi', 'Oʻt oʻchirish mashinasiga chiqish', FI, 5, { w: 5.0, base: 9.4, max: 63, acc: 11, siren: false, eye: [6.7, 5.25], cd: 23, ch: 4.8, tone: .55 }),
    amb: make('tez yordam mashinasi', 'Tez yordam mashinasiga chiqish', A, 3, { w: 3.95, base: 6.8, max: 76, acc: 14, siren: false, eye: [1.25, 4.2], cd: 16.5, ch: 3.6, tone: .8 }),
    pat: make('patrul mashinasi', 'Patrul mashinasiga minish', P, 4, { w: 3.6, base: 5.15, max: 86, acc: 18, siren: false, cd: 13.5, ch: 2.6 }),
    arm: make('zirhli mashina', 'Zirhli mashinaga chiqish', AR, 6, { w: 5.0, high: 6.3, base: 7.6, max: 67, acc: 12.5, eye: [1.44, 5.6], cd: 21, ch: 8.6, tone: .6 })
  };
  /* light bar of a vehicle with the siren on */
  function flash(o) { const l = service.on(traffic.time || 0, 0), r = service.on(traffic.time || 0, .5), n = o.siren ? 1.8 + 3 * NIGHT.uNi.value : 0; for (const k in o.bars) o.bars[k].emissiveIntensity = k === 'barW' ? (o.siren ? .15 + .8 * NIGHT.uNi.value : 0) : n * (k === 'barA' || k === 'barP' ? l : r); }
  const own = [F.fire, F.amb, F.arm];
  F.live = () => { const o = drive.on && drive.v; for (const v of own) { v.dash.visible = o === v && !!drive.cam; if (v.dash.visible) v.rul.rotation.z = -v.st * 3; } if (o && o.bars) flash(o); };
  F.flash = flash;
  F.siren = () => { const o = drive.on && drive.v; if (o && o.siren !== undefined) { o.siren = !o.siren; document.body.classList.toggle('siren', o.siren); flash(o); } };
  addEventListener('keydown', e => { if (e.code === 'KeyF' && walk.on && !bigMap.on && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) F.siren(); });
  drive.park(); return F;
})();
