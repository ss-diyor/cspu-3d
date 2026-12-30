/* ============================== cabin of the black helicopter: its doors, who sits where, the view from inside ============================== */
const cabin = (() => {
  const o = heli, $ = i => document.getElementById(i), PARTS = ['lu', 'ld', 'ru', 'rd'], C = { k: 0, want: false }; let man = null, was = null, cls = '';
  const mine = () => drive.on && drive.v === o, ease = (k, v, dt) => v ? Math.min(1, k + dt / 1.5) : Math.max(0, k - dt / 1.3);
  /* on the ground and with the rope out they open by themselves, in flight they are shut; the pilot may decide otherwise */
  const auto = () => !o.hid && !o.dead && (sling.R.want > 0 || !o.flying && !o.held && (mine() || Math.hypot(o.x - walk.p.x, o.z - walk.p.z) < 60));
  C.toggle = () => { man = !C.want; garage.say(man ? 'Eshiklar ochildi' : 'Eshiklar yopildi'); };
  const parts = g => { const N = {}; g.traverse(q => { if (q.name.startsWith('door_')) N[q.name.slice(5)] = q; }); return N; };
  C.tick = dt => {
    dt = Math.min(dt, .1); const a = auto(); if (a !== was) { was = a; man = null; } const w = man ?? a; if (w !== C.want) { C.want = w; if (!o.hid) audio.gate('clang', 3, o.x, o.z); } const k = ease(C.k, C.want, dt); if (k !== C.k) { C.k = k; o.doors(k); }
    /* light falls in through the doors; one material serves all, so the nearest machine decides */
    let d = o.hid ? 1e9 : Math.hypot(o.x - camera.position.x, o.z - camera.position.z), n = C.k; o.cab0.visible = d < 420; const vi = net.VEH.indexOf(o);
    for (const p of net.peers.values()) { const t = p.tw.get(vi); if (!t || !t.g.visible) continue; if (!t.door) { t.door = parts(t.g); t.dk = 0; t.cab = t.g.getObjectByName('cab_in'); } const v = !!(sling.bits(Math.max(0, Math.round((t.waits ? p.wait && p.wait.f : t.pk ? t.pk.f : t === p.ride && p.s ? p.s.f : 0) || 0))).door); if (v !== t.dw) { t.dw = v; audio.gate('clang', 3, t.g.position.x, t.g.position.z); } t.dk = ease(t.dk, v, dt); o.doors(t.dk, t.door); const e = Math.hypot(t.g.position.x - camera.position.x, t.g.position.z - camera.position.z); t.cab.visible = e < 420; if (e < d) { d = e; n = t.dk; } }
    o.light(n, SKYU.uD.value);
    /* the pilot is seen from outside and from the cabin */
    o.rider.visible = mine() && !drive.cam && !o.dead; const G = party.G, g = drive.on && drive.v === G && G.o === o, c = g ? 'cab' : ''; if (c !== cls) { document.body.classList.toggle('cab', g); cls = c; $('slSeat').textContent = g ? 'Joy' : 'Old oʻrindiq'; } $('slDoor').classList.toggle('lit', C.want);
  };
  return C;
})();
