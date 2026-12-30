/* ============================== what the big map draws with: signs of places, and the relief under everything ============================== */
const KIND = (() => {
  const T = 'M7 3h10a2 2 0 0 1 2 2v10a3 3 0 0 1-3 3l2 3h-2.500l-1.700-2.500h-3.600L8.500 21H6l2-3a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM7.500 6v5h9V6z';
  const K = {
    uni: ['#c4161c', 'Oʻquv yurti', 'M12 4.500 22.500 10 12 15.500 1.500 10zM6 13.700v3.800c3 2.700 9 2.700 12 0v-3.800l-6 3.200z'],
    school: ['#b9651a', 'Maktab', 'M3 5c3.500-.8 6.500-.3 8.200 1v13.500C9.500 18.200 6.500 17.700 3 18.500zM21 5c-3.500-.8-6.500-.3-8.200 1v13.500c1.700-1.300 4.700-1.800 8.200-1z'],
    metro: ['#d8242c', 'Metro bekati', 'M3 19V5h3.900l5.100 8.200L17.100 5H21v14h-3.400v-8L12 19.600 6.400 11v8z'], rail: ['#1c55a8', 'Temir yoʻl bekati', T], bus: ['#1c5fb8', 'Avtobus bekati', 'M5 4h14a2 2 0 0 1 2 2v11h-2v2.500h-2.800V17H7.800v2.500H5V17H3V6a2 2 0 0 1 2-2zM5.500 7v5h13V7z'],
    market: ['#c96a0c', 'Savdo', 'M4.500 9h15l1.200 11.500H3.300zM8 9V7.500a4 4 0 0 1 8 0V9h-2.200V7.500a1.800 1.800 0 0 0-3.600 0V9z'],
    mosque: ['#0d7f86', 'Masjid', 'M12 2.500c.5 2.600 6.500 4.300 6.500 9 0 1.200-.3 2.100-.8 3H6.300c-.5-.9-.8-1.800-.8-3 0-4.700 6-6.400 6.500-9zM4 16.500h16V21H4z'],
    park: ['#2b8740', 'Bogʻ', 'M12 2.500 17.800 9.500h-3L20 16h-6.500v5.500h-3V16H4l5.200-6.500h-3z'],
    sport: ['#6746b8', 'Sport', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7.500 16.200 10.600 14.600 15.500H9.400L7.800 10.600z'],
    med: ['#d0335a', 'Shifoxona', 'M9.300 3.500h5.400v5.800h5.800v5.400h-5.800v5.800H9.300v-5.800H3.500V9.300h5.800z'],
    air: ['#374f96', 'Aviatsiya', 'M12 2c1.100 0 1.700 1.100 1.700 2.600v4.600l7.800 4.700v2.200l-7.800-2.300v4.100l2.300 1.800v1.600L12 20.200l-4 1.100v-1.600l2.300-1.800v-4.100l-7.800 2.300v-2.200l7.800-4.700V4.600C10.300 3.100 10.900 2 12 2z'],
    water: ['#1c7db4', 'Suv boʻyi', 'M12 2.500c3.900 5.200 6.800 8.300 6.800 12a6.800 6.800 0 0 1-13.600 0c0-3.700 2.900-6.800 6.800-12z'],
    culture: ['#933487', 'Madaniyat', 'M12 2.500 21.500 7.500v2h-19v-2zM4.500 11h2.800v6.500H4.500zM10.600 11h2.800v6.500h-2.800zM16.700 11h2.800v6.500h-2.800zM2.500 18.800h19v2.700h-19z'],
    gov: ['#48566b', 'Davlat idorasi', 'M5 2.500h2.200V4h12l-3 4.200 3 4.300h-12v9H5z'], view: ['#5f7430', 'Tabiat', 'M1.500 19.500 9 5.500l4.300 7.500 2-3 7.200 9.500z'], town: ['#48566b', 'Aholi punkti', 'M12 3 22 11.800h-2.800v8.700h-5v-6h-4.400v6h-5v-8.700H2z'],
    street: ['#8a7446', 'Koʻcha', 'M9 3h2v4.500h2V3h2l4.500 18H15l-.4-4h-2v4h-1.200v-4h-2L9 21H4.500z'], grave: ['#6f7a72', 'Qabriston', 'M6.500 21V9a5.500 5.500 0 0 1 11 0v12z'], place: ['#5b6472', 'Bino', 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10z'],
    pal: ['#1257c4', 'Doʻst', 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3.500 21c0-5.200 3.800-7.800 8.500-7.800s8.500 2.600 8.500 7.800z'], point: ['#7a2bd0', 'Koordinata', 'M10.800 2h2.400v4.200a6 6 0 0 1 4.600 4.600H22v2.400h-4.200a6 6 0 0 1-4.600 4.600V22h-2.400v-4.200a6 6 0 0 1-4.600-4.600H2v-2.400h4.200a6 6 0 0 1 4.600-4.600zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z'],
  };
  for (const k in K) { const [c, n, d] = K[k]; K[k] = { k, c, n, d, p: new Path2D(d), svg: `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" fill="#fff" d="${d}"/></svg>` }; }
  /* the sign that fits a name */
  const R = [['mosque', /masjid|Hazrati Imom|cherkov|sobor/i], ['uni', /universitet|fakultet|oʻquv binosi|litse|talabalar turar|institut|akademiya|kampus|kollej|kolledj|texnikum|university/i], ['school', /maktab|bogʻcha|school|shkola|det.?sad/i], ['med', /shifoxona|tibbiyot|poliklinika|hospital|klinik|tugʻruqxona|bolnisa|dorixona|apteka|dental|medi/i], ['rail', /temir yoʻl|poyezd|vokzal(?!.*avto)/i], ['bus', /avtovokzal/i], ['market', /bozor|savdo|\bmall\b|^SUM$|korzinka|market|plaza/i], ['air', /avianosets|aeroport|aerodrom|qoʻnish yoʻlagi|robot|vertolyot|angar|aviat/i], ['sport', /stadion|arena|sport|olimpiya/i], ['culture', /teatr|muzey|madaniyat|saroy|minora|sivilizatsiya|kinoteatr|sirk|planetariy|amfiteatr|maydoni/i], ['park', /bogʻ|xiyobon|park|skver|garden|city/i], ['gov', /hokimlig|vazirli|boshqarma|senat|qoʻmita|agentli/i], ['water', /GES|toʻgʻon|koʻpri|pristan|kema|daryo/i], ['view', /qarash joyi|tepalig|osma yoʻl/i]];
  K.of = n => (R.find(r => r[1].test(n)) || ['place'])[0]; return K;
})();
/* the relief: colour by height, light from the north-west, contour lines. A coarse picture of the whole map, and a sharp one of what is on the screen; both are made in small portions so that the map never stops. */
const mapLand = (() => {
  const RAMP = [[360, 223, 232, 207], [600, 231, 235, 210], [900, 238, 230, 199], [1300, 229, 212, 171], [1800, 213, 187, 148], [2400, 198, 170, 146], [3000, 217, 208, 201], [3500, 247, 246, 244]], LUT = new Uint8Array(4096 * 3);
  for (let i = 0; i < 4096; i++) { let k = 1; while (k < RAMP.length - 1 && RAMP[k][0] < i) k++; const a = RAMP[k - 1], b = RAMP[k], t = Math.max(0, Math.min(1, (i - a[0]) / (b[0] - a[0]))); for (let j = 0; j < 3; j++) LUT[i * 3 + j] = a[j + 1] + (b[j + 1] - a[j + 1]) * t; }
  const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, M = { base: null, fine: null }, X0 = -92496, Z0 = -92496, X1 = 104000, Z1 = 76000, STEP = 150;
  /* heights H (w x h) -> two pictures: colour, and light and shade; gx, gy turn the steps of the grid into right and down on the paper */
  function* paint(H, w, h, cell, exag, turn, edge) {
    const A = cvs(w, h), B = cvs(w, h), a = A.getContext('2d'), b = B.getContext('2d'), IA = a.createImageData(w, h), IB = b.createImageData(w, h), p = IA.data, q = IB.data, k = exag / (2 * cell);
    for (let y = 0; y < h; y++) {
      const u = (y ? y - 1 : 0) * w, d = (y < h - 1 ? y + 1 : y) * w, r = y * w;
      for (let x = 0; x < w; x++) {
        const i = r + x, l = x ? x - 1 : 0, e = x < w - 1 ? x + 1 : x; let gx = (H[r + e] - H[r + l]) * k, gy = (H[d + x] - H[u + x]) * k; if (turn) { const s = gx * turn[0] + gy * turn[1]; gy = -(gx * turn[2] + gy * turn[3]); gx = s; }
        const v = (.55 * gx + .55 * gy + .63) / Math.sqrt(1 + gx * gx + gy * gy) - .63, m = Math.max(0, Math.min(4095, WGS.H0 + H[i] / 2)) | 0, j = i * 4; p[j] = LUT[m * 3]; p[j + 1] = LUT[m * 3 + 1]; p[j + 2] = LUT[m * 3 + 2]; p[j + 3] = 255;
        if (v < 0) { q[j] = 62; q[j + 1] = 52; q[j + 2] = 84; q[j + 3] = Math.min(150, -v * 235); } else { q[j] = 255; q[j + 1] = 252; q[j + 2] = 235; q[j + 3] = Math.min(140, v * 300); }
      }
      if (y % 24 === 23) yield;
    }
    if (edge) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const e = Math.min(x, y, w - 1 - x, h - 1 - y) / edge; if (e < 1) { const j = (y * w + x) * 4 + 3; p[j] *= e; q[j] *= e; } } a.putImageData(IA, 0, 0); b.putImageData(IB, 0, 0); return [A, B];
  }
  function* coarse(t) { const w = Math.round((X1 - X0) / STEP), h = Math.round((Z1 - Z0) / STEP), H = new Float32Array(w * h); for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) H[j * w + i] = HT(X0 + (i + .5) * STEP, Z0 + (j + .5) * STEP); if (j % 5 === 4) yield; } const [A, B] = yield* paint(H, w, h, STEP, 1.7, t, 70); M.base = { A, B }; }
  /* what is on the screen, with contour lines */
  const LS = [[.3, 10], [.13, 20], [.05, 50], [.02, 100], [.009, 200]];
  function* fine(v, W, HH, dpr) {
    const g = 3, w = Math.ceil(W / g) + 3, h = Math.ceil(HH / g) + 3, cell = g / v.s, L = new Float32Array(w * h), P = v.at; let lo = 1e9, hi = -1e9;
    for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) { const e = P((i - 1) * g, (j - 1) * g), y = L[j * w + i] = HT(e[0], e[1]); if (y < lo) lo = y; if (y > hi) hi = y; } if (j % 6 === 5) yield; }
    const N = cell < 40 ? 2 : 1, T = new Float32Array(w * h); for (let n = 0; n < N; n++) { for (let j = 0; j < h; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; T[k] = (L[k - 1] + 2 * L[k] + L[k + 1]) / 4; } for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) { const k = j * w + i; L[k] = (T[k - w] + 2 * T[k] + T[k + w]) / 4; } yield; }
    const [A, B] = yield* paint(L, w, h, cell, v.s > .15 ? 1.1 : 1.6), st = LS.find(q => v.s >= q[0]); let C = null;
    if (st && hi - lo > st[1] * 2.4) {
      C = cvs(W * dpr, HH * dpr); const c = C.getContext('2d'); c.scale(dpr, dpr); c.translate(-g, -g); const S = st[1] * 2, off = WGS.H0 * 2, thin = new Path2D(), bold = new Path2D(), tags = [], seen = new Set();
      for (let j = 1; j < h - 2; j++) {
        for (let i = 1; i < w - 2; i++) {
          const k = j * w + i, a = L[k] + off, b = L[k + 1] + off, d = L[k + w + 1] + off, e = L[k + w] + off, m = Math.min(a, b, d, e), n = Math.max(a, b, d, e);
          for (let q = Math.ceil(m / S); q * S < n; q++) {
            const z = q * S + .003, pt = []; if (a < z !== b < z) pt.push(i + (z - a) / (b - a), j); if (b < z !== d < z) pt.push(i + 1, j + (z - b) / (d - b)); if (e < z !== d < z) pt.push(i + (z - e) / (d - e), j + 1); if (a < z !== e < z) pt.push(i, j + (z - a) / (e - a));
            const big = q % 5 === 0, path = big ? bold : thin; for (let u = 0; u + 3 < pt.length; u += 4) { path.moveTo(pt[u] * g, pt[u + 1] * g); path.lineTo(pt[u + 2] * g, pt[u + 3] * g); }
            if (big && pt.length === 4 && n - m < S * .5) { const X = Math.floor(i * g / 230), Y = Math.floor(j * g / 150), id = X + ',' + Y; if (!seen.has(id) && (X + Y) % 2 === 0) { seen.add(id); const gx = b - a + d - e, gy = e - a + d - b; tags.push([pt[0] * g, pt[1] * g, Math.atan2(gy, gx) + Math.PI / 2, q * st[1]]); } }
          }
        }
        if (j % 20 === 0) yield;
      }
      c.lineWidth = .8; c.strokeStyle = 'rgba(132,92,48,.34)'; c.stroke(thin); c.lineWidth = 1.3; c.strokeStyle = 'rgba(132,92,48,.5)'; c.stroke(bold); c.font = '600 10px "Segoe UI",system-ui,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let [x, y, r, n] of tags) { if (r > Math.PI / 2) r -= Math.PI; c.save(); c.translate(x, y); c.rotate(r); c.lineWidth = 3; c.strokeStyle = 'rgba(246,241,226,.85)'; c.strokeText(n, 0, 0); c.fillStyle = '#7b5427'; c.fillText(n, 0, 0); c.restore(); }
    }
    M.fine = { A, B, C, g, w, h, W, H: HH, x: v.x, z: v.z, s: v.s };
  }
  let job = null, kind = 0; const run = done => { const t = performance.now(); while (job && (STATIC || performance.now() - t < 9)) if (job.next().done) { job = null; done(); } };
  M.box = [X0, Z0, X1 - X0, Z1 - Z0];
  /* call it on every frame while the map is open; `still` = the view has not moved for a moment */
  M.tick = (v, W, H, dpr, still, turn, done) => {
    if (kind === 2 && job && (M.want.x !== v.x || M.want.z !== v.z || M.want.s !== v.s || M.want.W !== W)) job = null;
    if (!job) { if (!M.base) { kind = 1; job = coarse(turn); } else if (still && v.s > .008) { const f = M.fine; if (!f || f.x !== v.x || f.z !== v.z || f.s !== v.s || f.W !== W || f.H !== H) { kind = 2; M.want = { x: v.x, z: v.z, s: v.s, W }; job = fine(v, W, H, Math.min(dpr, 1.5)); } } }
    if (job) run(done); return !!job;
  };
  return M;
})();
