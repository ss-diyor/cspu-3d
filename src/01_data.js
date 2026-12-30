/* ============================== files of the map ==============================
   data/*.bin are packed with deflate and come as files of their own; an offline copy carries them inside the page (ASSETS).
   Sources: OpenStreetMap contributors and Overture Maps (ODbL), elevation: Mapzen Terrain Tiles, river bed: contains modified Copernicus Sentinel data 2025-2026; see README */
const FILES = window.ASSETS_LIST, SAY = document.getElementById('ldText'), got = {};
const progress = (names, text) => { let a = 0, b = 0; for (const n of names) { a += got[n] || 0; b += FILES[n][1]; } SAY.textContent = `${text} ${Math.min(99, Math.round(a / b * 100))}%`; };
async function asset(name, tick) {
  if (!window.DecompressionStream) { SAY.textContent = 'Brauzeringiz eskirgan. Uni yangilang yoki yangi Chrome, Edge, Firefox yoki Safari bilan oching.'; throw new Error('DecompressionStream'); }
  let b; const e = document.getElementById('d-' + name);
  if (e) { const t = atob(e.textContent.trim()); b = new Uint8Array(t.length); for (let i = 0; i < b.length; i++) b[i] = t.charCodeAt(i); e.remove(); got[name] = FILES[name][1]; }
  else for (let k = 0, w; ; k++) try {
    const ac = new AbortController(), wait = () => { clearTimeout(w); w = setTimeout(() => ac.abort(), 20000); }; wait();                                       // no byte for 20 s: ask again
    const r = await fetch(`data/${name}.bin?v=${FILES[name][0]}`, { signal: ac.signal }); if (!r.ok) throw new Error(name + ' ' + r.status); const L = [], rd = r.body.getReader(); let n = 0; for (;;) { const { done, value } = await rd.read(); if (done) break; wait(); L.push(value); n += value.length; got[name] = n; if (tick) tick(); }
    b = new Uint8Array(n); n = 0; for (const v of L) { b.set(v, n); n += v.length; } clearTimeout(w); break;
  } catch (err) { clearTimeout(w); if (k > 3) { for (const e of [SAY, document.getElementById('boot')]) if (e) e.textContent = 'Xarita yuklanmadi. Internet aloqasini tekshirib, sahifani yangilang.'; throw err; } await new Promise(f => setTimeout(f, 700 * (k + 1))); }
  return new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
const jsonOf = b => JSON.parse(new TextDecoder().decode(b)), LATER = {};                       // Tashkent and the trees of the mountains are on their way while the campus is being built
const [CITY, MTN, BUS, TREES0, RAILD] = await (async () => { const N = ['city', 'mtn', 'bus', 'trees0', 'rail'], t = () => progress(N, 'Xarita yuklanmoqda…'), p = N.map(n => asset(n, t)), r = await Promise.all(p); for (const n of ['tash', 'trees1']) { LATER[n] = asset(n, () => LATER.tick && LATER.tick()); LATER[n].catch(() => {}); } return [jsonOf(r[0]), jsonOf(r[1]), jsonOf(r[2]), r[3], jsonOf(r[4])]; })();
SAY.textContent = 'Shahar qurilmoqda…'; await new Promise(f => setTimeout(f, 0));

