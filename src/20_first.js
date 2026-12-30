/* ============================== the first picture ==============================
   The campus can be seen and turned as soon as it stands; Tashkent, the metro and the vehicles arrive while you look at it. */
let tashAt = 0, lodAt = [1e9, 0, 0], LIFT = 0, VIEWY = 0; const ORGS = [[24000, 11000], [36000, 19000], [47000, 30000], [59000, 30000], [72000, 32000], [52000, 43000], [66000, 43000], [36000, 34000], [-30000, -26000], [-44000, -37000], [-56000, -49000], [-57000, -62000], [-75000, -65000], [-50000, -76000]];
/* what is near enough to be drawn from this place */
let dimAt = true; const farRides = [];                       // vehicles that are not drawn from far away
function inView(c, flatY) {
  const dim = NIGHT.uNi.value < .03; if (dim !== dimAt || Math.hypot(c.x - lodAt[0], c.y - lodAt[1], c.z - lodAt[2]) > 6) {
    lodAt = [c.x, c.y, c.z]; dimAt = dim; let lowest = 1e9; for (let i = 0; i < 17; i++) { const a = i * 2.4, r = i * 330; lowest = Math.min(lowest, HT(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r)); } const vy = Math.max(flatY, (c.y - lowest) * .8); VIEWY = vy;   // how far down one looks from here
    for (const m of LODS) { const d = Math.hypot(c.x - m.x, flatY - 12, c.z - m.z) - m.r; m.o.visible = m.lod === LOD_FAR ? d > FAR_FROM - 4 && d < 15000 + Math.max(0, vy - 12) * 12 : d < LOD_RANGE[m.lod]; }
    scene.fog.density = (WX.base = .000085 * (1 - .5 * THREE.MathUtils.smoothstep(vy, 1200, 6000))) * WX.fog; for (const f of FARC) f.o.visible = Math.hypot(c.x - f.x, flatY, c.z - f.z) < f.far + (f.up ? Math.max(0, vy - 12) * f.up : 0); { const R = 5600 + Math.max(0, vy - 12) * 15; for (const [a, b, x, z, h] of LANDS) b.visible = !(a.visible = Math.hypot(c.x - x, c.z - z) - h < R); for (const m of LAND1) m.visible = true; for (const B of LANDB) if (B.m.visible = Math.hypot(c.x - B.x, c.z - B.z) - B.h > R) for (const m of B.l) m.visible = false; }
    for (const o of farRides) if (!o.hid) o.g.visible = drive.v === o || Math.hypot(c.x - o.x, flatY, c.z - o.z) < 4500; DYN.children = DYNL.filter(o => o.visible); pieces.plan(c, flatY, vy);
  }
}
{
  const ld = document.getElementById('loading'), chip = document.createElement('div'); chip.id = 'boot'; chip.textContent = 'Toshkent yuklanmoqda…';
  let seen = 0, cost = 0; const early = () => { const t0 = performance.now(); if (!controls.update() && !pieces.wait && t0 - seen < cost * 12) return;      // a slow device needs its time for loading
    const c = camera.position, t = controls.target, flatY = c.y; LIFT = HT(t.x, t.z); c.y += LIFT; CAMU.value.copy(c); clock.value = (performance.now() / 1000) % 3600; inView(c, flatY); pieces.tick(); aimShadow(t.x, t.z, THREE.MathUtils.clamp(Math.hypot(c.x - t.x, flatY - t.y, c.z - t.z) * .75, 130, 600));
    farCam.fov = camera.fov; farCam.aspect = camera.aspect; if (camera.view && camera.view.enabled) { const v = camera.view; farCam.setViewOffset(v.fullWidth, v.fullHeight, v.offsetX, v.offsetY, v.width, v.height); } else farCam.clearViewOffset(); farCam.position.set(c.x / 2000, c.y / 2000, c.z / 2000); farCam.quaternion.copy(camera.quaternion); farCam.updateProjectionMatrix(); post.begin(); renderer.clear(); renderer.render(farScene, farCam); renderer.clearDepth(); renderer.render(scene, camera); post.end(camera); c.y = flatY; seen = performance.now(); cost = seen - t0; };
  if (document.body.classList.contains('home')) { camera.position.set(420, 150, 520); controls.target.set(60, 20, -60); controls.enabled = false; day.h = 17.9; day.apply(true); camera.lookAt(controls.target); controls.update(); }
  resize(); setFloor('all'); const c = camera.position; LIFT = HT(controls.target.x, controls.target.z); c.y += LIFT; inView(c, c.y - LIFT); pieces.work(STATIC ? 1e9 : 350); c.y -= LIFT; lodAt = [1e9, 0, 0]; lap('near');
  if (!STATIC) {
    // shaders are made side by side by the graphics driver instead of one after another in the first frame
    SAY.textContent = 'Grafika tayyorlanmoqda…'; post.begin(); try { await Promise.race([renderer.compileAsync(scene, camera), new Promise(f => setTimeout(f, 6000))]); } catch (e) {} renderer.setRenderTarget(null); lap('shaders');
    early(); document.body.append(chip); document.body.classList.add('early'); ld.classList.add('done'); renderer.setAnimationLoop(early); LATER.tick = () => progress(['tash', 'trees1'], 'Toshkent yuklanmoqda…'); lap('first');
  }
}
{ const chip = document.getElementById('boot'), say = SAY; if (chip) LATER.tick = () => { const a = ((got.tash || 0) + (got.trees1 || 0)) / (FILES.tash[1] + FILES.trees1[1]); chip.textContent = `Toshkent yuklanmoqda… ${Math.min(99, Math.round(a * 100))}%`; }; }
let breathAt = 0; const breath = n => { lap(n); return STATIC || performance.now() - breathAt < 40 ? null : new Promise(f => setTimeout(() => { breathAt = performance.now(); f(); }, 0)); };
const [TASHB, TREES1] = await Promise.all([LATER.tash, LATER.trees1]); if (!STATIC) await new Promise(f => setTimeout(f, 30)); TREES.add(TREES1); lap('later');

