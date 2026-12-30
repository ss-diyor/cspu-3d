/* ============================== real coordinates: WGS 84 latitude and longitude <-> the metres of the game ==============================
   The map data were laid out with these numbers, so the way back is exact; 1 unit is half a metre. Heights are above sea level. */
const WGS = (() => {
  const la0 = 41.4706875, lo0 = 69.5758795, U = [-0.34132140764153535, -0.9399466456589974], V = [-0.9399466456589974, 0.34132140764153535], ox = 110.46788591839605, oz = 460.43895312818535, KE = 111320 * Math.cos(la0 * Math.PI / 180), KN = 110950, H0 = 613.9;
  const G = { KE, KN, H0, ll: (x, z) => { const a = (x + ox) / 2, b = (z + oz) / 2; return [la0 + (a * U[1] + b * V[1]) / KN, lo0 + (a * U[0] + b * V[0]) / KE]; }, xz: (la, lo) => { const e = (lo - lo0) * KE, n = (la - la0) * KN; return [(e * U[0] + n * U[1]) * 2 - ox, (e * V[0] + n * V[1]) * 2 - oz]; } };
  G.alt = y => H0 + y / 2;
  const dms = (v, s) => { let t = Math.round(Math.abs(v) * 36000) / 10; const d = Math.floor(t / 3600); t -= d * 3600; const m = Math.floor(t / 60); return `${d}°${String(m).padStart(2, '0')}′${(t - m * 60).toFixed(1).padStart(4, '0')}″ ${s}`; };
  /* degrees with a point are what other maps take when you paste them */
  G.text = (la, lo, deg, n = 5) => deg ? `${dms(la, 'N')}  ${dms(lo, 'E')}` : `${la.toFixed(n)}, ${lo.toFixed(n)}`;
  /* what people paste: 41.47091, 69.57312 · 41°28′15″N 69°34′23″E · a link of an online map */
  G.parse = str => {
    let s = String(str).trim(); try { s = decodeURIComponent(s); } catch (e) {} let m, a, b; const ok = () => { if (a > 60 && b < 60) [a, b] = [b, a]; return a > 30 && a < 50 && b > 55 && b < 80 ? [a, b] : null; };
    if (/https?:|www\.|maps?\./i.test(s)) { for (const r of [/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /mlat=(-?\d+\.\d+)&mlon=(-?\d+\.\d+)/, /@(-?\d+\.\d+),(-?\d+\.\d+)/, /(?:q|query|ll|pt|center|daddr)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/, /#map=[\d.]+\/(-?\d+\.\d+)\/(-?\d+\.\d+)/, /(-?\d+\.\d{3,}),\s*(-?\d+\.\d{3,})/]) if (m = r.exec(s)) { a = +m[1]; b = +m[2]; return ok(); } return null; }
    const D = [...s.matchAll(/(\d{1,2})\s*°\s*(?:(\d{1,2}(?:[.,]\d+)?)\s*['′ʼ’`]\s*)?(?:(\d{1,2}(?:[.,]\d+)?)\s*(?:["″”]|'')?)?/g)]; if (D.length === 2 && D.some(d => d[2])) { [a, b] = D.map(d => +d[1] + (d[2] || '0').replace(',', '.') / 60 + (d[3] || '0').replace(',', '.') / 3600); return ok(); }
    s = s.replace(/[°NESWnesw]/g, ' '); if (m = /^\s*(\d{2}\.\d+)\s*[,;\s]\s*(\d{2}\.\d+)\s*$/.exec(s) || /^\s*(\d{2}[.,]\d+)\s*[;\s]\s*(\d{2}[.,]\d+)\s*$/.exec(s)) { a = +m[1].replace(',', '.'); b = +m[2].replace(',', '.'); return ok(); } return null;
  };
  return G;
})();
