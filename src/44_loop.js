/* ============================== loop ============================== */
const v3 = new THREE.Vector3(); let stepDt = 0;
const far0 = camera.far;
/* one frame: far scenery first, then the world on a clean depth buffer */
function draw() {
  const c = camera.position; const away = Math.max(-c.x, c.x, c.z); if (away < 15800) { if (ORG.x) ORG.set(0, 0, 0); } else if (away > 16200 || ORG.x) { let b = null, m = ORG.x ? Math.hypot(c.x - ORG.x, c.z - ORG.z) - 1500 : 1e9; for (const o of ORGS) { const d = Math.hypot(c.x - o[0], c.z - o[1]); if (d < m) { m = d; b = o; } } if (b) ORG.set(b[0], 0, b[1]); }
  clock.value = STATIC ? 3 : (performance.now() / 1000) % 3600; { const n = performance.now(); life(STATIC ? 0 : stepDt); lifeAt = n; }
  if (metro.under) { metro.render(); return; }
  // from here on the camera stands in the real relief; the game itself counts height from the ground
  if (walk.on) LIFT = HT(walk.p.x, walk.p.z); else if (fp.on) LIFT = 0; else { const t = controls.target, h = HT(t.x, t.z); LIFT += (h - LIFT) * (STATIC || Math.abs(h - LIFT) > 900 ? 1 : .1); LIFT = Math.max(LIFT, HT(c.x, c.z) + 5 - c.y); } const flatY = c.y; c.y += LIFT; { const g = HT(c.x, c.z) + (walk.on ? .45 + Math.min(0, groundAt(c.x, c.z, flatY)) : 0); if (walk.on && !walk.dive && !walk.deep && c.y < g) c.y = g; }
  /* deep inside the ship nothing of the world outside can be seen */
  const deep = AVIA.r !== null && AVIA.r.deep && !post.wet;
  CAMU.value.copy(c); grass.update(c.x, c.z, !deep && walk.on && !metro.on && c.y - HT(c.x, c.z) < 16);
  inView(c, flatY);
  if (!STATIC && clock.value > 4 && !tash.wait) route.idle(3);
  { const n = performance.now(); tash.tick(c, Math.max(flatY, 0), Math.min(.1, (n - tashAt) / 1000)); uni.tick(c, Math.max(flatY, 0)); STATIC ? pieces.flush(c, flatY, VIEWY) : pieces.tick(); tashAt = n; }
  if (deep); else if (walk.on || fp.on) aimShadow(c.x, c.z, drive.on && drive.v.air && flatY > 45 ? (flatY > 220 ? 600 : 300) : 150); else { const t = controls.target; aimShadow(t.x, t.z, THREE.MathUtils.clamp(Math.hypot(c.x - t.x, flatY - t.y, c.z - t.z) * 0.75, 130, 600)); }
  farCam.fov = camera.fov; farCam.aspect = camera.aspect; if (camera.view && camera.view.enabled) { const v = camera.view; farCam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); } else farCam.clearViewOffset();
  farCam.position.set(c.x / 2000, c.y / 2000, c.z / 2000); farCam.quaternion.copy(camera.quaternion); farCam.updateProjectionMatrix();
  renderer.info.autoReset = false; renderer.info.reset(); post.begin(); renderer.clear(); if (!deep) { renderer.render(farScene, farCam); renderer.clearDepth(); } const off = []; if (deep) { const hide = o => { if (o.visible) { o.visible = false; off.push(o); } }; for (const o of scene.children) if (o.name === 'pieces' || o.name === 'ship') hide(o); for (const o of LAYERS.ground.g.children) if (o === DYN || o.isMesh && o.renderOrder < -40) hide(o); for (const o of AVIA.r.G.children) if (o !== AVIA.r.IL) hide(o); camera.far = 420; camera.updateProjectionMatrix(); } renderer.render(scene, camera); for (const o of off) o.visible = true; { const ao = post.ao; if (metro.tr || TRK.rail && TRK.rail.ride && !TRK.rail.view() || ROPE.r && ROPE.r.ride && !ROPE.r.view()) post.ao = false; post.end(camera); post.ao = ao; } if (deep) { camera.far = far0; camera.updateProjectionMatrix(); } c.y = flatY;
}
/* if the device cannot keep up, lower the resolution step by step */
let slow = 0;
function watchSpeed(dt) {
  if (dt > .2) return; const k = tash.wait || pieces.wait ? .008 : .03; slow += ((dt > .034 ? 1 : 0) - slow) * k; if (slow < .6) return;      // while new squares are being built the pace says little
  const ratio = v => { pixelRatio = v; renderer.setPixelRatio(v); resize(); };
  if (pixelRatio > 1.01) ratio(1); else if (tash.q > .5 && tash.live.size > 12) { tash.q *= .72; tash.again = true; } else if (post.ao) { post.ao = false; grass.less(); }
  else if (!post.low) { post.low = true; post.light(); if (sun.shadow.mapSize.x > 2048) { sun.shadow.mapSize.set(2048, 2048); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } shade.x = 1e9; } }
  else if (pixelRatio > .75) ratio(Math.max(.75, pixelRatio * .87)); else return; slow = 0;
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < 700 ? 52 : 38;
  if (typeof walk !== 'undefined' && walk.on) { camera.fov = w < 700 ? 80 : 72; camera.near = 0.2; camera.clearViewOffset(); camera.updateProjectionMatrix(); return; }
  if (typeof fp !== 'undefined' && fp.on) { camera.fov = fp.fov * (w < 700 ? 1.15 : 1); camera.near = 0.1; camera.clearViewOffset(); camera.updateProjectionMatrix(); return; }
  camera.near = 1.5;
  if (document.body.classList.contains('home')) { camera.setViewOffset(w, h, w > 820 ? -w * .13 : 0, h * (w > 820 ? .07 : -.17), w, h); camera.updateProjectionMatrix(); return; }
  let shift = 0, vshift = 0; const open = info.classList.contains('show');
  if (w > 820) shift = (300 - (open ? 336 : 0)) / 2;
  else if (open) vshift = h * 0.2;
  camera.setViewOffset(w, h, -shift, vshift, w, h);
  camera.updateProjectionMatrix();
}
new MutationObserver(resize).observe(info, { attributes: true, attributeFilter: ['class'] });
addEventListener('resize', resize); resize();
/* frames per second: the average of the last half second and the slowest one percent of the last ten seconds */
const fps = (() => {
  const el = document.getElementById('fps'), sw = document.getElementById('fpsSw'), num = el.querySelector('b'), low = el.querySelector('small'), KEEP = 10;
  let on = true, D = [], sum = 0, t = 0, n = 0, skip = true; try { on = localStorage.getItem('cspu3d-fps') !== '0'; } catch (e) {}
  const clear = () => { D = []; sum = t = n = 0; skip = true; };
  const ui = () => { el.classList.toggle('on', on); sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on); };
  const set = v => { on = v; try { localStorage.setItem('cspu3d-fps', v ? '1' : '0'); } catch (e) {} clear(); num.textContent = '–'; low.textContent = ''; ui(); };
  sw.onclick = e => { e.currentTarget.blur(); set(!on); };
  addEventListener('keydown', e => { if (e.code === 'KeyP' && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) set(!on); });
  document.addEventListener('visibilitychange', clear); ui();
  return { clear, get on() { return on; }, tick(dt) {
    if (!on || dt <= 0) return; if (skip) { skip = false; return; }               // the first interval spans the pause
    D.push(dt); sum += dt; while (sum > KEEP && D.length > 1) sum -= D.shift();
    t += dt; n++; if (t < .5) return;
    const f = Math.round(n / t); t = n = 0; num.textContent = f; el.classList.toggle('mid', f < 50 && f >= 30); el.classList.toggle('low', f < 30);
    if (sum < 2) return; const W = [...D].sort((a, b) => b - a).slice(0, Math.max(1, Math.round(D.length / 100))); low.textContent = 'eng past ' + Math.round(W.length / W.reduce((a, b) => a + b, 0));
  } };
})();
let lastNow = performance.now();
function frame(now) {
  const dt = (now - lastNow) / 1000; lastNow = now; stepDt = Math.max(0, Math.min(.1, dt));        // the city and you live by the same clock
  if (!STATIC) watchSpeed(dt);
  const held = pause.sync(); if (bigMap.on || missions.open || wardrobe.on || ARSENAL.on) { party.away(); fps.clear(); if (bigMap.on) net.big(); return; }                 // the map covers everything
  if (held && !net.on) { fps.clear(); if (pause.look()) { if (day.goal !== null) day.tick(Math.min(dt, .1)); stepDt = 0; draw(); } return; }      // alone the world stands still, with friends it goes on
  fps.tick(dt);
  net.tick(Math.min(dt, .1));
  if (walk.on) { walkTick(dt); gun.tick(Math.min(dt, .1)); semurg.arms.tick(Math.min(dt, .1)); tank.step(Math.min(dt, .1)); robot.step(Math.min(dt, .1)); robot.live(Math.min(dt, .1)); night.tick(Math.min(dt, .1)); party.frame(Math.min(dt, .1)); bag.tick(dt); waveFlag(now / 1000); draw(); net.tags(); return; }
  party.away(); if (flight) {
    let t = Math.min(1, (now - flight.start) / flight.dur); const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    camera.position.lerpVectors(flight.p0, flight.p1, e); controls.target.lerpVectors(flight.t0, flight.t1, e);
    if (t >= 1) flight = null;
  }
  if (start.on) start.tick(Math.min(dt, .1)); else if (fp.on) fpTick(now); else controls.update();
  waveFlag(now / 1000);
  if (marker.visible) marker.material.opacity = 0.25 + Math.sin(now / 300) * 0.12;
  draw(); net.tags();
  const w = innerWidth, h = innerHeight;
  if (!fp.on && !start.on) for (const s of S) {
    if (s.el.classList.contains('hide')) continue;
    v3.copy(s.anchor).project(camera);
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1;
    s.el.style.display = vis ? '' : 'none';
    if (vis) s.el.style.left = ((v3.x + 1) / 2 * w) + 'px', s.el.style.top = ((1 - v3.y) / 2 * h - 4) + 'px';
  }
}
lap('ready'); start.ready(); setFloor(curFloor); document.body.classList.remove('early'); { const b = document.getElementById('boot'); if (b) b.remove(); }
document.getElementById('ldText').textContent = `${PARTS.toLocaleString('ru-RU')} ta qism tayyor`;
setTimeout(() => document.getElementById('loading').classList.add('done'), 500);
if (STATIC) {
  window.__info = () => ({ ...renderer.info.render, geos: renderer.info.memory.geometries, col: NB });
  window.__t = { HIGH, nuqta, poligon, ARENA, BOTS, RANGE, ARSENAL, SEA, SUBS, semurg, avia, AVIA, AVDECK: (...a) => AVDECK(...a), map: bigMap, mapFind, WGS, sani, RIV, bag, cabin, sling, HOLD, pause, audio, night, titan, giant, robot, ship, SHIP, team, rope, ROPE, rail, TRK, HT, tank, helpUI, start, net, party, gun, figures, grass, uni, tash, metro, route, bigMap, jets, aero, buses, busStops, inPoly, missions, roofY, HIPS, garage, heli, para, fleet, boats, MARINA, TL, HT, TR, deckAt, damAt, damW, DAM, DECKS, damY, lift: () => LIFT, FARC, pieces, TREES, SC, scIn, scLocal, farScene, ORG, DYNL, CITY, plane, WATER, inWater, CITY_R, CITY_B, CARS_AT, LIMIT, gates, hitTop, drive, day, traffic, audio, NIGHT, LAMPS, scene, renderer, post, camera, walk, bigMap, nav, whereAmI, placeAt };
  window.__life = life; window.__stp = dt => { walkTick(dt); gun.tick(Math.min(dt, .1)); semurg.arms.tick(Math.min(dt, .1)); tank.step(Math.min(dt, .1)); robot.step(Math.min(dt, .1)); robot.live(Math.min(dt, .1)); night.tick(Math.min(dt, .1)); party.frame(Math.min(dt, .1)); bag.tick(dt); }; window.__slow = () => { slow = 1; watchSpeed(.1); return [post.ao, post.low, pixelRatio, grass.mesh.geometry.instanceCount]; }; window.__day = (h, sec) => { if (h !== undefined && h !== null) { day.h = h; day.goal = null; day.apply(true); } for (let k = 0; k < (sec || 0) * 30; k++) life(1 / 30); };
  window.__render = (opts) => { opts = opts || {};
    if (opts.floor !== undefined) setFloor(opts.floor);
    if (opts.scene !== undefined) { select(opts.scene, false); const v = viewFor(S[opts.scene]); camera.position.copy(v.pos); controls.target.copy(v.tgt); }
    if (opts.pos) { camera.position.set(...opts.pos); controls.target.set(...opts.tgt); }
    if (opts.walk) { enterWalk(); if (opts.wp) { walk.p.set(...opts.wp); } if (opts.yaw !== undefined) walk.yaw = opts.yaw; if (opts.pitch !== undefined) walk.pitch = opts.pitch; for (let i = 0; i < (opts.steps || 30); i++) { if (opts.keys) { walk.keys = new Set(opts.keys); } walkTick(1 / 30); } walk.keys.clear(); mapN = 0; drawMap(); lodAt[0] = 1e9; draw(); return JSON.stringify({ p: walk.p.toArray().map(v => +v.toFixed(2)), where: whereAmI(), ground: walk.ground }); }
    if (opts.fp !== undefined) { if (!fp.on) enterFP(opts.fp); else fpGo(opts.fp, true); if (opts.yaw !== undefined) fp.yaw = opts.yaw; fp.anim = null; buildHots(opts.fp); fpTick(performance.now()); lodAt[0] = 1e9; draw(); fpTick(performance.now()); return PARTS; }
    if (!fp.on) controls.update(); frame(performance.now()); return PARTS;
  };
  window.__render();
} else {
  renderer.setAnimationLoop(frame);
}
