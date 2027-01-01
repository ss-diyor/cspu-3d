
/* ============================== walk mode ============================== */
/* collision boxes may be turned; they are found through a hash of 6-stud cells */
const CB = new Float32Array(COL), NB = CB.length / 8, BK = 6, HASH = new Map();
const BF = 40, HASHF = new Map();                      // the town outside the campus: wide cells
for (let i = 0; i < NB; i++) {
  const o = i * 8, ex = Math.abs(CB[o + 6]) * CB[o + 3] + Math.abs(CB[o + 7]) * CB[o + 5], ez = Math.abs(CB[o + 7]) * CB[o + 3] + Math.abs(CB[o + 6]) * CB[o + 5];
  const out = (Math.abs(CB[o]) > 420 || Math.abs(CB[o + 2]) > 420) && Math.abs(CB[o] - SC.ox) + Math.abs(CB[o + 2] - SC.oz) > 260, B = out ? BF : BK, H = out ? HASHF : HASH;
  for (let bx = Math.floor((CB[o] - ex) / B); bx <= Math.floor((CB[o] + ex) / B); bx++) for (let bz = Math.floor((CB[o + 2] - ez) / B); bz <= Math.floor((CB[o + 2] + ez) / B); bz++) {
    const k = bx * 8192 + bz; let a = H.get(k); if (!a) H.set(k, a = []); a.push(i);
  }
}
COL.length = 0;
const STAMP = new Uint32Array(NB), HH = [[BK, HASH], [BF, HASHF]]; let stampN = 1;
let CARGO = null;               // crates that the robot carries about (41_robot)
let PR = 0.55; const PH = 3.4, EYE = 3.2, STEP = 0.95;
/* height of the roof over a point, counted like everything else from the ground there; 0 without a roof */
const hipY = (h, x, z) => { const dx = x - h[0], dz = z - h[1], a = h[4] - Math.abs(dx * h[2] - dz * h[3]), b = h[5] - Math.abs(dx * h[3] + dz * h[2]); return a < 0 || b < 0 ? -1e9 : h[6] + h[7] * Math.min(a, b); };
function roofY(x, z) { let t = -1e9; for (const h of HIPS) if (Math.abs(x - h[0]) < 110 && Math.abs(z - h[1]) < 110) t = Math.max(t, hipY(h, x, z)); for (const b of BLD_AT(x, z)) if (b.hip) t = Math.max(t, hipY(b.hip, x, z)); else if (b.flat && nearBox(b, x, z, 0) && inPoly(x, z, b.P)) t = Math.max(t, b.flat); return t < -1e8 ? 0 : t - HT(x, z); }
/* highest top of boxes touching the body when its feet are at fy (null if free) */
function hitTop(x, fy, z, h = PH) {
  stampN++; let top = null; const y0 = fy + 0.02, y1 = fy + h;
  for (const [B, H] of HH) for (let bx = Math.floor((x - PR) / B); bx <= Math.floor((x + PR) / B); bx++) for (let bz = Math.floor((z - PR) / B); bz <= Math.floor((z + PR) / B); bz++) {
    const a = H.get(bx * 8192 + bz); if (!a) continue;
    for (const i of a) {
      if (STAMP[i] === stampN) continue; STAMP[i] = stampN; const o = i * 8; if (CB[o + 1] >= y1 || CB[o + 4] <= y0) continue;
      const dx = x - CB[o], dz = z - CB[o + 2], c = CB[o + 6], s = CB[o + 7];
      if (Math.abs(dx * c - dz * s) < CB[o + 3] + PR && Math.abs(dx * s + dz * c) < CB[o + 5] + PR) top = top === null ? CB[o + 4] : Math.max(top, CB[o + 4]);
    }
  }
  { const t = tash.hit(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (TRK.rail !== null) { const t = TRK.rail.hit(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (ROPE.r !== null) { const t = ROPE.r.hit(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (SHIP.r !== null) { const t = SHIP.r.hit(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (AVIA.raft !== null) { const t = AVIA.raft(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (AVIA.r !== null) { const t = AVIA.r.hit(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (HOLD !== null) { const t = HOLD.hit(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (CARGO !== null) { const t = CARGO(x, fy, z, h); if (t !== null) top = top === null ? t : Math.max(top, t); }
  if (fy > 6) { const r = roofY(x, z); if (r > y0 && r - 1.6 < y1) top = top === null ? r : Math.max(top, r); }
  const g = groundAt(x, z, fy); if (g > y0) top = top === null ? g : Math.max(top, g);
  const dk = deckAt(x, z, fy); if (dk !== null && dk > y0 && (deckSolid || dk - 3.4 < y1)) top = top === null ? dk : Math.max(top, dk);
  const l = gates.hit(x, fy, z, h); if (l !== null) top = top === null ? l : Math.max(top, l);
  return top;
}
const walk = { on: false, p: new THREE.Vector3(), vy: 0, ground: false, yaw: 0, pitch: 0, keys: new Set(), joy: { x: 0, y: 0 }, locked: false, bob: 0, saved: null, t: 0, jumpReq: false, look: null };
const SPAWN = { x: 0, y: 0.5, z: 76, yaw: 0 };
function walkReset() { metro.quit(); missions.quit(); drive.home(); walk.p.set(SPAWN.x, SPAWN.y, SPAWN.z); walk.vy = 0; walk.yaw = SPAWN.yaw; walk.pitch = -0.05; }
/* water is crossed only where a road or a path runs over it */
const inWater = (x, z) => WATER_AT(x, z).some(w => nearBox(w, x, z, 0) && inPoly(x, z, w.P)) && !ROADS_AT(x, z).some(r => nearBox(r, x, z, r.w) && segDist(x, z, r.P) < r.w / 2 + 1);
/* ditches, brooks and canals up to 20 m wide are shallow: people and vehicles go through them. Rivers and lakes are deep: there you swim, and vehicles need a bridge */
/* the reservoir is kept in squares of 600 m: where two of them meet there is no shore */
const seam = (a, b) => [0, 1].some(i => a[i] === b[i] && Math.abs(a[i] / 1200 - Math.round(a[i] / 1200)) < .002), bankD = (w, x, z) => { if (w.riv) { let m = 1e9; for (const s of RIV.shore(w)) m = Math.min(m, segDist(x, z, s)); return m; } if (w.nar || w.a > -28000) return segDist(x, z, w.C); if (!w.S) { w.S = []; for (let i = 1; i < w.C.length; i++) if (!seam(w.C[i - 1], w.C[i])) w.S.push([w.C[i - 1], w.C[i]]); } let m = 1e9; for (const s of w.S) m = Math.min(m, segDist(x, z, s)); return m; };
const WADE = 40, narrow = w => w.nar ?? (() => { const P = w.P, n = P.length; let A = 0, L = 0; for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n]; A += a[0] * b[1] - b[0] * a[1]; L += Math.hypot(b[0] - a[0], b[1] - a[1]); } { A = Math.abs(A) / 2; const D = L * L / 16 - A; w.wide = D > 0 ? L / 4 - Math.sqrt(D) : Math.sqrt(A); } w.C = [...P, P[0]]; return w.nar = w.riv ? w.dp > 0 && w.dp < 2.7 : w.wide <= WADE; })();
const wetG = inWater;           // for aircraft: the water, unless a deck lies over it
const inDeep = (x, z) => { let wet = false; for (const w of WATER_AT(x, z)) if (!narrow(w) && nearBox(w, x, z, 0) && inPoly(x, z, w.P)) { wet = true; break; } return wet && inWater(x, z); };
const SWIM = 2.3; let swimmer = false;        // only somebody on foot sinks in deep water
{ let lx = NaN, lz = NaN, ls = false, lv = 0; FORD = (x, z) => {
  if (x === lx && z === lz && ls === swimmer) return lv; lx = x; lz = z; ls = swimmer; lv = 0; for (const w of WATER_AT(x, z)) if (nearBox(w, x, z, 0) && (narrow(w) || swimmer) && inPoly(x, z, w.P)) lv = Math.max(lv, Math.min(w.nar ? .55 + Math.min(.4, w.wide * .02) : SWIM, bankD(w, x, z) * (w.nar ? .42 : .7)));
  if (lv > 0 && !((deckAt(x, z) ?? 0) > 1.6)) for (const r of ROADS_AT(x, z)) if (nearBox(r, x, z, r.w)) { const d = segDist(x, z, r.P) - r.w / 2 - 1; if (d < 2.4) lv = Math.min(lv, Math.max(0, d * .42)); } return lv;
}; }
function tryMove(dx, dz) {
  const p = walk.p, nx = p.x + dx, nz = p.z + dz, d0 = deckAt(p.x, p.z, p.y), d1 = deckAt(nx, nz, p.y), py = p.y > .05 && (d0 !== null || d1 !== null || uni.on(p.x, p.z) || ROPE.r !== null && ROPE.r.on(p.x, p.z)) ? Math.max(0, p.y + HT(p.x, p.z) - HT(nx, nz)) : p.y;   // on a bridge the ground below does not count
  if (d0 !== null && d1 === null && Math.abs(p.y - d0) < 2 && py > 2.5) return false; if (traffic.hit(nx, nz, py) || drive.hit(nx, nz, py)) return false;
  const top = hitTop(nx, py, nz);
  if (top === null) { p.x = nx; p.z = nz; p.y = py; return true; }
  if (top - py <= STEP + (deckSolid ? .6 : 0) + (walk.swim ? 3.4 : 0) && (walk.ground || walk.vy > -7) && hitTop(nx, top, nz) === null) { p.x = nx; p.z = nz; p.y = top; return true; }
  return false;
}
const DRY = [];               // rooms with air below the level of the lake
function walkTick(dt) {
  if (metro.on) { missions.tick(Math.min(dt, .05)); return metro.step(dt); } gates.tick(Math.min(dt, .05)); garage.tick(Math.min(dt, .05)); missions.tick(Math.min(dt, .05)); if (drive.on) return drive.tick(dt); drive.foot();
  dt = Math.min(dt, 0.05);
  const k = walk.keys, p = walk.p;
  let f = 0, r = 0;
  if (k.has('KeyW') || k.has('ArrowUp')) f += 1;
  if (k.has('KeyS') || k.has('ArrowDown')) f -= 1;
  if (k.has('KeyD') || k.has('ArrowRight')) r += 1;
  if (k.has('KeyA') || k.has('ArrowLeft')) r -= 1;
  f += -walk.joy.y; r += walk.joy.x;
  const len = Math.hypot(f, r); if (len > 1) { f /= len; r /= len; }
  swimmer = true; { const d = p.y < -.08 && !(AVIA.r !== null && AVIA.r.dry && AVIA.r.dry(p.x, p.z, p.y)) && !DRY.some(f => f(p.x, p.z, p.y)) ? FORD(p.x, p.z) : 0; walk.swim = d > 1.5 && p.y < -1.3; walk.wade = !walk.swim && walk.ground ? d : 0; } const speed = (walk.mul || 1) * (walk.slow ? 4.5 : walk.duck > .5 ? 5 : walk.swim ? (k.has('ShiftLeft') || k.has('ShiftRight') || Math.hypot(walk.joy.x, walk.joy.y) > .92 ? 8.5 : 5.5) : (k.has('ShiftLeft') || k.has('ShiftRight') || Math.hypot(walk.joy.x, walk.joy.y) > 0.92 ? 19 : 8) * (walk.wade ? 1 - .45 * Math.min(1, walk.wade) : 1));
  const sy = Math.sin(walk.yaw), cy = Math.cos(walk.yaw);
  if (!(walk.fly && walk.fly(dt, f, r, sy, cy))) {
  let dx = (-sy * f + cy * r) * speed * dt, dz = (-cy * f - sy * r) * speed * dt;
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.3));
  for (let s = 0; s < steps; s++) { tryMove(dx / steps, 0); tryMove(0, dz / steps); }
  if (walk.swim) { const q = RIV.wet(p.x, p.z) ? RIV.flow(p.x, p.z) : null; if (q) { tryMove(q[0] * dt, 0); tryMove(0, q[1] * dt); } }      // the current carries you
  // gravity / jump
  if ((k.has('Space') || walk.jumpReq) && walk.ground) { walk.vy = 11; walk.ground = false; }
  walk.jumpReq = false;
  walk.vy -= 38 * dt;
  const dy = walk.vy * dt;
  if (dy < 0) {
    const top = hitTop(p.x, p.y + dy, p.z, -dy + 0.05);
    if (top !== null && top <= p.y + 0.05) { p.y = top; walk.vy = 0; walk.ground = true; }
    else { p.y += dy; walk.ground = false; }
    { const g = Math.min(0, groundAt(p.x, p.z, p.y)); if (p.y <= g) { p.y = g; walk.vy = 0; walk.ground = true; } }
  } else {
    if (hitTop(p.x, p.y + dy, p.z) !== null) walk.vy = 0; else p.y += dy;
  }
  } else walk.jumpReq = false;
  if (!inPoly(p.x, p.z, LIMIT)) { p.x = walk.ok[0]; p.z = walk.ok[1]; walk.edge = 2.5; } else { walk.ok = [p.x, p.z]; walk.edge = Math.max(0, (walk.edge || 0) - dt); }
  swimmer = false;
  const moving = len > 0.05 && walk.ground;
  walk.bob = moving ? walk.bob + dt * speed * 1.3 : walk.bob * 0.9;
  camera.position.set(p.x, p.y + (walk.dive ? bag.dive.eye : EYE - 1.25 * (walk.duck || 0)) + (walk.swim ? Math.sin(performance.now() / 700) * .09 : Math.sin(walk.bob) * 0.07), p.z); if (walk.swim !== walk.swam) { walk.swam = walk.swim; if (walk.swim) audio.splash(); }
  camera.rotation.set(walk.pitch, walk.yaw, 0, 'YXZ');
  if ((walk.t += dt) > 0.25) { walk.t = 0; document.getElementById('wkWhere').textContent = walk.edge > 0 ? 'Xarita chegarasi' : walk.dive ? 'Suv ostida · ' + placeAt(p.x, p.z) : walk.jet && walk.p.y > 8 && !insideMain() ? 'Osmonda · ' + placeAt(p.x, p.z) : whereAmI(); mood(insideMain() || (insideSchool(walk.p.x, walk.p.y, walk.p.z) || uni.inside(walk.p.x, walk.p.y, walk.p.z)) && !(drive.on && drive.v.air) ? 'in' : 'walk'); }
  drawMap(); navTick();
}
/* you can walk everywhere the map file covers, a little beyond its edge */
const LIMIT = pairsOf(CITY.limit);
function insideMain() { const { x, y, z } = walk.p; if (y > base(3) + FH * .6 || drive.on && drive.v.air) return false; return y > POD - 0.1 && ((x > XL && x < XR && z > ZB && z < ZF) || inDrum(x - 0.5, z - 0.5) || (Math.abs(x) < BW && z > BZ && z <= ZB)); }
function segDist(x, z, P) { let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], dx = P[i + 1][0] - a, dz = P[i + 1][1] - b, t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - a - dx * t, z - b - dz * t)); } return m; }
const NAMED = [...CITY_B.filter(b => b.name).map(b => ({ ...b, P: [...b.P, b.P[0]] })), (() => { const e = EF(); return { name: 'Turizm fakulteti, 2-kampus', ...withBox([e.w(0, 0), e.w(0, 129), e.w(90, 129), e.w(90, 0), e.w(0, 0)]) }; })(), (() => { const e = TF(); return { name: 'Tabiiy fanlar fakulteti', ...withBox([e.w(0, 0), e.w(162, 0), e.w(162, 34), e.w(0, 34), e.w(0, 0)]) }; })()];
function whereAmI() {
  const { x, y, z } = walk.p;
  if (insideMain()) {
    const fl = Math.max(0, Math.min(3, Math.floor((y - base(0) + 0.8) / FH))); let best = null;
    for (const s of S) { if (s.floor !== fl) continue; const [x0, x1, z0, z1] = s.rect; if (x >= x0 && x <= x1 && z >= z0 && z <= z1) { const a = (x1 - x0) * (z1 - z0); if (!best || a < best.a) best = { s, a }; } }
    if (!best && z < -4 && (x > 121 || x < -115 || Math.abs(x) < 10)) return `${fl + 1}-qavat · zinapoya`;
    return best ? (best.s.name.includes('-qavat') ? best.s.name : `${best.s.name} · ${fl + 1}-qavat`) : Math.abs(z) < 4 ? `${fl + 1}-qavat · daxliz` : Math.abs(x) > 22 ? `${fl + 1}-qavat · auditoriya` : `${fl + 1}-qavat`;
  }
  if (y > base(3) + FH * .6 && y < base(3) + FH + 9 && !walk.jet && (x > XL && x < XR && z > ZB && z < ZF || Math.abs(x) < BW && z > BZ && z <= ZB || inDrum(x - .5, z - .5))) return 'Universitet tomida';
  if (scSite(x, z)) return scWhere(x, y, z); { const u = uni.where(x, y, z); if (u) return u; } return placeAt(x, z);
}
const VILL = [['Chorvoq', -55173, -45025], ['Chorvoq', -54700, -48600], ['Bogʻiston', -75109, -63506], ['Boladala', -67483, -60589], ['Buloqsuv', -47985, -41669], ['Burchmullo', -56581, -73639], ['Chimboyliq', -38854, -27957], ['Chinorkent', -52547, -47121], ['Nanay', -80540, -65404], ['Novobod', -53306, -61309], ['Qizilsuv', -45942, -35213], ['Qoronqul', -44595, -37875], ['Sijjak', -73681, -59045], ['Xoʻjakent', -55375, -46690], ['Yakkatut', -59443, -69286], ['Yusufxona', -57204, -62830], ['Parchayuz', -34157, -36317], ['Obirahmat', -49577, -77993]];
const OLDTOWN = [[12811, 6007], [5979, -12809], [-12793, -5993], [-5960, 12824]];
function placeAt(x, z) {
  { const s = TRK.rail && TRK.rail.where({ x, z }); if (s) return `${s.name} bekati`; const r = ROPE.r && ROPE.r.where(x, z); if (r) return r; const q = SHIP.r && SHIP.r.where(x, z) || AVIA.r && AVIA.r.where(x, z); if (q) return q; }
  if (scSite(x, z)) return SC_NAME; { const q = poligon.where(x, z) || nuqta.where(x, z); if (q) return q; } if (aero.site(x, z)) return 'Aerodrom'; if (Math.hypot(x - MARINA.x, z - MARINA.z) < 95) return 'Qayiqlar pristani'; if (x < -47000 && Math.abs(HT(x, z) - DAM.lake) < .3 && WATER_AT(x, z).some(w => nearBox(w, x, z, 0) && inPoly(x, z, w.P))) return 'Chorvoq suv ombori';
  if (x < -53800 && x > -56400 && z < -49200 && z > -51000) { const [a, b] = damAt(x, z); if (a > 0 && a < DAM.L && b > 0 && b < 600) return 'Chorvoq toʻgʻoni'; }
  if (RIV.wet(x, z)) return RIV.name(x, z); if (Math.abs(x) < 14 && z > 48 && z < 80) return 'Asosiy darvoza'; if (t1Site(x, z)) return T1_NAME;
  let n = null, d = 16; for (const b of NAMED) { if (!nearBox(b, x, z, 16)) continue; const k = segDist(x, z, b.P); if (k < d) { d = k; n = b.name; } } if (n) return n + ' yonida';
  if (inPoly(x, z, CAMPUS)) return onTerrace(x, z) ? 'Universitet, yuqori hovli' : z < ZB ? 'Universitet bogʻi' : 'Universitet hovlisi';
  if (x > 9000 || z > 9000) { const t = tash.place(x, z); if (t && (x > 12000 || !inPoly(x, z, OLDTOWN))) return t; } d = 40; for (const r of ROADS_AT(x, z)) if (r.name && nearBox(r, x, z, 60)) { const k = segDist(x, z, r.P) - r.w / 2; if (k < d) { d = k; n = r.name; } }
  if (n) return n; for (const r of ROADS_AT(x, z)) if (r.rail && nearBox(r, x, z, 20) && segDist(x, z, r.P) < 14) return 'Temir yoʻl'; return inPoly(x, z, OLDTOWN) ? 'Chirchiq' : x < -28300 && x > -36500 && z < -20500 ? 'Gʻazalkent' : x > -36500 ? 'Boʻstonliq tumani' : (VILL.map(v => [Math.hypot(v[1] - x, v[2] - z), v[0]]).filter(v => v[0] < 1900).sort((a, b) => a[0] - b[0])[0] || [0, x < -47500 && z < -51500 ? 'Chorvoq suv ombori sohili' : 'Boʻstonliq tumani'])[1];
}
/* minimap: north is not up, you are; the letter shows where you look */
const mapC = document.getElementById('map'), mapX = mapC.getContext('2d'), compass = document.getElementById('compass'); let mapN = 0;
function drawMap() {
  if (mapN++ % 4) return; const x = mapX, s = 0.62, { x: px, z: pz } = walk.p;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = '#b4c197'; x.fillRect(0, 0, 340, 340); x.translate(170, 170); x.rotate(walk.yaw); x.scale(s, s); x.translate(-px, -pz);
  const path = P => { x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); };
  x.fillStyle = '#8fc06a'; path(CAMPUS); x.fill(); x.lineCap = 'round'; x.lineJoin = 'round';
  x.fillStyle = '#5f9fc0'; for (const w of WATER) if (nearBox(w, px, pz, 300)) { path(w.P); x.fill(); } if (Math.abs(px - MARINA.x) + Math.abs(pz - MARINA.z) < 900) { x.fillStyle = '#c39a68'; path(MARINA.poly); x.fill(); x.strokeStyle = '#c39a68'; x.lineWidth = 9; path([MARINA.walkA, MARINA.walkB]); x.stroke(); x.fillStyle = '#ffffff'; for (const o of boats.list) { const s = Math.sin(o.h), c = Math.cos(o.h), l = o.len / 2, w = o.w / 2; path([[l, 0], [l * .4, w], [-l, w], [-l, -w], [l * .4, -w]].map(([f, q]) => [o.x + s * f + c * q, o.z + c * f - s * q])); x.fill(); } }
  if (poligon.site(px, pz)) { const q = (l, c) => { x.fillStyle = c; path(l.map(p => poligon.w(...p))); x.fill(); }, r = (a, b, c, d) => [[a, c], [b, c], [b, d], [a, d]], { X, Z, HOUSE: H } = poligon; q(r(-X, X, -Z, Z), '#cdbf99'); q(r(-34, 34, -20, 20), '#8a949b'); q(r(H.x0, H.x1, H.z0, H.z1), '#b0935f'); for (const [k, L, c] of [['c20', 12.2], ['c40', 24.4], ['co', 12.2]]) for (const [a, , b, t, col] of poligon.inst[k]) { const u = Math.cos(t), v = Math.sin(t), h = L / 2; q([[-h, -2.5], [h, -2.5], [h, 2.5], [-h, 2.5]].map(([m, n]) => [a + m * u + n * v, b - m * v + n * u]), col); } for (const k of [0, 1]) q(r(k ? X - 14 : -X, k ? X : -X + 14, -20, 20), k ? '#d98a80' : '#86aede'); }
  if (aero.site(px, pz)) { x.fillStyle = '#d9d8d2'; path([[aero.S0, aero.T0], [aero.S1, aero.T0], [aero.S1, aero.T1 + 40], [aero.S0, aero.T1 + 40]].map(p => aero.w(...p))); x.fill(); } for (const b of buses.near) { const S = Math.sin(b.h), C = Math.cos(b.h); x.fillStyle = b.r.col; path([[12, 3.4], [12, -3.4], [-12, -3.4], [-12, 3.4]].map(([f, l]) => [b.x + S * f + C * l, b.z + C * f - S * l])); x.fill(); }
  for (const r of roadsIn(px, pz, 300)) { x.strokeStyle = r.rail ? '#6b6660' : r.cls < 2 ? '#ffd873' : r.cls > 5 ? '#e8e2d2' : '#ffffff'; x.lineWidth = r.rail ? 3 : Math.max(5, r.w * 0.9); path(r.P); x.stroke(); }
  x.fillStyle = '#b98f7a'; if (px > 5000) { for (const b of tash.around(px, pz, 280)) { path(b.P); x.fill(); } if (uni.at(px, pz)) { x.fillStyle = '#a8443f'; for (const b of uni.outline()) if (Math.abs(b.x - px) < 900) { path(b.P); x.fill(); } x.fillStyle = '#b98f7a'; } } for (const b of CITY_B) { if (Math.abs(b.cx - px) + Math.abs(b.cz - pz) > 560) continue; path(b.P); x.fill(); }
  x.fillStyle = '#a8443f'; x.fillRect(XL, ZB, XR - XL, ZF - ZB); x.fillRect(-BW, BZ, BW * 2, ZB - BZ); x.fillRect(-129, -136, 34, 113); x.beginPath(); x.arc(0, DZ, DR, 0, 7); x.fill(); { const q = route.active() && route.P ? route.pts(route.i, 2) : null; if (q) { x.strokeStyle = '#7a2bd0'; x.lineWidth = 7; path(q.slice(0, 260)); x.stroke(); } } if (px < -25000) for (const [a, b, c, d] of [[-25, 25, -100, 0], [-77, -48, -76, 29], [48, 77, -76, 29], [-48, -25, -52, -23], [25, 48, -52, -23]]) { path([[a, c], [b, c], [b, d], [a, d]].map(p => SC.w(...p))); x.fill(); } for (const b of NAMED.slice(-2)) { path(b.P); x.fill(); }
  if (nav.on) { let a = (nav.x - px) * s, b = (nav.z - pz) * s; const c = Math.cos(walk.yaw), q = Math.sin(walk.yaw), e = a * c - b * q, f = a * q + b * c, l = Math.hypot(e, f), k = Math.min(1, 146 / (l || 1)); x.setTransform(1, 0, 0, 1, 170 + e * k, 170 + f * k); x.fillStyle = '#7a2bd0'; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, 11, 0, 7); x.fill(); x.stroke(); }
  if (TRK.rail) TRK.rail.mini(x, path); if (ROPE.r) ROPE.r.mini(x, path); if (SHIP.r) SHIP.r.mini(x, path); if (AVIA.r) AVIA.r.mini(x, path); net.mini(x, px, pz, s); if (walk.on) { ARENA.mini(x, px, pz, s); bag.smoke.mini(x, px, pz, s); bag.portal.mini(x, px, pz, s); }
  x.setTransform(1, 0, 0, 1, 170, 170); x.fillStyle = '#1257c4'; x.strokeStyle = '#fff'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -17); x.lineTo(12, 13); x.lineTo(0, 6); x.lineTo(-12, 13); x.closePath(); x.stroke(); x.fill();
  const dx = -Math.sin(walk.yaw), dz = -Math.cos(walk.yaw), n = dx * Math.cos((0 - AZ_X) * D2R) + dz * Math.cos((0 - AZ_Z) * D2R), e = dx * Math.cos((90 - AZ_X) * D2R) + dz * Math.cos((90 - AZ_Z) * D2R);
  compass.textContent = ['Shimol', 'Shim-sharq', 'Sharq', 'Jan-sharq', 'Janub', 'Jan-gʻarb', 'Gʻarb', 'Shim-gʻarb'][Math.round((Math.atan2(e, n) / Math.PI * 4 + 8)) % 8];
}
function enterWalk() {
  if (walk.on) return;
  if (fp.on) exitFP(false);
  stopTour();
  walk.saved = { pos: camera.position.clone(), tgt: controls.target.clone() };
  start.hide(); walk.on = true; flight = null; controls.enabled = false;
  document.body.classList.add('walk'); if (coarse) document.body.classList.add('touch');
  for (const n of LAYER_NAMES) LAYERS[n].g.visible = true; renderer.shadowMap.needsUpdate = true;
  marker.visible = false; info.classList.remove('show');
  mood('walk'); walk.ok = [SPAWN.x, SPAWN.z];
  walkReset(); walk.ground = false; resize();
  document.getElementById('wkWhere').textContent = 'Asosiy darvoza';
}
function exitWalk() {
  if (!walk.on) return;
  metro.quit(); missions.quit(); missions.menu(false); drive.off(); walk.on = false; bigMap.clear(); walk.keys.clear(); walk.joy.x = walk.joy.y = 0;
  try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
  document.body.classList.remove('walk', 'touch', 'locked', 'free');
  controls.enabled = true;
  mood('out');
  camera.position.copy(walk.saved.pos); controls.target.copy(walk.saved.tgt);
  resize(); setFloor('all'); if (start.used) start.show();
}
function lockPointer() {
  if (coarse) return; document.body.classList.remove('free'); walk.lockAt = performance.now();
  try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {}
}
/* the browser refused to hold the mouse: play on, looking around by dragging */
document.addEventListener('pointerlockerror', () => { if (!walk.on) return; document.body.classList.add('free'); clearTimeout(walk.again); if (performance.now() - (walk.lockAt || 0) < 900) walk.again = setTimeout(() => { if (walk.on && !walk.locked && document.body.classList.contains('free') && !pause.on && !pause.panel()) try { const r = canvas.requestPointerLock(); if (r && r.catch) r.catch(() => {}); } catch (e) {} }, 1350); });      // right after Esc the browser refuses for a second
document.addEventListener('pointerlockchange', () => {
  document.body.classList.remove('free');
  walk.locked = document.pointerLockElement === canvas;
  document.body.classList.toggle('locked', walk.locked);
});
document.addEventListener('mousemove', e => {
  if (!walk.on || !walk.locked) return;
  const k = 0.0022 * (walk.sens || 1); walk.yaw -= e.movementX * k; walk.pitch = THREE.MathUtils.clamp(walk.pitch - e.movementY * k, -1.45, 1.45);
});
function walkPointerDown(e) { walk.look = { id: e.pointerId, x: e.clientX, y: e.clientY }; if (!walk.locked && !coarse) lockPointer(); }
function walkPointerMove(e) {
  if (!walk.look || walk.look.id !== e.pointerId || walk.locked) return;
  const dx = e.clientX - walk.look.x, dy = e.clientY - walk.look.y; walk.look.x = e.clientX; walk.look.y = e.clientY;
  walk.yaw -= dx * 0.005; walk.pitch = THREE.MathUtils.clamp(walk.pitch - dy * 0.005, -1.45, 1.45);
}
function walkPointerUp(e) { if (walk.look && walk.look.id === e.pointerId) walk.look = null; }
addEventListener('keydown', e => {
  if (!walk.on || bigMap.on) return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  walk.keys.add(e.code);
  if (e.code === 'KeyR') walkReset();
});
addEventListener('keyup', e => walk.keys.delete(e.code));
addEventListener('blur', () => walk.keys.clear());
document.getElementById('walkBtn').onclick = () => enterWalk();
// touch joystick + jump
(() => {
  const joy = document.getElementById('joy'), knob = joy.querySelector('i'); let id = null;
  const set = e => {
    const r = joy.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy; const m = Math.hypot(dx, dy), R = r.width / 2 - 10;
    if (m > R) { dx *= R / m; dy *= R / m; }
    knob.style.transform = `translate(${dx}px,${dy}px)`; walk.joy.x = dx / R; walk.joy.y = dy / R;
  };
  joy.addEventListener('pointerdown', e => { id = e.pointerId; joy.setPointerCapture(id); set(e); e.preventDefault(); });
  joy.addEventListener('pointermove', e => { if (e.pointerId === id) set(e); });
  const end = e => { if (e.pointerId !== id) return; id = null; knob.style.transform = ''; walk.joy.x = walk.joy.y = 0; };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
  document.getElementById('jumpBtn').addEventListener('pointerdown', e => { e.preventDefault(); walk.jumpReq = true; });
})();


const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 260, 16, 1, true).translate(0, 130, 0), new THREE.MeshBasicMaterial({ color: '#8a3be0', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false, fog: false, toneMapped: false })); beam.visible = false; beam.renderOrder = 5; scene.add(beam);
