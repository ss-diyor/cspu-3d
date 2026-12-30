
/* ============================== big map (M key), like in open-world games: north up, drag, zoom, waypoint, jump to a place ============================== */
const nav = { on: false, x: 0, z: 0, name: '' };
const bigMap = (() => {
  const el = document.getElementById('bigmap'), cv = document.getElementById('bmc'), cx = cv.getContext('2d'), $ = id => document.getElementById(id);
  const M = { on: false, x: 0, z: 0, s: 0.4, relock: false };
  const ex = Math.sin(AZ_X * D2R), ez = Math.sin(AZ_Z * D2R), nx = Math.cos(AZ_X * D2R), nz = Math.cos(AZ_Z * D2R);
  let W0 = 1, H0 = 1, dpr = 1, dirty = false, P = null, T = null;
  const toS = (x, z) => { const a = x - M.x, b = z - M.z; return [W0 / 2 + (a * ex + b * ez) * M.s, H0 / 2 - (a * nx + b * nz) * M.s]; };
  const toW = (sx, sy) => { const e = (sx - W0 / 2) / M.s, n = -(sy - H0 / 2) / M.s; return [M.x + e * ex + n * nx, M.z + e * ez + n * nz]; };
  const DARK = '#1d2430', RED = '#d01012';
  const closed = (p, pts) => { pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); };
  const mid = P => [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
  const fr4 = (f, a, b, c, d) => [f.w(a, c), f.w(b, c), f.w(b, d), f.w(a, d)];
  const e = EF(), t = TF(), byName = s => { const b = CITY_B.find(b => (b.name || '').includes(s)); return b && [b.cx, b.cz]; };
  /* places with a pin; `at` is where "go there" puts you when a good spot in front is known */
  const PINS = [
    { n: 'Yangi oʻquv binosi', g: 'uni', p: [0, -10], at: [SPAWN.x, SPAWN.z, 0] },
    { n: T1_NAME, g: 'uni', p: [-590, -570], at: [...T1D.w(0, 82), T1D.rot] },
    { n: 'Turizm fakulteti, 2-kampus', g: 'uni', p: e.w(40, 64) }, { n: 'Tabiiy fanlar fakulteti', g: 'uni', p: t.w(81, 17), at: [...t.w(103, 47), t.rot] },
    { n: 'Aniq fanlar fakulteti', g: 'uni', p: byName('Aniq fanlar') }, { n: 'Gumanitar fanlar fakulteti', g: 'uni', p: byName('Gumanitar') }, { n: 'Akademik litsey', g: 'uni', p: byName('Akademik') },
    { n: '1-son talabalar turar joyi', g: 'uni', p: byName('№1 Tal') }, { n: '2-son talabalar turar joyi', g: 'uni', p: byName('№2 Tal') }, { n: '3-son talabalar turar joyi', g: 'uni', p: byName('№3 Tal') }, { n: '4-son talabalar turar joyi', g: 'uni', p: byName('№4 Tal') },
    { n: 'Shahar hokimligi', g: 'city', p: byName('Hokimlig') }, { n: 'Madaniyat saroyi', g: 'city', p: byName('Madaniyat saroyi') }, { n: 'Markaziy jome masjidi', g: 'city', p: byName('masjid') }, { n: 'SUM', g: 'city', p: byName('SUM') },
    { n: '7-son musiqa va sanʼat maktabi', g: 'city', p: byName('7-son') }, { n: 'Chaykovskiy musiqa maktabi', g: 'city', p: byName('Chaykovskiy nom') }, { n: 'Kanal ustidagi koʻprik', g: 'city', p: [-744, -1400], at: [-766, -1330, -0.296] },
    { n: 'Chirchiq temir yoʻl vokzali', g: 'city', p: [-3068, -3268], at: (q => [q[0], q[2], q[3]])(TRK.spot(13)) }, { n: 'Chirchiq avtovokzali', g: 'city', p: [-2206, -2848] }, { n: 'Markaziy bozor', g: 'city', p: [-1646, -2724] }, { n: 'Karvon bozor', g: 'city', p: [5727, 3539] },
    { n: 'Kimyogarlar bogʻi', g: 'city', p: [847, -1646] }, { n: 'Madaniyat va istirohat bogʻi', g: 'city', p: [-2993, -2598] }, { n: 'Bobur bogʻi', g: 'city', p: [3799, 3106] }, { n: 'Shahar tarixi muzeyi', g: 'city', p: [256, -2362] },
    { n: 'Chirchiq markaziy shifoxonasi', g: 'city', p: [2979, 1874] }, { n: 'Sport universiteti', g: 'city', p: [9429, 3281] }, { n: 'Chirchiq daryosi koʻprigi', g: 'city', p: [-8110, -7149] }, { n: 'Uchish-qoʻnish yoʻlagi', g: 'city', p: [-8387, 2670], at: [-9950, 1264] }, { n: 'Aerodrom', g: 'city', p: aero.w(2660, 520), at: [...aero.w(2590, 216), aero.rot + Math.PI] }, { n: '“Koʻk gumbaz” roboti', g: 'city', p: aero.w(...aero.TITAN), at: [...aero.w(aero.TITAN[0] - 20, 150), aero.rot + Math.PI - .1] }, { n: 'V-12 vertolyoti', g: 'city', p: aero.w(...aero.V12), at: [...aero.w(aero.V12[0] + 34, 196), aero.rot + Math.PI - .32] },
    { n: SC_NAME, g: 'gaz', p: SC.w(0, -20), at: [...SC.w(0, 44), SC.rot] }, { n: 'Boʻstonliq tumani hokimligi', g: 'gaz', p: byName('tumani hokimligi') }, { n: '13-son madaniyat markazi', g: 'gaz', p: byName('13-son madaniyat') },
    { n: 'Gʻazalkent bozori', g: 'gaz', p: [-31601, -23076] }, { n: 'Gʻazalkent stadioni', g: 'gaz', p: [-32071, -22818] }, { n: 'Gʻazalkent avtovokzali', g: 'gaz', p: [-32221, -23075] }, { n: 'Gʻazalkent GESi', g: 'gaz', p: [-32347, -21840] },
    { n: 'Olimjon ota jome masjidi', g: 'gaz', p: [-32690, -25233] }, { n: 'Doniyor bin Ozod jome masjidi', g: 'gaz', p: [-29058, -24530] }, { n: 'Imomi Aʼzam jome masjidi, Iskandar', g: 'gaz', p: [-28336, -15909] },
    { n: 'Chorvoq toʻgʻoni', g: 'chor', p: damW(640, 54), at: [...damW(1060, 54), Math.atan2(DAM.n[0], DAM.n[1]) + .35] }, { n: 'Chorvoq GESi', g: 'chor', p: [-55350, -49612], at: [-55170, -49440] }, { n: 'Chinorkent, osma yoʻl (pastki stansiya)', g: 'chor', p: ROPE.lo.w(-22, 60), at: [...ROPE.lo.w(-22, 100), Math.atan2(-.9395, .3426)] }, { n: 'Chinorkent tepaligi (yuqori stansiya)', g: 'chor', p: ROPE.hi.w(-4, -20), at: [...ROPE.hi.w(-2, -86), Math.atan2(.9395, -.3426)] }, { n: 'Chorvoq shahri', g: 'chor', p: [-55173, -45025] }, { n: 'Qayiqlar pristani', g: 'chor', p: [MARINA.x, MARINA.z], at: [...MARINA.w(-31, 4), MARINA.rot + Math.PI] }, { n: 'Kruiz kemasi', g: 'chor', p: MARINA.w(SHIP.a - 170, 56), at: [...MARINA.w(SHIP.a - 78, 74), MARINA.rot - Math.PI / 2 - .5] }, { n: 'Suv omboriga qarash joyi', g: 'chor', p: [-53593, -53034], at: [-53593, -53034, 1.9] }, { n: 'Yusufxona', g: 'chor', p: [-57204, -62830] }, { n: 'Burchmullo', g: 'chor', p: [-56581, -73639] }, { n: 'Sijjak', g: 'chor', p: [-73681, -59045] }, { n: 'Nanay', g: 'chor', p: [-80540, -65404] }, { n: 'Daryo ustidagi baland koʻprik', g: 'chor', p: [-55000, -48330], at: [-55010, -47700] },
    { n: '“TIQXMMI” Milliy tadqiqot universiteti', g: 'tosh', p: [46598, 32402], f: [46580, 32050] }, { n: 'Jahon iqtisodiyoti va diplomatiya universiteti (JIDU)', g: 'tosh', p: [45006, 28434], f: [44784, 28348] }, { n: 'Yangi Oʻzbekiston universiteti (NewUU)', g: 'tosh', p: [48102, 31782], f: [48130, 31822] }, { n: 'Toshkent xalqaro aeroporti', g: 'tosh', p: [60700, 32480] }, { n: 'Toshkent temir yoʻl vokzali', g: 'tosh', p: [53771, 31284] }, { n: 'Janubiy vokzal', g: 'tosh', p: [63892, 38359] }, { n: 'Toshkent teleminorasi', g: 'tosh', p: [42547, 35721] }, { n: 'Amir Temur xiyoboni', g: 'tosh', p: [49560, 33420] }, { n: 'Oʻzbekiston mehmonxonasi', g: 'tosh', p: [50005, 33060] }, { n: 'Mustaqillik maydoni', g: 'tosh', p: [49730, 35540] }, { n: 'Navoiy teatri', g: 'tosh', p: [50898, 35033] }, { n: 'Chorsu bozori', g: 'tosh', p: [49309, 42074] }, { n: 'Hazrati Imom masjidi', g: 'tosh', p: [46731, 41922] }, { n: 'Islom sivilizatsiyasi markazi', g: 'tosh', p: [47244, 41888] }, { n: 'Xalqlar doʻstligi saroyi', g: 'tosh', p: [52736, 39722] }, { n: 'Oʻzbekiston milliy bogʻi', g: 'tosh', p: [54150, 39192] }, { n: 'Magic City', g: 'tosh', p: [53572, 38760] }, { n: 'Tashkent City bogʻi', g: 'tosh', p: [50689, 39214] }, { n: 'Humo Arena', g: 'tosh', p: [52275, 38017] }, { n: 'Paxtakor stadioni', g: 'tosh', p: [50228, 37270] }, { n: 'Milliy stadion', g: 'tosh', p: [60400, 42040] }, { n: 'Oloy bozori', g: 'tosh', p: [48144, 33697] }, { n: 'Yunusobod bozori', g: 'tosh', p: [38209, 36184] }, { n: 'Hayvonot bogʻi', g: 'tosh', p: [42204, 30979] }, { n: 'Bobur nomidagi eko bogʻ', g: 'tosh', p: [49426, 31306] }, { n: 'Yangi Oʻzbekiston bogʻi', g: 'tosh', p: [37339, 10332] }, { n: 'Olimpiya stadioni', g: 'tosh', p: [39267, 11569] }, { n: 'Compass Mall', g: 'tosh', p: [62282, 20760] }, { n: 'Doʻrmon milliy bogʻi', g: 'tosh', p: [32789, 18650] },
    ...[[0, 'Toshkent janubiy vokzali'], [2, 'Toshkent shimoliy vokzali'], [3, 'Salor bekati'], [19, 'Gʻazalkent bekati'], [20, 'Boʻstonliq bekati'], [23, 'Xoʻjakent bekati'], [24, 'Chinorkent bekati']].map(([i, n]) => { const c = TRK.at(TRK.L[0], TRK.st[i].s, [0, 0, 0, 0]), q = TRK.spot(i); return { n, g: 'rail', p: [c[0], c[1]], at: [q[0], q[2], q[3]] }; }),
  ].filter(p => p.p);
  /* in Tashkent you arrive on the pavement of the nearest street, looking at the place */
  const front = p => { if (p.g !== 'tosh' || p.at) return p.at; const [x, z] = p.f || p.p; let b = null, m = 1e9; for (const r of roadsIn(x, z, 520)) { if (r.rail || r.cls > 4) continue; for (let i = 1; i < r.P.length; i++) { const [a, c] = r.P[i - 1], dx = r.P[i][0] - a, dz = r.P[i][1] - c, l = Math.hypot(dx, dz) || 1; for (let s = 0; s <= l; s += 14) { const X = a + dx * s / l, Z = c + dz * s / l, d = Math.hypot(X - x, Z - z) + r.cls * 14 + (tash.at(X, Z).length ? 0 : 0); if (d < (p.f ? 24 : 55) || d >= m) continue; const u = (x - X) / d, v = (z - Z) / d, k = Math.sign(u * -dz + v * dx) || 1, q = r.w / 2 + 4.5, X1 = X - dz / l * k * q, Z1 = Z + dx / l * k * q; if (!freeAt(X1, Z1) || ROADS_AT(X1, Z1).some(e => e.cls < 6 && nearBox(e, X1, Z1, e.w) && segDist(X1, Z1, e.P) < e.w / 2 + 1)) continue; m = d; b = [X1, Z1, Math.atan2(X1 - x, Z1 - z)]; } } } return p.at = b || undefined; };
  function build() {
    const area = {}, A = k => area[k] || (area[k] = new Path2D()); for (const a of CITY.A) { if (a[0] !== 'f') closed(A(a[0]), pairsOf(a.slice(1))); } for (const r of CITY.RV || []) closed(A('j'), pairsOf(r.slice(1)));
    closed(A('k'), [[aero.S0, aero.T0], [aero.S1, aero.T0], [aero.S1, aero.T1 + 40], [aero.S0, aero.T1 + 40]].map(p => aero.w(...p)));
    const road = {}, R = k => road[k] || (road[k] = new Path2D()); for (const r of CITY_R) if (!r.t) { const p = R(r.rail ? 'rail' : r.cls); r.P.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); }
    /* Tashkent by 6 km tiles, so only what is on the screen is drawn */
    const TS = 6000, tiles = new Map(), tile = (x, z) => { const i = Math.floor(x / TS), j = Math.floor(z / TS), k = i * 64 + j; let t = tiles.get(k); if (!t) tiles.set(k, t = { x: (i + .5) * TS, z: (j + .5) * TS, road: {}, area: {} }); return t; }, PP = (o, k) => o[k] || (o[k] = new Path2D());
    for (const r of CITY_R) if (r.t) { const p = PP(tile((r.a + r.b) / 2, (r.c + r.d) / 2).road, r.rail ? 'rail' : r.cls); r.P.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); } for (const a of tash.AREAS) closed(PP(tile((a.a + a.b) / 2, (a.c + a.d) / 2).area, a.t), a.P);
    const camp0 = new Path2D(), bld = new Path2D(), uni = new Path2D(), hs = new Map(), s = CITY.H;
    const cellOf = (x, z) => { const k = Math.floor(x / 1500) + ',' + Math.floor(z / 1500); let c = hs.get(k); if (!c) hs.set(k, c = { p: new Path2D(), x: (Math.floor(x / 1500) + .5) * 1500, z: (Math.floor(z / 1500) + .5) * 1500 }); return c.p; };
    for (const b of CITY_B) closed(b.uni ? uni : bld, b.P);
    closed(uni, [[XL, ZB], [XR, ZB], [XR, ZF], [XL, ZF]]); closed(uni, [[-BW, BZ], [BW, BZ], [BW, ZB], [-BW, ZB]]); closed(uni, [[-129, -136], [-95, -136], [-95, -23], [-129, -23]]); { const h = Math.acos((ZF - DZ) / DR); uni.moveTo(Math.sin(-h) * DR, ZF); for (let a = -h; a <= h; a += h / 10) uni.lineTo(Math.sin(a) * DR, DZ + Math.cos(a) * DR); uni.closePath(); }
    closed(uni, [e.w(0, 0), e.w(90, 0), e.w(90, 40), e.w(36, 40), e.w(36, 89), e.w(90, 89), e.w(90, 129), e.w(0, 129)]); closed(uni, fr4(t, 0, 162, 0, 34)); for (const q of [[-25, 25, -100, 0], [-77, -48, -76, 29], [48, 77, -76, 29], [-48, -25, -52, -23], [25, 48, -52, -23]]) closed(uni, fr4(SC, ...q)); closed(camp0, [[-190, 60], [139, 60], [139, -111], [30, -170], [-190, -170]].map(p => SC.w(...p)));
    for (let i = 0; i < s.length; i += 12) if (s[i + 11] !== "0") closed(cellOf(CX(s.substr(i, 3), i / 12, 0), CX(s.substr(i + 3, 3), i / 12, 0)), fr4(new F('ground', CX(s.substr(i, 3), i / 12, 0), 0, CX(s.substr(i + 3, 3), i / 12, 0), b36(s.substr(i + 6, 2)) / 1295 * Math.PI * 2), -b36(s.substr(i + 8, 2)) / 2, b36(s.substr(i + 8, 2)) / 2, -b36(s[i + 10]) / 2, b36(s[i + 10]) / 2));
    const camp = camp0; closed(camp, CAMPUS); closed(camp, [[-101, -15], [121, -15], [121, 154], [-101, 154]].map(p => T1.w(...p)));
    const out = new Path2D(); closed(out, [[-2e5, -2e5], [2e5, -2e5], [2e5, 2e5], [-2e5, 2e5]]); closed(out, LIMIT);
    // street names: along the piece between 30 % and 70 % of each line, longest first
    T = CITY_R.filter(r => r.name && !r.rail && / koʻchasi$| yoʻli$|shoh koʻcha/i.test(r.name) && (!r.t || r.cls < 4)).map(r => { const L = [0]; for (let i = 1; i < r.P.length; i++) L.push(L[i - 1] + Math.hypot(r.P[i][0] - r.P[i - 1][0], r.P[i][1] - r.P[i - 1][1])); const n = L[L.length - 1], at = d => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / (L[i] - L[i - 1] || 1); return [0, 1].map(j => r.P[i - 1][j] + (r.P[i][j] - r.P[i - 1][j]) * k); }; return { t: r.name.replace(' shoh koʻchasi', ' shoh koʻchasi'), a: at(n * 0.3), b: at(n * 0.7), m: at(n * 0.5), n, cls: r.cls }; }).sort((a, b) => a.cls - b.cls || b.n - a.n);
    P = { area, road, bld, uni, hs, camp, out, tiles: [...tiles.values()], tb: new Map() };
  }
  function draw() {
    dirty = false; if (!P) build(); const c = cx, s = M.s, sd = s * dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#dfe4cd'; c.fillRect(0, 0, cv.width, cv.height);
    c.setTransform(sd * ex, -sd * nx, sd * ez, -sd * nz, (W0 / 2 - (M.x * ex + M.z * ez) * s) * dpr, (H0 / 2 + (M.x * nx + M.z * nz) * s) * dpr);
    c.lineCap = 'round'; c.lineJoin = 'round'; const col = { n: '#d9d5cc', a: '#e6d9ae', g: '#c4dba0', s: '#b3d392', w: '#a6cc8a', t: '#d9b48f', p: '#ece8dd', k: '#e4e3df', i: '#7fb8dc', v: '#ddd8c8', j: '#6fbccb' };
    const view = Math.hypot(W0, H0) / 2 / s, TV = P.tiles.filter(t => Math.hypot(t.x - M.x, t.z - M.z) < view + 5200); c.fillStyle = '#b9dd98'; c.fill(P.camp); for (const k of ['n', 'a', 'g', 's', 'w', 't', 'p', 'k', 'v', 'i', 'j']) { c.fillStyle = col[k]; if (P.area[k]) c.fill(P.area[k]); if (s > .02 || k === 'i' || k === 'j' || k === 'w') for (const t of TV) if (t.area[k]) c.fill(t.area[k]); }
    const px = v => v / s, line = (k, color, w) => { c.strokeStyle = color; c.lineWidth = w; if (P.road[k]) c.stroke(P.road[k]); if (s < (k === 5 ? .07 : k === 4 || k === 3 ? .035 : 0)) return; for (const t of TV) if (t.road[k]) c.stroke(t.road[k]); };
    if (s > 0.16) for (const k of [8, 7, 6]) line(k, '#cfc7b3', Math.max(ROAD_W[k], px(1)));
    line(10, '#7d8186', 90); line('rail', '#8b857d', Math.max(5, px(s < .04 ? .7 : 1.6))); if (s > 0.12) { c.setLineDash([px(6), px(6)]); line('rail', '#f3f1ec', Math.max(2.5, px(0.8))); c.setLineDash([]); }
    for (let k = 5; k >= 0; k--) line(k, k < 2 ? '#d39a2c' : '#b3b0a5', Math.max(ROAD_W[k], px(k < 2 ? 3 : k < 4 ? 2 : 1.2)) + px(1.6));
    for (let k = 5; k >= 0; k--) line(k, k < 2 ? '#ffd772' : '#ffffff', Math.max(ROAD_W[k], px(k < 2 ? 3 : k < 4 ? 2 : 1.2)));
    if (s > 0.2) { c.fillStyle = '#d6c2ac'; const rad = Math.hypot(W0, H0) / 2 / s + 1100; for (const h of P.hs.values()) if (Math.hypot(h.x - M.x, h.z - M.z) < rad) c.fill(h.p); } if (s > .13) { const q = view + 1100, X = tash.X0, Z = tash.Z0, S = tash.CS; for (let i = Math.max(0, Math.floor((M.x - q - X) / S)); i <= (M.x + q - X) / S; i++) for (let j = Math.max(0, Math.floor((M.z - q - Z) / S)); j <= (M.z + q - Z) / S; j++) { const e = tash.cell(i, j); if (!e || Math.hypot(e.x - M.x, e.z - M.z) > q) continue; let p = P.tb.get(e.k); if (!p) { tash.load(e); P.tb.set(e.k, p = [new Path2D(), new Path2D()]); for (let n = 0; n < e.B.length; n++) { const b = tash.mk(e, n); if (!b.gone) closed(p[b.uni ? 1 : 0], b.P); } } c.fillStyle = '#cdb49d'; c.fill(p[0]); c.fillStyle = '#b8403a'; c.fill(p[1]); } if (!P.un) { P.un = new Path2D(); for (const b of uni.outline()) closed(P.un, b.P); } c.fillStyle = '#b8403a'; c.fill(P.un); } c.fillStyle = '#c3a58e'; c.fill(P.bld); c.fillStyle = '#b8403a'; c.fill(P.uni); if (s > 0.35) { c.strokeStyle = 'rgba(60,40,30,.45)'; c.lineWidth = px(0.8); c.stroke(P.bld); c.stroke(P.uni); }
    c.fillStyle = 'rgba(29,36,48,.38)'; c.fill(P.out, 'evenodd'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    // labels without overlaps: pins first, then streets
    const used = [], free = (a, b, w, h) => { const r = [a - w / 2 - 4, b - h / 2 - 2, a + w / 2 + 4, b + h / 2 + 2]; if (used.some(u => r[0] < u[2] && r[2] > u[0] && r[1] < u[3] && r[3] > u[1])) return false; used.push(r); return true; };
    const font = (n, w = 700) => `${w} ${n}px ui-rounded,"Segoe UI",system-ui,sans-serif`, halo = (tx, a, b, color) => { c.lineWidth = 4; c.strokeStyle = 'rgba(255,255,255,.92)'; c.strokeText(tx, a, b); c.fillStyle = color; c.fillText(tx, a, b); };
    c.textAlign = 'center'; c.textBaseline = 'middle'; const pins = [], me = walk.on ? [walk.p.x, walk.p.z] : null;
    if (!buses.sel) for (const p of PINS) { const [a, b] = toS(...p.p); if (a < -40 || b < -40 || a > W0 + 40 || b > H0 + 60) continue; pins.push([p, a, b]); used.push([a - 11, b - 28, a + 11, b + 2]); }
    if (me) { const [a, b] = toS(...me); used.push([a - 13, b - 13, a + 13, b + 13]); }
    c.font = font(12.5, 800); const names = []; for (const [p, a, b] of pins) { const w = c.measureText(p.n).width; if ((s > 0.17 || p.g !== 'uni' && (p.g !== 'tosh' || s > .03 || PINS.indexOf(p) % 3 === 0) || PINS.indexOf(p) < 2) && free(a, b + 11, w, 14)) names.push([p, a, b + 11]); }
    c.font = font(11.5, 600); const seen = {}; for (const r of T) {
      if (r.n * s < 46) continue; const [a, b] = toS(...r.m); if (a < 0 || b < 0 || a > W0 || b > H0) continue; const w = c.measureText(r.t).width; if (r.n * s < w * 1.15) continue; if ((seen[r.t] || []).some(q => Math.hypot(q[0] - a, q[1] - b) < 420)) continue;
      const A = toS(...r.a), B = toS(...r.b); let g = Math.atan2(B[1] - A[1], B[0] - A[0]); if (g > Math.PI / 2) g -= Math.PI; if (g < -Math.PI / 2) g += Math.PI; if (!free(a, b, Math.abs(Math.cos(g)) * w + 12 * Math.abs(Math.sin(g)), Math.abs(Math.sin(g)) * w + 12)) continue;
      (seen[r.t] = seen[r.t] || []).push([a, b]); c.save(); c.translate(a, b); c.rotate(g); halo(r.t, 0, 0, '#4a4f58'); c.restore();
    }
    const pin = (a, b, color, big = 1) => { c.fillStyle = color; c.strokeStyle = '#fff'; c.lineWidth = 2; c.beginPath(); c.moveTo(a, b); c.bezierCurveTo(a - 3 * big, b - 8 * big, a - 9 * big, b - 11 * big, a - 9 * big, b - 17 * big); c.arc(a, b - 17 * big, 9 * big, Math.PI, 0); c.bezierCurveTo(a + 9 * big, b - 11 * big, a + 3 * big, b - 8 * big, a, b); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(a, b - 17 * big, 3.4 * big, 0, 7); c.fill(); };
    for (const [p, a, b] of pins) pin(a, b, p.g === 'uni' ? RED : '#1257c4'); c.font = font(12.5, 800); for (const [p, a, b] of names) halo(p.n, a, b, p.g === 'uni' ? '#8f0c0d' : '#0d3f8d');
    if (TRK.rail) TRK.rail.layer(c, toS, s); if (ROPE.r) ROPE.r.layer(c, toS, s); if (SHIP.r) SHIP.r.layer(c, toS, s); metro.layer(c, toS, s); buses.layer(c, toS, s);
    if (nav.on) { const [a, b] = toS(nav.x, nav.z); if (me && route.need()) { const Q = route.pts(route.i, 4); for (const [w, k] of [[9, '#fff'], [5.5, '#7a2bd0']]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); Q.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...toS(...q))); c.stroke(); } c.setLineDash([2, 9]); c.lineWidth = 4; c.beginPath(); c.moveTo(...toS(...Q[Q.length - 1])); c.lineTo(a, b); c.stroke(); c.setLineDash([]); } else if (me) { const [m, n] = toS(...me); c.setLineDash([2, 9]); c.lineWidth = 4; c.strokeStyle = '#7a2bd0'; c.beginPath(); c.moveTo(m, n); c.lineTo(a, b); c.stroke(); c.setLineDash([]); } pin(a, b, '#7a2bd0', 1.35); }
    if (me) { const [a, b] = toS(...me), dx = -Math.sin(walk.yaw), dz = -Math.cos(walk.yaw), g = Math.atan2(dx * ex + dz * ez, dx * nx + dz * nz); c.save(); c.translate(a, b); c.rotate(g); c.fillStyle = 'rgba(18,87,196,.2)'; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 60, -Math.PI / 2 - 0.62, -Math.PI / 2 + 0.62); c.closePath(); c.fill(); c.fillStyle = '#1257c4'; c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -15); c.lineTo(11, 12); c.lineTo(0, 6); c.lineTo(-11, 12); c.closePath(); c.stroke(); c.fill(); c.restore(); }
    // scale bar
    const m = [50, 100, 200, 500, 1000, 2000, 5000, 10000].find(v => v * 2 * s > 70) || 10000, bw = m * 2 * s; $('bmScale').style.width = bw + 'px'; $('bmScale').textContent = m < 1000 ? m + ' m' : m / 1000 + ' km';
  }
  const redraw = () => { if (!dirty) { dirty = true; if (STATIC) draw(); else requestAnimationFrame(() => M.on && draw()); } };
  const minS = () => Math.min(W0, H0) / 190000;
  function clampView() { M.s = THREE.MathUtils.clamp(M.s, minS(), 3); M.x = THREE.MathUtils.clamp(M.x, -86000, 84000); M.z = THREE.MathUtils.clamp(M.z, -84000, 57000); }
  function zoom(k, sx = W0 / 2, sy = H0 / 2) { const a = toW(sx, sy); M.s *= k; clampView(); const b = toW(sx, sy); M.x += a[0] - b[0]; M.z += a[1] - b[1]; clampView(); redraw(); }
  function size() { dpr = Math.min(2, devicePixelRatio || 1); W0 = innerWidth; H0 = innerHeight; cv.width = W0 * dpr; cv.height = H0 * dpr; clampView(); redraw(); }
  const fmt = d => { d /= 2; return d < 1000 ? Math.round(d / 10) * 10 + ' m' : (d / 1000).toFixed(1).replace('.', ',') + ' km'; };
  M.fmt = fmt;
  function card() { $('bmSel').classList.toggle('show', nav.on); if (!nav.on) return; $('bmName').textContent = nav.name; $('bmDist').textContent = !walk.on ? '' : route.need() ? `Yoʻl boʻylab ${fmt(route.left)}` : `Sizdan ${fmt(Math.hypot(nav.x - walk.p.x, nav.z - walk.p.z))}`; }
  function mark(x, z, name, at) { nav.m = nav.free = false; if (!inPoly(x, z, LIMIT)) return; Object.assign(nav, { on: true, x, z, at, name: name || nameAt(x, z) }); beam.position.set(x, HT(x, z), z); beam.visible = true; card(); redraw(); }
  M.clear = () => { nav.on = nav.m = nav.free = false; beam.visible = false; $('navChip').textContent = ''; card(); if (M.on) redraw(); };
  const nameAt = (x, z) => { if (HT(x, z) === DAM.lake && WATER_AT(x, z).some(w => nearBox(w, x, z, 0) && inPoly(x, z, w.P)) && x < -47000) return 'Chorvoq suv ombori'; if (scSite(x, z)) return SC_NAME; for (const p of PINS) if (Math.hypot(p.p[0] - x, p.p[1] - z) < 14) return p.n; if (Math.abs(x) < 132 && z > BZ && z < ZF + 6) return 'Yangi oʻquv binosi'; for (const b of NAMED) if (nearBox(b, x, z, 0) && inPoly(x, z, b.P)) return b.name; return placeAt(x, z).replace(/ yonida$/, ''); };
  M.nameAt = nameAt;
  /* nearest free spot on the ground: not in a wall, inside a building or in water */
  function spot(x, z) {
    for (let r = 0; r < 260; r += 3) for (let k = 0, n = Math.max(1, Math.round(r * 1.2)); k < n; k++) { const a = k / n * 6.2832, q = freeAt(x + Math.cos(a) * r, z + Math.sin(a) * r); if (q) return q; }
    return null;
  }
  function freeAt(X, Z) {
      if (SHIP.r && SHIP.r.pier(X, Z)) return hitTop(X, .9, Z) === null ? [X, .9, Z] : null;
      if (!inPoly(X, Z, LIMIT) || inWater(X, Z) && deckAt(X, Z) === null) return null;
      if (X > XL - 3 && X < XR + 3 && Z > BZ - 3 && Z < ZF + 14 || X > -131 && X < -93 && Z > -138 && Z < -20 || scIn(...scLocal(X, Z))) return null;
      if (CITY_B.some(b => nearBox(b, X, Z, 2) && inPoly(X, Z, b.P)) || tash.at(X, Z).some(b => tash.holds(b, X, Z, 1)) || NAMED.some(b => nearBox(b, X, Z, 2) && inPoly(X, Z, b.P))) return null;
      const g = floorY(X, Z, 1e9), h = hitTop(X, g, Z); if (h === null) return [X, g, Z]; if (h - g < 3 && hitTop(X, h, Z) === null) return [X, h, Z];
    return null;
  }
  M.go = () => {
    if (!nav.on) return; metro.quit(); if (missions.on) { M.close(true); return garage.say('Topshiriq paytida bir zumda oʻtib boʻlmaydi'); } const { x, z, at } = nav, q = at ? spot(at[0], at[1]) : spot(x, z); if (!q) return; if (!walk.on) enterWalk(); let q1 = q;
    if (!at) { const L = Math.hypot(q[0] - x, q[2] - z); if (L > 4) for (let k = 2; k <= 26; k += 2) { const c = freeAt(q[0] + (q[0] - x) / L * k, q[2] + (q[2] - z) / L * k); if (!c) break; q1 = c; } }   // step back to see the building
    if (drive.on) { drive.warp(at ? at[0] : x, at ? at[1] : z); M.clear(); M.close(true); return; }
    walk.p.set(q1[0], q1[1] + 0.3, q1[2]); walk.vy = 0; walk.pitch = 0.05; walk.ok = [q1[0], q1[2]]; walk.yaw = at && at.length > 2 ? at[2] : Math.hypot(x - q1[0], z - q1[2]) > 4 ? Math.atan2(-(x - q1[0]), -(z - q1[2])) : walk.yaw; M.clear(); M.close(true);
  };
  M.open = () => {
    if (M.on || fp.on) return; if (typeof stopTour === 'function') stopTour(); M.on = true; M.relock = walk.locked; walk.keys.clear(); try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    document.body.classList.add('bigmap'); const c = walk.on ? walk.p : { x: -300, z: -500 }; M.x = c.x; M.z = c.z; M.s = walk.on ? Math.max(0.42, Math.min(innerWidth, innerHeight) / 2200) : Math.min(innerWidth, innerHeight) / 4200; dirty = false; size(); card(); buses.chips();
  };
  M.close = lock => { if (!M.on) return; M.on = false; document.body.classList.remove('bigmap'); walk.keys.clear(); lastNow = performance.now(); if (walk.on && (lock || M.relock)) lockPointer(); };
  M.toggle = () => M.on ? M.close() : M.open();
  // pointer: drag, pinch, tap
  const pts = new Map(); let moved = 0, pinch = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; pinch = 0; });
  cv.addEventListener('pointermove', e => {
    const o = pts.get(e.pointerId); if (!o) return; const n = [e.clientX, e.clientY]; moved += Math.abs(n[0] - o[0]) + Math.abs(n[1] - o[1]);
    if (pts.size === 1) { const a = toW(...o), b = toW(...n); M.x += a[0] - b[0]; M.z += a[1] - b[1]; clampView(); redraw(); }
    pts.set(e.pointerId, n); if (pts.size === 2) { moved = 99; const [p, q] = [...pts.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinch) zoom(d / pinch, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2); pinch = d; }
  });
  const up = e => { if (!pts.delete(e.pointerId)) return; pinch = 0; if (e.type === 'pointerup' && moved < 8 && !pts.size) { const hit = PINS.map(p => [p, ...toS(...p.p)]).filter(q => Math.abs(q[1] - e.clientX) < 13 && e.clientY > q[2] - 30 && e.clientY < q[2] + 6)[0]; const bs = !hit && buses.hitStop(e.clientX, e.clientY, toS), mt = !hit && !bs && metro.pick(e.clientX, e.clientY, toS, M.s), rs = !hit && !bs && !mt && TRK.rail && TRK.rail.pick(e.clientX, e.clientY, toS); hit ? mark(...hit[0].p, hit[0].n, front(hit[0])) : bs ? mark(bs.x, bs.z, bs.name + ' bekati', [bs.x + Math.sin(bs.h) * 3 + Math.cos(bs.h) * 1.2, bs.z + Math.cos(bs.h) * 3 - Math.sin(bs.h) * 1.2, bs.h - Math.PI / 2]) : mt ? mark(mt.at[0], mt.at[1], mt.n, mt.at) : rs ? (q => mark(q[0], q[2], rs.name + ' bekati', [q[0], q[2], q[3]]))(TRK.spot(rs.i)) : mark(...toW(e.clientX, e.clientY)); } };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
  $('bmIn').onclick = () => zoom(1.5); $('bmOut').onclick = () => zoom(1 / 1.5); $('bmMe').onclick = () => { const c = walk.on ? walk.p : { x: 0, z: 0 }; M.x = c.x; M.z = c.z; redraw(); };
  $('bmClose').onclick = () => M.close(true); $('bmGo').onclick = M.go; $('bmDel').onclick = M.clear; $('map').onclick = M.open; $('mapBtn').onclick = M.open;
  for (const g of ['uni', 'city', 'tosh', 'gaz', 'chor', 'rail']) { const h = document.createElement('h4'); h.textContent = { uni: 'Universitet', city: 'Chirchiq', tosh: 'Toshkent', gaz: 'Gʻazalkent va Boʻstonliq', chor: 'Chorvoq', rail: 'Temir yoʻl bekatlari' }[g]; $('bmList').append(h); for (const p of PINS) if (p.g === g) { const b = document.createElement('button'); b.className = g; b.textContent = p.n; b.onclick = () => { M.x = p.p[0]; M.z = p.p[1]; M.s = Math.max(M.s, 0.6); mark(...p.p, p.n, front(p)); }; $('bmList').append(b); } }
  $('bmListBtn').onclick = () => el.classList.toggle('list');
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat && e.code === 'KeyM') return; if (e.code === 'KeyM') { e.preventDefault(); M.toggle(); return; } if (!M.on) return;
    if (e.code === 'Escape') M.close(); if (e.code === 'Enter' && document.activeElement.tagName !== 'BUTTON') M.go(); if (e.key === '+' || e.key === '=') zoom(1.4); if (e.key === '-') zoom(1 / 1.4);
    const d = 90 / M.s, k = { ArrowUp: [0, 1], KeyW: [0, 1], ArrowDown: [0, -1], KeyS: [0, -1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] }[e.code]; if (k) { e.preventDefault(); M.x += (k[0] * ex + k[1] * nx) * d; M.z += (k[0] * ez + k[1] * nz) * d; clampView(); redraw(); }
  });
  addEventListener('resize', () => M.on && size());
  M.look = r => { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (let i = 0; i < r.N; i += 9) { a = Math.min(a, r.X[i]); b = Math.max(b, r.X[i]); d = Math.min(d, r.Z[i]); e = Math.max(e, r.Z[i]); } M.x = (a + b) / 2; M.z = (d + e) / 2; const c = Math.abs(ex), q = Math.abs(ez), w = (b - a) * c + (e - d) * q, h = (b - a) * Math.abs(nx) + (e - d) * Math.abs(nz); M.s = Math.min((W0 - (W0 > 820 ? 330 : 40)) / (w + 600), (H0 - 150) / (h + 600)); clampView(); redraw(); }; M.refresh = () => { card(); redraw(); }; M.toS = toS; M.PINS = PINS; M.front = front; M.mark = mark; M.spot = spot; return M;
})();
/* the waypoint in the world: a light column, and the distance under the place name */
function navTick() {
  route.tick();
  if (!nav.on) return; const d = Math.hypot(nav.x - walk.p.x, nav.z - walk.p.z); { const c = document.getElementById('navChip'), t = route.text() || `${nav.name} — ${bigMap.fmt(d)}`; if (c.textContent !== t) c.textContent = t; }
  beam.scale.set(1 + d / 500, 1, 1 + d / 500); const goal = nav.at ? Math.min(d, Math.hypot(nav.at[0] - walk.p.x, nav.at[1] - walk.p.z)) : d; if (goal < 12 && !nav.m) { const n = nav.name; bigMap.clear(); const c = document.getElementById('navChip'); c.textContent = `Yetib keldingiz: ${n}`; setTimeout(() => { if (!nav.on) c.textContent = ''; }, 3500); }
}
