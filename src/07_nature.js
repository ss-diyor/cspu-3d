/* ============================== which colour is which material ============================== */
setCls('stucco', C.tan, C.darkTan, '#F6EBD3', '#F0E4C9', '#F3EAD6', '#EFE6D2', '#F1E3BE', '#E9D6A8', '#EFE5CF', '#DCCFB2', '#E9DDC3', '#D9DADA', '#EFE8DA', '#D9C79C');
setCls('stone', C.stone, '#8A8D8F', '#D8D5CC'); setCls('concrete', '#C9CBCC', '#B9BCBE', '#C6C9CB', '#D3D5D6', '#CFD1D2', '#C2C5C7', C.lbg, '#D9CFBC', '#CFC4AE', '#D3C8B3', '#C9CBCC', '#C9B48A');
setCls('leaf', C.green, C.dkGreen, C.brGreen, '#3F7F3A', '#3C7A38', '#4C8D42', '#2F6B35', '#39793F'); setCls('wood', C.rBrown, C.brown, '#5A4636', '#7A3B1E', '#5A2B18', '#D9B98A', '#CFA977', '#E7DCC8', '#C9A57A', '#5B4032', '#9C6B45');
setCls('tile', '#EDEBE4', '#C9BFAE', '#CDBE9F', '#E9E3D6', C.nougat, '#5E6268'); setCls('glass', '#3E5568', '#4E6A82', '#4A6A86', '#2F4560', '#23395B', '#3B5670', '#26384C', '#5C7487', '#31475A', '#3F5568');
setCls('brick', '#8E4B3C', '#A6604E', '#985444'); setCls('metal', C.dbg, '#3B2422', '#5B6066', '#7B8187', '#2F3237', '#8D949A', '#8E9499', '#C9CED3', '#1A2A44'); setCls('roof', '#6E2A30', '#7C2F36', '#8E3A36', '#A94843');
setCls('fabric', C.orange, C.dkRed, '#4D5258', C.mdBlue, C.beige, '#C8AE82', '#7A3B1E'); setCls('wood', '#7A3B1E'); setCls('glass', '#1E2C47');
/* ============================== foliage ============================== */
/* atlas: broad leaves | needles / bark | small leaves */
const LEAFTEX = (() => {
  const S = 1024, H = S / 2, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); let sd = 99; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const leaf = (X, Y, a, l, w, col) => { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .45, -w, l, 0); x.quadraticCurveTo(l * .45, w, 0, 0); x.fill(); x.strokeStyle = 'rgba(225,240,170,.22)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(0, 0); x.lineTo(l * .9, 0); x.stroke(); x.restore(); };
  const green = (h, s, l) => `hsl(${h + r() * 16 - 8} ${s + r() * 12 - 6}% ${l + r() * 16 - 8}%)`;
  const cluster = (ox, oy, n, len, wid, h, s, l, rad) => { x.save(); x.beginPath(); x.rect(ox + 3, oy + 3, H - 6, H - 6); x.clip(); for (let k = 0; k < 9; k++) { const a = r() * 6.28; x.strokeStyle = '#4a3a28'; x.lineWidth = 3; x.beginPath(); x.moveTo(ox + H / 2, oy + H / 2); x.lineTo(ox + H / 2 + Math.cos(a) * rad * .8, oy + H / 2 + Math.sin(a) * rad * .8); x.stroke(); }
    for (let k = 0; k < n; k++) { const q = Math.sqrt(r()) * rad * (0.75 + 0.25 * r()), a = r() * 6.28; leaf(ox + H / 2 + Math.cos(a) * q, oy + H / 2 + Math.sin(a) * q, a + (r() - .5) * 2.2, len * (.7 + r() * .6), wid * (.7 + r() * .6), green(h, s, l * (.55 + .6 * k / n))); } x.restore(); };
  cluster(0, 0, 250, 52, 13, 88, 40, 34, H * .4);
  x.save(); x.beginPath(); x.rect(H + 3, 3, H - 6, H - 6); x.clip();                                   // a drooping spruce branch
  x.strokeStyle = '#4b3a2a'; x.lineCap = 'round'; const twig = (X, Y, a, l, d) => { const X2 = X + Math.cos(a) * l, Y2 = Y + Math.sin(a) * l; x.strokeStyle = '#4b3a2a'; x.lineWidth = d ? 4 : 7; x.beginPath(); x.moveTo(X, Y); x.lineTo(X2, Y2); x.stroke(); for (let k = 0; k < l / 2.1; k++) { const t = k / (l / 2.1), b = a + (r() < .5 ? 1 : -1) * (.5 + r() * .5); x.strokeStyle = green(118, 26, 22 + 10 * r()); x.lineWidth = 2.4; x.beginPath(); x.moveTo(X + (X2 - X) * t, Y + (Y2 - Y) * t); x.lineTo(X + (X2 - X) * t + Math.cos(b) * 24, Y + (Y2 - Y) * t + Math.sin(b) * 24); x.stroke(); } };
  const cx = H + H / 2; for (let k = 0; k < 10; k++) { const t = k / 10, L = 215 * (1 - t * .75); twig(cx, 20 + t * 420, Math.PI / 2 - 1.05, L, 1); twig(cx, 20 + t * 420, Math.PI / 2 + 1.05, L, 1); } twig(cx, 12, Math.PI / 2, 470, 0); x.restore();
  const g = x.createLinearGradient(0, 0, H, 0); g.addColorStop(0, '#5a4a3a'); g.addColorStop(.5, '#75624f'); g.addColorStop(1, '#5a4a3a'); x.fillStyle = g; x.fillRect(0, H, H, H); for (let k = 0; k < 900; k++) { x.fillStyle = r() < .5 ? 'rgba(30,22,15,.35)' : 'rgba(175,155,130,.22)'; x.fillRect(r() * H, H + r() * H, 2 + r() * 7, 14 + r() * 50); }
  cluster(H, H, 700, 20, 6.5, 100, 34, 28, H * .44);
  const im = x.getImageData(0, 0, S, S).data, d = new Uint8Array(S * S * 4), base = [[62, 84, 34], [44, 62, 40], [90, 74, 58], [66, 90, 44]];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const a = (j * S + i) * 4, b = ((S - 1 - j) * S + i) * 4, q = base[(i >= H ? 1 : 0) + (j >= H ? 2 : 0)], w = im[a + 3] / 255; for (let k = 0; k < 3; k++) d[b + k] = w > .5 ? im[a + k] : q[k]; d[b + 3] = im[a + 3]; }
  const t = new THREE.DataTexture(d, S, S); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; return t;
})();
/* leaves sway, keep the crown's own shading on both sides and let some sun through */
const CAMU = { value: new THREE.Vector3() };
/* sunlight that comes through a leaf or a blade of grass. directLight still holds the sun with its shadow in it; a little of it gets through the crown as well. col: how the leaf looks, thin: how much it lets through */
const THROUGH = (col, thin, side) => `
  #if NUM_DIR_LIGHTS > 0
  { vec3 sd = directionalLights[0].direction, sl = mix(directionalLights[0].color, directLight.color, .72); float look = max(0., dot(normalize(vViewPosition), -sd)), back = ${side}; vec3 tc = ${col}; tc = vec3(tc.r * 1.25 + tc.g * .22, tc.g * 1.45, tc.b * .45); sl *= 2.9 / (1.2 + .4 * max(sl.r, sl.g)); reflectedLight.directSpecular *= .22;
    reflectedLight.directDiffuse += tc * sl * (back * .20 + pow(look, 3.) * .30 + pow(look, 14.) * .42) * (${thin}); }
  #endif`;
const leafMat = (sway = 1, lo = 0, hi = 1e6) => realize(new THREE.MeshStandardMaterial({ map: LEAFTEX, alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: false }), 0, {
  key: 'leaf' + sway + '_' + lo, uniforms: { uCam: CAMU }, vert: (hi < 1e6 ? `{ vec3 c = (modelMatrix * instanceMatrix * vec4(0., 0., 0., 1.)).xyz; float d = distance(c, uCam); if (d < ${lo.toFixed(1)} || d >= ${hi.toFixed(1)}) transformed = vec3(0., -60., 0.); }` : '') + (sway ? `{ vec4 w0 = modelMatrix * ${'instanceMatrix'} * vec4(transformed, 1.); float k = smoothstep(2., 12., position.y) * float(uv.y > .5 || uv.x > .5); transformed.xz += k * .11 * ${sway.toFixed(1)} * vec2(sin(uT * 1.7 + w0.x * .35 + position.y), cos(uT * 1.3 + w0.z * .31 + position.x)); }` : ''), vhead: 'uniform float uT; uniform vec3 uCam;\n',
  frag: `{ vec2 e = fwidth(vMapUv) * 1024.; diffuseColor.a *= 1. + .42 * max(0., log2(max(e.x, e.y))); vec4 b = texture2D(uN, vWP.xz * .023); diffuseColor.rgb *= .82 + .36 * b.g; diffuseColor.r *= .92 + .22 * b.b; sR = .62; sM = 0.; if (uWS.x > .004) { float k = uWS.x * (1. - smoothstep(.8, 1., length(vWP.xz + uO.xz - uWX.xy) / uWX.z)), g = texture2D(uN, vWP.xz * .23 + vWP.y * .17).g; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.80, .85, .92), clamp(k * 1.5 * (.22 + .78 * smoothstep(-.15, .65, normalize(vWN).y)) - g * .85, 0., 1.) * .88); } diffuseColor.rgb *= 1. - .25 * uWS.y; }`,
  nrm: `\n normal = normalize(vNormal);`,
  lit: THROUGH('diffuseColor.rgb', 'step(diffuseColor.r * 1.02, diffuseColor.g)', 'max(0., -dot(normal, sd))')
});
const TILES = { broad: [0.01, 0.51, 0.49, 0.99], needle: [0.51, 0.51, 0.99, 0.99], bark: [0.02, 0.02, 0.48, 0.48], small: [0.51, 0.01, 0.99, 0.49] };
class Plant {
  constructor(sd) { this.p = []; this.n = []; this.u = []; this.s = sd; }
  r() { return (this.s = (this.s * 16807) % 2147483647) / 2147483647; }
  /* a leaf card at c, facing d, normals pointing away from the crown centre */
  card(c, d, size, tile, crown, roll = this.r() * 6.28, sy = size) {
    const N = new THREE.Vector3(...d).normalize(), A = new THREE.Vector3(Math.cos(roll), Math.sin(roll), 0.3).cross(N).normalize(), B = N.clone().cross(A), [u0, v0, u1, v1] = TILES[tile], h = size / 2, k = sy / 2;
    const V = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]], o = new THREE.Vector3();
    for (const [a, b] of V) { o.set(...c).addScaledVector(A, a * h).addScaledVector(B, b * k); this.p.push(o.x, o.y, o.z); this.u.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1); o.sub(crown).normalize(); o.y += 0.25; o.normalize(); this.n.push(o.x, o.y, o.z); }
  }
  /* branch with a fixed direction of the card: from a outwards along dir, `up` tilts it */
  frond(a, dir, len, w, tile) { const D = new THREE.Vector3(...dir).normalize(), S = new THREE.Vector3(-D.z, 0, D.x).normalize(), [u0, v0, u1, v1] = TILES[tile], P = (s, t) => [a[0] + D.x * len * t + S.x * w * s, a[1] + D.y * len * t - Math.abs(s) * w * 0.25, a[2] + D.z * len * t + S.z * w * s]; for (const [s, t] of [[-.5, 0], [.5, 0], [.5, 1], [-.5, 0], [.5, 1], [-.5, 1]]) { this.p.push(...P(s, t)); this.u.push(s < 0 ? u0 : u1, t ? v0 : v1); const n = new THREE.Vector3(D.x * 0.8, 0.55, D.z * 0.8).normalize(); this.n.push(n.x, n.y, n.z); } }
  limb(a, b, r0, r1, k = 6) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), D = B.clone().sub(A).normalize(), X = new THREE.Vector3(1, 0.1, 0.2).cross(D).normalize(), Y = D.clone().cross(X), [u0, v0, u1, v1] = TILES.bark;
    const at = (P, r, i) => { const t = i / k * 6.2832, n = X.clone().multiplyScalar(Math.cos(t)).addScaledVector(Y, Math.sin(t)); return [P.clone().addScaledVector(n, r), n]; };
    for (let i = 0; i < k; i++) { const p = [at(A, r0, i), at(A, r0, i + 1), at(B, r1, i + 1), at(B, r1, i)], q = [[i / k, 0], [(i + 1) / k, 0], [(i + 1) / k, 1], [i / k, 1]]; for (const j of [0, 2, 1, 0, 3, 2]) { this.p.push(...p[j][0]); this.n.push(...p[j][1]); this.u.push(u0 + (u1 - u0) * q[j][0], v0 + (v1 - v0) * q[j][1]); } }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); return g; }
}
/* species 0 plane tree, 1 spruce, 2 elm, 3 thuja, 4 poplar; q: 0 close, 1 middle, 2 far */
function treeGeo(sp, q) {
  const T = new Plant(1000 + sp * 77 + 5), r = () => T.r();
  if (sp === 5) { const n = [46, 15, 4][q], s = [1.5, 2.6, 4.6][q], c = new THREE.Vector3(0, .3, 0); for (let k = 0; k < n; k++) { const a = k * 2.4, t = (k + .5) / n, w = 1.7 * Math.sqrt(t), y = .7 + 1.7 * Math.sqrt(1 - t * .85) * (.7 + r() * .4); T.card([Math.cos(a) * w, y, Math.sin(a) * w], [Math.cos(a) * w + (r() - .5), .8 + r(), Math.sin(a) * w + (r() - .5)], s * (.75 + r() * .5), k % 3 ? 'small' : 'broad', c); } return T.geo(); }
  if (sp === 1) {
    const H = 15; T.limb([0, 0, 0], [0, H * .95, 0], .42, .05, [8, 5, 3][q]); const tiers = [17, 9, 4][q], per = [8, 5, 3][q];
    for (let k = 0; k < tiers; k++) { const t = k / tiers, y = 1.6 + t * (H - 2), L = 4.1 * Math.pow(1 - t, .85) + .55; for (let i = 0; i < per; i++) { const a = i / per * 6.28 + k * 1.7 + r() * .3; T.frond([0, y + r() * .7, 0], [Math.cos(a), -.32 - .2 * (1 - t) + t * .5 + (r() - .5) * .3, Math.sin(a)], L * (.75 + r() * .45), L * [1, 1.35, 2.6][q] * .9 + .2, 'needle'); } }
    return T.geo();
  }
  if (sp === 3 || sp === 4) {
    const th = sp === 3, H = th ? 10 : 19, R = th ? 1.9 : 2, y0 = th ? .8 : 2.4; T.limb([0, 0, 0], [0, H * .6, 0], th ? .3 : .42, .1, [8, 5, 3][q]); const n = [th ? 170 : 210, 42, 9][q], s = [th ? 1.5 : 1.9, 2.8, 5][q];
    for (let k = 0; k < n; k++) { const t = (k + .5) / n, a = k * 2.4, y = y0 + t * (H - y0), w = R * Math.pow(Math.sin(Math.PI * Math.min(1, .16 + t * .84)), .7) * (.8 + r() * .25), c = new THREE.Vector3(0, y - 1.2, 0); T.card([Math.cos(a) * w * .8, y, Math.sin(a) * w * .8], [Math.cos(a) + (r() - .5) * .8, .25 + r() * .3, Math.sin(a) + (r() - .5) * .8], s * (.8 + r() * .4), 'small', c); }
    return T.geo();
  }
  const big = sp === 0, H = big ? 14 : 12.5, R = big ? 5 : 4.1, cy = big ? 9 : 8.2, ry = big ? 4.9 : 4.4, C0 = new THREE.Vector3(0, cy - 1, 0);
  T.limb([0, 0, 0], [.15, 4.2, .1], .55, .4, [10, 6, 3][q]); const lobes = [];
  const nb = [8, 5, 0][q]; for (let k = 0; k < 8; k++) { const a = k * 2.4 + sp, e = [Math.cos(a) * R * (.35 + r() * .3), cy + (r() - .35) * ry * .9, Math.sin(a) * R * (.35 + r() * .3)]; lobes.push(e); if (k < nb) { const m = [e[0] * .45, 4.2 + (e[1] - 4.2) * .55, e[2] * .45]; T.limb([.15, 3.6, .1], m, .3, .18, q ? 4 : 6); T.limb(m, e, .18, .05, q ? 3 : 5); if (!q) for (let j = 0; j < 2; j++) T.limb(m, [e[0] + (r() - .5) * 3, e[1] + (r() - .3) * 2, e[2] + (r() - .5) * 3], .1, .03, 4); } } lobes.push([0, cy + ry * .5, 0]);
  const n = [260, 54, 10][q], s = [2.1, 3.7, 6.6][q];
  for (let k = 0; k < n; k++) { const L = lobes[k % lobes.length], u = r() * 2 - 1, a = r() * 6.28, w = Math.sqrt(1 - u * u), rr = R * .5 * Math.pow(r(), .4), c = [L[0] + Math.cos(a) * w * rr, L[1] + u * rr * .85, L[2] + Math.sin(a) * w * rr]; T.card(c, [c[0] + (r() - .5) * 4, (c[1] - cy) + 1.5 + (r() - .5) * 4, c[2] + (r() - .5) * 4], s * (.75 + r() * .5), big ? 'broad' : k % 3 ? 'broad' : 'small', C0); }
  return T.geo();
}
/* trees planted on the campus and around the tourism faculty join the city's trees */
const EXTRA = [];
const plantTree = (sp, x, z, y = 0, s = 1) => { EXTRA.push({ sp, x, z, y, s }); addCol(x, y, z, 0.4, y + 5, 0.4); };
/* leaves on the surface of clipped hedges, seen from close by */
function leafSprig() { const T = new Plant(4242), c = new THREE.Vector3(0, -1, 0); for (let k = 0; k < 3; k++) T.card([(T.r() - .5) * .2, .05, (T.r() - .5) * .2], [Math.cos(k * 2.1) * .9, .9, Math.sin(k * 2.1) * .9], 1, 'small', c); return T.geo(); }
GEO.sprig = leafSprig(); GEO.head = new THREE.SphereGeometry(0.5, 7, 5); MATS.L = leafMat(0); MATS.LAMP = LAMPM;
function hedgeLeaves(fr, x0, y0, z0, x1, y1, z1) {
  const f = fr.as(LOD_FINE), w = x1 - x0, d = z1 - z0, h = y1 - y0, put = (x, y, z) => f.add('sprig', 'L', x, y, z, .8 + rnd() * .5, .7 + rnd() * .5, .8 + rnd() * .5, qAxis('y', rnd() * 6.28), true);
  for (let k = 0; k < w * d * 1.9; k++) put(x0 + rnd() * w, y1 - .08, z0 + rnd() * d);
  for (const [n, fn] of [[w, () => [x0 + rnd() * w, rnd() < .5 ? z0 : z1]], [d, () => [rnd() < .5 ? x0 : x1, z0 + rnd() * d]]]) for (let k = 0; k < n * h * 1.7; k++) { const [a, b] = fn(); put(a, y0 + rnd() * h, b); }
}
function flower(fr, x, y, z, r, h, col) {
  const f = fr.as(LOD_TRIM); f.add('sprig', 'L', x, y + .15, z, 1.1, .8, 1.1, qAxis('y', x * 7 + z), true);
  for (let k = 0; k < 9; k++) { const a = k * 2.4 + x, q = r * .95 * Math.sqrt((k + .4) / 9); f.add('head', col, x + Math.cos(a) * q, y + .34 + rnd() * .2, z + Math.sin(a) * q, .2, .15, .2, null, true); }
}
/* ============================== grass around you: blades only where the ground really is lawn ============================== */
const grass = (() => {
  const N = coarse ? 11000 : 36000, R = coarse ? 26 : 42, sz = 256, half = R + 4, rt = new THREE.WebGLRenderTarget(sz, sz, { depthBuffer: false }), cam = new THREE.OrthographicCamera(-half, half, half, -half, 1, 40000), sc = new THREE.Scene(), hN = 40, hD = new Float32Array(hN * hN * 4), hT = new THREE.DataTexture(hD, hN, hN, THREE.RGBAFormat, THREE.FloatType), at = { x: 1e9, z: 1e9 };
  const bl = [], g = new THREE.InstancedBufferGeometry(); for (let k = 0; k < 3; k++) { const a = k * 2.1, c = Math.cos(a) * .035, s = Math.sin(a) * .035, ox = Math.cos(a * 1.7) * .13, oz = Math.sin(a * 1.7) * .13; bl.push([ox - c, 0, oz - s, k], [ox + c, 0, oz + s, k], [ox + Math.sin(a) * .1, 1, oz + Math.cos(a) * .1, k]); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(bl.flatMap(b => b.slice(0, 3)), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(bl.flatMap(() => [0, 1, 0]), 3)); const o = new Float32Array(N * 3); for (let i = 0; i < (coarse ? 27000 : 78000); i++) rnd(); { let q = 9177; const r = () => (q = (q * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N; i++) { o[i * 3] = r() * 2 * R; o[i * 3 + 1] = r() * 2 * R; o[i * 3 + 2] = r(); } }   /* the town keeps its own dice, so it looks the same whatever the number of blades */ g.setAttribute('aO', new THREE.InstancedBufferAttribute(o, 3)); g.instanceCount = N;
  const U = { uC: { value: new THREE.Vector2() }, uM: { value: rt.texture }, uMC: { value: new THREE.Vector3(0, 0, half) }, uHt: { value: hT } };
  const m = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 1, envMapIntensity: .8 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, { uT: clock, uN: { value: NOISE } });
    s.vertexShader = 'attribute vec3 aO; uniform vec2 uC, uWS; uniform sampler2D uM, uN, uHt; uniform vec3 uMC; uniform float uT; varying float vH; varying float vTone; varying float vD; varying float vDry; varying vec3 vGP;\n' + s.vertexShader.replace('#include <begin_vertex>', `
      vec2 w = uC + mod(aO.xy - uC, ${(2 * R).toFixed(1)}) - ${R.toFixed(1)}; float d = length(w - uC); vec4 mk = texture2D(uM, vec2((w.x - uMC.x) / (2. * uMC.z) + .5, .5 - (w.y - uMC.y) / (2. * uMC.z)));
      vec2 hg = clamp((w - uMC.xy) / (2. * uMC.z) + .5, 0., .999) * 39.; ivec2 hi = ivec2(hg); vec2 hf = fract(hg); float gnd = mix(mix(texelFetch(uHt, hi, 0).r, texelFetch(uHt, hi + ivec2(1, 0), 0).r, hf.x), mix(texelFetch(uHt, hi + ivec2(0, 1), 0).r, texelFetch(uHt, hi + 1, 0).r, hf.x), hf.y); float dry = texelFetch(uHt, ivec2(0), 0).g; float big = texture2D(uN, w * .021).g, h = mk.r * (1. - .5 * dry * fract(aO.z * 13.)) * (.22 + .3 * aO.z + .22 * big) * smoothstep(${R.toFixed(1)}, ${(R * .55).toFixed(1)}, d); float an = aO.z * 40.; vec3 q = position; q.xz = mat2(cos(an), sin(an), -sin(an), cos(an)) * q.xz * (1. + d * .05); q.y *= h * (1. - .97 * smoothstep(.15, .85, uWS.x)); q.xz += q.y * vec2(sin(uT * 1.3 + w.x * .31 + w.y * .12 + big * 5.), cos(uT * 1.05 + w.y * .27 - w.x * .1)) * .13;
      vec3 transformed = h < .05 ? vec3(0., -9., 0.) : vec3(q.x + w.x, q.y + mk.g * ${(4.8).toFixed(1)} + gnd, q.z + w.y); vD = d; vH = position.y; vTone = aO.z * .5 + big * .6; vDry = dry * smoothstep(.15, .6, fract(aO.z * 7.3) * .5 + dry * .6); vGP = transformed;`);
    Object.assign(s.uniforms, NIGHT); s.fragmentShader = 'varying float vH; varying float vTone; varying float vD; varying float vDry; varying vec3 vGP;\n' + s.fragmentShader.replace('#include <common>', '#include <common>\n' + NIGHT_FUN).replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n vLand = 1.; totalEmissiveRadiance += nightGlow(diffuseColor.rgb, vGP, 1.);').replace('#include <color_fragment>', 'float far = smoothstep(5., 26., vD); diffuseColor.rgb = mix(vec3(.052, .072, .022), mix(vec3(.105, .175, .038), vec3(.185, .235, .062), vTone * .75), mix(.2 + .8 * vH, .62, far * .75)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.33, .27, .135) * (.45 + .6 * vH), vDry * .85);').replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal);').replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + THROUGH('diffuseColor.rgb', 'vH * vH * (1. - far) * (1. - .5 * vDry)', '.35')).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n gl_FragColor.a = .15;'); };
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.visible = false; scene.add(mesh); const saved = new THREE.Color();
  const bare = [], CV = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), cover = []; const cm = new THREE.MeshBasicMaterial({ color: 0, toneMapped: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide });
  const shut = (x, z) => { let n = 0; for (const f of bare) f(x, z, half, (X, Z, S) => { let k = cover[n]; if (!k) { k = cover[n] = new THREE.Mesh(CV, cm); k.renderOrder = 9000; k.frustumCulled = false; sc.add(k); } n++; k.position.set(X, 0, Z); k.scale.set(S, 1, S); }); cover.forEach((k, i) => k.visible = i < n); };
  return { mesh, sc, rt, at, half, bare, stale() { at.x = 1e9; }, less() { g.instanceCount = Math.max(9000, g.instanceCount >> 1); }, add(geo, isGrass, y, ord, X = 0, Z = 0) { const k = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(isGrass ? 1 : 0, y > 1 ? 1 : 0, 0), toneMapped: false, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); k.position.set(X, y, Z); k.renderOrder = ord; k.updateMatrix(); k.matrixAutoUpdate = false; geo.userData.twin = k; sc.add(k); },
    update(x, z, on) { mesh.visible = on; if (!on) return; U.uC.value.set(x - ORG.x, z - ORG.z); if (mesh.position.x !== ORG.x || mesh.position.z !== ORG.z) { mesh.position.copy(ORG); at.x = 1e9; } if (Math.hypot(x - at.x, z - at.z) < 3) return; { const q = 2 * half / sz; x = Math.round(x / q) * q; z = Math.round(z / q) * q; } at.x = x; at.z = z; U.uMC.value.set(x - ORG.x, z - ORG.z, half); for (let j = 0; j < hN; j++) for (let i = 0; i < hN; i++) hD[(j * hN + i) * 4] = HT(x + (i / (hN - 1) * 2 - 1) * half, z + (j / (hN - 1) * 2 - 1) * half); { const s = 14, dx = (HT(x + s, z) - HT(x - s, z)) / (2 * s), dz = (HT(x, z + s) - HT(x, z - s)) / (2 * s), sl = Math.hypot(dx, dz), al = HT(x, z); hD[1] = Math.min(1, Math.max(0, (sl - .05) / .22) + (al > 250 ? .25 : 0)); } hT.needsUpdate = true; shut(x, z); cam.position.set(x, 20000, z); cam.up.set(0, 0, -1); cam.lookAt(x, 0, z); cam.updateMatrixWorld(); const t = renderer.getRenderTarget(), a = renderer.shadowMap.needsUpdate; renderer.getClearColor(saved); const al = renderer.getClearAlpha(); renderer.setClearColor(0, 1); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.setRenderTarget(t); renderer.setClearColor(saved, al); } };
})();
/* ============================== cars ============================== */
const CARS_AT = [];
function carGeo(sep) {
  const side = (pts, w, bev, seg = 2) => { const s = new THREE.Shape(); pts.forEach((p, i) => p.length === 2 ? (i ? s.lineTo(...p) : s.moveTo(...p)) : s.quadraticCurveTo(...p)); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: w - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelOffset: -bev, bevelSegments: seg, curveSegments: 5 }).translate(0, 0, -(w - bev * 2) / 2).rotateY(-Math.PI / 2); return g; };   // profile x → car length (z), extrusion → width (x)
  const arch = (cx, r) => { const o = []; for (let i = 0; i <= 7; i++) { const a = Math.PI * i / 7; o.push([cx + Math.cos(a) * r, .62 + Math.sin(a) * r]); } return o; };
  const body = side([[-4.25, .55], [-4.35, 1.2], [-4.3, 1.85, -4.0, 1.98], [-2.9, 2.08], [2.0, 2.02], [3.5, 1.78, 4.15, 1.45], [4.35, 1.25, 4.35, .95], [4.25, .5], ...arch(2.6, .78), ...arch(-2.55, .78)], 3.45, .22, 3);
  const cab = side([[-3.2, 1.95], [-2.0, 2.78, -1.3, 2.86], [-.2, 2.95, .55, 2.82], [2.0, 1.95]], 2.95, .28, 3), roof = side([[-1.55, 2.80], [-.6, 2.93, .55, 2.82], [.5, 2.90], [-.3, 3.0, -1.4, 2.93]], 2.5, .05, 1);
  const wheels = [], rims = []; for (const z of [2.6, -2.55]) for (const x of [-1.5, 1.5]) { wheels.push(new THREE.CylinderGeometry(.64, .64, .46, 20).rotateZ(Math.PI / 2).translate(x, .64, z)); rims.push(new THREE.CylinderGeometry(.42, .42, .5, 10).rotateZ(Math.PI / 2).translate(x, .64, z)); for (let k = 0; k < 6; k++) wheels.push(new THREE.BoxGeometry(.52, .13, .09).translate(0, .27, 0).rotateX(k / 6 * 6.2832).translate(x, .64, z)); }
  const bx = (a, b, c, d, e, f) => new THREE.BoxGeometry(b - a, d - c, f - e).translate((a + b) / 2, (c + d) / 2, (e + f) / 2), M = l => mergeGeometries(l.map(g => (g = g.index ? g.toNonIndexed() : g, g)));
  const pill = []; for (const x of [-1.455, 1.455]) pill.push(bx(x - .035, x + .035, 2.0, 2.62, -.53, -.4)); const mir = [bx(-1.98, -1.62, 2.05, 2.3, 1.2, 1.42), bx(1.62, 1.98, 2.05, 2.3, 1.2, 1.42)];
  if (sep) { wheels.length = rims.length = 0; const t = [new THREE.CylinderGeometry(.64, .64, .46, 28).rotateZ(Math.PI / 2)], q = new THREE.CylinderGeometry(.43, .43, .5, 20).rotateZ(Math.PI / 2); for (let k = 0; k < 6; k++) t.push(new THREE.BoxGeometry(.53, .14, .1).translate(0, .27, 0).rotateX(k / 6 * 6.2832)); sep.tyre = M(t); sep.rim = q; }
  return { paint: M([body, roof, ...pill, ...mir]), glass: M([cab]), dark: M([...wheels, bx(-1.45, 1.45, .4, .75, -4.1, 4.1), bx(-1.1, 1.1, .72, 1.02, 4.28, 4.38), bx(-1.7, 1.7, .3, .6, -4.2, 4.2)]), rim: rims.length ? M(rims) : null, lamp: M([bx(-1.58, -.9, 1.1, 1.36, 4.02, 4.34), bx(.9, 1.58, 1.1, 1.36, 4.02, 4.34)]), tail: M([bx(-1.62, -.95, 1.35, 1.7, -4.36, -4.2), bx(.95, 1.62, 1.35, 1.7, -4.36, -4.2)]), plate: M([bx(-.55, .55, .8, 1.05, 4.36, 4.41), bx(-.55, .55, 1.0, 1.25, -4.4, -4.34)]) };
}
function buildCars() {
  const G = carGeo(), S = (c, r, m, e) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...(e || {}) });
  const M = { paint: new THREE.MeshPhysicalMaterial({ roughness: 0.35, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04 }), glass: S('#0c1217', 0.04, 0.5), dark: S('#141516', 0.85, 0), rim: S('#b9bdc1', 0.3, 0.9), lamp: S('#aebac3', 0.08, 0.4), tail: S('#8d0f0f', 0.15, 0.1), plate: S('#f2f2f0', 0.5, 0) };
  const c = new THREE.Color(); for (const k in G) { const im = new THREE.InstancedMesh(G[k], M[k], CARS_AT.length); CARS_AT.forEach((a, i) => { im.setMatrixAt(i, _m.compose(_p.set(a.x, a.y + HT(a.x, a.z), a.z), _q.setFromAxisAngle(YAX, a.r), _s.set(1.02, 1.02, 1.02))); if (k === 'paint') im.setColorAt(i, c.set(a.c)); }); im.castShadow = im.receiveShadow = true; im.computeBoundingSphere(); im.userData.r = 1; LAYERS.ground.g.add(im); }
}
