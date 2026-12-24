/* SCALE: 1 stud = 0.5 m. Axes: +x runs south along the facade, +z runs west to the street, -z east to the garden.
   Building outlines, streets, canal and power line come from OpenStreetMap (CITY); mountains from open elevation data (MTN). */
const STATIC = new URLSearchParams(location.search).has('static');

/* ============================== palette ============================== */
const C = {
  tan:'#D8CCB2', darkTan:'#B3A486', white:'#E9E7E1', cream:'#E6DCC6', lbg:'#A3A6A8', dbg:'#5C5E60',
  black:'#1E2023', green:'#4F6B33', dkGreen:'#3B5529', brGreen:'#66823C', brown:'#4A3425', rBrown:'#6A4129',
  nougat:'#B98D66', lNougat:'#D9BE9A', orange:'#C2703A', red:'#A3281D', dkRed:'#6E1F20', blue:'#2B5787',
  mdBlue:'#5B82AC', yellow:'#D6AE3C', gold:'#A5813F', steel:'M#B4B8BC', sand:'#CFC3AB', beige:'#CDBA94',
  glassWin:'T#C4DCE6', glassDrum:'T#3F6E9C', glassClear:'T#DCEFF5', asphalt:'#5B5D5F', stone:'#77756F',
  lamp:'E#FFF3D8', screen:'E#CFDDE8'
};
const BOOKS = ['#8E2F26','#2C4F7C','#35573A','#C2A040','#B06A35','#6485A8','#6A4129','#587A4C','#7A5A83','#DAD6CB','#26282B'];
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = a => a[Math.floor(rnd() * a.length)];
const HAZE = '#B9CCDC';

