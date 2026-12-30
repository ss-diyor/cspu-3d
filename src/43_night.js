/* ============================== night vision of the six-legged robot: Q goes from the plain picture to amplified light, then to the heat camera ==============================
   the finished picture is developed in another way, so it costs no second drawing of the world. What is warm is found by its place:
   a box is laid round every engine and every person, and only what really stands inside it glows, in its own shape */
const night = (() => {
  const $ = i => document.getElementById(i), o = robot, V3 = THREE.Vector3, cl = THREE.MathUtils.clamp, hyp = Math.hypot, N = { mode: 0, count: 0 }, MAX = 200, VS = 'varying vec2 v; void main() { v = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }';
  /* --- heat: boxes drawn from inside, each pixel asks whether the thing it shows lies in the box --- */
  const rt = new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false }), G = new THREE.InstancedBufferGeometry(); { const b = new THREE.BoxGeometry(1, 1, 1); G.setIndex(b.index); G.setAttribute('position', b.attributes.position); }
  const aC = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), aH = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), aK = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); for (const [n, a] of [['aC', aC], ['aH', aH], ['aK', aK]]) { a.setUsage(THREE.DynamicDrawUsage); G.setAttribute(n, a); } G.instanceCount = 0;
  const heatM = new THREE.ShaderMaterial({ side: THREE.BackSide, depthTest: false, depthWrite: false, toneMapped: false, transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { tD: { value: post.main.depthTexture }, px: { value: new THREE.Vector2() }, pi: { value: new THREE.Matrix4() }, vp: { value: new THREE.Matrix4() }, rot: { value: new THREE.Matrix3() } },
    vertexShader: 'attribute vec3 aC, aH; attribute vec4 aK; uniform mat4 vp; varying vec3 c, h; varying vec4 k; void main() { c = aC; h = aH; k = aK; vec3 p = position * 2. * aH; gl_Position = vp * vec4(aC + vec3(p.x * k.y + p.z * k.x, p.y, -p.x * k.x + p.z * k.y), 1.); }',
    fragmentShader: `varying vec3 c, h; varying vec4 k; uniform sampler2D tD; uniform vec2 px; uniform mat4 pi; uniform mat3 rot;
    void main() {
      vec2 u = gl_FragCoord.xy * px; float d = textureLod(tD, u, 0.).x; if (d > .999999) discard; vec4 q = pi * vec4(vec3(u, d) * 2. - 1., 1.); vec3 p = rot * (q.xyz / q.w) - c; p = vec3(p.x * k.y - p.z * k.x, p.y, p.x * k.x + p.z * k.y) / h; if (max(max(abs(p.x), abs(p.y)), abs(p.z)) > 1.) discard; float t;
      if (k.w < .5) t = .30 + .50 * smoothstep(.15, .8, p.z) * smoothstep(.7, -.1, p.y) + .25 * smoothstep(-.35, -.75, p.y) + .12 * smoothstep(-.75, -1., p.z);      /* a car: engine in front, tyres and exhaust */
      else if (k.w < 1.5) t = .74 + .26 * smoothstep(.45, .8, p.y) - .16 * smoothstep(-.35, -1., p.y);      /* a person: the head is warmest */
      else if (k.w < 2.5) t = .28 + .72 * smoothstep(-.1, -.75, p.z) * smoothstep(.35, -.25, abs(p.y + .1));      /* engine at the back */
      else t = .42 + .3 * smoothstep(.2, -.8, p.y);      /* trains, large machines */
      gl_FragColor = vec4(vec3(clamp(t * k.z, .02, 1.)), 1.);
    }` }), heatS = new THREE.Scene(); { const m = new THREE.Mesh(G, heatM); m.frustumCulled = false; heatS.add(m); }
  /* --- the picture itself --- */
  const seeM = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: post.main.texture }, tB: { value: post.glow.texture }, tD: { value: post.main.depthTexture }, tH: { value: rt.texture }, px: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, tm: { value: 0 }, gain: { value: 1 }, heat: { value: 0 }, on: { value: 0 }, asp: { value: 1 } }, vertexShader: VS, fragmentShader: `
    varying vec2 v; uniform sampler2D t, tB, tD, tH; uniform vec2 px, nf; uniform float tm, gain, heat, on, asp;
    float dist(vec2 u) { float d = textureLod(tD, u, 0.).x; return nf.x * nf.y / (nf.y - d * (nf.y - nf.x)); }
    float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float eye(vec3 c) { float l = dot(c, vec3(.34, .52, .14)); return l * (1. + .7 * clamp((c.g - max(c.r, c.b)) / (l + 1e-4) * 2.4, 0., 1.)); }      /* near infrared: leaves and grass are bright in it */
    vec3 iron(float x) { return x < .25 ? mix(vec3(.012, .012, .05), vec3(.16, .05, .38), x * 4.) : x < .5 ? mix(vec3(.16, .05, .38), vec3(.66, .10, .42), x * 4. - 1.) : x < .72 ? mix(vec3(.66, .10, .42), vec3(.96, .42, .10), (x - .5) / .22) : x < .9 ? mix(vec3(.96, .42, .10), vec3(1., .84, .28), (x - .72) / .18) : mix(vec3(1., .84, .28), vec3(1., .985, .9), (x - .9) * 10.); }
    void main() {
      vec2 u = v, m = (v - .5) * vec2(asp, 1.); float r = dot(m, m);
      float d0 = textureLod(tD, u, 0.).x, D = dist(u), sky = step(.999999, d0), dl = dist(u - vec2(px.x, 0.)), dr = dist(u + vec2(px.x, 0.)), dd = dist(u - vec2(0., px.y)), du = dist(u + vec2(0., px.y));
      float edge = (1. - sky) * smoothstep(.012, .09, (abs(dl + dr - 2. * D) + abs(dd + du - 2. * D)) / D) * smoothstep(2200., 500., D);
      float l = eye(textureLod(t, u, 0.).rgb), a = .25 * (eye(textureLod(t, u + vec2(px.x, px.y) * 1.5, 0.).rgb) + eye(textureLod(t, u + vec2(-px.x, px.y) * 1.5, 0.).rgb) + eye(textureLod(t, u + vec2(px.x, -px.y) * 1.5, 0.).rgb) + eye(textureLod(t, u - vec2(px.x, px.y) * 1.5, 0.).rgb));
      float halo = dot(textureLod(tB, u, 0.).rgb, vec3(.34, .52, .14)), beam = exp(-r * 2.6) * exp(-D / 170.) * (1. - sky), n = hash(gl_FragCoord.xy + floor(tm * 24.) * vec2(37., 17.)), n2 = hash(floor(gl_FragCoord.xy * .5) + floor(tm * 18.) * vec2(13., 71.));
      float h = 0., hn = 0., hs = 0.; for (int i = 0; i < 4; i++) { float q = textureLod(tH, u + vec2(i < 2 ? -1. : 1., i == 0 || i == 2 ? -1. : 1.) * px * .95, 0.).r; h += q; hn += smoothstep(0., .22, q); } h = hn > .01 ? h / hn * smoothstep(.6, 3., hn) : 0.; for (int i = 0; i < 8; i++) { float g = float(i) * .7854; hs = max(hs, textureLod(tH, u + vec2(cos(g), sin(g)) * px * 2.6, 0.).r); }
      vec3 c;
      if (heat < .5) {
        float x = max(0., clamp(mix(a, l, 1.7), l * .55, l * 1.8)) * gain * (1. + 1.1 * beam); x /= 1. + .42 * a * gain; x += halo * min(gain, 6.) * .16; float s = 1. - exp(-x * 1.05); s = pow(s, .82); s = s + edge * .13 * (1. - s); s += (n - .5) * (.17 * (1. - s) + .02) + step(.9965, n2) * .16 * (1. - s);
        s *= 1. - .42 * smoothstep(.12, .95, r); c = mix(vec3(.004, .045, .022), vec3(.17, .86, .36), smoothstep(0., .82, s)); c = mix(c, vec3(.86, 1., .84), smoothstep(.72, 1.08, s)); float rim = clamp((hs - h) * 2.2, 0., 1.) * step(h, .015); c = mix(c, vec3(1., .66, .16), rim * .9); c += vec3(.22, .07, 0.) * h * .55;
      } else {
        float b = 1. - exp(-a * gain * .85); float x = mix(.07 + .30 * b, .03 + .05 * (1. - u.y) + .10 * b, sky) * mix(1., .8, smoothstep(400., 4000., D)) + edge * .07; x += .5 * (1. - exp(-halo * .35)) + .34 * smoothstep(1.4, 5., l) ; if (h > .015) x = max(x, mix(x, .46 + .54 * h, smoothstep(.015, .16, h))); else x += .07 * hs; x += (n - .5) * .022; x *= 1. - .18 * smoothstep(.2, 1., r); c = iron(clamp(x, 0., 1.));
      }
      /* the tube warms up */
      float w = smoothstep(0., 1., on); c = c * w + (1. - w) * (heat < .5 ? vec3(.25, .9, .45) : vec3(.9, .5, .2)) * exp(-pow((v.y - .5) * mix(60., 2.5, w), 2.)) * (1. - w); gl_FragColor = vec4(c, 1.);
    }` }), seeS = post.quad(seeM);
  /* everything warm round about: centre, half sizes, turn, heat, kind (0 car, 1 person, 2 engine at the back, 3 large) */
  const P = new V3(), Dv = new V3(); let n = 0; const put = (x, Y, z, h, hw, hh, hl, t, kind, cut = .3) => { if (n >= MAX) return; const c = camera.position, dx = x - c.x, dy = Y + hh + cut / 2 - c.y, dz = z - c.z, d = hyp(dx, dy, dz); if (d > 1500) return; hh -= cut / 2; aC.setXYZ(n, dx, dy, dz); aH.setXYZ(n, hw, hh, hl); aK.setXYZW(n, Math.sin(h), Math.cos(h), t * (1 - .35 * cl(d / 1500, 0, 1)), kind); n++; if (d < 500 && t !== .62 && dx * Dv.x + dy * Dv.y + dz * Dv.z > d * .72) N.count++; };
  function gather() {
    n = 0; N.count = 0; camera.getWorldDirection(Dv); const D = drive, kindOf = v => v === o || v.wing || v === tank ? 2 : v === titan || v === giant || v === semurg ? 3 : 0;
    for (const p of net.peers.values()) { if (p.hide || !p.now) continue; if (p.fig && p.fig.g.visible) { const g = p.fig.g; put(g.position.x, g.position.y, g.position.z, 0, 1.1, 2, 1.1, 1, 1, .5); } if (p.ride && p.ride.g.visible) { const v = p.ride.o; put(p.x, p.y, p.z, 2 * Math.atan2(p.q.y, p.q.w), v.w / 2 + .5, (v.high || (v.moto ? 4 : 5)) / 2, v.len / 2 + .5, .9, kindOf(v), v.legs ? 1.5 : .3); } }
    for (const v of D.all) { if (v.hid || !v.g.visible) continue; const me = v === D.v; if (me && (D.cam || v.sees || N.mode === 1)) continue; put(v.x, v.g.position.y, v.z, v.h, v.w / 2 + (v.legs ? 2.6 : .4), (v.high || (v.legs ? 7 : v.moto ? 2.8 : 4)) / 2, v.len / 2 + (v.legs ? 1.6 : .4), me ? .62 : v.ghost ? .8 : v.v ? .85 : .3, kindOf(v), v.legs ? 1.5 : .3); }
    if (bag.hot) { const v = bag.hot; put(v.x, v.g.position.y, v.z, v.h, 2.2, 1.8, 4.7, 1, 0); }
    for (const c of [...traffic.cars, ...traffic.bus]) { const t = traffic.TYPES[c.ty]; put(c.x, c.ry ?? HT(c.x, c.z), c.z, c.h, (t.bus ? 5.4 : t.w * .9) / 2 + .2, (t.high || [3, 3.7, 5.6][c.ty] || 3.2) / 2 + .2, t.len / 2 + .3, Math.abs(c.v) > .3 ? .95 : .8, t.bus ? 2 : 0); }
    if (TRK.rail) for (const e of TRK.rail.trains) if (e.m && e.on) for (const c of e.m.cars) if (c.p && c.p.x !== undefined) put(c.p.x, c.p.y, c.p.z, c.p.h, 3.6, 4.6, 26, .8, 3);
    if (SHIP.r && ship && Number.isFinite(ship.x)) put(ship.x, DAM.lake, ship.z, ship.h || 0, 34, 52, 296, .55, 3);
    G.instanceCount = n; aC.needsUpdate = aH.needsUpdate = aK.needsUpdate = true;
  }
  const M4 = new THREE.Matrix4(); let glowIn = 0;
  function develop(cam, c) {
    const W = Math.ceil(post.w / 2), H = Math.ceil(post.h / 2); if (rt.width !== W || rt.height !== H) rt.setSize(W, H); gather(); const u = heatM.uniforms; u.px.value.set(1 / W, 1 / H); u.pi.value.copy(c.projectionMatrixInverse); u.rot.value.setFromMatrix4(c.matrixWorld); M4.copy(c.matrixWorld).setPosition(0, 0, 0).invert(); u.vp.value.multiplyMatrices(c.projectionMatrix, M4);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(heatS, cam); const s = seeM.uniforms, day = 1 - NIGHT.uNi.value; s.px.value.set(1 / post.w, 1 / post.h); s.nf.value.set(c.near, c.far); s.tm.value = STATIC ? 1 : performance.now() / 1000 % 600; s.asp.value = post.w / post.h; s.heat.value = N.mode === 2 ? 1 : 0; s.gain.value = THREE.MathUtils.lerp(N.gain || 17, .85, Math.pow(day, .35)); s.on.value = glowIn; renderer.setRenderTarget(null); renderer.render(seeS, cam);
  }

  /* --- two lenses that rise from the roof bar of the robot --- */
  const pod = new THREE.Group(), lens = drive.kit.S('#0b1210', .1, .3, { emissive: '#35ff7a', emissiveIntensity: 0 }); { const k = drive.kit, dark = k.S('#23282c', .5, .5), st = k.S('#8b9195', .35, .8), a = (g, m) => { const e = new THREE.Mesh(g, m); e.receiveShadow = true; pod.add(e); }; a(new THREE.CylinderGeometry(.09, .12, .34, 14).translate(0, .15, 0), st); a(new THREE.BoxGeometry(1.0, .34, .5).translate(0, .46, 0), dark); a(new THREE.BoxGeometry(.3, .1, .42).translate(0, .67, 0), st); for (const s of [-1, 1]) { a(new THREE.CylinderGeometry(.2, .17, .42, 22).rotateX(Math.PI / 2).translate(s * .27, .46, .38), st); a(new THREE.CylinderGeometry(.155, .155, .06, 22).rotateX(Math.PI / 2).translate(s * .27, .46, .585), lens); } pod.position.set(0, 6.06, .3); pod.visible = false; o.b.add(pod); } let rise = 0;

  /* --- the frame on the screen: how far, which way, how many warm things --- */
  const box = $('nv'), tape = $('nvTape').firstElementChild, far = $('nvFar'), txt = $('nvTxt'), NAMES = [['Sh', 0], ['Sh-Sharq', 45], ['Sharq', 90], ['J-Sharq', 135], ['J', 180], ['J-Gʻarb', 225], ['Gʻarb', 270], ['Sh-Gʻarb', 315]], STEP = 4; { let h = ''; for (let a = -180; a <= 540; a += 15) { const q = ((a % 360) + 360) % 360, nm = NAMES.find(e => e[1] === q); h += `<i style="left:${(a + 180) * STEP}px"${nm ? ' class="b"' : ''}>${nm ? nm[0] : q}</i>`; } tape.innerHTML = h; }
  let hudT = 0, farT = 0, last = '';
  const mine = () => (drive.on && (drive.v === o || drive.v.sees) || bag.look) && walk.on, ok = () => mine() && !bigMap.on && !missions.open && !net.open;
  N.set = m => { if (m === N.mode) return; N.mode = m; glowIn = 0; post.nv = m ? develop : null; document.body.classList.toggle('nv', !!m); document.body.classList.toggle('nvh', m === 2); lens.emissive.set(m === 2 ? '#ff8a2a' : '#35ff7a'); $('rbNv').textContent = m === 0 ? 'Tun' : m === 1 ? 'Issiq' : 'Oddiy'; $('rbNv').classList.toggle('lit', !!m); $('slNv').textContent = $('rbNv').textContent; $('slNv').classList.toggle('lit', !!m); last = ''; farT = 0; };
  N.next = () => { if (!ok()) return; const m = (N.mode + 1) % 3; N.set(m); if (m) { audio.tone(m === 1 ? 1400 : 900, .5, .05); audio.tone(m === 1 ? 2800 : 1800, .7, .03, .06); } else audio.tone(500, .18, .06); garage.say(['Oddiy koʻrish', 'Tungi koʻrish', 'Issiqlik kamerasi'][m]); };
  N.tick = dt => {
    if (N.mode && !mine()) N.set(0); glowIn = Math.min(1, glowIn + dt / .45); rise += cl((N.mode && drive.on ? 1 : 0) - rise, -2.4 * dt, 2.4 * dt); pod.visible = rise > .01 && !(mine() && drive.cam) && !(drive.v && drive.v.sees); pod.scale.set(1, Math.max(.05, rise), 1); lens.emissiveIntensity = 3.2 * rise; const sees = drive.on && drive.v.sees ? drive.v : bag.look ? bag.eye : null; if (!N.mode && !sees) return;
    if ((hudT -= dt) > 0) return; hudT = .05; camera.getWorldDirection(Dv); const a = (Math.atan2(Dv.x * Math.sin(AZ_X * D2R) + Dv.z * Math.sin(AZ_Z * D2R), Dv.x * Math.cos(AZ_X * D2R) + Dv.z * Math.cos(AZ_Z * D2R)) / D2R + 360) % 360; tape.style.transform = `translateX(${(-(a + 180) * STEP).toFixed(1)}px)`;
    if ((farT -= .05) < 0) { farT = .2; P.copy(camera.position); P.y += HT(walk.p.x, walk.p.z); const w = sees || o, skip = drive.cam || sees ? 4 : hyp(P.x - o.x, P.z - o.z) + 4; P.addScaledVector(Dv, skip); const h = gun.ray(P, Dv, 1800), s = h ? Math.round(hyp(h.x - w.x, h.y - w.y - HT(w.x, w.z) - 3, h.z - w.z) / 2) + ' m' : '– m'; if (far.textContent !== s) far.textContent = s; const q = (N.mode === 1 ? 'Tungi koʻrish' : N.mode ? 'Issiqlik kamerasi' : sees === bag.eye ? 'Durbin' : 'Kamera') + (sees ? sees.zoomT || '' : '') + (N.mode && N.count ? ` · ${N.count} ta issiq obyekt` : ''); if (q !== last) txt.textContent = last = q; }
  };
  addEventListener('keydown', e => { if (e.code === 'KeyQ' && drive.v === o && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) N.next(); }); $('rbNv').addEventListener('pointerdown', e => { e.preventDefault(); N.next(); });
  { const e = o.exit; o.exit = () => { e(); N.set(0); }; } N.put = put; N.heat = rt; N.pod = pod; return N;
})();
