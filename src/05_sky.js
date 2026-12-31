/* ============================== sky, light from the sky, image finishing ============================== */
const MOON = (() => { const [x, z] = dirOf(150), c = Math.cos(44 * D2R); return new THREE.Vector3(x * c, Math.sin(44 * D2R), z * c); })();
const SKYU = { uS: { value: SUNV.clone() }, uH: { value: new THREE.Color(HAZE) }, uD: { value: 1 }, uW: { value: 0 }, uM: { value: 0 }, uG: { value: 0 }, uRB: { value: 0 } };
const skyMat = env => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: { uN: { value: NOISE }, uT: clock, ...SKYU }, vertexShader: 'varying vec3 vD; void main() { vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: `
  varying vec3 vD; uniform sampler2D uN; uniform float uT; uniform vec3 uS, uH; uniform float uD, uW, uM, uG, uRB;
  float cl(vec2 p) { return texture2D(uN, p * .028).g * .5 + texture2D(uN, p * .071 + .3).g * .28 + texture2D(uN, p * .19 + .6).g * .14 + texture2D(uN, p * .5).g * .08; }
  void main() {
    vec3 d = normalize(vD); float y = max(d.y, 0.), m = max(dot(d, uS), 0.);
    vec3 zen = mix(vec3(.0035, .006, .016), vec3(.075, .20, .54), uD), mid = mix(vec3(.009, .014, .032), vec3(.27, .47, .80), uD), c = mix(uH * 1.12, mid, smoothstep(0., .24, y)); c = mix(c, zen, smoothstep(.12, .9, y));
    float side = .5 + .5 * dot(normalize(d.xz + 1e-5), normalize(uS.xz + 1e-5)); c += uW * (vec3(1.15, .38, .10) * exp(-y * 7.) * pow(side, 3.) + vec3(.34, .13, .16) * exp(-y * 3.2) * (.35 + .65 * side));
    vec3 sc = mix(vec3(1., .45, .18), vec3(1., .82, .58), smoothstep(.02, .35, uS.y)); float up = smoothstep(-.09, .06, uS.y); c += sc * up * (pow(m, 7.) * .16 + pow(m, 80.) * .5 * ${env ? '0.6' : '1.0'});
    ${env ? '' : `if (uM > .02 && d.y > 0.) { vec3 q = d * 190.; vec3 f = floor(q); float h = fract(sin(dot(f, vec3(12.99, 78.23, 37.72))) * 43758.5453), r = length(fract(q) - .5); c += uM * step(.9962, h) * smoothstep(.42, .05, r) * (.5 + 2.4 * fract(h * 7919.)) * smoothstep(.02, .3, d.y) * vec3(.9, .95, 1.); vec3 mo = vec3(${MOON.x.toFixed(4)}, ${MOON.y.toFixed(4)}, ${MOON.z.toFixed(4)}); float k = dot(d, mo); c += uM * (vec3(1., .97, .88) * 3.2 * smoothstep(.99986, .9999, k) * (.75 + .5 * texture2D(uN, d.xz * 9.).g) + vec3(.10, .13, .2) * pow(max(k, 0.), 500.)); }`}
    if (y > .012) {
      vec2 p = d.xz / (y + .09) * 2.2 + vec2(uT * .012, uT * .005), l = normalize(uS.xz + 1e-5) * .35; float n = cl(p), k = smoothstep(.53, .74, n), s = clamp(.62 + (n - cl(p + l)) * 4.5, 0., 1.);
      vec3 w = mix(vec3(.50, .57, .68), vec3(1.45, 1.38, 1.26), s) + vec3(1., .8, .55) * pow(m, 12.) * .5; w *= mix(vec3(.018, .022, .034), vec3(1.), uD); w = mix(w, vec3(1.25, .50, .26) * (.35 + .8 * s) * (.4 + .6 * side), uW * .7); w = mix(uH * 1.15, w, smoothstep(.02, .3, y)); c = mix(c, w, k * smoothstep(.012, .14, y) * .94);
    }
    /* a grey sky, and the bow opposite the sun */
    if (uG > .003) { float q = texture2D(uN, d.xz / (abs(d.y) + .25) * .16 + uT * .0011).g; vec3 ov = mix(vec3(.016, .019, .027), vec3(.60, .645, .71), uD) * (.78 + .5 * q) * (.8 + .35 * y); ov = mix(ov, uH * mix(1., .92, uD), smoothstep(.22, .0, y)); c = mix(c, ov, min(1., uG * 1.05)); }
    ${env ? '' : `if (uRB > .01 && d.y > -.02) { vec3 an = normalize(vec3(-uS.x, -clamp(uS.y, .02, .34), -uS.z)); float g = degrees(acos(clamp(dot(d, an), -1., 1.))), x = (g - 39.2) / 3.6, x2 = (54.6 - g) / 4.4; vec3 b = clamp(vec3(1.6 - abs(x - 1.02) * 3.4, 1.35 - abs(x - .58) * 3.6, 1.5 - abs(x - .16) * 4.2), 0., 1.), b2 = clamp(vec3(1.6 - abs(x2 - 1.02) * 3.4, 1.35 - abs(x2 - .58) * 3.6, 1.5 - abs(x2 - .16) * 4.2), 0., 1.); float fd = uRB * mix(.12, 1., uD) * smoothstep(-.02, .10, d.y); c += fd * (b * vec3(.52, .40, .60) + b2 * .13 + .05 * smoothstep(40., 34., g)); }`}
    ${env ? 'if (d.y < 0.) c = mix(uH * .9, vec3(.20, .20, .15) * mix(.03, 1., uD), smoothstep(0., -.12, d.y));' : 'c += mix(vec3(1., .5, .2), vec3(1., .93, .8), smoothstep(0., .3, uS.y)) * smoothstep(.99988, .99995, dot(d, uS)) * 60. * smoothstep(-.03, .01, uS.y) * (1. - uG); c = min(c, vec3(40.));'}
    gl_FragColor = vec4(c, 1.);
  }` });
const envScene = new THREE.Scene(); envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 48, 32), skyMat(true))); let envRT = null;
function skyEnv() { const t = renderer.getRenderTarget(), old = envRT; envRT = pmrem.fromScene(envScene, 0, 0.1, 100); ENV.out = envRT.texture; if (scene.environment !== ENV.in) scene.environment = ENV.out; if (old) old.dispose(); renderer.setRenderTarget(t); }
skyEnv();
/* the world is drawn in HDR with 4x smoothing; contact shadows come from the depth buffer; then the picture is developed */
const post = (() => {
  const P = { ao: !coarse, w: 0, h: 0 }, tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), VS = 'varying vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }', quad = m => { const s = new THREE.Scene(), q = new THREE.Mesh(tri, m); q.frustumCulled = false; s.add(q); return s; };
  const main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, stencilBuffer: true, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedInt248Type, undefined, undefined, undefined, undefined, undefined, undefined, THREE.DepthStencilFormat) }), half = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), glow = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false })), wide = [0, 1].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));      // glow: close around what shines, wide: the soft light far around it
  const aoM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { tD: { value: main.depthTexture }, pi: { value: new THREE.Matrix4() }, pr: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() } }, vertexShader: VS, fragmentShader: `
    varying vec2 v; uniform sampler2D tD; uniform mat4 pi, pr; uniform vec2 px;
    vec3 at(vec2 u) { u = (floor(u / px + .25) + .5) * px; vec4 q = pi * vec4(vec3(u, textureLod(tD, u, 0.).x) * 2. - 1., 1.); return q.xyz / q.w; }
    void main() {
      if (textureLod(tD, v, 0.).x > .999999) { gl_FragColor = vec4(1.); return; } vec3 p = at(v); vec3 a = at(v + vec2(px.x, 0.)) - p, b = p - at(v - vec2(px.x, 0.)), c = at(v + vec2(0., px.y)) - p, d = p - at(v - vec2(0., px.y));
      vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(c.z) < abs(d.z) ? c : d)); float ph = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) * 6.2832, o = 0., f = -p.z;
      for (int i = 0; i < 14; i++) { float t = (float(i) + .5) / 14., r = 3.2 * t * t + .08, g = ph + float(i) * 2.39996; vec2 u = v + vec2(cos(g), sin(g)) * r / f * vec2(pr[0][0], pr[1][1]) * .5; vec3 s = at(u) - p; float l = dot(s, s); o += max(0., dot(s, n) - .006 * f - .02) / (l + .06) * smoothstep(12., 1., l); }
      gl_FragColor = vec4(vec3(clamp(1. - o * .15, 0., 1.)), 1.); gl_FragColor.r = mix(gl_FragColor.r, 1., smoothstep(200., 700., f));
    }` });
  const brM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: null }, d: { value: new THREE.Vector2() }, k: { value: 0 }, uNi: NIGHT.uNi, r: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 v; uniform sampler2D t; uniform vec2 d; uniform float k, uNi, r; vec3 B(vec2 q) { vec3 s = clamp(textureLod(t, q, 0.).rgb, 0., 6.); float L = max(s.r, max(s.g, s.b)); return s * max(0., L - mix(1.2, 1.3, uNi)) / max(L, 1e-3); } void main() { vec3 c = vec3(0.); float w = 0.; for (int i = -6; i <= 6; i++) { float g = exp(-float(i * i) / 14.); vec2 q = v + d * float(i); vec3 s; if (k > .5) { vec2 e = vec2(0., d.x * r); s = B(q) + B(q + e) + B(q - e); s *= .3333; } else s = textureLod(t, q, 0.).rgb; c += s * g; w += g; } gl_FragColor = vec4(c / w, 1.); }' });
  const outM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: main.texture }, tA: { value: half.texture }, tB: { value: glow[1].texture }, tW: { value: wide[1].texture }, uNi: NIGHT.uNi, tD: { value: main.depthTexture }, px: { value: new THREE.Vector2() }, ao: { value: 1 }, uW: { value: new THREE.Vector4() }, wC: { value: new THREE.Vector2() }, wP: { value: new THREE.Matrix4() }, wR: { value: new THREE.Matrix3() }, tN: { value: NOISE }, tP: { value: null }, uP: { value: 0 }, uDM: { value: new THREE.Matrix4() }, uDq: { value: 0 } }, vertexShader: VS, fragmentShader: `
    varying vec2 v; uniform float uP; uniform sampler2D t, tA, tB, tW, tD, tN, tP; uniform vec2 px, wC; uniform float ao, uNi; uniform vec4 uW; uniform mat4 wP, uDM; uniform mat3 wR; uniform float uDq;
    /* below the surface: uW = on, depth of the eye, daylight, time. Light fades with the way through the water, red first; the surface is reckoned, not drawn */
    vec3 water(vec3 c, float z0) {
      vec4 q = wP * vec4(vec3(v, z0) * 2. - 1., 1.); vec3 r = q.xyz / q.w, dir = normalize(wR * r); float D = z0 > .999999 ? 1e5 : length(r), up = dir.y > .001 ? uW.y / dir.y : 1e5, T0 = uW.w; float dry = 0.; if (uDq > .5) { /* the eye is in a room with air: no water up to its glass */ vec3 o = (uDM * vec4(0., 0., 0., 1.)).xyz, e = mat3(uDM) * dir; float A = dot(e, e), F = dot(o, e); dry = max(0., (-F + sqrt(max(F * F - A * (dot(o, o) - 1.), 0.))) / A); if (D <= dry) return c; } vec3 deep = vec3(.004, .055, .082), shal = vec3(.035, .30, .34);
      if (up < D + 1.4) { D = up; vec2 s = wC + dir.xz * up; float a = texture2D(tN, s * .052 + T0 * .021).g - texture2D(tN, s.yx * .071 - T0 * .026).g, b = texture2D(tN, s * .019 - T0 * .009).b - .5, k = smoothstep(.58, .72, dir.y + a * .22 + b * .12), l = pow(max(0., 1. - abs(a) * 6.5), 4.); c = mix(shal * (.55 + 1.3 * l), vec3(.50, .84, .95) * (1.15 + 1.7 * l), k) * uW.z; }
      else { vec3 w = dir * D; float dp = max(0., uW.y - w.y); vec2 s = wC + w.xz; float a = abs(texture2D(tN, s * .047 + T0 * .016).g - texture2D(tN, s.yx * .055 - T0 * .014).g); c *= (1. + 2.2 * uW.z * pow(max(0., 1. - a * 7.), 3.) * exp(-dp * .04)) * exp(-vec3(.017, .0045, .0035) * dp); }
      D = max(0., D - dry); vec3 T = exp(-vec3(.040, .0165, .0135) * D), wc = mix(deep, shal, clamp(exp(-uW.y * .015) * (.55 + .6 * dir.y), 0., 1.)) * uW.z; vec2 a2 = dir.xz / (dir.y + 1.7); float g = texture2D(tN, a2 * .55 + wC * .0021 + T0 * .004).g * texture2D(tN, a2 * .33 - wC * .0013 - T0 * .003).g; wc += vec3(.10, .25, .25) * smoothstep(.22, .46, g) * smoothstep(-.15, .8, dir.y) * exp(-uW.y * .02) * uW.z; wc += vec3(.0006, .003, .0045);
      return c * T + wc * (1. - T);
    }
    void main() {
      vec4 c4 = texture2D(t, v); vec3 c = c4.rgb; if (uP > .5) { vec4 q = texture2D(tP, v); c = c * (1. - q.a) + q.rgb; } if (ao > .5) { float d0 = textureLod(tD, v, 0.).x, s = 0., w = 0.; for (int i = -2; i < 2; i++) for (int j = -2; j < 2; j++) { vec2 u = v + (vec2(i, j) + .5) * px; float k = 1. / (.00002 + abs(textureLod(tD, u, 0.).x - d0) / (1.00001 - d0) ); s += textureLod(tA, u, 0.).r * k; w += k; } float o = s / w; c *= mix(1., o, clamp(c4.a, 0., 1.)); }
      if (uW.x > 0.) c = water(c, textureLod(tD, v, 0.).x);
      c += texture2D(tB, v).rgb * mix(.17, .46, uNi) + texture2D(tW, v).rgb * mix(.12, .55, uNi); float l = dot(c, vec3(.2126, .7152, .0722)); c = max(mix(vec3(l), c, 1.06), 0.);
      gl_FragColor = vec4(c, 1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 255.;
    }` });
  const sA = quad(aoM), sB = quad(brM), sO = quad(outM), sz = new THREE.Vector2();
  /* resolving the stencil together with the smoothed picture makes Direct3D wait for the card and copy it by hand, every frame; only colour and depth are needed afterwards */
  { const gl = renderer.getContext(), blit = gl.blitFramebuffer; gl.blitFramebuffer = (a, b, c, d, e, f, g, h, mask, how) => blit.call(gl, a, b, c, d, e, f, g, h, mask & ~gl.STENCIL_BUFFER_BIT, how); }
  P.light = () => { main.samples = 2; main.dispose(); P.w = 0; };
  P.begin = () => { renderer.getDrawingBufferSize(sz); if (sz.x !== P.w || sz.y !== P.h) { P.w = sz.x; P.h = sz.y; main.setSize(P.w, P.h); half.setSize(Math.ceil(P.w / 2), Math.ceil(P.h / 2)); glow.forEach(g => g.setSize(Math.ceil(P.w / 6), Math.ceil(P.h / 6))); wide.forEach(g => g.setSize(Math.ceil(P.w / 24), Math.ceil(P.h / 24))); } renderer.setRenderTarget(main); };
  P.main = main; P.glow = glow[1]; P.quad = quad; P.nv = null; P.wet = null; P.dec = null;                  // P.nv: another way to develop the picture, see 43_night
  /* paint and coloured light: laid on what is already drawn, with the help of the depth picture. Costs nothing while there is none */
  let decRT = null; const cc = new THREE.Color(); function decals(c) {
    const D = P.dec, on = D && D.ready(c, P); outM.uniforms.uP.value = on ? 1 : 0; if (!on) return; if (!decRT) decRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }); if (decRT.width !== P.w || decRT.height !== P.h) decRT.setSize(P.w, P.h);
    renderer.getClearColor(cc); const a = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.setRenderTarget(decRT); renderer.clear(); renderer.render(D.scene, c); renderer.setClearColor(cc, a); outM.uniforms.tP.value = decRT.texture;
  }
  P.end = c => {
    decals(c);
    if (P.ao && !P.nv) { aoM.uniforms.pi.value.copy(c.projectionMatrixInverse); aoM.uniforms.pr.value.copy(c.projectionMatrix); aoM.uniforms.px.value.set(1 / P.w, 1 / P.h); renderer.setRenderTarget(half); renderer.render(sA, cam); }
    const u = brM.uniforms; u.t.value = main.texture; u.k.value = 1; u.r.value = P.w / P.h * 2 / 3; u.d.value.set(3 / P.w, 0); renderer.setRenderTarget(glow[0]); renderer.render(sB, cam); u.t.value = glow[0].texture; u.k.value = 0; u.d.value.set(0, 3.6 / P.h); renderer.setRenderTarget(glow[1]); renderer.render(sB, cam);
    if (P.nv) return P.nv(cam, c);
    u.t.value = glow[1].texture; u.d.value.set(20 / P.w, 0); renderer.setRenderTarget(wide[0]); renderer.render(sB, cam); u.t.value = wide[0].texture; u.d.value.set(0, 20 / P.h); renderer.setRenderTarget(wide[1]); renderer.render(sB, cam);
    outM.uniforms.px.value.set(2 / P.w, 2 / P.h); outM.uniforms.ao.value = P.ao ? 1 : 0; { const w = P.wet, u = outM.uniforms; if (w) { u.uW.value.set(w.k, w.d, SKYU.uD.value, clock.value); u.wC.value.set(w.x, w.z); u.uDq.value = w.dry ? 1 : 0; if (w.dry) u.uDM.value.copy(w.dry); u.wP.value.copy(c.projectionMatrixInverse); u.wR.value.setFromMatrix4(c.matrixWorld); } else u.uW.value.x = 0; } renderer.setRenderTarget(null); renderer.render(sO, cam);
  };
  return P;
})();
