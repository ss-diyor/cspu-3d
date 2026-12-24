/* ============================== pieces of the world that exist only while they are near ==============================
   A set is a grid of squares. When you come near a square its meshes are made, a few milliseconds per frame, nearest first; when you leave they are thrown away. */
const pieces = (() => {
  const P = { made: 0, wait: 0, live: 0, ms: 4 }, G = new THREE.Group(), SETS = []; G.name = 'pieces'; G.matrixAutoUpdate = false; scene.add(G); let want = [], cx = 0, cz = 0;
  const key = (i, j) => (i + 2048) * 4096 + j + 2048;
  /* S: size of a square; far: seen up to here from its middle; up: more of it for every unit you are above the ground; make(data, X, Z): its meshes; look(i, j): data of a square, when there are too many squares to list */
  P.set = (S, far, up, make, look) => { const s = { S, far, up, make, look, home: false, M: new Map(), live: new Set(), max: far }; SETS.push(s); return s; };
  P.put = (s, i, j, d, far = s.far) => { const x = (i + .5) * s.S, z = (j + .5) * s.S; if (s.home && Math.hypot(x, z) < 1500 + s.S * .5) far += 1500; const p = { i, j, x, z, d, far, s, o: null, on: false }; s.M.set(key(i, j), p); s.max = Math.max(s.max, far); return p; };
  /* what stands around the campus is seen from farther away */
  P.town = s => { s.home = true; return s; };
  P.get = (s, i, j) => s.M.get(key(i, j));
  /* sort things into squares: at(item) gives its place */
  P.sort = (S, list, at) => { const M = new Map(); for (const e of list) { const [x, z] = at(e), i = Math.floor(x / S), j = Math.floor(z / S), k = key(i, j), a = M.get(k); a ? a[2].push(e) : M.set(k, [i, j, [e]]); } return [...M.values()]; };
  const drop = p => { for (const m of p.o) { G.remove(m); if (m.isInstancedMesh) m.dispose(); else { const t = m.geometry.userData.twin; if (t) { t.removeFromParent(); t.material.dispose(); } m.geometry.dispose(); } } p.o = null; p.on = false; p.s.live.delete(p); P.live--; if (p.s.look) p.s.M.delete(key(p.i, p.j)); };
  const show = (p, v) => { if (p.on === v) return; p.on = v; for (const m of p.o) m.visible = v; };
  P.plan = (c, y, vy) => {
    want = []; cx = c.x; cz = c.z; const dim = NIGHT.uNi.value < .03, h = Math.max(0, vy - 12);
    for (const s of SETS) { const ex = s.up * h, R = s.max + ex, S = s.S, i0 = Math.floor((cx - R) / S), i1 = Math.floor((cx + R) / S), j0 = Math.floor((cz - R) / S), j1 = Math.floor((cz + R) / S), see = p => { const d = Math.hypot(cx - p.x, y, cz - p.z); if (d < (dim && s.glow ? 1300 : p.far + ex)) { if (p.o) show(p, true); else { p.dist = d; want.push(p); } } };
      for (const p of s.live) { const d = Math.hypot(cx - p.x, y, cz - p.z), r = dim && s.glow ? 1300 : p.far + ex; if (d >= r) { if (d > r * 1.25 + 500) drop(p); else show(p, false); } }
      if (s.look || (i1 - i0 + 1) * (j1 - j0 + 1) < s.M.size) for (let i = Math.max(-2000, i0); i <= Math.min(2000, i1); i++) for (let j = Math.max(-2000, j0); j <= Math.min(2000, j1); j++) { let p = s.M.get(key(i, j)); if (!p && s.look) { const d = s.look(i, j); if (d) p = P.put(s, i, j, d); } if (p) see(p); } else for (const p of s.M.values()) see(p); }
    want.sort((a, b) => b.dist - a.dist); P.wait = want.length;
  };
  P.work = ms => { const t = performance.now(); let near = false, turf = false; while (want.length) { const p = want.pop(); if (!p.o) { p.o = p.s.make(p.d, p.x, p.z) || []; p.on = true; p.s.live.add(p); P.live++; P.made++; for (const m of p.o) { m.updateMatrix(); m.updateMatrixWorld(true); m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false; m.userData.own = !m.isInstancedMesh; release(m); G.add(m); if (m.geometry.userData.twin) turf = true; } if (p.dist < 900) near = true; } if (performance.now() - t > ms) break; } P.wait = want.length; if (near) renderer.shadowMap.needsUpdate = true; if (turf && near) grass.stale(); };
  /* throw away what stands in these squares of these sets; it is made anew when it is looked at */
  P.redo = (is, sets) => { for (const s of sets) for (const p of [...s.live]) if (is(p.x, p.z)) drop(p); };
  P.tick = () => { if (want.length) P.work(want[want.length - 1].dist < 500 ? P.ms * 2.5 : P.ms); };
  P.flush = (c, y, vy, ms = 1e9) => { P.plan(c, y, vy); P.work(ms); };
  P.sets = SETS; return P;
})();

