/* ============================== flat ground: painted in order without depth, so distant layers never flicker ============================== */
function canvasTex(s, draw, aniso = 8) {
  const cv = document.createElement('canvas'); cv.width = cv.height = s; draw(cv.getContext('2d'), s);
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(aniso, renderer.capabilities.getMaxAnisotropy()); return t;
}
const TX = (() => {
  let sd = 4321; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647, wrap = (x, s, X, Y, m, fn) => { for (const a of X < m ? [0, s] : X > s - m ? [0, -s] : [0]) for (const b of Y < m ? [0, s] : Y > s - m ? [0, -s] : [0]) fn(X + a, Y + b); };
  return {
    grass: canvasTex(1024, (x, s) => { x.fillStyle = '#37441e'; x.fillRect(0, 0, s, s); x.lineCap = 'round'; for (let k = 0; k < 30000; k++) { const X = r() * s, Y = r() * s, a = r() * 6.28, l = 9 + r() * 20, t = k / 30000; x.strokeStyle = `hsl(${74 + r() * 26} ${28 + r() * 26}% ${14 + t * 19 + r() * 6}%)`; x.lineWidth = 1.2 + r() * 1.8; wrap(x, s, X, Y, 30, (p, q) => { x.beginPath(); x.moveTo(p, q); x.quadraticCurveTo(p + Math.cos(a) * l * .5 + 3, q + Math.sin(a) * l * .5, p + Math.cos(a) * l, q + Math.sin(a) * l); x.stroke(); }); } for (let k = 0; k < 500; k++) { x.fillStyle = r() < .6 ? 'rgba(150,135,80,.35)' : 'rgba(225,225,190,.28)'; x.fillRect(r() * s, r() * s, 2 + r() * 5, 2 + r() * 3); } }),
    asphalt: canvasTex(512, (x, s) => { x.fillStyle = '#bdbdbd'; x.fillRect(0, 0, s, s); for (let k = 0; k < 26000; k++) { const v = 120 + r() * 135; x.fillStyle = `rgba(${v},${v},${v * .98},.7)`; const w = .8 + r() * 2.2; x.fillRect(r() * s, r() * s, w, w); } }),
    slab: canvasTex(512, (x, s) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 205 + r() * 34; x.fillStyle = `rgb(${v},${v - 1},${v - 5})`; x.fillRect(i * 128, j * 128, 128, 128); } for (let k = 0; k < 14000; k++) { x.fillStyle = r() < .5 ? 'rgba(90,85,80,.16)' : 'rgba(255,255,255,.2)'; const w = 1 + r() * 2.5; x.fillRect(r() * s, r() * s, w, w); } x.fillStyle = 'rgba(70,66,60,.75)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 128 - 1.5, 0, 3, s); x.fillRect(0, i * 128 - 1.5, s, 3); } x.fillStyle = 'rgba(255,255,255,.25)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 128 + 2, 0, 1.5, s); x.fillRect(0, i * 128 + 2, s, 1.5); } }),
    conc: canvasTex(1024, (x, s) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 214 + r() * 20; x.fillStyle = `rgb(${v},${v - 1},${v - 5})`; x.fillRect(i * 256, j * 256, 256, 256); } for (let k = 0; k < 40000; k++) { x.fillStyle = r() < .5 ? 'rgba(90,85,80,.10)' : 'rgba(255,255,255,.14)'; const w = 1 + r() * 2.5; x.fillRect(r() * s, r() * s, w, w); } for (let k = 0; k < 26; k++) { const X = r() * s, Y = r() * s, q = 20 + r() * 60, g = x.createRadialGradient(X, Y, 2, X, Y, q); g.addColorStop(0, 'rgba(60,58,54,.16)'); g.addColorStop(1, 'rgba(60,58,54,0)'); x.fillStyle = g; x.fillRect(X - q, Y - q, q * 2, q * 2); } x.fillStyle = 'rgba(80,77,70,.7)'; for (let i = 0; i < 4; i++) { x.fillRect(i * 256 - 1, 0, 2, s); x.fillRect(0, i * 256 - 1, s, 2); } }),
    paver: canvasTex(512, (x, s) => { x.fillStyle = '#6b665d'; x.fillRect(0, 0, s, s); for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const v = 188 + r() * 60, X = i * 128 + (j % 2) * 64, h = r() * 14; x.fillStyle = `rgb(${v},${v - 6 - h * .4},${v - 14 - h})`; for (const a of [0, -s]) { x.beginPath(); x.roundRect(X + 3 + a, j * 64 + 3, 122, 58, 7); x.fill(); } } for (let k = 0; k < 12000; k++) { x.fillStyle = r() < .5 ? 'rgba(60,55,50,.16)' : 'rgba(255,255,255,.18)'; const w = 1 + r() * 2; x.fillRect(r() * s, r() * s, w, w); } }),
    gravel: canvasTex(512, (x, s) => { x.fillStyle = '#5e5a54'; x.fillRect(0, 0, s, s); for (let k = 0; k < 3600; k++) { const v = 105 + r() * 110, X = r() * s, Y = r() * s, w = 5 + r() * 9, a = r() * 3; wrap(x, s, X, Y, 16, (p, q) => { x.fillStyle = 'rgba(20,18,16,.4)'; x.beginPath(); x.ellipse(p + 1.5, q + 2, w * .55, w * .4, a, 0, 7); x.fill(); x.fillStyle = `rgb(${v},${v - 3},${v - 9})`; x.beginPath(); x.ellipse(p, q, w * .5, w * .36, a, 0, 7); x.fill(); }); } }),
  };
})();
function flatGeo(tris, k) {                      // tris: flat list of x,z
  for (let i = 0; i < tris.length; i += 6) if ((tris[i + 3] - tris[i + 1]) * (tris[i + 4] - tris[i]) - (tris[i + 2] - tris[i]) * (tris[i + 5] - tris[i + 1]) < 0) { const a = tris[i + 2], b = tris[i + 3]; tris[i + 2] = tris[i + 4]; tris[i + 3] = tris[i + 5]; tris[i + 4] = a; tris[i + 5] = b; }   // all faces look up
  const n = tris.length / 2, p = new Float32Array(n * 3), u = new Float32Array(n * 2), nn = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { p[i * 3] = tris[i * 2]; p[i * 3 + 2] = tris[i * 2 + 1]; u[i * 2] = tris[i * 2] / k; u[i * 2 + 1] = tris[i * 2 + 1] / k; nn[i * 3 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); return g;
}
const FLAT = new Map(); let flatOrder = 0;
/* collect triangles per layer name; y > 0 layers (terrace) keep normal depth with a small offset */
function layer(name, color, tex, k, y = 0, rough = 0.9) { FLAT.set(name, { color, tex, k, y, rough, order: flatOrder++, t: [] }); }
const tri = (n, ...v) => FLAT.get(n).t.push(...v);
const rect = (n, x0, x1, z0, z1) => tri(n, x0, z0, x1, z0, x1, z1, x0, z0, x1, z1, x0, z1);
function poly(n, P) { const v = P.map(p => new THREE.Vector2(p[0], p[1])), f = THREE.ShapeUtils.triangulateShape(v, []); for (const t of f) for (const i of t) tri(n, P[i][0], P[i][1]); }
function disc(n, cx, cz, r1, r0 = 0, s = 40) { for (let i = 0; i < s; i++) { const a = i / s * 6.2832, b = (i + 1) / s * 6.2832, A = [Math.cos(a), Math.sin(a)], B = [Math.cos(b), Math.sin(b)]; if (r0) { tri(n, cx + A[0] * r0, cz + A[1] * r0, cx + A[0] * r1, cz + A[1] * r1, cx + B[0] * r1, cz + B[1] * r1); tri(n, cx + A[0] * r0, cz + A[1] * r0, cx + B[0] * r1, cz + B[1] * r1, cx + B[0] * r0, cz + B[1] * r0); } else tri(n, cx, cz, cx + A[0] * r1, cz + A[1] * r1, cx + B[0] * r1, cz + B[1] * r1); } }
function ribbon(n, P, w, caps = true) {
  if (caps && P.length > 2) {                       // a sharp bend would pinch the ribbon: two pieces with a round joint keep the full width
    let k = 0; for (let i = 1; i < P.length - 1; i++) { const ax = P[i][0] - P[i - 1][0], az = P[i][1] - P[i - 1][1], bx = P[i + 1][0] - P[i][0], bz = P[i + 1][1] - P[i][1], la = Math.hypot(ax, az), lb = Math.hypot(bx, bz), c = (ax * bx + az * bz) / (la * lb || 1); if (c < .75 || c < .97 && Math.min(la, lb) < w * .6) { ribbon(n, P.slice(k, i + 1), w); k = i; } }
    if (k) { ribbon(n, P.slice(k), w); return; }
  }
  const h = w / 2, L = [], R = [];
  for (let i = 0; i < P.length; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], p = P[i];
    let d1 = i ? [p[0] - a[0], p[1] - a[1]] : [b[0] - p[0], b[1] - p[1]], d2 = i < P.length - 1 ? [b[0] - p[0], b[1] - p[1]] : d1;
    const l1 = Math.hypot(...d1) || 1, l2 = Math.hypot(...d2) || 1; d1 = [d1[0] / l1, d1[1] / l1]; d2 = [d2[0] / l2, d2[1] / l2];
    let m = [-(d1[1] + d2[1]), d1[0] + d2[0]]; const ml = Math.hypot(...m) || 1; m = [m[0] / ml, m[1] / ml];
    const k = Math.min(1.8, 1 / Math.max(0.4, m[0] * -d1[1] + m[1] * d1[0])) * h;
    L.push([p[0] + m[0] * k, p[1] + m[1] * k]); R.push([p[0] - m[0] * k, p[1] - m[1] * k]);
  }
  for (let i = 0; i < P.length - 1; i++) tri(n, ...L[i], ...L[i + 1], ...R[i + 1], ...L[i], ...R[i + 1], ...R[i]);
  if (caps) { disc(n, ...P[0], h, 0, 14); disc(n, ...P[P.length - 1], h, 0, 14); }
}
function dashes(n, P, w, on, off) {
  let left = on, draw = true;
  for (let i = 0; i < P.length - 1; i++) {
    let [x, z] = P[i]; const dx = P[i + 1][0] - x, dz = P[i + 1][1] - z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L; let s = 0;
    while (s < L) { const e = Math.min(L, s + left); if (draw) ribbon(n, [[x + ux * s, z + uz * s], [x + ux * e, z + uz * e]], w, false); left -= e - s; s = e; if (left <= 0.001) { draw = !draw; left = draw ? on : off; } }
  }
}
/* what each painted layer is made of: [texture, size in studs, tint] */
const GROUND = {
  base: ['grass', 7, [1.12, 1.0, .82], .9], green: ['grass', 7, [1, 1, .95], .35], lawn: ['grass', 6, [1.05, 1.02, 1.0], .3], tlawn: ['grass', 6, [1.05, 1.02, 1.0], .3], wood: ['grass', 8, [.72, .74, .62], .5], field: ['grass', 9, [2.0, 1.55, 1.05], 1],
  road: ['asphalt', 5, [.225, .222, .218]], drive: ['asphalt', 5, [.245, .24, .235]], lot: ['asphalt', 5, [.27, .265, .26]], troad: ['asphalt', 5, [.245, .24, .235]], yard: ['asphalt', 7, [.42, .40, .36]],
  apron: ['conc', 60, [.46, .46, .45]], walk: ['paver', 1.6, [.50, .47, .43]], path: ['paver', 1.6, [.62, .52, .42]], accent: ['paver', 1.6, [.50, .28, .20]], spave: ['paver', 1.9, [.47, .475, .48]], pinkp: ['paver', 1.6, [.62, .36, .30]], pave: ['slab', 4, [.55, .54, .52]], tpave: ['slab', 4, [.55, .54, .52]], rock: ['gravel', 15, [.40, .365, .325]], sand: ['gravel', 2.6, [.86, .78, .62]], gravel: ['gravel', 7, [1.02, .96, .84]], kerb: ['asphalt', 5, [.62, .61, .59]], ballast: ['gravel', 5, [.62, .58, .54]],
};
/* open land by height and slope: dry grass on the hills, bare rock on steep sides, snow on the high ridges */
const RELIEF = `{ float al = vWP.y * .5 + 613.9, sl = 1. - normalize(vWN).y, vd = length(vViewPosition); vec4 q1 = texture2D(uN, w * .0011 + .13) * .34 + texture2D(uN, mat2(.8, .6, -.6, .8) * w * .00043 + .5) * .36 + texture2D(uN, mat2(.35, .94, -.94, .35) * w * .000147 + .2) * .40 - vec4(.05), q2 = mix(texture2D(uN, w * .0063 + .6), texture2D(uN, mat2(.6, .8, -.8, .6) * w * .0019 + .3), smoothstep(700., 5000., vd) * .8), st = texture2D(uN, vec2(vWP.y * .011, (w.x - w.y) * .0021)); float far = smoothstep(300., 2500., vd); vec3 gg = diffuseColor.rgb; float lum = dot(gg, vec3(.3, .6, .1));
  vec3 dry = vec3(.36, .285, .145) * (.62 + .5 * lum / .11) * (.8 + .4 * q2.g), gr2 = vec3(.115, .15, .045) * (.55 + .5 * lum / .11) * (.75 + .5 * q2.g); float hill = smoothstep(760., 960., al), dk = clamp(smoothstep(.36, .66, q1.g * .6 + q2.b * .4) * .8 + smoothstep(1200., 1900., al) * .4 - .15 * smoothstep(.02, .0, sl), 0., 1.);
  gg = mix(gg, mix(gr2, dry, dk), max(hill, smoothstep(.012, .05, sl)) * .85);
  float rk = smoothstep(.17, .34, sl + (q2.g - .5) * .16 + (st.g - .5) * .10 * (1. - .7 * far)) * smoothstep(640., 800., al) + smoothstep(2100., 2900., al + (q1.g - .5) * 700.) * .75; vec3 rock = mix(vec3(.235, .19, .12), vec3(.38, .295, .18), st.g) * (.62 + .75 * mix(texture2D(uN, vec2(w.x + w.y, vWP.y * 1.4) * .031).r, .5, far * .6)) * (.8 + .4 * q2.b); gg = mix(gg, rock, clamp(rk, 0., 1.));
  float sn = smoothstep(2150., 2650., al + (q1.g - .5) * 620. + (q2.g - .5) * 260. - sl * 520.); gg = mix(gg, vec3(.80, .84, .90), sn); sG *= 1. - max(sn, clamp(rk, 0., 1.)); diffuseColor.rgb = gg; }`;
/* nothing of the ground is drawn where a cut has been marked */
function groundMat(name, f, base) { const m = groundMat0(name, f, base); m.stencilWrite = true; m.stencilFunc = THREE.NotEqualStencilFunc; m.stencilRef = 1; return m; }
/* the river: turquoise from the mountains, pale over the shoals, ripples that move with the current */
function riverMat(base) {
  return realize(new THREE.MeshStandardMaterial({ ...base, color: '#ffffff', envMapIntensity: .8 }), 0, { key: 'river', vhead: 'attribute vec4 aFl; attribute float aDp; varying vec4 vFl; varying float vDp;\n', vert: 'vFl = aFl; vDp = aDp;', fhead: 'varying vec4 vFl; varying float vDp; vec4 rvA, rvB; float rvK, rvF;\n', frag: `{ vLand = 1.; vec2 w = vWP.xz, d = vFl.xy; float vd = length(vViewPosition), sp = vFl.z, ph = uT * .11, p0 = fract(ph), p1 = fract(ph + .5); rvK = abs(p0 * 2. - 1.); vec2 o = d * (sp * 7. + 1.2); mat2 R1 = mat2(.82, .572, -.572, .82), R2 = mat2(.36, .933, -.933, .36); rvA = mix(texture2D(uN, R2 * (w - o * p0) * .055), texture2D(uN, R1 * (w - o * p1) * .047 + .37), rvK); rvB = mix(texture2D(uN, R1 * (w - o * p0 * 1.2) * .019 + .6), texture2D(uN, R2 * (w - o * p1 * 1.2) * .0153 + .11), rvK);
    float n = texture2D(uN, w * .037).g, dp = vDp * (.75 + .5 * rvB.b), sh = vFl.w; vec3 deep = vec3(.020, .150, .165), mid = vec3(.055, .255, .255), pale = vec3(.105, .235, .20), bed = vec3(.135, .125, .095) * (.45 + .75 * texture2D(uN, w * .31).r + .5 * texture2D(uN, w * .083).g); vec3 c = mix(pale, mid, smoothstep(1., 4.5, dp)); c = mix(c, deep, smoothstep(9., 46., dp)); c = mix(bed, c, .25 + .75 * smoothstep(.2, 1.9, dp + (n - .5) * 1.1)) ; rvA = mix(vec4(.5), rvA, 1. - smoothstep(120., 520., vd)); rvB = mix(vec4(.5), rvB, 1. - smoothstep(300., 1300., vd)); c *= .82 + .36 * mix(rvB.g, texture2D(uN, w * .0011 + .2).g, smoothstep(150., 1500., vd));
    { float fi = texture2D(uN, mat2(.6, .8, -.8, .6) * (w - o * p0) * .19).g * (1. - rvK) + texture2D(uN, (w - o * p1) * .17 + .3).g * rvK; rvF = .55 * smoothstep(.60, .78, rvA.r * .42 + rvB.r * .28 + fi * .40) * smoothstep(1.1, 2.6, sp) * smoothstep(5., .8, dp) * (1. - smoothstep(160., 700., vd)); } rvF += smoothstep(2.2, .3, sh + (rvA.g - .5) * 2.4) * .22 * (1. - smoothstep(200., 700., vd)); c = mix(c, vec3(.62, .68, .67), clamp(rvF, 0., .75)); diffuseColor.rgb = c; sR = mix(.05, .5, clamp(rvF * 1.4, 0., 1.)); sM = 0.; }`,
    nrm: `\n { vec2 w = vWP.xz; float vd = length(vViewPosition), k = 1. / (1. + vd * .006 + vd * vd * .000004), sp = vFl.z; vec2 a = (rvA.rg - .5) * 1.3 + (rvB.gb - .5) * 1.1 + (texture2D(uN, w * .17 - vFl.xy * uT * .02 + uT * vec2(-.012, .01)).gr - .5) * .7 * (1. - smoothstep(90., 400., vd)) + (texture2D(uN, mat2(.6, .8, -.8, .6) * w * .0037 + uT * .0012).rg - .5) * .5; normal = normalize(normal + (viewMatrix * vec4(a.x, 0., a.y, 0.)).xyz * (.10 + .10 * smoothstep(.2, 3., sp)) * k); }` });
}
function groundMat0(name, f, base) {
  if (name === 'river') return riverMat(base); const G = GROUND[name]; if (name === 'water' || name === 'lake') return realize(new THREE.MeshStandardMaterial({ ...base, color: name === 'lake' ? '#15506e' : '#31504b', envMapIntensity: 0.85 }), 0, { key: 'water', uniforms: { uHC: HULLC }, fhead: 'uniform vec4 uHC;\n', frag: '{ vec2 q = vWP.xz - uHC.xy; float a = (uHC.w * q.x - uHC.z * q.y) * .5, b = (uHC.z * q.x + uHC.w * q.y) * .5; if (b > -159.5 && b < 150. && abs(a) < 19.8 * (1. - pow(max(0., b - 45.) / 107., 1.8)) - .8 * step(45., b) - 2.7 * pow(max(0., -130. - b) / 30., 2.) && !(a > -13.05 && a < -6.95 && b > 4.95 && b < 13.05)) discard; } vLand = 1.; sR = .045; sM = .0; { float d = smoothstep(150., 1500., length(vViewPosition)); diffuseColor.rgb *= .8 + .4 * mix(texture2D(uN, vWP.xz * .01).g, texture2D(uN, vWP.xz * .00031 + .2).g * .7 + texture2D(uN, mat2(.8, .6, -.6, .8) * vWP.xz * .00083).b * .3, d); }', nrm: `\n { vec2 w = vWP.xz; float vd = length(vViewPosition), k = 1. / (1. + vd * .006 + vd * vd * .000004); vec2 a = texture2D(uN, w * .06 + uT * vec2(.012, .007)).rg + texture2D(uN, w * .021 - uT * vec2(.006, .009)).gb + texture2D(uN, w * .17 + uT * vec2(-.02, .015)).gr - 1.5; normal = normalize(normal + (viewMatrix * vec4(a.x, 0., a.y, 0.)).xyz * .16 * k); }` });
  if (!G) return realize(new THREE.MeshStandardMaterial({ ...base, color: f.color }), name === 'rail' ? K.metal : name === 'sleeper' ? K.wood : 0, name === 'rail' || name === 'sleeper' ? null : { key: 'paintline', frag: 'vLand = 1.; sR = .75; { float w = texture2D(uN, vWP.xz * .31).r * .6 + texture2D(uN, vWP.xz * .07).g * .5; diffuseColor.rgb = mix(vec3(.17), diffuseColor.rgb * .8, smoothstep(.34, .52, w)); }' });
  const u = { uG: { value: TX[G[0]] }, uHC: HULLC }, v = a => a.map(n => n.toFixed(3)).join(','), S = G[1].toFixed(2), gr = G[0] === 'grass';
  return realize(new THREE.MeshStandardMaterial(base), 0, { key: 'g' + name, wx: 1, tail: gr ? 'gl_FragColor.a = .4;' : '', uniforms: u, fhead: 'uniform vec4 uHC; uniform sampler2D uG; vec2 sG = vec2(0.);\n', nrm: '\n normal = normalize(normal + (viewMatrix * vec4(-sG.x, 0., -sG.y, 0.)).xyz);', frag: gr ? `${name === 'base' ? '{ vec2 q = vWP.xz - uHC.xy; float a = (uHC.w * q.x - uHC.z * q.y) * .5, b = (uHC.z * q.x + uHC.w * q.y) * .5; if (b > -159.5 && b < 150. && abs(a) < 19.8 * (1. - pow(max(0., b - 45.) / 107., 1.8)) - .8 * step(45., b) - 2.7 * pow(max(0., -130. - b) / 30., 2.)) discard; }' : ''} {
    vLand = 1.; vec2 w = vWP.xz; vec3 a = texture2D(uG, w / ${S}, .4).rgb, b = texture2D(uG, mat2(.8, .6, -.6, .8) * w / ${(G[1] * 1.7).toFixed(2)} + .3, .4).rgb; vec4 n = texture2D(uN, w * .013), m = texture2D(uN, w * .0019 + .4); { float ff = smoothstep(500., 2600., length(vViewPosition)); vec4 fa = texture2D(uN, mat2(.8, .6, -.6, .8) * w * .00047 + .7), fb = texture2D(uN, mat2(.35, .94, -.94, .35) * w * .000173 + .2); m = mix(m, fa * .55 + fb * .45 + (m - .5) * .12, ff); n = mix(n, fa * .5 + fb * .5, ff * .85); } float mx = smoothstep(.35, .65, n.g); vec3 g = mix(a, b, mx);
    { const float e = .06; vec2 q = w / ${S}; float h0 = texture2D(uG, q, 1.6).g; sG = vec2(texture2D(uG, q + vec2(e / ${S}, 0.), 1.6).g - h0, texture2D(uG, q + vec2(0., e / ${S}), 1.6).g - h0) * (2.6 - 1.5 * mx) / (1. + length(vViewPosition) * .05); }
    g = mix(texture2D(uG, w / ${S}, 5.).rgb, g, mix(.82, .56, smoothstep(2.5, 13., length(vViewPosition))));
    g *= (.72 + .56 * m.g) * (.85 + .3 * n.g); g = mix(g, g * vec3(1.75, 1.32, .95), ${G[3].toFixed(2)} * smoothstep(.36, .74, n.b * .6 + m.b * .4)); diffuseColor.rgb = g * vec3(${v(G[2])}) * .88; { float gy = dot(diffuseColor.rgb, vec3(.3, .6, .1)); diffuseColor.rgb = mix(vec3(gy), diffuseColor.rgb, .82); } sR = .92; ${name === 'base' ? RELIEF : ''} }` : `{
    vLand = 1.; vec2 w = vWP.xz; vec3 a = texture2D(uG, w / ${S}).rgb; vec4 n = texture2D(uN, w * .031), m = texture2D(uN, w * .0043 + .2); float l = a.g; a *= .84 + .2 * n.g + .16 * (m.g - .5); ${G[0] === 'asphalt' ? 'a *= 1. - .22 * smoothstep(.56, .64, m.b) ;' : 'a *= 1. - .18 * smoothstep(.6, .85, n.b);'}
    diffuseColor.rgb = a * vec3(${v(G[2])}); sR = ${G[0] === 'asphalt' ? '.86' : G[0] === 'gravel' ? '.95' : '.78'}; { const float e = ${(G[1] / 256).toFixed(4)}; float k = ${G[0] === 'gravel' ? '.35' : G[0] === 'asphalt' ? '.05' : '.07'} / (2. * e) / (1. + length(vViewPosition) * .04); sG = k * vec2(texture2D(uG, (w + vec2(e, 0.)) / ${S}, .8).g - texture2D(uG, (w - vec2(e, 0.)) / ${S}, .8).g, texture2D(uG, (w + vec2(0., e)) / ${S}, .8).g - texture2D(uG, (w - vec2(0., e)) / ${S}, .8).g); } }` });
}
/* the reservoir is one level sheet: a bank that rises above it hides it */
const still = (t, X, Z) => { const g = flatGeo(t, 40), a = g.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i] -= X; a[i + 1] = DAM.lake + .015; a[i + 2] -= Z; } g.computeBoundingSphere(); return g; };
const upward = t => { for (let i = 0; i < t.length; i += 6) if ((t[i + 3] - t[i + 1]) * (t[i + 4] - t[i]) - (t[i + 2] - t[i]) * (t[i + 5] - t[i + 1]) < 0) { const a = t[i + 2], b = t[i + 3]; t[i + 2] = t[i + 4]; t[i + 3] = t[i + 5]; t[i + 4] = a; t[i + 5] = b; } return t; };
const FLATM = new Map(); const LANDS = [], LANDB = [], LAND1 = [];                                      // detailed piece, simple piece, middle, half size; blocks of pieces
/* the land in the distance: the simple pieces of a large block become one, drawn with a single call */
function landBlocks() { const o = new Set([...LANDS.flatMap(l => [l[0], l[1]]), ...FARC.map(f => f.o)]); for (const m of LAYERS.ground.g.children) if (m.name === 'land' && !o.has(m)) LAND1.push(m); landBlock(21000); landBlock(42000); }
function landBlock(S) {
  const g = LAYERS.ground.g, far = new Map(LANDS.map(l => [l[1], l])), fine = new Set([...LANDS.map(l => l[0]), ...LANDB.map(b => b.m)]), M = new Map(); let mat = null;
  for (const m of g.children) if (m.name === 'land' && !fine.has(m)) { mat = m.material; const k = Math.floor(m.position.x / S) + ',' + Math.floor(m.position.z / S); M.has(k) ? M.get(k).push(m) : M.set(k, [m]); }
  for (const l of M.values()) {
    if (l.length < 3) continue; let a = 1e9, b = -1e9, c = 1e9, d = -1e9, nv = 0, ni = 0; for (const m of l) { a = Math.min(a, m.position.x); b = Math.max(b, m.position.x); c = Math.min(c, m.position.z); d = Math.max(d, m.position.z); nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
    const X = (a + b) / 2, Z = (c + d) / 2, p = new Float32Array(nv * 3), q = new Int8Array(nv * 4), ix = nv < 65536 ? new Uint16Array(ni) : new Uint32Array(ni); let v = 0, i = 0;
    for (const m of l) { const P = m.geometry.attributes.position.array, I = m.geometry.index.array, x = m.position.x - X, z = m.position.z - Z; for (let j = 0; j < P.length; j += 3) { p[v * 3 + j] = P[j] + x; p[v * 3 + j + 1] = P[j + 1]; p[v * 3 + j + 2] = P[j + 2] + z; } q.set(m.geometry.attributes.normal.array, v * 4); for (let j = 0; j < I.length; j++) ix[i + j] = I[j] + v; v += P.length / 3; i += I.length; }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(p, 3)); G.setAttribute('normal', new THREE.BufferAttribute(q, 4, true)); G.setIndex(new THREE.BufferAttribute(ix, 1)); G.computeBoundingSphere(); const B = new THREE.Mesh(G, mat); B.position.set(X, 0, Z); B.receiveShadow = true; B.renderOrder = -200; B.name = 'land'; B.userData.r = B.userData.own = 1; B.visible = false; g.add(B);
    let h = 0; const all = []; for (const m of l) { const f = far.get(m); h = Math.max(h, Math.hypot(m.position.x - X, m.position.z - Z) + (f ? f[4] : m.userData.half)); all.push(m); if (f) all.push(f[0]); } for (const b of LANDB) if (b.S < S && Math.floor(b.x / S) === Math.floor(l[0].position.x / S) && Math.floor(b.z / S) === Math.floor(l[0].position.z / S)) all.push(b.m); LANDB.push({ m: B, x: X, z: Z, h, l: all, S });
  }
}
function flushFlat() {
  // the land first, with its depth; every painted layer lies on it, in order
  for (const m of TR.meshes(groundMat('base', FLAT.get('base'), {}))) { LAYERS.ground.g.add(m); if (m.userData.fine) { LANDS.push([m.userData.fine, m, m.position.x, m.position.z, m.userData.half]); continue; } grass.add(m.geometry, true, 0, -1000, m.position.x, m.position.z); if (m.position.x > 14000 || m.position.z > 14000) FARC.push({ x: m.position.x, z: m.position.z, o: m, far: 24000 + m.userData.half, up: 10 }); }
  landBlocks();
  for (const [name, f] of FLAT) {
    if (!f.t.length) continue; const up = f.y > 0;
    const m = groundMat(name, f, up ? { depthTest: true, depthWrite: true, polygonOffset: true, polygonOffsetFactor: -f.order * 0.2, polygonOffsetUnits: -f.order * 2 } : { depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1.2, polygonOffsetUnits: -10 }); if (!up) FLATM.set(name, m);
    // big layers are cut into squares: only what is in view is drawn, fine lines only near by
    const C = new Map(), S = 2400, fine = { mark: 1500, sleeper: 700, rail: 1700, kerb: 1700, ballast: 4000, line: 1500, yellow: 1800, walk: 3600, water: 6500, river: 21000, gravel: 7000, lake: 6e4, wood: 7000, field: 7000, green: 7000, sand: 6000 }[name]; if (f.t.length < 4000 && name !== 'lake') C.set('0,0', f.t); else for (let i = 0; i < f.t.length; i += 6) { const k = Math.floor((f.t[i] + f.t[i + 2] + f.t[i + 4]) / 3 / S) + ',' + Math.floor((f.t[i + 1] + f.t[i + 3] + f.t[i + 5]) / 3 / S); let a = C.get(k); if (!a) C.set(k, a = []); for (let q = 0; q < 6; q++) a.push(f.t[i + q]); }
    if (C.size > 1 && !up && name !== 'lake') {              // squares that are laid on the land when you come near
      const grassy = GROUND[name] && GROUND[name][0] === 'grass', q = pieces.set(S, fine ? fine + S * .72 : 5600, name === 'water' ? 30 : fine ? fine > 3000 ? 14 : 0 : 18, (t, X, Z) => { const v = new Float64Array(t.length); for (let i = 0; i < t.length; i += 2) { v[i] = t[i] + X; v[i + 1] = t[i + 1] + Z; } const geo = name === 'river' ? RIV.dress(TR.drape(RIV.split(v), X, Z), X, Z) : TR.drape(v, X, Z), mesh = new THREE.Mesh(geo, m); mesh.position.set(X, 0, Z); mesh.renderOrder = -100 + f.order; mesh.receiveShadow = true; mesh.name = name; grass.add(geo, grassy, 0, f.order, X, Z); return [mesh]; });
      grass.bare.push((x, z, h, no) => { for (let i = Math.floor((x - h) / S); i <= Math.floor((x + h) / S); i++) for (let j = Math.floor((z - h) / S); j <= Math.floor((z + h) / S); j++) { const p = pieces.get(q, i, j); if (p && !p.o) no(p.x, p.z, S); } });
      if (!fine) pieces.town(q); for (const [k, t] of C) { const [a, b] = k.split(',').map(Number), X = (a + .5) * S, Z = (b + .5) * S; upward(t); const v = new Float32Array(t.length); for (let i = 0; i < t.length; i += 2) { v[i] = t[i] - X; v[i + 1] = t[i + 1] - Z; } pieces.put(q, a, b, v); } f.t = []; continue;
    }
    for (const [k, t] of C) { const [a, b] = k.split(',').map(Number), one = C.size < 2, X = one ? 0 : (a + .5) * S, Z = one ? 0 : (b + .5) * S, geo = up ? flatGeo(t, f.k) : name === 'lake' ? still(t, X, Z) : TR.drape(upward(t), X, Z), mesh = new THREE.Mesh(geo, m); if (up) geo.computeBoundingSphere(); mesh.position.set(X, f.y, Z); mesh.userData.r = 1; mesh.userData.own = !up; mesh.renderOrder = -100 + f.order; mesh.receiveShadow = true; mesh.name = name; LAYERS.ground.g.add(mesh); if (fine && !one) FARC.push({ x: X, z: Z, o: mesh, far: fine + S * .72, up: fine > 3000 ? 14 : 0 });
      grass.add(mesh.geometry, GROUND[name] && GROUND[name][0] === 'grass', f.y, f.order, X, Z); }
    f.t = [];
  }
}

/* ============================== campus grounds ============================== */
const CAMPUS = pairsOf(CITY.campus);
/* the long building stands on a terrace 2 m higher; its frame is the building's own frame */
const TER_Y = 4.8, TF = () => new F('ground', -13.6, 0, -236.2, 0.2598), TER_EDGE = 56;
const tLocal = (x, z) => { const dx = x + 13.6, dz = z + 236.2, c = Math.cos(0.2598), s = Math.sin(0.2598); return [dx * c - dz * s, dx * s + dz * c]; };
function clipHalf(P, f) { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length], a = f(p), b = f(q); if (a <= 0) o.push(p); if ((a <= 0) !== (b <= 0)) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; }
const TERRACE = clipHalf(CAMPUS, p => tLocal(...p)[1] - TER_EDGE);
const inPoly = (x, z, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };
const onTerrace = (x, z) => tLocal(x, z)[1] <= TER_EDGE && inPoly(x, z, TERRACE);
let FORD = null;            // small waters: the bed lies a little lower and can be crossed, see 19_walk
const groundAt = (x, z, y) => { if (AVDECK !== null) { const d = AVDECK(x, z, y); if (d !== null) return d; } if (y === undefined) y = 0; if (onTerrace(x, z)) return TER_Y; const p = PIT !== null && x > 5000 ? PIT(x, z, y) : 0; return p === 0 && FORD !== null ? -FORD(x, z) : p; };
const STAIR_X = 104, RAMP_X = -60;                // local x of the stairs (by the E-shaped building) and of the road ramp

const EF = () => new F('ground', 112.2, 0, -168.8, 0.0667);        // frame of the E-shaped building
function campusGround() {
  layer('base', '#A6B57E', 'stud', 2); layer('yard', '#B9B6AB', 'plate', 16); layer('field', '#C9B782', null, 40); layer('wood', '#7F9A5C', null, 40); layer('green', '#86B25F', 'stud', 2);
  layer('rock', '#8f887e', null, 15); layer('sand', '#d9c79c', null, 3); layer('gravel', '#b9b2a2', null, 3); layer('water', '#3E86A8', null, 40, 0, 0.12); layer('river', '#2fa7b3', null, 40, 0, .12); layer('lake', '#2f7fb0', null, 40, 0, .12); layer('ballast', '#8F8A82', null, 4); layer('sleeper', '#5E4C3C', null, 4); layer('walk', '#B9BCBC', 'plate', 4); layer('kerb', '#BDBBB5', null, 4); layer('road', C.asphalt, 'plate', 12); layer('apron', '#b5b5b0', null, 40); layer('mark', '#EDEDE8', null, 4); layer('yellow', '#e2b321', null, 4); layer('rail', '#C9CED2', null, 4, 0, 0.35);
  layer('lawn', C.green, 'stud', 1); layer('pave', '#C2C5C7', 'plate', 4); layer('path', '#DAD4C4', 'plate', 3); layer('drive', C.asphalt, 'plate', 8); layer('lot', '#5D6166', 'plate', 8); layer('line', '#F2F2EE', null, 4); layer('accent', '#C9A57A', 'plate', 3); layer('spave', '#B9BCBC', 'plate', 3); layer('pinkp', '#B07C6E', 'plate', 3); layer('court', '#A8503C', null, 4); layer('turf', '#39763A', null, 4); layer('cmark', '#F2F2EE', null, 4);
  layer('tlawn', C.green, 'stud', 1, TER_Y); layer('tpave', '#C2C5C7', 'plate', 4, TER_Y + 0.02); layer('troad', C.asphalt, 'plate', 8, TER_Y + 0.04); layer('tmark', '#EDEDE8', null, 4, TER_Y + 0.05);
  poly('lawn', CAMPUS);
  // parking lots, entry lane, plaza, drive along the facade
  for (const s of [-1, 1]) { const a = s > 0 ? 9 : -150, b = s > 0 ? 150 : -9; rect('lot', a, b, 59, 80); for (let x = a; x <= b; x += 5) { rect('line', x - 0.12, x + 0.12, 60, 67.5); rect('line', x - 0.12, x + 0.12, 71.5, 79); } }
  rect('drive', -9, 9, 56, 84); rect('pave', -6.5, 6.5, 30, 57); rect('pave', -40, 40, 19, 40);
  rect('pave', XL - 6, XR + 6, 18, 24); rect('pave', XR, XR + 7, -26, 24); rect('pave', XL - 7, XL, -26, 24); rect('pave', XL - 6, XR + 6, -26, -18);
  rect('pave', -BW - 6, BW + 6, BZ - 7, ZB); rect('pave', -136, -88, -143, -20);
  // asphalt way to the E-shaped building: plaza → right end → around → its inner court
  ribbon('drive', [[-148, 37], [148, 37], [160, 30], [163, 14], [163, -20], [172, -27], [212, -28], [221, -36], [223, -104], [214, -111], [152, -107]], 9);
  dashes('line', [[42, 37], [148, 37], [160, 30], [163, 14], [163, -20], [172, -27], [212, -28], [221, -36], [223, -104], [214, -111], [160, -107.5]], 0.3, 4, 5);
  ribbon('drive', [[-140, 37], [-140, -150]], 9);
  const e = EF(), eq = (a, b, c, d) => poly('pave', [e.w(a, c), e.w(b, c), e.w(b, d), e.w(a, d)]);
  eq(-7, 96, -6, 135); eq(37, 96, 41, 88);
  // left garden: formal beds with a fountain
  for (const x of [-84, -56, -32]) ribbon('path', [[x, -28], [x, -132]], 3); for (const z of [-28, -54, -80, -106, -132]) ribbon('path', [[-84, z], [-32, z]], 3);
  disc('path', -56, -80, 9); 
  // flower-shaped plaza behind the back wing
  for (const [x, z] of [[0, -98], [9.5, -105], [6, -116], [-6, -116], [-9.5, -105]]) disc('path', x, z, 6.4); disc('path', 0, -107, 8); disc('accent', 0, -107, 3.6);
  ribbon('path', [[0, -84], [0, -100]], 4); ribbon('path', [[8, -110], [34, -126]], 3);
  // right garden: round fountain, figure-eight, long path to the terrace stairs
  disc('path', 49, -33, 8.5, 4.6); ribbon('path', [[49, -26], [49, -20]], 3); ribbon('path', [[49, -41], [55, -80]], 3);
  disc('path', 56.5, -88, 8.4, 5); disc('path', 48.5, -102, 8.4, 5); ribbon('path', [[48, -110], [47, -132]], 3);
  ribbon('path', [[30, -28], [100, -28]], 3); ribbon('path', [[30, -28], [30, -150]], 3.4); ribbon('path', [[65, -92], [104, -90]], 3); ribbon('path', [[30, -60], [51, -58]], 3);
  ribbon('drive', [[-140, -150], [-98, -149], [-50, -140], [30, -140], [72, -156], [96, -186]], 7); ribbon('path', [[100, -28], [104, -160]], 3.4);
  const t = TF(); ribbon('pave', [[96, -186], t.w(STAIR_X, 70)], 7);
  // terrace
  poly('tlawn', TERRACE);
  ribbon('troad', [t.w(RAMP_X, 48), t.w(118, 47), t.w(176, 47), t.w(182, 40), t.w(182, -10)].filter(p => onTerrace(...p)), 11);
  dashes('tmark', [t.w(-60, 48), t.w(118, 47)], 0.3, 4, 5);
  const tr = (a, b, c, d, n = 'tpave') => poly(n, [t.w(a, c), t.w(b, c), t.w(b, d), t.w(a, d)]);
  tr(-6, 170, 34, 41); tr(-6, 0, -6, 34); tr(162, 169, -6, 34); tr(-6, 169, -8, 0); tr(STAIR_X - 7, STAIR_X + 7, 40, 57);
  ribbon('troad', [t.w(RAMP_X, 55.5), t.w(RAMP_X, -40), t.w(-20, -110)], 9);
}
/* everything with volume on the campus */
function campusObjects() {
  const fr = W.ground, ft = fr.as(LOD_TRIM);
  // podium and round entrance steps
  fr.box(XL - 0.6, 0, ZB - 0.6, XR + 0.6, POD, ZF, C.stone, { gap: 0.02 }); fr.box(-BW - 0.6, 0, BZ - 0.6, BW + 0.6, POD, ZB - 0.6, C.stone, { gap: 0.02 });
  for (let k = -1; k < 5; k++) {
    const rIn = k < 0 ? -1 : 24.2 + k * 1.2, rOut = k < 0 ? 24.2 : 25.4 + k * 1.2, top = k < 0 ? POD : POD - 0.4 * (k + 1);
    emitGreedy(fr, 64, 22, -32, ZF, (a, b) => { const d = Math.hypot(a - 31.5, b + 0.5 + ZF - DZ); return d > rIn && d <= rOut ? (k < 0 ? '#C6C9CB' : k % 2 ? '#C9CBCC' : '#B9BCBE') : null; }, 0, top, { solid: true });
    const r = rOut, a = Math.acos((ZF - DZ) / r), st = new THREE.Mesh(new THREE.CylinderGeometry(r, r, top, 72, 1, false, -a, 2 * a), realize(new THREE.MeshStandardMaterial({ color: k < 0 ? '#BDB9B0' : '#C6C2B9' }), K.concrete)); st.position.set(0, top / 2, DZ); st.castShadow = st.receiveShadow = true; LAYERS.ground.g.add(st);
  }
  for (const deg of [-46, -20, 20, 46]) for (let k = 0; k < 5; k++) {
    const a = deg * D2R, r = 24.8 + k * 1.2, x = r * Math.sin(a), z = DZ + r * Math.cos(a), top = POD - 0.4 * (k + 1);
    ft.cyl(x, top, z, 0.08, 2.2, C.steel); ft.add('box', C.steel, x, top + 2.3, z, 0.12, 0.12, 1.3, new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.atan2(0.4, 1.2), a, 0, 'YXZ')));
  }
  for (const [x, s] of [[XR, 1], [XL, -1]]) for (let k = 0; k < 5; k++) { const a = x + s * (k ? 0.6 + k : 0.6), b = x + s * (1.6 + k); fr.box(Math.min(a, b), 0, -3, Math.max(a, b), POD - 0.4 * k, 3, '#C9CBCC', { gap: 0.02 }); }
  fenceAndGate(58);
  // hedges, lamps, flag pole
  for (const [a, b] of [[XL, -42], [42, XR]]) for (let x = a; x < b - 5; x += 6) fr.box(x, 0, 25, x + 6, 1.3, 27, C.dkGreen, { studs: true });
  for (const z of [44, 52]) for (const x of [-10, 10]) lamp(x, z); for (let x = -130; x <= 140; x += 30) if (Math.abs(x) > 20) lamp(x, 43);
  fr.cyl(-22, 0, 48, 1.1, 0.9, C.stone); fr.cyl(-22, 0.9, 48, 0.2, 24, C.steel); fr.sph(-22, 25.2, 48, 0.6, 0.6, 0.6, C.gold);
  for (const x of [-30, 30]) flowerBox(x, 34); for (const x of [-14, 14]) flowerBox(x, 41);
  // parked cars, mostly white
  const CARS = [C.white, C.white, C.white, '#D7DADD', C.white, C.lbg, C.black, C.white, C.red, C.mdBlue, C.white, '#D7DADD'];
  for (const s of [-1, 1]) for (let k = 0; k < 28; k++) for (const z of [63.8, 75.2]) { const x = s * (11.5 + k * 5); if (rnd() < 0.3 || Math.abs(x + 22) < 6) continue; if (x > 19 && x < 43) { pick(CARS); rnd(); continue; } /* room for the aircraft */ car(x, z, z < 68 ? 0 : Math.PI, pick(CARS)); }
  // gardens
  fountain(-56, -80); fountain(49, -33); pavilion(56.5, -88); pavilion(14, -137); pavilion(82, -137); pavilion(-70, -120);
  fr.box(46.5, 0, -104, 50.5, 1.2, -100, C.dkGreen, { studs: true }); fr.cyl(48.5, 1.2, -102, 0.5, 0.4, C.red, { studs: true });
  fr.cyl(0, 0, -107, 1.6, 1, C.white); fr.cyl(0, 1, -107, 1.1, 0.5, C.red, { studs: true });
  for (const [x0, x1] of [[-82, -58], [-54, -34]]) for (const [z0, z1] of [[-52, -30], [-78, -56], [-104, -82], [-130, -108]]) {
    for (const z of [z0 + 1.5, z1 - 3]) fr.box(x0 + 1.5, 0, z, x1 - 1.5, 0.9, z + 1.4, C.dkGreen, { studs: true });
    for (let z = z0 + 5; z < z1 - 4; z += 3) for (let x = x0 + 4; x < x1 - 3; x += 4) fr.cyl(x, 0, z, 0.42, 0.45, pick([C.red, C.yellow, '#E66BA0', C.white]), { studs: true });
  }
  for (const [x, z] of [[33, -45], [33, -74], [63, -72], [42, -118], [96, -44], [96, -70], [20, -150], [74, -146]]) fr.box(x, 0, z, x + 3, 0.95, z + 1, C.rBrown, { gap: 0.02 });
  for (const [x, z] of [[36, -52], [76, -46], [88, -60], [74, -76], [90, -106], [70, -118], [38, -138], [92, -130], [20, -96], [-22, -98], [-22, -128], [22, -124]]) roundTree(x, z);
  for (const z of [-34, -60, -86, -112]) { poplar(-89, z); poplar(-28, z); }
  for (const z of [-160, -128, -96, -64]) roundTree(104, z);
  for (const [x, z] of [[-160, -20], [-152, -100], [-170, -140], [-120, -190], [-90, -172], [250, -240], [300, -250]]) roundTree(x, z, groundAt(x, z));
  for (let x = XL + 8; x < XR; x += 17) if (Math.abs(x) > 26) LAMPS.push({ x, z: 21, r: 13 }); for (const a of [-50, -25, 0, 25, 50]) LAMPS.push({ x: Math.sin(a * D2R) * 25, z: DZ + Math.cos(a * D2R) * 25, r: 15 });   // facade lights
  eBuilding(); terrace(); leftoverFences(); buildCars();
}
function lamp(x, z, y = 0) { const fr = W.ground.as(LOD_TRIM); fr.cyl(x, y, z, 0.6, 0.6, C.dbg); fr.cyl(x, y + 0.6, z, 0.2, 7.4, C.dbg); fr.sph(x, y + 8.3, z, 0.95, 0.95, 0.95, 'LAMP'); LAMPS.push({ x, z, r: 17 }); }
function flowerBox(x, z) { const fr = W.ground; fr.box(x - 2.5, 0, z - 1, x + 2.5, 1.2, z + 1, C.dkGreen, { studs: true }); for (let k = 0; k < 4; k++) fr.cyl(x - 1.8 + k * 1.2, 1.2, z + (k % 2 ? 0.4 : -0.4), 0.42, 0.4, pick([C.red, C.yellow, '#E66BA0', C.white]), { studs: true }); }
/* one run of the iron fence */
function fenceRun(x0, z0, x1, z1, y = 0) {
  const L = Math.hypot(x1 - x0, z1 - z0); if (L < 2) return;
  const f = new F('ground', x0, y, z0, Math.atan2(-(z1 - z0), x1 - x0), LOD_TRIM), n = Math.max(1, Math.round(L / 5)), s = L / n;
  addCol((x0 + x1) / 2, y, (z0 + z1) / 2, L / 2, y + 3.4, 0.15, f.c, f.s);
  for (let i = 0; i <= n; i++) { f.box(i * s - 0.22, 0, -0.22, i * s + 0.22, 3.8, 0.22, C.black, { gap: 0, ghost: true }); f.box(i * s - 0.3, 3.8, -0.3, i * s + 0.3, 4.05, 0.3, C.gold, { gap: 0, ghost: true }); }
  for (const yy of [0.35, 2.9]) f.box(0, yy, -0.1, L, yy + 0.22, 0.1, C.black, { gap: 0, ghost: true });
  const b = f.as(LOD_FINE); for (let x = 0.6; x < L; x += 0.62) b.box(x - 0.05, 0.3, -0.05, x + 0.05, 3.3, 0.05, C.black, { gap: 0, ghost: true });
}
function fenceAndGate(fz) {
  const fr = W.ground, ft = fr.as(LOD_TRIM);
  fenceRun(-320, fz, -10, fz); fenceRun(10, fz, 219, fz);
  for (const px of [-10, 8]) { for (let r = 0; r < 6; r++) fr.box(px, r * 1.2, fz - 1, px + 2, r * 1.2 + 1.2, fz + 1, r % 2 ? '#B9924A' : '#26282B'); fr.box(px - 0.2, 7.2, fz - 1.2, px + 2.2, 7.6, fz + 1.2, '#E9DDC3', G0); }
  { const s = new THREE.Shape(); for (let k = 0; k <= 32; k++) { const a = Math.PI * k / 32; k ? s.lineTo(Math.cos(a) * 10, 7.6 + Math.sin(a) * 3.4) : s.moveTo(10, 7.6); } for (let k = 32; k >= 0; k--) { const a = Math.PI * k / 32; s.lineTo(Math.cos(a) * 8.6, 7.6 + Math.sin(a) * 2.2); }
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08, bevelSegments: 2 }), realize(new THREE.MeshStandardMaterial({ color: '#E9E3D4' }), K.stucco)); m.position.set(0, 0, fz - 0.6); m.castShadow = m.receiveShadow = true; LAYERS.ground.g.add(m); }
  // the leaves turn: gates.js
}
function leftoverFences() {                       // campus border from the map, with openings on the side streets
  const P = CAMPUS, y = p => (groundAt(p[0] * 0.995, p[1] * 0.99 - 0.5) ? TER_Y : 0);
  for (let i = 0; i < P.length; i++) {
    let [x0, z0] = P[i], [x1, z1] = P[(i + 1) % P.length]; if (z0 > 70 && z1 > 70) continue;
    if (z0 > 58) { const t = (58 - z0) / (z1 - z0); x0 += (x1 - x0) * t; z0 = 58; } if (z1 > 58) { const t = (58 - z1) / (z0 - z1); x1 += (x0 - x1) * t; z1 = 58; }
    const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 40)), mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, cx = -60, cz = -180, k = 0.985;
    for (let j = 0; j < n; j++) { const a = j / n, b = (j + 1) / n, ax = x0 + (x1 - x0) * a, az = z0 + (z1 - z0) * a, bx = x0 + (x1 - x0) * b, bz = z0 + (z1 - z0) * b, ix = (ax + bx) / 2 * k + cx * (1 - k), iz = (az + bz) / 2 * k + cz * (1 - k); if (n > 3 && j === (n >> 1)) continue; fenceRun(ax, az, bx, bz, groundAt(ix, iz)); }
  }
}

/* E-shaped building (Turizm fakulteti, 2-kampus): outline from the map, facade from the photo */
function eBuilding() {
  const fr = EF(), WALL = '#F6EBD3', TRIM = '#9A5B32', GL = '#3E5568', NF = 6, R = NF * 4, y0 = 1.2, top = y0 + R * 1.2, DP = 129, LX = 90, SP = 36;
  const rects = [[0, LX, 89, DP], [0, LX, 0, 40], [0, SP, 40, 89]];
  for (const [a, b, c, d] of rects) fr.box(a - 0.3, 0, c - 0.3, b + 0.3, y0, d + 0.3, C.stone, { gap: 0.02 });
  const bays = [[20, 26], [61, 67], [102, 108]];
  const list = (a0, a1, skip = []) => { const o = []; for (let a = a0 + 2; a + 2 <= a1 - 1; a += 5) if (!skip.some(([s, e]) => a + 2 > s - 1 && a < e + 1)) o.push(a); return o; };
  const face = (axis, fixed, a0, a1, skip) => {
    const L = list(a0, a1, skip), op = []; for (let f = 0; f < NF; f++) for (const a of L) op.push([a, a + 2, f * 4 + 1, f * 4 + 3]);
    wall(fr, axis, fixed, a0, a1, y0, R, WALL, op); for (let f = 0; f < NF; f++) for (const a of L) windowAt(fr, axis, fixed, a, a + 2, y0 + (f * 4 + 1) * 1.2, 2.4, { frame: TRIM, glass: GL });
  };
  face('z', 0, 0, DP, bays); face('x', DP - 1, 1, LX); face('z', LX - 1, 90, DP - 1); face('x', 89, SP, LX - 1); face('z', SP - 1, 40, 89); face('x', 39, SP, LX - 1); face('z', LX - 1, 1, 39); face('x', 0, 1, LX);
  bays.forEach(([b0, b1], k) => {
    const op = [[b0 + 1, b1 - 1, 4, R]]; if (k === 1) op.push([b0 + 1, b1 - 1, 0, 3]);
    wall(fr, 'z', -1, b0, b1, y0, R + 1, C.white, op); fr.box(-0.6, y0 + 4.8, b0 + 1, -0.4, y0 + R * 1.2, b1 - 1, '#23395B', G0);
    const t = fr.as(LOD_TRIM); for (let f = 1; f < NF; f++) t.box(-0.7, y0 + f * 4.8 - 0.1, b0 + 1, -0.5, y0 + f * 4.8 + 0.1, b1 - 1, '#1A2A44', G0); for (const z of [b0 + 2.3, b1 - 2.3]) t.box(-0.7, y0 + 4.8, z - 0.06, -0.5, y0 + R * 1.2, z + 0.06, '#1A2A44', G0);
    fr.box(-1.4, top, b0 - 0.3, 0, top + 2, b1 + 0.3, C.white, { gap: 0.02 });
  });
  fr.box(-0.6, y0, 62, -0.4, y0 + 3.4, 66, '#2F4560', G0);
  fr.box(-6, 0, 60, -1, 0.6, 68, '#C9CBCC', { gap: 0.02 }); fr.box(-5, 0.6, 60, -1, 1.2, 68, '#D3D5D6', { gap: 0.02 });
  for (const z of [59.4, 68.6]) { fr.cyl(-5.6, 0, z, 0.5, 5.4, C.white); fr.box(-6.2, 5.2, z - 0.6, -5, 5.5, z + 0.6, C.white, G0); }
  fr.box(-6.8, 5.5, 58, -1, 6.4, 70, C.white, { gap: 0.02 });
  for (const [a, b, c, d] of rects) { fr.box(a - 0.7, top, c - 0.7, b + 0.7, top + 1.3, d + 0.7, C.white, { gap: 0.02 }); hipRoof(fr, a, b, c, d, top + 1.3, 12, '#7B3A33'); }
  for (const [x, z] of [[0, 0], [0, DP], [LX, DP], [LX, 89], [LX, 40], [LX, 0]]) fr.box(x - 0.18, y0, z - 0.18, x + 0.18, top, z + 0.18, '#C47A43', G0);
}
/* terrace with the retaining wall, stairs, ramp and the long building (Tabiiy fanlar fakulteti) */
function terrace() {
  const fr = TF(), up = fr.sub(0, TER_Y, 0), P = TERRACE;
  // terrace side walls along the campus border and the retaining wall towards the garden
  P.forEach((p, i) => { const q = P[(i + 1) % P.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1) return;
    const f = new F('ground', p[0], 0, p[1], Math.atan2(-(q[1] - p[1]), q[0] - p[0])), edge = Math.abs(tLocal(...p)[1] - TER_EDGE) < 0.1 && Math.abs(tLocal(...q)[1] - TER_EDGE) < 0.1;
    for (let r = 0; r < 4; r++) for (let x = (r % 2) * -4; x < L; x += 8) { const a = Math.max(0, x), b = Math.min(L, x + 8); if (b - a > 0.2) f.box(a, r * 1.2, -0.6, b, r * 1.2 + 1.2, 0.6, '#8A8D8F', { gap: 0.03, ghost: true }); }
    if (!edge) return;
  });
  // stairs: 12 steps down to the garden
  for (let k = 0; k < 12; k++) { const z = TER_EDGE - 0.3 + (11 - k) * 0.8; fr.box(STAIR_X - 5, 0, z, STAIR_X + 5, (k + 1) * 0.4, z + 0.8, k % 2 ? '#CFD1D2' : '#C2C5C7', { gap: 0.01 }); for (const x of [STAIR_X - 6, STAIR_X + 5]) fr.box(x, 0, z, x + 1, (k + 1) * 0.4 + 1.2, z + 0.8, '#8A8D8F', { gap: 0.02 }); }
  // road ramp from the lower yard
  for (let k = 0; k < 24; k++) { const z = TER_EDGE + (23 - k) * 1.2; fr.box(RAMP_X - 5, 0, z, RAMP_X + 5, (k + 1) * 0.2, z + 1.2, C.asphalt, G0); }
  for (let x = -50; x < 170; x += 6) if (Math.abs(x + 3 - STAIR_X) > 9 && onTerrace(...fr.w(x + 3, 54))) up.box(x, 0, 53.4, x + 6, 1.2, 55, C.dkGreen, { studs: true });
  for (let x = -40; x < 170; x += 12) if (Math.abs(x - STAIR_X) > 9) { const [a, b] = fr.w(x, 52.2); poplar(a, b, TER_Y); }
  for (let x = -20; x < 160; x += 26) { const [a, b] = fr.w(x, 41.5); lamp(a, b, TER_Y); }
  longBuilding(up);
}
function longBuilding(fr) {
  const WALL = C.tan, NF = 4, R = NF * 4, y0 = 1.2, top = y0 + R * 1.2, X1 = 162, Z1 = 34, bay = [98, 108], S2 = { ...SUR, glass: '#4A6A86' };
  fr.box(-0.3, 0, -0.3, X1 + 0.3, y0, Z1 + 0.3, C.stone, { gap: 0.02 });
  const list = (a0, a1, skip) => { const o = []; for (let a = a0 + 3; a + 5 <= a1 - 1; a += 9) if (!skip || a + 5 < skip[0] - 1 || a > skip[1] + 1) o.push(a, a + 3); return o; };
  const face = (axis, fixed, a0, a1, skip) => { const L = list(a0, a1, skip), op = []; for (let f = 0; f < NF; f++) for (const a of L) op.push([a, a + 2, f * 4 + 1, f * 4 + 4]); wall(fr, axis, fixed, a0, a1, y0, R, WALL, op); for (let f = 0; f < NF; f++) for (const a of L) windowAt(fr, axis, fixed, a, a + 2, y0 + (f * 4 + 1) * 1.2, 3.6, S2); };
  face('z', 0, 0, Z1); face('z', X1 - 1, 0, Z1); face('x', Z1 - 1, 1, X1 - 1, bay); face('x', 0, 1, X1 - 1);
  for (let f = 1; f < NF; f++) { const y = y0 + f * 4.8; fr.box(-0.3, y - 0.15, Z1, X1 + 0.3, y + 0.15, Z1 + 0.3, C.white, G0); fr.box(-0.3, y - 0.15, -0.3, X1 + 0.3, y + 0.15, 0, C.white, G0); }
  const bz = Z1 + 4, op = [[102, 104, 0, 3]]; for (let f = 1; f < NF; f++) op.push([101, 105, f * 4 + 1, f * 4 + 4]);
  wall(fr, 'x', bz - 1, bay[0], bay[1], y0, R + 1, '#F3EAD6', op); wall(fr, 'z', bay[0], Z1, bz - 1, y0, R + 1, '#F3EAD6'); wall(fr, 'z', bay[1] - 1, Z1, bz - 1, y0, R + 1, '#F3EAD6');
  for (let f = 1; f < NF; f++) windowAt(fr, 'x', bz - 1, 101, 105, y0 + (f * 4 + 1) * 1.2, 3.6, S2);
  fr.box(102, y0, bz - 0.55, 104, y0 + 3.5, bz - 0.45, '#2F4560', G0); fr.box(100, y0 + 4.2, bz - 0.2, 106, y0 + 4.7, bz + 2.4, C.white, { gap: 0.02 }); fr.box(100.5, 0, bz, 105.5, 0.6, bz + 2.4, '#C9CBCC', { gap: 0.02 }); fr.box(100.5, 0.6, bz, 105.5, y0, bz + 1.4, '#C9CBCC', { gap: 0.02 });
  fr.box(bay[0] - 0.4, top + 1.2, Z1 - 0.4, bay[1] + 0.4, top + 1.8, bz + 0.4, C.white, { gap: 0.02 });
  fr.box(-0.6, top, -0.6, X1 + 0.6, top + 0.8, Z1 + 0.6, C.white, { gap: 0.02 }); hipRoof(fr, -1, X1 + 1, -1, Z1 + 1, top + 0.8, 20, '#7B3A33', { panels: true, skip: [-200, 70] });
}

/* ============================== small things ============================== */
function fountain(x, z) {
  const fr = W.ground; fr.cyl(x, 0, z, 4, 1.2, C.white); fr.cyl(x, 1.1, z, 3.5, 0.15, 'T#4FA3D9'); fr.cyl(x, 0, z, 0.55, 3.4, C.white); fr.cyl(x, 3.4, z, 1.3, 0.35, C.white); fr.sph(x, 4.1, z, 0.9, 1.1, 0.9, 'T#8CCBF0');
}
function pavilion(x, z) {
  const fr = W.ground; fr.box(x - 3.5, 0, z - 3.5, x + 3.5, 0.4, z + 3.5, C.lbg, { gap: 0.02 });
  for (const a of [-3, 3]) for (const b of [-3, 3]) fr.cyl(x + a, 0.4, z + b, 0.28, 4.4, C.rBrown);
  hipRoof(fr, x - 4.4, x + 4.4, z - 4.41, z + 4.4, 4.8, 28, '#8F3B34');
  fr.box(x - 2.4, 0.4, z - 0.5, x + 2.4, 1.3, z + 0.5, C.rBrown, { gap: 0.02 });
}
function car(x, z, rot, col, y = 0) { const f = W.ground.sub(x, y, z, rot); addCol(x, y, z, 1.8, y + 3.1, 4.3, f.c, f.s); CARS_AT.push({ x, y, z, r: rot + (rnd() - 0.5) * 0.05, c: col }); }
function poplar(x, z, y = 0) { plantTree(4, x, z, y, 0.72 + rnd() * 0.2); }
function roundTree(x, z, y = 0) { plantTree(rnd() < 0.5 ? 0 : 2, x, z, y, 0.95 + rnd() * 0.3); }
function makeFlag() {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 256; const x = cv.getContext('2d');
  x.fillStyle = '#0099b5'; x.fillRect(0, 0, 512, 85); x.fillStyle = '#ce1126'; x.fillRect(0, 85, 512, 6); x.fillRect(0, 165, 512, 6); x.fillStyle = '#fff'; x.fillRect(0, 91, 512, 74); x.fillStyle = '#1eb53a'; x.fillRect(0, 171, 512, 85);
  x.fillStyle = '#fff'; x.beginPath(); x.arc(52, 42, 28, 0, 7); x.fill(); x.fillStyle = '#0099b5'; x.beginPath(); x.arc(64, 42, 26, 0, 7); x.fill(); x.fillStyle = '#fff';
  const star = (cx, cy) => { x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 3 : 7, a = -Math.PI / 2 + i * Math.PI / 5; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } x.fill(); };
  [3, 4, 5].forEach((n, row) => { for (let i = 0; i < n; i++) star(172 - i * 22, 18 + row * 22); });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const geo = new THREE.PlaneGeometry(10, 5, 16, 6); geo.translate(5, 0, 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.7 })); m.position.set(-21.8, 22, 48); m.rotation.y = -0.3; LAYERS.ground.g.add(m);
  const p = geo.attributes.position, orig = p.array.slice();
  return t => { for (let i = 0; i < p.count; i++) { const xx = orig[i * 3]; p.array[i * 3 + 2] = Math.sin(xx * 0.9 - t * 3) * 0.1 * xx; } p.needsUpdate = true; };
}
