
/* ============================== build everything ============================== */
const T00 = performance.now(), TL = []; const lap = n => TL.push([n, Math.round(performance.now() - T00)]); window.__TL = TL; TL.push(['start', Math.round(T00)]);
campusGround(); cityGround(); schoolGround(); lap('paint'); flushFlat(); lap('drape');
for (let i = 0; i < 4; i++) { buildSlab(i); buildFloorShell(i); }
leftWing(); interiors(); ceilingLamps(); buildRoof();
campusObjects(); cityBuildings(); lap('buildings'); school(); scatter(); lap('trees'); powerLines(); bridges(); chorvoq(); aero.build(); poligon.build(); nuqta.build(); busShelters(); lap('bridges'); streetLamps(); buildHorizon(); lap('lamps');
const waveFlag = makeFlag(); { const g = LAYERS.ground.g, a = g.children[g.children.length - 1], m = new THREE.Mesh(a.geometry, a.material), [x, z] = SC.w(20.1, 5); m.position.set(x, 12, z); m.scale.setScalar(.62); m.rotation.y = SC.rot - .3; g.add(m); }

let PARTS = 0; const LODS = [];
for (const n of LAYER_NAMES) {
  const L = LAYERS[n];
  for (const [k, a] of L.b) {
    const [kind, mk, lod, cell] = k.split('|'), cnt = a.m.length / 16, geo = a.k ? (() => { const g = new THREE.BufferGeometry(), s = GEO[kind]; g.index = s.index; for (const n in s.attributes) g.setAttribute(n, s.attributes[n]); g.setAttribute('aC', new THREE.InstancedBufferAttribute(new Float32Array(a.k), 1)); return g; })() : GEO[kind], mesh = new THREE.InstancedMesh(geo, mat(mk), cnt), tr = mk[0] === 'T', [cx, cz] = cell.split(',').map(Number);
    mesh.instanceMatrix = new THREE.InstancedBufferAttribute(new Float32Array(a.m), 16); if (a.c) mesh.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(a.c), 3);
    mesh.computeBoundingSphere(); mesh.castShadow = !tr && +lod !== LOD_STUD && +lod !== LOD_TRIM && kind !== 'sprig'; mesh.receiveShadow = !tr; if (tr) mesh.renderOrder = 2;
    mesh.userData.r = 1; L.g.add(mesh); PARTS += cnt; const CS = CELL[lod], X = (cx + .5) * CS, Z = (cz + .5) * CS; if (!+lod) FARC.push({ o: mesh, x: X, z: Z, ...(n === 'ground' && Math.max(Math.abs(X), Math.abs(Z)) > 760 ? { far: 3260 } : { far: 15000, up: 12 }) }); else LODS.push({ o: mesh, lod: +lod, x: X, z: Z, r: CS * .7 });
  }
  L.b.clear();
}
/* thousands of pieces: only those near enough stay in the scene graph */
for (const o of LAYERS.ground.g.children) { if (!o.isMesh || o.userData.r) continue; o.userData.r = 1; if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const s = o.isInstancedMesh ? (o.boundingSphere || (o.computeBoundingSphere(), o.boundingSphere)) : o.geometry.boundingSphere, x = s.center.x + o.position.x, z = s.center.z + o.position.z; if (Math.hypot(x, z) > 1000) o.position.y += HT(x, z); }   // whatever was placed by hand on level sites
const DYN = new THREE.Group(), DYNL = []; { const g = LAYERS.ground.g, S = new Set(), add = o => { if (o.parent !== g || S.has(o)) return; S.add(o); o.updateMatrix(); o.matrixAutoUpdate = false; o.parent = DYN; DYNL.push(o); }; const own = new Set([...FARC.map(f => f.o), ...LODS.map(m => m.o)]), big = { land: 1, water: 1, lake: 1, wood: 1, field: 1, green: 1, rock: 1, dam: 1, deck: 1 };
  // from the street nobody sees over the houses: town pieces far away wait until you climb
  for (const o of g.children) { if (!o.isMesh || own.has(o) || big[o.name] || (o.material && o.material.isShaderMaterial)) continue; const s = o.isInstancedMesh ? o.boundingSphere : (o.geometry.boundingSphere || (o.geometry.computeBoundingSphere(), o.geometry.boundingSphere)), x = s.center.x + o.position.x, z = s.center.z + o.position.z; if (!(s.radius < 2600)) continue; if (Math.hypot(x, z) < 1500) { FARC.push({ x, z, o, far: s.radius + 15000, up: 12 }); continue; } if (o.rotation.y === 0 && o.position.y > 1) continue; FARC.push({ x, z, o, far: s.radius + 3900, up: 18 }); }
  // far from the campus every piece is measured from its own middle: 32-bit world coordinates are too coarse there
  for (const o of g.children) { if (!o.isMesh || o.position.x || o.position.z) continue; const s = o.isInstancedMesh ? o.boundingSphere : o.geometry.boundingSphere; if (!s || Math.hypot(s.center.x, s.center.z) < 9000 || s.radius > 6000) continue; const X = Math.round(s.center.x / 10) * 10, Z = Math.round(s.center.z / 10) * 10; if (o.isInstancedMesh) { const a = o.instanceMatrix.array; for (let i = 12; i < a.length; i += 16) { a[i] -= X; a[i + 2] -= Z; } } else { const a = o.geometry.attributes.position.array; for (let i = 0; i < a.length; i += 3) { a[i] -= X; a[i + 2] -= Z; } const k = o.geometry.userData.twin; if (k) { k.position.x = X; k.position.z = Z; k.updateMatrix(); } } s.center.x -= X; s.center.z -= Z; o.position.x = X; o.position.z = Z; }
  for (const o of g.children) release(o); for (const m of LODS) add(m.o); for (const f of FARC) add(f.o); g.children = g.children.filter(o => !S.has(o)); g.add(DYN); for (const o of g.children) if (o.isInstancedMesh && o !== DYN) { o.updateMatrix(); o.matrixAutoUpdate = false; } }

