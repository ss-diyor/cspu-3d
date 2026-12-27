/* ============================== start screen: the living world behind a menu, and the road from Tashkent to Chorvoq as the way to choose where to begin ============================== */
const start = (() => {
  const $ = i => document.getElementById(i), B = document.body, M = { on: false, used: B.classList.contains('home') }, PIN = n => bigMap.PINS.find(p => p.n.startsWith(n));
  /* x, z: middle of the picture; c: camera from there; t: where it looks; h: hour; go: where the game begins */
  const P = [
    { n: 'Toshkent markazi', f: 'Toshkentdan', x: 49508, z: 33454, c: [190, 78, 265], t: [-10, 14, 0], h: 19.6, go: 'metro', s: 'Amir Temur xiyoboni metrosi yonidan boshlaysiz. Metro va avtobus butun shaharga olib boradi.' },
    { n: 'Teleminora', f: 'Teleminoradan', x: 42547, z: 35721, c: [330, 105, 430], t: [0, 150, 0], h: 19.2, go: [42660, 35900], s: 'Toshkent teleminorasi etagidan boshlaysiz. Yonida kanal va keng yoʻllar bor.' },
    { n: 'Chirchiq', f: 'Chirchiqdan', x: 0, z: 0, c: [420, 150, 520], t: [60, 20, -60], h: 17.9, go: null, s: 'Universitet darvozasidan boshlaysiz. Mashina va skuter shu yerda turibdi.' },
    { n: 'Aerodrom', f: 'Aerodromdan', x: -8300, z: 3150, c: [-60, 58, -320], t: [30, 6, 60], h: 7.6, go: 'Aerodrom', s: 'Samolyotlar turgan maydondan boshlaysiz. Istalganiga chiqib uchsangiz boʻladi.' },
    { n: 'Gʻazalkent', f: 'Gʻazalkentdan', x: -32071, z: -22818, c: [430, 120, 330], t: [60, 10, 0], h: 18, go: [-31601, -23076], s: 'Bozor yonidan boshlaysiz. Yoʻl daryo boʻylab togʻlarga koʻtariladi.' },
    { n: 'Boʻstonliq tumani IM', f: 'Boʻstonliq tumani IMdan', x: -30205.85, z: -26364.6, c: [74, 38, 176], t: [-5, 20, 4], a: .09, h: 17.6, go: 'Boʻstonliq tumani IM', s: 'Maktab hovlisidan boshlaysiz. Ichiga kirib, sinflarni aylanib chiqsangiz boʻladi.' },
    { n: 'Chorvoq', f: 'Chorvoqdan', x: -55696, z: -50766, c: [-230, 55, 150], t: [60, 4, -10], h: 18.3, go: 'Qayiqlar', s: 'Pristandan boshlaysiz. Qayiq, kater va yaxta sizni kutib turibdi.' }];
  let sel = window.HMAT ?? 2, shown = 2, T = 0, busy = 0; const still = matchMedia('(prefers-reduced-motion:reduce)').matches, stops = [...$('hmStops').children];
  function mark() { const p = P[sel]; stops.forEach((b, i) => { b.setAttribute('aria-checked', i === sel); b.tabIndex = i === sel ? 0 : -1; }); $('hmText').textContent = p.s; $('hmFrom').textContent = p.f; }
  function place(i) { shown = i; const p = P[i]; T = 0; flight = null; if (!net.on && !missions.on) { day.h = p.h; day.goal = null; day.apply(true); } M.tick(0); if (p.n === 'Aerodrom') { for (let k = 0; k < jets.list.length; k++) jets.live(1); giant.live(.01); titan.live(.01); } LIFT = HT(controls.target.x, controls.target.z); }
  M.tick = dt => { T += still ? 0 : dt; const p = P[shown], a = (p.a || .16) * Math.sin(T * .055), k = innerWidth > 820 ? 1 : 1.35, c = Math.cos(a) * k, s = Math.sin(a) * k, x = p.c[0] - p.t[0], z = p.c[2] - p.t[2]; controls.target.set(p.x + p.t[0], p.t[1], p.z + p.t[2]); camera.position.set(controls.target.x + x * c + z * s, p.t[1] + (p.c[1] - p.t[1]) * k, controls.target.z - x * s + z * c); camera.lookAt(controls.target); };
  /* to another place: the picture goes dark until that place is built */
  function go(i, now) {
    sel = i; mark(); if (!M.on) return; if (i === shown && !now) return; const v = $('hmVeil'), id = ++busy; v.classList.add('on'); setTimeout(() => { if (id !== busy || !M.on) return v.classList.remove('on'); place(sel); const t0 = performance.now(); let ok = 0; const look = () => { if (id !== busy) return; ok = tash.wait || pieces.wait ? 0 : ok + 1; if (ok > 3 || performance.now() - t0 > 5000) v.classList.remove('on'); else setTimeout(look, 70); }; setTimeout(look, 150); }, now ? 0 : 310);
  }
  M.show = () => {
    if (M.on) return; stopTour(); if (fp.on) exitFP(false); if (walk.on) return exitWalk(); M.on = M.used = true; controls.enabled = false; setFloor('all'); info.classList.remove('show'); marker.visible = false; mood('out'); B.classList.add('home'); resize(); last(); stars(); mark(); go(sel, true); };
  M.hide = () => { if (!M.on) return; M.on = false; busy++; $('hmVeil').classList.remove('on'); helpUI.show(false); B.classList.remove('home'); controls.enabled = true; resize(); };
  /* begin: at the chosen place, or where the last walk ended */
  function begin(q) { enterWalk(); if (q) { walk.p.set(q[0], q[1] + .3, q[2]); walk.vy = 0; walk.ok = [q[0], q[2]]; walk.dry = null; if (q[3] !== undefined) walk.yaw = q[3]; walk.pitch = -.03; } lockPointer(); }
  M.play = () => { const p = P[sel]; if (!p.go) return begin(); const e = p.go === 'metro' && metro.entrances(metro.st.find(s => s.n === 'Amir Temur xiyoboni'))[0], a = e ? [e.x + e.s * 14, e.z + e.c * 14, e.a] : typeof p.go === 'string' ? PIN(p.go).at : p.go, q = bigMap.spot(a[0], a[1]); begin(q && [...q, a.length > 2 ? a[2] : Math.atan2(q[0] - p.x - p.t[0], q[2] - p.z - p.t[2]) || 0]); };
  const KEY = 'cspu3d-last'; function saved() { try { const q = JSON.parse(localStorage.getItem(KEY)); return q && [q.x, q.z, q.a].every(Number.isFinite) && inPoly(q.x, q.z, LIMIT) ? q : null; } catch (e) { return null; } }
  M.save = () => { if (!walk.on || metro.on || missions.on || drive.on && (drive.v.air || drive.v.boat || drive.v.pax) || !drive.on && (!walk.ground || walk.swim)) return; try { localStorage.setItem(KEY, JSON.stringify({ x: Math.round(walk.p.x * 10) / 10, z: Math.round(walk.p.z * 10) / 10, a: +(walk.yaw % (2 * Math.PI)).toFixed(2), n: placeAt(walk.p.x, walk.p.z) })); } catch (e) {} };
  setInterval(M.save, 6000); addEventListener('pagehide', M.save);
  function last() { const q = saved(); $('hmBack').hidden = !q; if (q) $('hmBack').lastElementChild.textContent = String(q.n || '').slice(0, 60); }
  function stars() { $('hmMis').lastElementChild.textContent = missions.stars ? `${missions.stars} yulduz, ${missions.list.length * 3} tadan` : `${missions.list.length} ta`; }
  M.back = () => { const q = saved(), s = q && bigMap.spot(q.x, q.z); begin(s ? [...s, q.a] : null); };

  $('hmPlay').addEventListener('click', () => { if (M.on) M.play(); }); $('hmBack').onclick = M.back; $('hmPal').onclick = () => net.panel(true); $('hmMis').onclick = () => missions.menu(true); $('hmMap').onclick = () => bigMap.open(); $('hmTour').onclick = () => { M.hide(); camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); day.h = 16; day.apply(true); LIFT = 0; };
  stops.forEach((b, i) => b.addEventListener('click', () => go(i)));
  for (const b of document.querySelectorAll('.hmArr')) b.onclick = () => go((sel + +b.dataset.d + P.length) % P.length);
  const snd = () => $('hmSound').setAttribute('aria-pressed', audio.on); $('hmSound').onclick = () => { audio.set(!audio.on); snd(); }; $('hmFull').onclick = () => { const d = document; d.fullscreenElement ? d.exitFullscreen() : d.documentElement.requestFullscreen && d.documentElement.requestFullscreen().catch(() => {}); }; if (!document.documentElement.requestFullscreen) $('hmFull').hidden = true;
  $('hmKeys').onclick = () => helpUI.show(true); const help = v => { helpUI.show(v); if (!v) $('hmKeys').focus(); };
  /* keys: arrows choose the place, Enter plays */
  addEventListener('keydown', e => { if (!M.on || bigMap.on) return; if (e.key === 'Escape' && (missions.open || net.open)) { missions.menu(false); if (net.open) net.panel(false); return e.stopImmediatePropagation(); } if (missions.open || net.open || e.ctrlKey || e.metaKey || e.altKey) return; const h = helpUI.on; if (e.key === 'Escape' && h) help(false); else if (!h && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); go((sel + (e.key === 'ArrowRight' ? 1 : P.length - 1)) % P.length); if (document.activeElement && document.activeElement.classList.contains('hmStop')) stops[sel].focus(); } else if (!h && e.key === 'Enter' && (!document.activeElement || document.activeElement === B)) M.play(); if (/^(Arrow|[0-4]$)/.test(e.key)) e.stopImmediatePropagation(); }, true);
  /* called once, when everything stands */
  M.ready = () => { B.classList.remove('hmwait'); if (!M.used) return; M.on = true; snd(); last(); stars(); mark(); if (sel !== shown) go(sel); if (window.HMGO) M.play(); };
  M.go = go; M.P = P; return M;
})();
