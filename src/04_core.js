/* ============================== renderer ============================== */
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
const coarse = matchMedia('(pointer: coarse)').matches;
let pixelRatio = Math.min(devicePixelRatio, 1.5);
renderer.setPixelRatio(pixelRatio);
renderer.autoClear = false;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false;           // the scene is static: shadows are redrawn only when their area moves
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.92;
const scene = new THREE.Scene();
const farHaze = u => { const e = u < 6000 ? u : 6000 + 5000 * (1 - Math.exp((6000 - u) / 5000)); return 1 - Math.exp(-Math.pow(e * .000085, 2)); };   // the same air for the town and for the painted plain behind it
THREE.ShaderChunk.fog_fragment = '#ifdef USE_FOG\n{ float fe = vFogDepth < 6000. ? vFogDepth : 6000. + 5000. * (1. - exp((6000. - vFogDepth) / 5000.)); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, 1. - exp(-fogDensity * fogDensity * fe * fe)); }\n#endif';
scene.fog = new THREE.FogExp2(HAZE, 0.000085);    // clear day: 300 m is crisp, 3 km is bluish
const camera = new THREE.PerspectiveCamera(38, 1, 1.5, 130000);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.maxPolarAngle = Math.PI * 0.492; controls.minDistance = 10; controls.maxDistance = 9000;
const pmrem = new THREE.PMREMGenerator(renderer), ENV = { in: pmrem.fromScene(new RoomEnvironment(renderer), 0.04).texture, out: null };

const hemi = new THREE.HemisphereLight('#dde4ea', '#b0a78e', 1.5); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff0dc', 3.9);
const AZ_X = 199.96, AZ_Z = 289.96, D2R = Math.PI / 180;           // compass bearings of the model axes
const dirOf = az => [Math.cos((az - AZ_X) * D2R), Math.cos((az - AZ_Z) * D2R)];
const SUN_AZ = 252, SUN_EL = 38, SD = dirOf(SUN_AZ);
const SUNV = new THREE.Vector3(SD[0] * Math.cos(SUN_EL * D2R), Math.sin(SUN_EL * D2R), SD[1] * Math.cos(SUN_EL * D2R));
sun.castShadow = true;
const sm = Math.min(coarse ? 2048 : 4096, renderer.capabilities.maxTextureSize);
sun.shadow.mapSize.set(sm, sm);
scene.add(sun, sun.target);
const shade = { x: 1e9, z: 1e9, r: 0 };
function aimShadow(x, z, r) {
  if (r === shade.r && Math.hypot(x - shade.x, z - shade.z) < r * 0.22) return;
  shade.x = x; shade.z = z; shade.r = r;
  // move in whole shadow texels, otherwise all shadow edges twitch each time the map is redrawn
  const q = 2 * r / sun.shadow.mapSize.x, R = new THREE.Vector3(0, 1, 0).cross(SUNV).normalize(), U = SUNV.clone().normalize().cross(R), C = new THREE.Vector3(x, HT(x, z), z), a = C.dot(R), b = C.dot(U);
  C.addScaledVector(R, Math.round(a / q) * q - a).addScaledVector(U, Math.round(b / q) * q - b); sun.target.position.copy(C); sun.position.copy(C).addScaledVector(SUNV, 420);
  Object.assign(sun.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: r > 160 ? -500 : 10, far: r > 160 ? 1800 : 900 });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.bias = r > 160 ? -.00016 : -0.0004; sun.shadow.normalBias = 0.05 + r / 2200;
  renderer.shadowMap.needsUpdate = true;
}

/* ============================== surfaces: one shader gives every part its material in world space ============================== */
const clock = { value: 0 };
/* night values shared by every material: how dark it is, player inside, share of lit windows, main building lights, picture of the lamp pools and its place */
const ORG = new THREE.Vector3();                          // shading and moving parts far from the campus are measured from here, or 32-bit numbers would shake
const NIGHT = { uO: { value: ORG }, uGP: { value: new THREE.Vector3() }, uNi: { value: 0 }, uIn: { value: 0 }, uLit: { value: 0 }, uMain: { value: 1 }, uLM: { value: null }, uLC: { value: new THREE.Vector4(0, 0, 1, 0) }, uSP: { value: new THREE.Vector3() }, uSD: { value: new THREE.Vector4(0, -1, 0, .99) }, uSI: { value: 0 }, uTP: { value: new THREE.Vector3() }, uTD: { value: new THREE.Vector3(0, 0, 1) }, uTI: { value: 0 }, uFP: { value: new THREE.Vector3() }, uFC: { value: new THREE.Vector3() }, uWX: { value: new THREE.Vector4(0, 0, 1, 0) }, uWS: { value: new THREE.Vector2() }, uBK: { value: new THREE.Vector4() }, uBL: { value: Array.from({ length: 6 }, () => new THREE.Vector4()) } };
/* weather that somebody started: how grey the sky is, how thick the haze */
const WX = { g: 0, fog: 1, base: .000085 };
const LAMPS = [], NIGHTM = [], LAMPM = new THREE.MeshStandardMaterial({ color: '#f3efe6', emissive: '#ffc98a', emissiveIntensity: 0, roughness: 0.4 });
/* tiling noise: R fine grain, G soft clouds, B broad clouds, A cells */
const NOISE = (() => {
  const n = 256, d = new Uint8Array(n * n * 4); let s = 1234567; const r = () => (s = (s * 48271) % 2147483647) / 2147483647;
  const lat = p => { const g = new Float32Array(p * p); for (let i = 0; i < p * p; i++) g[i] = r(); return (x, y) => { const X = x * p, Y = y * p, i = Math.floor(X), j = Math.floor(Y); let u = X - i, v = Y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const a = i % p, b = (i + 1) % p, c = (j % p) * p, e = ((j + 1) % p) * p; return (g[c + a] * (1 - u) + g[c + b] * u) * (1 - v) + (g[e + a] * (1 - u) + g[e + b] * u) * v; }; };
  const oct = (p, k) => { const L = []; for (let i = 0; i < k; i++) L.push(lat(p << i)); return (x, y) => { let v = 0, w = 0.5, t = 0; for (const l of L) { v += l(x, y) * w; t += w; w *= 0.55; } return v / t; }; };
  const f = oct(32, 3), g = oct(5, 6), b = oct(3, 5), pts = []; for (let i = 0; i < 90; i++) pts.push([r(), r()]);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = i / n, y = j / n, k = (j * n + i) * 4; let m = 9; for (const p of pts) { let a = Math.abs(p[0] - x), c = Math.abs(p[1] - y); a = Math.min(a, 1 - a); c = Math.min(c, 1 - c); m = Math.min(m, a * a + c * c); }
    d[k] = 255 * THREE.MathUtils.clamp((f(x, y) - 0.5) * 1.3 + 0.5 + (r() - 0.5) * 0.35, 0, 1); d[k + 1] = 255 * THREE.MathUtils.clamp((g(x, y) - 0.5) * 2.1 + 0.5, 0, 1); d[k + 2] = 255 * THREE.MathUtils.clamp((b(x, y) - 0.5) * 2.2 + 0.5, 0, 1); d[k + 3] = 255 * Math.min(1, Math.sqrt(m) * 11);
  }
  const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
})();
/* material classes */
const K = { paint: 0, stucco: 1, stone: 2, leaf: 3, wood: 4, metal: 5, tile: 6, concrete: 7, glass: 8, brick: 9, roof: 10, fabric: 11, soil: 12, siding: 13, plank: 14, book: 15 };
const CLS = {};
const setCls = (k, ...l) => l.forEach(c => CLS[c.toUpperCase()] = K[k]);
const clsOf = c => CLS[c.toUpperCase()] || 0;
const SURF_VARY = `varying vec3 vWP; varying vec3 vWN; varying float vCls;\n`;
const NIGHT_FUN = `uniform sampler2D uLM; uniform vec4 uLC; uniform float uNi, uIn, uLit, uMain; uniform vec3 uO, uGP, uSP; uniform vec4 uSD; uniform float uSI; uniform vec3 uTP, uTD; uniform float uTI; uniform vec3 uFP, uFC; uniform vec4 uWX; uniform vec2 uWS; uniform vec4 uBK, uBL[6]; float sE = 0.; vec3 sEc = vec3(1., .72, .42);
const float SCY = ${CITY.SCY.toFixed(1)}; float vLand = 0., vInd = 0.;
bool inMain(vec3 p) { return (p.x > -128.5 && p.x < 134.5 && p.z > -18.5 && p.z < 18.5) || (abs(p.x) < 21.5 && p.z > -77.5 && p.z <= -18.5) || (p.z > 18. && length(p.xz - vec2(0., 7.)) < 20.9); }
bool inSch(vec3 p) { vec2 d = p.xz - vec2(-30205.85, -26364.6); if (abs(d.x) + abs(d.y) > 220.) return false; d = vec2(d.x * .76096 - d.y * .64879, d.x * .64879 + d.y * .76096); return (abs(d.x) < 24.4 && d.y > -99.4 && d.y < -.6) || (abs(d.x) < 49. && d.y > -51.4 && d.y < -23.6) || (abs(d.x) > 48.6 && abs(d.x) < 76.4 && d.y > -75.4 && d.y < 28.4); }
vec3 nightGlow(vec3 alb, vec3 p, float up) {
  if (uNi < .01) return vec3(0.); vec3 sl = vec3(0.);
  /* the search light of the helicopter */
  if (uSI > 0.) { vec3 n = normalize(cross(dFdx(p), dFdy(p))), l = uSP - uO - p; float d = length(l); l /= d; float s = smoothstep(uSD.w, uSD.w + (1. - uSD.w) * .55, dot(-l, uSD.xyz)); if (vLand > .5) n = vec3(0., 1., 0.); sl = alb * vec3(.92, .97, 1.) * (8. * uSI * s * (.18 + .82 * max(dot(n, l), 0.)) / (1. + d * d / 90000.)); }
  /* somebody's torch: a bright middle and a wide weak rim */
  if (uTI > 0.) { vec3 n = normalize(cross(dFdx(p), dFdy(p))), l = uTP - uO - p; float d = length(l); l /= d; float c = dot(-l, uTD), s = smoothstep(.90, .985, c) * .75 + smoothstep(.70, .93, c) * .25; if (vLand > .5) n = vec3(0., 1., 0.); sl += alb * vec3(1., .95, .84) * (2.6 * uTI * s * (.25 + .75 * max(dot(n, l), 0.)) / (1. + d * d / 900.)); }
  /* a firework over the land */
  if (uFC.x + uFC.y + uFC.z > .004) { vec3 n = vLand > .5 ? vec3(0., 1., 0.) : normalize(cross(dFdx(p), dFdy(p))), l = uFP - uO - p; float d = length(l); sl += alb * uFC * (.12 + .88 * max(dot(n, l) / d, 0.)) / (1. + d * d / 60000.); }
  p += uO; float bk = 1.;
  /* power cut (a mission): every part of the campus waits for its own box */
  if (uBK.z > 0.) { float m = 1e9, w = 0.; for (int i = 0; i < 6; i++) { float d = length(p.xz - uBL[i].xy) - uBL[i].z; if (d < m) { m = d; w = uBL[i].w; } } bk = max(w, smoothstep(uBK.z, uBK.z + 40., length(p.xz - uBK.xy))); }
  vec3 o = sEc * sE * 1.25 * bk + sl; vec2 u = (p.xz - uLC.xy) / (2. * uLC.z);
  if (max(abs(u.x), abs(u.y)) < .5) o += bk * alb * texture2D(uLM, vec2(u.x + .5, .5 - u.y)).rgb * (up > .6 ? 2.6 : 1.7) * (1. - smoothstep(9., 24., up > .6 && vLand > .5 ? 0. : p.y - uGP.x - dot(uGP.yz, p.xz - uLC.xy)));
  if (uIn < .5 && (vInd > 31.5 || (p.y > 2.2 && p.y < 28.2 && inMain(p)) || (p.y - SCY > 2.2 && p.y - SCY < 19.1 && inSch(p)))) o += bk * alb * vec3(1., .82, .58) * .8 * uMain; return o * uNi;
}
`;
const SURF_FUN = `uniform sampler2D uN; uniform float uT; float sH = 0., sR = .7, sM = 0.;
vec3 bumpN(vec3 N, float h) { vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition), r1 = cross(b, N), r2 = cross(N, a); float d = dot(a, r1); vec3 g = sign(d) * (dFdx(h) * r1 + dFdy(h) * r2); return normalize(abs(d) * N - g); }
float joint(vec2 p, vec2 w) { vec2 a = fwidth(p), d = abs(fract(p + .5) - .5), l = 1. - smoothstep(w, w + a * 1.4 + .0005, d); return max(l.x, l.y) * (1. - smoothstep(.12, .5, max(a.x, a.y))); }
float hash2(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void surface(inout vec3 col, int c) {
  vec3 n = normalize(vWN); vec2 uv; bool up = abs(n.y) > .7;
  if (up) uv = vWP.xz; else { vec2 t = normalize(vec2(-n.z, n.x)); uv = vec2(dot(vWP.xz, t), vWP.y); }
  vec4 a = texture2D(uN, uv * .43), b = texture2D(uN, uv * .083 + .37), e = texture2D(uN, uv * .017 + .71), s = texture2D(uN, vec2(uv.x * .16, uv.y * .012));
  if (c == 16) { sR = .28; sM = .75; return; } if (c == 17) { sR = .4; return; }          // bright metal, glowing parts
  float far = 1. / (1. + length(vViewPosition) * .012);
  if (c == 1 && uO.x == 0. && vWP.z < 18.5 && inMain(vWP)) { col = vec3(.74, .70, .62) * (.96 + .06 * b.g); sR = .8; return; }   // plaster on the inside of the main building
  if (c == 1 && uO.x != 0. && vWP.y - SCY > 1.1 && vWP.y - SCY < 19.3 && inSch(vWP + uO)) { col = vec3(.80, .78, .74) * (.97 + .05 * b.g); sR = .8; return; }
  if (c == ${K.stucco}) {
    vec2 q = uv / vec2(2.4, 1.2); q.x += .5 * mod(floor(q.y), 2.); float j = up ? 0. : joint(q, vec2(.006, .012)); float tone = hash2(floor(q)) - .5;
    col *= .93 + .1 * b.g + .06 * tone * far + .05 * (e.g - .5); col *= 1. - .09 * smoothstep(.56, .9, s.g) * (1. - .4 * b.r); col *= 1. - .13 * j; sH = a.r * .008 - j * .012; sR = .88;
  } else if (c == ${K.stone}) { vec2 q = uv / vec2(3., 1.2); q.x += .5 * mod(floor(q.y), 2.); float j = joint(q, vec2(.008, .02)); col *= .82 + .3 * b.g + .12 * (hash2(floor(q)) - .5); col *= 1. - .45 * j; sH = a.r * .03 - j * .05; sR = .85;
  } else if (c == ${K.leaf}) { vec4 g = texture2D(uN, uv * .9); float m = g.r * .6 + a.a * .5; col *= .35 + 1.15 * m * (.7 + .5 * b.g); col.rb *= .85 + .3 * b.b; sH = m * .28; sR = .75;
  } else if (c == ${K.wood}) { vec2 q = up ? uv.yx : uv.yx; float g = texture2D(uN, vec2(q.x * .9, q.y * .07)).r, p = up ? joint(vec2(uv.x / 1.4, uv.y / .28 ), vec2(.0, .03)) : 0.; col *= .72 + .5 * g; col *= up ? .9 + .22 * hash2(floor(vec2(uv.x / 1.4, uv.y / .28))) : 1.; col *= 1. - .3 * p; sH = g * .006; sR = .42;
  } else if (c == ${K.metal}) { col *= .9 + .2 * b.g; sR = .38; sM = .75;
  } else if (c == ${K.tile}) { vec2 q = uv / 1.2; float j = joint(q, vec2(.008)); col *= .9 + .12 * hash2(floor(q)) + .1 * (a.g - .5); col *= 1. - .22 * j; sH = -j * .01; sR = .16 + .12 * a.r + j * .4;
  } else if (c == ${K.concrete}) { col *= .8 + .28 * b.g + .1 * (a.r - .5) + .08 * (e.g - .5); if (!up) col *= 1. - .2 * smoothstep(.5, .85, s.g); sH = a.r * .02; sR = .9;
  } else if (c == ${K.glass}) { { vec2 q = floor(uv / vec2(2.5, 3.2) + .13); col *= .55 + .9 * hash2(q); bool mb = uO.x == 0. && vWP.x > -130. && vWP.x < 136. && vWP.z > -79. && vWP.z < 20.; sE = mb ? uMain * .55 : step(1. - uLit * .8, hash2(q + floor(vWP.xz * .009) + 17.)) * (.35 + .5 * hash2(q + 4.)); } sR = .06; sM = .6; sH = b.g * .03;
  } else if (c == ${K.brick}) { vec2 q = uv / vec2(.5, .16); q.x += .5 * mod(floor(q.y), 2.); float j = joint(q, vec2(.03, .08)); col *= .78 + .36 * hash2(floor(q)); col = mix(col, vec3(.45, .42, .38), j * .6); sH = -j * .02 + a.r * .01; sR = .9;
  } else if (c == ${K.roof}) { col *= .82 + .3 * b.g; sR = .5; sM = .15;
  } else if (c == ${K.fabric}) { vec4 g = texture2D(uN, uv * 1.9); col *= .8 + .35 * g.r; sH = g.r * .01; sR = .95;
  } else if (c == ${K.siding}) { float j = up ? 0. : joint(vec2(uv.x / .8, .5), vec2(.022, .0)); col *= .95 + .05 * b.g + .03 * (hash2(vec2(floor(uv.x / .8), 3.)) - .5); col *= 1. - .3 * j; sH = -j * .03; sR = .42; sM = .05;
  } else if (c == ${K.plank}) { float q = floor(uv.x / .62), g = texture2D(uN, vec2(uv.x * 1.3, uv.y * .05 + hash2(vec2(q, 1.)))).r, j = joint(vec2(uv.x / .62, .5), vec2(.03, .0)); col *= .72 + .5 * g; col *= .9 + .2 * hash2(vec2(q, 7.)); col *= 1. - .55 * j; sH = g * .006 - j * .03; sR = .55;
  } else if (c == ${K.book}) { if (!up) { float ry = uv.y / .92, r = floor(ry), fy = fract(ry), k = uv.x / .14 + r * 7.31, q = floor(k), hh = hash2(vec2(q, r)), h2 = hash2(vec2(q * .37 + 2., r)), hi = .60 + .30 * h2, fw = fwidth(k); vec3 bc = hh < .2 ? vec3(.30, .06, .05) : hh < .42 ? vec3(.05, .11, .24) : hh < .58 ? vec3(.06, .15, .09) : hh < .72 ? vec3(.42, .30, .12) : hh < .86 ? vec3(.55, .52, .45) : vec3(.12, .12, .14); bc *= .75 + .5 * h2; float ed = 1. - .45 * smoothstep(.30, .5, abs(fract(k) - .5)); bc = mix(bc * ed, vec3(.20, .17, .15), smoothstep(.35, 1.2, fw)); col = fy < .07 ? col : fy < hi ? bc : col * .10; } sR = .7;
  } else if (c == ${K.soil}) { col *= .6 + .7 * a.r; sH = a.r * .08; sR = .97;
  } else { col *= .95 + .08 * b.g; sR = .5 + .12 * a.r; }
  sH *= far;
}
`;
/* snow that lies on everything that looks up, or rain that makes it dark and shiny; not in rooms */
const WEATHER = `
void weather(inout vec3 col) {
  float up = normalize(vWN).y; if (uWS.x + uWS.y < .004 || uIn > .5 && vCls > 31.5) return; vec3 p = vWP + uO; float k = 1. - smoothstep(.8, 1., length(p.xz - uWX.xy) / uWX.z); if (k <= 0. || vCls > 31.5 || p.y < 28.4 && inMain(p) || p.y - SCY < 19.3 && inSch(p)) return;
  float leaf = abs(vCls - 3.) < .5 ? 1. : 0., t = texture2D(uN, p.xz * .043 + p.y * .02).g * .62 + texture2D(uN, p.xz * .37 + p.y * .11).r * .38, s = uWS.x * k;
  float c = clamp((s * 1.75 - t) * 3.2, 0., 1.) * mix(smoothstep(.38, .72, up), smoothstep(-.25, .55, up) * .9, leaf); col = mix(col, vec3(.84, .88, .94) * (.93 + .12 * t), c * .96); sR = mix(sR, .82, c); sH *= 1. - .8 * c;
  float w = uWS.y * k * smoothstep(.2, .8, up) * (1. - .6 * leaf); col *= 1. - .42 * w; sR = mix(sR, .10 + .5 * smoothstep(.42, .62, t), w * .85); if (w > .01) sH *= 1. - .7 * w;
}
`;
/* cls: a number, or 'attr' when every instance carries its own class */
function realize(m, cls, extra) {
  const key = 'surf' + cls + (extra ? extra.key : '');
  m.onBeforeCompile = sh => {
    sh.uniforms.uN = { value: NOISE }; sh.uniforms.uT = clock; Object.assign(sh.uniforms, NIGHT); if (extra && extra.uniforms) Object.assign(sh.uniforms, extra.uniforms);
    sh.vertexShader = (cls === 'attr' ? 'attribute float aC;\n' : '') + 'uniform vec3 uO;\n' + SURF_VARY + (extra && extra.vhead || '') + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      ${extra && extra.vert || ''}
      #ifdef USE_INSTANCING
        mat4 wm = modelMatrix * instanceMatrix;
      #else
        mat4 wm = modelMatrix;
      #endif
      wm[3].xyz -= uO;
      vWP = (wm * vec4(transformed, 1.)).xyz; { mat3 q = mat3(wm); vWN = q * (objectNormal / vec3(dot(q[0], q[0]), dot(q[1], q[1]), dot(q[2], q[2]))); } vCls = ${cls === 'attr' ? 'aC' : Number(cls).toFixed(1)};`);
    sh.fragmentShader = SURF_VARY + sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NIGHT_FUN + SURF_FUN.replace('void surface', (extra && extra.fhead || '') + 'void surface') + (!extra || extra.wx ? WEATHER : ''))
      .replace('#include <color_fragment>', `#include <color_fragment>\n ${extra && extra.frag || 'surface(diffuseColor.rgb, int((vCls > 31.5 ? vCls - 32. : vCls) + .5));'}${!extra || extra.wx ? '\n weather(diffuseColor.rgb);' : ''}`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n vInd = vCls; if (abs(vCls - (vCls > 31.5 ? 49. : 17.)) < .5) totalEmissiveRadiance += diffuseColor.rgb * 1.6; totalEmissiveRadiance += nightGlow(diffuseColor.rgb, vWP, vWN.y);')
      .replace('#include <roughnessmap_fragment>', extra && extra.keepR ? '#include <roughnessmap_fragment>' : 'float roughnessFactor = sR;').replace('#include <metalnessmap_fragment>', extra && extra.keepR ? '#include <metalnessmap_fragment>' : 'float metalnessFactor = sM;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n normal = bumpN(normal, sH);' + (extra && extra.nrm || '')).replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + (extra && extra.lit || '')).replace('#include <dithering_fragment>', '#include <dithering_fragment>\n' + (extra && extra.tail || ''));
  };
  m.customProgramCacheKey = () => key; return m;
}

/* ============================== geometry + materials ============================== */
const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 24),
  cone: new THREE.CylinderGeometry(0.02, 0.5, 1, 20),
  sph: new THREE.SphereGeometry(0.5, 20, 14),
};
const MATS = {};
function mat(key) {
  if (MATS[key]) return MATS[key];
  let m;
  if (key === 'T') { m = new THREE.MeshPhysicalMaterial({ transparent: true, roughness: 0.03, metalness: 0.0, specularIntensity: 1, ior: 1.6, depthWrite: false, envMapIntensity: 1.6 }); m.onBeforeCompile = sh => { sh.vertexShader = 'attribute float aC; varying float vOp;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOp = aC;'); sh.fragmentShader = 'varying float vOp;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.a *= vOp;'); }; m.customProgramCacheKey = () => 'glass'; }
  else m = realize(new THREE.MeshStandardMaterial({ color: '#ffffff', envMapIntensity: 1 }), 'attr');   // 'O': colour comes per brick
  return (MATS[key] = m);
}

/* ============================== instanced brick builder ==============================
   Bricks are grouped by floor layer, 80-stud chunk and level of detail, so far or hidden parts cost nothing. */
/* one batch takes every colour: solid parts, bright metal (M) and glowing parts (E) share a material, all glass (T) another; the number that goes with each part is its class or, for glass, its opacity */
const batchOf = (col, ind) => col[0] === '#' ? ['O', col, clsOf(col) + (ind ? 32 : 0)] : col[1] !== '#' ? [col, null, 0] : col[0] === 'T' ? ['T', col.slice(1), col === C.glassDrum ? .55 : col === C.glassWin ? .34 : col === 'T#2E4654' ? .46 : .22] : ['O', col.slice(1), (col[0] === 'M' ? 16 : 17) + (ind ? 32 : 0)];
const LAYER_NAMES = ['ground', 'f1', 'f2', 'f3', 'f4', 'roof'];
const LAYERS = {};
for (const n of LAYER_NAMES) { const g = new THREE.Group(); g.name = n; scene.add(g); LAYERS[n] = { g, b: new Map() }; }
const LOD_NEAR = 0, LOD_FINE = 1, LOD_STUD = 2, LOD_TRIM = 3, LOD_FAR = 4;    // always / interiors / studs / window trims / only when far
const LOD_RANGE = [1e9, 230, 230, 560, 1e9], FAR_FROM = 230, CELL = [200, 160, 160, 200, 260, 110];           // size of the squares of each level: large ones mean fewer drawing calls
const _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _q = new THREE.Quaternion(), _col = new THREE.Color();
const YAX = new THREE.Vector3(0, 1, 0);
const qAxis = (ax, a) => new THREE.Quaternion().setFromAxisAngle(ax === 'x' ? new THREE.Vector3(1, 0, 0) : ax === 'z' ? new THREE.Vector3(0, 0, 1) : YAX, a);
const Q_WHEEL = qAxis('z', Math.PI / 2);
const COL = [];                                        // collision boxes: cx, y0, cz, hx, y1, hz, cos, sin
const addCol = (cx, y0, cz, hx, y1, hz, c = 1, s = 0) => COL.push(cx, y0, cz, hx, y1, hz, c, s);
const lin = {}; const linOf = h => lin[h] || (lin[h] = _col.set(h).toArray());

let boxN = 0;
class F {
  constructor(ln, ox = 0, oy = 0, oz = 0, rot = 0, lod = 0) {
    this.ln = ln; this.L = LAYERS[ln]; this.ox = ox; this.oy = oy; this.oz = oz; this.rot = rot; this.lod = lod;
    this.up = ox || oz ? HT(ox, oz) : null; this.c = Math.cos(rot); this.s = Math.sin(rot); this.q = new THREE.Quaternion().setFromAxisAngle(YAX, rot);
  }
  w(x, z) { return [this.ox + x * this.c + z * this.s, this.oz - x * this.s + z * this.c]; }
  sub(x, y, z, rot = 0) { const [wx, wz] = this.w(x, z); const f = new F(this.ln, wx, this.oy + y, wz, this.rot + rot, this.lod); if (this.up !== null) f.up = this.up; f.ind = this.ind; return f; }
  as(lod) { const f = new F(this.ln, this.ox, this.oy, this.oz, this.rot, lod); f.up = this.up; f.ind = this.ind; return f; }
  add(kind, col, x, y, z, sx, sy, sz, ql, ghost) {
    const [wx, wz] = this.w(x, z), wy = this.oy + y;
    // no two surfaces may share a plane (they would flicker): every box grows by a hair, small details a little more than what they sit on
    const hair = kind === 'box' ? 2 * (0.003 + 0.010 * Math.min(1, Math.max(0, (4 - Math.log10(sx * sy * sz + 0.001)) / 7)) + 0.003 * ((boxN++ * 0.618) % 1)) : 0;
    _p.set(wx, wy, wz); _s.set(sx + hair, sy + hair, sz + hair);
    _q.copy(this.q); if (ql) _q.multiply(ql);
    _m.compose(_p, _q, _s);
    if (!ql && !ghost && Math.max(sx, sy, sz) > 0.3) addCol(wx, wy - sy / 2, wz, sx / 2, wy + sy / 2, sz / 2, this.c, this.s);
    const [mk, hex, num] = batchOf(col, this.ind), lod = this.lod, CS = CELL[lod];
    const key = `${kind}|${mk}|${lod}|${Math.floor(wx / CS)},${Math.floor(wz / CS)}`;
    let a = this.L.b.get(key); if (!a) this.L.b.set(key, a = { m: [], c: hex ? [] : null, k: hex ? [] : null });
    const e = _m.elements; e[13] += this.up ?? HT(wx, wz); for (let i = 0; i < 16; i++) a.m.push(e[i]);   // y0 counts from the ground: the relief is added here
    if (hex) { const c = linOf(hex); a.c.push(c[0], c[1], c[2]); a.k.push(num); }
  }
  box(x0, y0, z0, x1, y1, z1, col, o) {
    this.add('box', col, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.max(0.01, x1 - x0), Math.max(0.01, y1 - y0), Math.max(0.01, z1 - z0), o && o.q, o && o.ghost);
    if (o && o.studs && clsOf(col) === K.leaf) hedgeLeaves(this, x0, y0, z0, x1, y1, z1);
  }
  solid(x0, y0, z0, x1, y1, z1) { const [wx, wz] = this.w((x0 + x1) / 2, (z0 + z1) / 2); addCol(wx, this.oy + y0, wz, (x1 - x0) / 2, this.oy + y1, (z1 - z0) / 2, this.c, this.s); }   // collision only
  cyl(x, y0, z, r, h, col, o) { if (o && o.studs) return flower(this, x, y0, z, r, h, col); this.add('cyl', col, x, y0 + h / 2, z, 2 * r, h, 2 * r, o && o.q); }
  cone(x, y0, z, r, h, col) { this.add('cone', col, x, y0 + h / 2, z, 2 * r, h, 2 * r, null, true); }
  sph(x, y, z, sx, sy, sz, col) { this.add('sph', col, x, y, z, sx, sy, sz, null, true); }
}
const W = {}, WI = {};                               // structure and interior (only drawn near) frames of each layer
for (const n of LAYER_NAMES) { W[n] = new F(n); WI[n] = new F(n, 0, 0, 0, 0, LOD_FINE); }

/* greedy merge of a colour grid into tiles */
function emitGreedy(fr, Wd, Ht, ox, oz, val, y0, y1, opts = {}) {
  const vis = new Uint8Array(Wd * Ht), max = opts.maxLen || 999;
  for (let j = 0; j < Ht; j++) for (let i = 0; i < Wd; i++) {
    if (vis[j * Wd + i]) continue;
    const c = val(i, j);
    if (!c || c[0] !== '#') { vis[j * Wd + i] = 1; continue; }
    let w = 1; while (i + w < Wd && w < max && !vis[j * Wd + i + w] && val(i + w, j) === c) w++;
    let h = 1;
    outer: while (j + h < Ht && h < max) { for (let k = 0; k < w; k++) if (vis[(j + h) * Wd + i + k] || val(i + k, j + h) !== c) break outer; h++; }
    for (let jj = 0; jj < h; jj++) for (let k = 0; k < w; k++) vis[(j + jj) * Wd + i + k] = 1;
    opts.solid ? fr.solid(ox + i, y0, oz + j, ox + i + w, y1, oz + j + h) : fr.box(ox + i, y0, oz + j, ox + i + w, y1, oz + j + h, c, opts);
  }
}
/* wall with openings [a, b, row0, row1] (row = 1.2 studs); axis 'x': along x at z∈[fixed,fixed+1]; 'z': along z. Solid pieces, as large as possible */
function wall(fr, axis, fixed, a0, a1, y0, rows, col, opens = []) {
  const n = a1 - a0, g = new Uint8Array(n * rows); for (const [a, b, r0, r1] of opens) for (let r = Math.max(0, r0); r < Math.min(rows, r1); r++) for (let s = Math.max(a0, a); s < Math.min(a1, b); s++) g[r * n + s - a0] = 1;
  for (let s = 0; s < n; s++) for (let r = 0; r < rows; r++) {
    if (g[r * n + s]) continue; let h = 1; while (r + h < rows && !g[(r + h) * n + s]) h++;
    let w = 1; outer: while (s + w < n) { for (let k = 0; k < h; k++) if (g[(r + k) * n + s + w]) break outer; if ((r && g[(r - 1) * n + s + w] !== g[(r - 1) * n + s]) || (r + h < rows && !g[(r + h) * n + s + w])) break; w++; }
    for (let k = 0; k < h; k++) for (let q = 0; q < w; q++) g[(r + k) * n + s + q] = 1;
    abox(fr, axis, a0 + s, y0 + r * 1.2, fixed, a0 + s + w, y0 + (r + h) * 1.2, fixed + 1, col);
  }
}
function abox(fr, axis, a0, y0, c0, a1, y1, c1, col, o) {
  if (axis === 'x') fr.box(a0, y0, c0, a1, y1, c1, col, o); else fr.box(c0, y0, a0, c1, y1, a1, col, o);
}
const G0 = { gap: 0 };
function windowAt(fr0, axis, fixed, a, b, y0, h, o = {}) {
  const t = 0.16, wc = o.frame || C.white, fr = fr0.as(LOD_TRIM), far = fr0.as(LOD_FAR);
  if (o.sur) for (const c of [fixed - 0.12, fixed + 1]) {
    abox(fr, axis, a - 0.3, y0 + h - 0.05, c, b + 0.3, y0 + h + 0.3, c + 0.12, o.sur, G0);
    abox(fr, axis, a - 0.3, y0 - 0.05, c, a, y0 + h, c + 0.12, o.sur, G0);
    abox(fr, axis, b, y0 - 0.05, c, b + 0.3, y0 + h, c + 0.12, o.sur, G0);
  }
  abox(fr, axis, a - 0.25, y0, fixed - 0.3, b + 0.25, y0 + 0.25, fixed + 1.3, C.white, G0);
  abox(fr, axis, a, y0 + h - 0.2, fixed + 0.1, b, y0 + h, fixed + 0.9, wc, G0);
  abox(fr, axis, a, y0 + 0.25, fixed + 0.1, a + t, y0 + h - 0.2, fixed + 0.9, wc, G0);
  abox(fr, axis, b - t, y0 + 0.25, fixed + 0.1, b, y0 + h - 0.2, fixed + 0.9, wc, G0);
  const m = (a + b) / 2, ty = y0 + h * 0.68;
  abox(fr, axis, m - 0.07, y0 + 0.25, fixed + 0.38, m + 0.07, y0 + h - 0.2, fixed + 0.62, wc, G0);
  abox(fr, axis, a + t, ty - 0.07, fixed + 0.38, b - t, ty + 0.07, fixed + 0.62, wc, G0);
  if (o.glass) abox(fr0, axis, a, y0, fixed + 0.45, b, y0 + h, fixed + 0.55, o.glass, G0);          // closed building: dark glass
  else {
    abox(fr0.as(LOD_FINE), axis, a + t, y0 + 0.25, fixed + 0.45, b - t, y0 + h - 0.2, fixed + 0.55, C.glassWin, G0);
    abox(far, axis, a, y0, fixed + 0.42, b, y0 + h, fixed + 0.58, '#5C7487', { gap: 0, ghost: true });
  }
}
function doorAt(fr0, axis, fixed, a, b, y0, closed, col = C.rBrown) {
  const fr = fr0.as(LOD_TRIM);
  abox(fr, axis, a - 0.15, y0, fixed - 0.08, a, y0 + 3.75, fixed + 1.08, C.white, G0);
  abox(fr, axis, b, y0, fixed - 0.08, b + 0.15, y0 + 3.75, fixed + 1.08, C.white, G0);
  abox(fr, axis, a - 0.15, y0 + 3.6, fixed - 0.08, b + 0.15, y0 + 3.75, fixed + 1.08, C.white, G0);
  if (closed) {
    abox(fr0, axis, a + 0.02, y0, fixed + 0.4, b - 0.02, y0 + 3.6, fixed + 0.6, col, G0);
    abox(fr, axis, b - 0.45, y0 + 1.6, fixed + 0.25, b - 0.25, y0 + 1.75, fixed + 0.75, C.gold, G0);
  } else abox(fr, axis, a - 0.12, y0, fixed + 1, a + 0.03, y0 + 3.6, fixed + 2.6, col, G0);
}
/* thin stair flight: n steps of 0.4 × 0.6 studs along +x/-x/+z/-z, optional rails on both sides */
function stairRun(fr, axis, dir, from, c0, c1, y, n = 8, rails = true) {
  for (let k = 0; k < n; k++) {
    const a = from + dir * k * 0.6, b = a + dir * 0.6, top = y + (k + 1) * 0.4;
    abox(fr, axis, Math.min(a, b), Math.max(y, top - 0.8), c0, Math.max(a, b), top, c1, k % 2 ? '#D9CFBC' : '#CFC4AE', { gap: 0.01 });
  }
  if (!rails) return;
  const run = n * 0.6, rise = n * 0.4, len = Math.hypot(run, rise), mid = from + dir * run / 2;
  const q = axis === 'z' ? qAxis('x', dir > 0 ? -Math.atan2(rise, run) : Math.atan2(rise, run)) : qAxis('z', dir > 0 ? Math.atan2(rise, run) : -Math.atan2(rise, run));
  for (const c of [c0 + 0.12, c1 - 0.12]) {
    const [x, z] = axis === 'z' ? [c, mid] : [mid, c];
    const bar = (yy, t, h, col) => axis === 'z' ? fr.add('box', col, x, yy, z, t, h, len, q) : fr.add('box', col, x, yy, z, len, h, t, q);
    bar(y + rise / 2 + 2.35, 0.16, 0.16, C.steel); bar(y + rise / 2 + 1.3, 0.07, 1.8, C.glassClear);
  }
}
