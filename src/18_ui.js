/* ============================== tour data ============================== */
const ORIG = 'https://cspu.uz/virtual-tur/yangi-bino';
const TILE = id => `https://cspu.uz/virtual-tours/yangi-bino/uz/tiles/${id}/1/f/0/0.jpg`;
const FLOOR_NAME = f => f < 0 ? 'Tashqarida' : `${f + 1}-qavat`;
const S = [
  ['0-asosiy-darvoza', 'Asosiy darvoza', -1, [-10, 10, 54, 62], 'Qora temir panjarali, oq ravoqli asosiy darvoza. Undan keng yoʻlak toʻgʻri binoning yarim doira shaklidagi shisha kirish qismiga va keng zinapoyaga olib boradi.', ['1-kirish-zali']],
  ['1-kirish-zali', 'Kirish zali', 0, [-20, 20, -5, 26], 'Binoning yuragi — ikki qavat balandlikdagi yorugʻ atrium. Naqshli pol, oq ustunlar, balkon chetlaridagi milliy girih naqshli bezak va katta qandil.', ['18-daxliz-1', '6-kutubxona-1chi-qavat', '2-kirish-zali-2chi-qavat', '0-asosiy-darvoza']],
  ['2-kirish-zali-2chi-qavat', 'Kirish zali, 2-qavat', 1, [-9, 9, -7, -4], 'Zinapoya maydonchasi. Bu yerdan ikki tomonga ajraladigan zinalar 3-qavatga olib chiqadi.', ['9-kirish-zali-3-qavat', '3-kirish-zali-2chi-qavat-2', '5-kirish-zali-2chi-qavat-4', '1-kirish-zali']],
  ['3-kirish-zali-2chi-qavat-2', 'Kirish zali, 2-qavat (2)', 1, [12, 21, -4, 16], 'Atrium balkonining janubiy tomoni: qizil divanlar va dam olish burchagi. Shu yerdan 2-qavat kutubxonasiga oʻtiladi.', ['4-kirish-zali-2chi-qavat-3', '7-kutubxona-2chi-qavat', '2-kirish-zali-2chi-qavat', '5-kirish-zali-2chi-qavat-4']],
  ['4-kirish-zali-2chi-qavat-3', 'Kirish zali, 2-qavat (3)', 1, [-12, 12, 16, 27], 'Balkonning kirish ustidagi qismi — atrium, zinapoya va pastki qavat shu yerdan yaxshi koʻrinadi.', ['5-kirish-zali-2chi-qavat-4', '3-kirish-zali-2chi-qavat-2']],
  ['5-kirish-zali-2chi-qavat-4', 'Kirish zali, 2-qavat (4)', 1, [-21, -12, -4, 16], 'Balkonning shimoliy tomoni: kulrang divan, gullar va atriumga qaragan shisha toʻsiq.', ['7-kutubxona-2chi-qavat', '4-kirish-zali-2chi-qavat-3', '2-kirish-zali-2chi-qavat', '3-kirish-zali-2chi-qavat-2']],
  ['6-kutubxona-1chi-qavat', 'Kutubxona, 1-qavat', 0, [-21, 21, -77, -20], 'Keng oʻquv zali: stollar, kitob javonlari, ustunlar va tepada 2-qavat galereyasining ochiq qismi.', ['1-kirish-zali']],
  ['7-kutubxona-2chi-qavat', 'Kutubxona, 2-qavat', 1, [-21, 21, -34, -20], 'Galereya qavati: oʻquv stollari, romb shaklidagi kitob vitrinasi va pastki zalga ochilgan maydon.', ['8-kutubxona-2chi-qavat-2', '3-kirish-zali-2chi-qavat-2', '5-kirish-zali-2chi-qavat-4']],
  ['8-kutubxona-2chi-qavat-2', 'Kutubxona, 2-qavat (2)', 1, [-21, 21, -77, -66], 'Galereyaning narigi tomoni — derazalar yonidagi tinch oʻqish stollari.', ['7-kutubxona-2chi-qavat']],
  ['9-kirish-zali-3-qavat', 'Kirish zali, 3-qavat', 2, [-21, 21, -6, 18], 'Uchinchi qavat zali. Bu yerdan Faollar zaliga ikki eshik — chap va oʻng tomondan kiriladi.', ['2-kirish-zali-2chi-qavat', '13-faollar-zali-on-tomoni-', '12-faollar-zali-chap-tomoni']],
  ['10-faollar-zali-yuqori-qismi', 'Faollar zali (yuqori qismi)', 2, [-15, 15, -40, -24], 'Zalning orqa, baland qatorlari: bu yerdan sahna toʻliq koʻrinadi.', ['11-faollar-zali-saxna', '12-faollar-zali-chap-tomoni', '13-faollar-zali-on-tomoni-']],
  ['11-faollar-zali-saxna', 'Faollar zali (sahna)', 2, [-20, 20, -77, -66], 'Sahna va katta ekran. Tadbirlar, uchrashuvlar va konsertlar shu yerda oʻtadi.', ['10-faollar-zali-yuqori-qismi', '12-faollar-zali-chap-tomoni', '13-faollar-zali-on-tomoni-']],
  ['12-faollar-zali-chap-tomoni', 'Faollar zali (chap tomoni)', 2, [-21, -15, -62, -24], 'Zalning chap tomoni: qator oʻrindiqlar va derazalardagi jigarrang pardalar.', ['9-kirish-zali-3-qavat', '10-faollar-zali-yuqori-qismi', '11-faollar-zali-saxna']],
  ['13-faollar-zali-on-tomoni-', 'Faollar zali (oʻng tomoni)', 2, [15, 21, -62, -24], 'Zalning oʻng tomoni — oʻrindiqlar sahna tomon pasayib boradi.', ['10-faollar-zali-yuqori-qismi', '12-faollar-zali-chap-tomoni', '11-faollar-zali-saxna', '9-kirish-zali-3-qavat']],
  ['14-komputor-xonasi-112', 'Kompyuter xonasi 112', 0, [49, 74, -18, -4], 'Uzun qatorli kompyuter stollari, interaktiv panel, doska va derazalar boʻyidagi alohida partalar.', ['18-daxliz-1']],
  ['15-komputor-xonasi-100', 'Kompyuter xonasi 100', 0, [22, 48, 4, 18], 'Kompyuter sinfi: ikki qator monitorlar, oʻqituvchi stoli va interaktiv panel.', ['18-daxliz-1']],
  ['16-komputor-xonasi-113', 'Kompyuter xonasi 113', 0, [75, 100, -18, -4], 'Kompyuter sinfi: qator kompyuterlar va devordagi rangli bezaklar.', ['19-daxliz-2']],
  ['17-komputor-xonasi-114', 'Kompyuter xonasi 114', 0, [101, 120, -18, -4], 'Kompyuter sinfi: uzun stollar, monitorlar va interaktiv panel.', ['19-daxliz-2']],
  ['18-daxliz-1', 'Daxliz 1', 0, [22, 74, -3, 3], '1-qavat yoʻlagi: 100 va 112-xonalarga eshiklar, devorlarda rasmlar, kirish zaliga chiqish.', ['1-kirish-zali', '14-komputor-xonasi-112', '15-komputor-xonasi-100', '19-daxliz-2']],
  ['19-daxliz-2', 'Daxliz 2', 0, [75, 120, -3, 3], 'Yoʻlakning davomi: shisha eshikdan keyin 113 va 114-xonalar.', ['17-komputor-xonasi-114', '16-komputor-xonasi-113', '18-daxliz-1']],
].map(([id, name, floor, rect, desc, links], idx) => {
  const [x0, x1, z0, z1] = rect, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
  const y = floor < 0 ? 0.4 : base(floor) + 0.4;
  return { idx, id, name, floor, rect, desc, links, cx, cz, y, labelY: y + (idx >= 10 && idx <= 13 ? 6 : 3.6) };
});
const BY_ID = Object.fromEntries(S.map(s => [s.id, s]));
/* 360° viewpoints: eye x, z, look-at x, z, extra floor height */
const PANO = [
  [0, 41, 0, 0, 0], [0, 10, 0, -10, 0], [0, -5.4, 0, 10, 0], [16.5, 6, 0, 5, 0], [0, 19.5, 0, 0, 0], [-16.5, 6, 0, 5, 0],
  [0, -29.5, 0, -60, 0], [0, -24, 0, -60, 0], [0, -69, 0, -30, 0], [0, 4, 0, -10, 0],
  [0, -26.5, 0, -70, 3.9], [0, -67.5, 0, -30, 1.2], [-17.8, -44, -4, -72, 0], [17.8, -44, 4, -72, 0],
  [72.6, -6, 52, -12, 0], [46.6, 6, 25, 12, 0], [98.6, -6, 78, -12, 0], [118.8, -6, 103, -12, 0], [44, 0, 22, 0, 0], [99, 0, 121, 0, 0],
];
S.forEach((s, i) => { const [px, pz, lx, lz, ex] = PANO[i]; s.eye = new THREE.Vector3(px, s.y + ex + 3.3, pz); s.look = [lx, lz]; });
const TOUR_ORDER = [0, 1, 18, 15, 14, 19, 16, 17, 6, 2, 3, 7, 8, 4, 5, 9, 12, 10, 11, 13];

/* camera viewpoints */
function viewFor(s) {
  if (s.floor < 0) return { pos: new THREE.Vector3(26, 17, 104), tgt: new THREE.Vector3(0, 8, 30) };
  const [x0, x1, z0, z1] = s.rect, size = Math.max(x1 - x0, z1 - z0), dist = THREE.MathUtils.clamp(size * 1.15 + 24, 34, 96);
  const dir = new THREE.Vector3(s.cx > 40 ? -0.2 : 0.18, 1.1, 0.75).normalize(), tgt = new THREE.Vector3(s.cx, s.y + 1.2, s.cz);
  return { pos: tgt.clone().addScaledVector(dir, dist), tgt };
}

/* ============================== floors visibility ============================== */
let curFloor = 'all';
function mood(k) {
  if (mood.k === k) return; mood.k = k; day.inside = k === 'in'; day.light();
}
function setFloor(f) {
  curFloor = f;
  const top = f === 'all' ? 99 : f;
  FL.forEach((ln, i) => LAYERS[ln].g.visible = i <= top);
  LAYERS.roof.g.visible = f === 'all';
  document.querySelectorAll('.fb').forEach(b => b.classList.toggle('on', b.dataset.f === String(f)));
  refreshLabels(); renderer.shadowMap.needsUpdate = true;
}

/* ============================== UI ============================== */
const placeList = document.getElementById('placeList');
const GROUPS = [[-1, 'Tashqarida', C.green], [0, '1-qavat', C.red], [1, '2-qavat', C.blue], [2, '3-qavat', C.orange]];
for (const [f, title, col] of GROUPS) {
  const h = document.createElement('div'); h.className = 'grp'; h.innerHTML = `<i style="background:${col}"></i>${title}`; placeList.append(h);
  for (const s of S.filter(s => s.floor === f)) {
    const b = document.createElement('button'); b.className = 'pl'; b.dataset.i = s.idx;
    b.innerHTML = `<b>${s.idx + 1}</b><span>${s.name}</span>`;
    b.onclick = () => { stopTour(); go(s.idx); if (innerWidth <= 820) document.getElementById('places').classList.remove('open'); };
    placeList.append(b);
  }
}
document.getElementById('count').textContent = `${S.length} ta`;
/* other campus buildings: camera only */
const CAMPUS_B = [['Turizm fakulteti, 2-kampus', 160, 20, -108, 1], ['Tabiiy fanlar fakulteti', 66, 18, -225, 1], ['Aniq fanlar fakulteti', -235, 14, -45, -1], ['№2 talabalar turar joyi', -190, 16, -275, -1], ['№3 talabalar turar joyi', -115, 16, -425, 1], ['№4 talabalar turar joyi', -60, 22, -298, 1]];
{
  const h = document.createElement('div'); h.className = 'grp'; h.innerHTML = `<i style="background:${C.gold}"></i>Kampus binolari`; placeList.append(h);
  CAMPUS_B.forEach(([name, x, y, z, s]) => { const b = document.createElement('button'); b.className = 'pl'; b.innerHTML = '<b>▪</b><span></span>'; b.lastChild.textContent = name;
    b.onclick = () => { stopTour(); if (fp.on) exitFP(false); setFloor('all'); info.classList.remove('show'); marker.visible = false; flyTo({ pos: new THREE.Vector3(x + 90 * s, y + 80, z + 150), tgt: new THREE.Vector3(x, y * 0.5, z) }, 1800); if (innerWidth <= 820) document.getElementById('places').classList.remove('open'); };
    placeList.append(b); });
}

const labelsEl = document.getElementById('labels');
for (const s of S) {
  const b = document.createElement('button'); b.className = 'lab hide'; b.innerHTML = `<i></i>${s.name}`;
  b.onclick = () => { stopTour(); go(s.idx); }; labelsEl.append(b); s.el = b; s.anchor = new THREE.Vector3(s.cx, s.labelY, s.cz);
}
function labelVisible(s) { return curFloor === 'all' ? s.floor < 0 : s.floor === curFloor; }
function refreshLabels() { for (const s of S) s.el.classList.toggle('hide', !labelVisible(s)); }

let current = -1;
const info = document.getElementById('info');
function select(i, fly = true) {
  const s = S[i]; current = i;
  if (fp.on) return fpGo(i);
  setFloor(s.floor < 0 ? 'all' : s.floor);
  document.querySelectorAll('.pl').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  for (const o of S) o.el.classList.toggle('on', o.idx === i);
  document.getElementById('infoTitle').textContent = s.name;
  document.getElementById('infoFloor').textContent = FLOOR_NAME(s.floor);
  document.getElementById('infoDesc').textContent = s.desc;
  const th = document.getElementById('thumb'), img = new Image();
  th.style.backgroundImage = 'none'; th.classList.remove('noimg');
  img.onload = () => { if (current === i) th.style.backgroundImage = `url(${img.src})`; };
  img.onerror = () => { if (current === i) th.classList.add('noimg'); };
  img.src = TILE(s.id);
  const lk = document.getElementById('infoLinks'); lk.innerHTML = '';
  for (const id of [...new Set(s.links)]) {
    const t = BY_ID[id]; if (!t) continue;
    const c = document.createElement('button'); c.className = 'chip'; c.textContent = t.name; c.onclick = () => { stopTour(); go(t.idx); }; lk.append(c);
  }
  info.classList.add('show');
  marker.position.set(s.cx, s.y + 0.05, s.cz);
  const [x0, x1, z0, z1] = s.rect; marker.scale.set(x1 - x0, 1, z1 - z0); marker.visible = true;
  if (fly) flyTo(viewFor(s));
}
document.getElementById('closeInfo').onclick = () => { info.classList.remove('show'); marker.visible = false; };
const stepIdx = d => { const k = TOUR_ORDER.indexOf(current); return TOUR_ORDER[(k + d + TOUR_ORDER.length) % TOUR_ORDER.length]; };
document.getElementById('next').onclick = () => { stopTour(); go(stepIdx(1)); };
document.getElementById('prev').onclick = () => { stopTour(); go(stepIdx(-1)); };
document.querySelectorAll('.fb').forEach(b => b.onclick = () => {
  stopTour(); if (fp.on) exitFP(false); const f = b.dataset.f === 'all' ? 'all' : +b.dataset.f; setFloor(f);
  if (f === 'all') { info.classList.remove('show'); marker.visible = false; flyTo(HOME); }
  else flyTo({ pos: new THREE.Vector3(24, base(f) + 190, 150), tgt: new THREE.Vector3(3, base(f), -22) });
});
document.getElementById('home').onclick = () => { stopTour(); if (fp.on) exitFP(false); setFloor('all'); info.classList.remove('show'); marker.visible = false; flyTo(HOME); };
document.getElementById('togglePlaces').onclick = () => document.getElementById('places').classList.toggle('open');

/* auto tour */
let tourTimer = null;
const playBtn = document.getElementById('play');
function stopTour() { if (tourTimer) { clearInterval(tourTimer); tourTimer = null; playBtn.classList.remove('on'); } }
playBtn.onclick = () => {
  if (tourTimer) return stopTour();
  playBtn.classList.add('on');
  go(current < 0 ? 0 : stepIdx(1));
  tourTimer = setInterval(() => go(stepIdx(1)), fp.on ? 6500 : 5200);
};
addEventListener('keydown', e => {
  if (typeof walk !== 'undefined' && walk.on) return;
  if (e.key === '0') document.querySelector('.fb[data-f="all"]').click();
  if (['1', '2', '3', '4'].includes(e.key)) document.querySelector(`.fb[data-f="${+e.key - 1}"]`).click();
  if (e.key === 'ArrowRight') document.getElementById('next').click();
  if (e.key === 'ArrowLeft') document.getElementById('prev').click();
});

/* selection marker */
const marker = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 1), new THREE.MeshBasicMaterial({ color: '#f5cd2f', transparent: true, opacity: 0.35, depthWrite: false }));
marker.visible = false; marker.renderOrder = 3; scene.add(marker);

/* picking rooms by click */
const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
const pickPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
function roomAt(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const cands = S.filter(labelVisible);
  for (const s of cands) {
    pickPlane.constant = -s.y; if (!ray.ray.intersectPlane(pickPlane, hit)) continue;
    const [x0, x1, z0, z1] = s.rect;
    if (hit.x >= x0 && hit.x <= x1 && hit.z >= z0 && hit.z <= z1) return s;
  }
  return null;
}
let down = null;
canvas.addEventListener('pointerdown', e => { if (walk.on) return walkPointerDown(e); down = [e.clientX, e.clientY]; if (fp.on) fpDown(e); });
canvas.addEventListener('pointerup', e => {
  if (walk.on) return walkPointerUp(e);
  if (fp.on) return fpUp(e);
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 5) return;
  const s = roomAt(e.clientX, e.clientY); if (s) { stopTour(); select(s.idx); }
});
canvas.addEventListener('pointermove', e => { if (walk.on) return walkPointerMove(e); if (fp.on) return fpMove(e); if (e.buttons) return; canvas.style.cursor = roomAt(e.clientX, e.clientY) ? 'pointer' : 'grab'; });

/* camera flight */
const HOME = { pos: new THREE.Vector3(150, 92, 232), tgt: new THREE.Vector3(-6, 14, -30) };
let flight = null;
function flyTo(v, dur = 1400) {
  flight = { p0: camera.position.clone(), t0: controls.target.clone(), p1: v.pos.clone(), t1: v.tgt.clone(), start: performance.now(), dur };
}
camera.position.copy(HOME.pos); controls.target.copy(HOME.tgt); controls.update();
controls.addEventListener('start', () => { flight = null; });


/* ============================== 360° walk mode ============================== */
const fp = { on: false, idx: -1, yaw: 0, pitch: 0, fov: 72, drag: null, vy: 0, vp: 0, anim: null, saved: null };
const hotsEl = document.getElementById('hots'), fadeEl = document.getElementById('fade');
const yawTo = (dx, dz) => Math.atan2(-dx, -dz);
const angDiff = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="#1d2430" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>';
let hots = [];
function go(i) { fp.on ? fpGo(i) : select(i); }
function setInfo(i) {
  const s = S[i];
  document.querySelectorAll('.pl').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
  document.getElementById('infoTitle').textContent = s.name;
  document.getElementById('infoFloor').textContent = FLOOR_NAME(s.floor);
  document.getElementById('infoDesc').textContent = s.desc;
  const lk = document.getElementById('infoLinks'); lk.innerHTML = '';
  for (const id of [...new Set(s.links)]) {
    const t = BY_ID[id]; if (!t) continue;
    const c = document.createElement('button'); c.className = 'chip'; c.textContent = t.name; c.onclick = () => { stopTour(); go(t.idx); }; lk.append(c);
  }
  document.getElementById('fpName').textContent = s.name;
  document.getElementById('fpFloor').textContent = FLOOR_NAME(s.floor);
}
function buildHots(i) {
  hotsEl.innerHTML = ''; hots = [];
  const s = S[i];
  for (const id of [...new Set(s.links)]) {
    const t = BY_ID[id]; if (!t) continue;
    const b = document.createElement('button'); b.className = 'hs';
    const tag = t.floor !== s.floor ? (t.floor > s.floor ? ' ↑ ' : ' ↓ ') + FLOOR_NAME(t.floor) : '';
    b.innerHTML = `<div class="ring">${ARROW}</div><span>${t.name}${tag}</span>`;
    b.onclick = e => { e.stopPropagation(); stopTour(); fpGo(t.idx); };
    hotsEl.append(b);
    const d = t.eye.clone().sub(s.eye), anchor = s.eye.clone();
    if (Math.abs(d.y) < 1) { const hz = new THREE.Vector3(d.x, 0, d.z); const L = hz.length(); hz.normalize(); anchor.addScaledVector(hz, Math.min(7, L * 0.6)).y -= 2.4; }
    else anchor.addScaledVector(d.normalize(), 7);
    hots.push({ el: b, anchor });
  }
}
function applyFPCam() {
  camera.rotation.set(fp.pitch, fp.yaw, 0, 'YXZ');
}
function enterFP(i) {
  if (fp.on) return fpGo(i);
  fp.saved = { pos: camera.position.clone(), tgt: controls.target.clone(), floor: curFloor };
  fp.on = true; flight = null; controls.enabled = false;
  document.body.classList.add('fp');
  for (const n of LAYER_NAMES) LAYERS[n].g.visible = true; renderer.shadowMap.needsUpdate = true;
  marker.visible = false;
  mood('in');
  document.getElementById('walkTxt').textContent = '3D modelga qaytish';
  resize();
  fpGo(i, true);
}
function exitFP(fly = true) {
  if (!fp.on) return;
  fp.on = false; fp.anim = null; controls.enabled = true;
  document.body.classList.remove('fp'); hotsEl.innerHTML = ''; hots = [];
  mood('out');
  document.getElementById('walkTxt').textContent = 'Ichkaridan koʻrish (360°)';
  camera.position.copy(fp.saved.pos); controls.target.copy(fp.saved.tgt);
  resize();
  if (fly && current >= 0) select(current); else setFloor(fp.saved.floor);
}
function fpGo(i, jump = false) {
  const s = S[i], prev = fp.idx >= 0 ? S[fp.idx] : null;
  current = i; fp.idx = i; setInfo(i);
  info.classList.add('show');
  hotsEl.classList.add('moving'); for (const h of hots) h.el.classList.add('hidden');
  const lookYaw = yawTo(s.look[0] - s.eye.x, s.look[1] - s.eye.z);
  const finish = () => { fp.anim = null; buildHots(i); };
  const near = prev && prev.floor === s.floor && prev.eye.distanceTo(s.eye) < 60 && prev.floor >= 0;
  if (jump || !prev || !near || STATIC) {
    const doJump = () => { camera.position.copy(s.eye); fp.yaw = lookYaw; fp.pitch = -0.08; applyFPCam(); finish(); };
    if (STATIC || jump) return doJump();
    fadeEl.classList.add('on');
    fp.anim = { kind: 'wait' };
    setTimeout(() => { doJump(); fadeEl.classList.remove('on'); }, 240);
    return;
  }
  const dir = yawTo(s.eye.x - prev.eye.x, s.eye.z - prev.eye.z);
  const dist = prev.eye.distanceTo(s.eye);
  const yDir = fp.yaw + angDiff(fp.yaw, dir);
  fp.anim = { kind: 'walk', p0: camera.position.clone(), p1: s.eye.clone(), y0: fp.yaw, y1: yDir, y2: yDir + angDiff(yDir, lookYaw), pt0: fp.pitch, start: performance.now(), dur: THREE.MathUtils.clamp(dist * 50, 700, 2200), done: finish };
}
function fpTick(now) {
  const a = fp.anim;
  if (a && a.kind === 'walk') {
    const t = Math.min(1, (now - a.start) / a.dur), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    const turn = Math.min(1, t * 2.5), sm = u => u * u * (3 - 2 * u);
    fp.yaw = t < 0.4 ? a.y0 + (a.y1 - a.y0) * sm(t / 0.4) : a.y1 + (a.y2 - a.y1) * sm((t - 0.4) / 0.6);
    fp.pitch = a.pt0 + (-0.06 - a.pt0) * turn;
    camera.position.lerpVectors(a.p0, a.p1, e);
    camera.position.y += Math.sin(t * Math.PI * Math.max(1, Math.round(a.dur / 350))) * 0.08;
    if (t >= 1) { camera.position.copy(a.p1); a.done(); }
  } else if (!fp.drag && (Math.abs(fp.vy) > 1e-4 || Math.abs(fp.vp) > 1e-4)) {
    fp.yaw += fp.vy; fp.pitch = THREE.MathUtils.clamp(fp.pitch + fp.vp, -1.35, 1.35); fp.vy *= 0.9; fp.vp *= 0.9;
  }
  applyFPCam();
  const w = innerWidth, h = innerHeight;
  for (const hs of hots) {
    v3.copy(hs.anchor).project(camera);
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.2 && Math.abs(v3.y) < 1.2 && !fp.anim;
    hs.el.classList.toggle('hidden', !vis);
    if (vis) { hs.el.style.left = ((v3.x + 1) / 2 * w) + 'px'; hs.el.style.top = ((1 - v3.y) / 2 * h) + 'px'; }
  }
}
function fpDown(e) { canvas.setPointerCapture?.(e.pointerId); fp.drag = { x: e.clientX, y: e.clientY }; fp.vy = fp.vp = 0; stopTour(); }
function fpMove(e) {
  if (!fp.drag || fp.anim) return;
  const k = 0.0042 * fp.fov / 72, dx = e.clientX - fp.drag.x, dy = e.clientY - fp.drag.y;
  fp.vy = dx * k; fp.vp = dy * k;
  fp.yaw += fp.vy; fp.pitch = THREE.MathUtils.clamp(fp.pitch + fp.vp, -1.35, 1.35);
  fp.drag = { x: e.clientX, y: e.clientY };
}
function fpUp() { fp.drag = null; }
canvas.addEventListener('wheel', e => {
  if (!fp.on || walk.on) return; e.preventDefault();
  fp.fov = THREE.MathUtils.clamp(fp.fov + e.deltaY * 0.04, 35, 95); resize();
}, { passive: false });
addEventListener('keydown', e => {
  if (!fp.on) return;
  if (e.key === 'Escape') exitFP();
  if (e.key === 'a' || e.key === 'A') fp.yaw += 0.15;
  if (e.key === 'd' || e.key === 'D') fp.yaw -= 0.15;
});
document.getElementById('walk').onclick = () => { stopTour(); if (fp.on) exitFP(); else if (current >= 0) enterFP(current); };
document.getElementById('fpExit').onclick = () => { stopTour(); exitFP(); };
canvas.addEventListener('dblclick', e => { if (fp.on) return; const s = roomAt(e.clientX, e.clientY); if (s) { stopTour(); select(s.idx, false); enterFP(s.idx); } });


