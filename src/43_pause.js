/* ============================== pause: one menu for everything that is not needed while moving. Alone the world stops, in a room of friends it goes on ============================== */
const pause = (() => {
  const $ = i => document.getElementById(i), B = document.body, M = { on: false }, pn = $('timePanel'), home = pn.parentNode, nav = document.querySelector('.pzL nav'), foot = [...nav.children].slice(-2); let want = false, gar = false, dirty = 0, was = false, ask = null;
  M.panel = () => bigMap.on || wardrobe.on && wardrobe.game() || ARSENAL.on && ARSENAL.game() || missions.open || net.open || net.chat || helpUI.on || B.classList.contains('garage') || !!(TRK.rail && TRK.rail.open);
  /* held by the browser's Esc: whoever lets go of the mouse is in the pause, unless a list or the map is open */
  const should = () => walk.on && !M.panel() && (want || !STATIC && !coarse && !walk.locked && !B.classList.contains('free') && performance.now() - (walk.lockAt || 0) > 700);
  M.sync = () => {
    if (walk.on !== was) { was = walk.on; (was ? $('pzTime') : home).append(pn); if (was) { B.classList.add('hudnew'); clearTimeout(M.tm); M.tm = setTimeout(() => B.classList.remove('hudnew'), 11000); } else want = gar = false; }
    if (gar && !B.classList.contains('garage')) { gar = false; if (!coarse && walk.on && !walk.locked) lockPointer(); }
    const v = should(); if (v !== M.on) set(v); return M.on || helpUI.on && walk.on;
  };
  function set(v) {
    M.on = v; B.classList.toggle('paused', v); walk.keys.clear(); walk.joy.x = walk.joy.y = 0; if (!v) { unask(); if (!missions.open && !helpUI.on) audio.pause(false); if (document.activeElement && $('pz').contains(document.activeElement)) document.activeElement.blur(); return; }
    if (!net.on) audio.pause(true); $('pzT').textContent = net.on ? 'Menyu' : 'Pauza'; $('pzW').textContent = $('wkWhere').textContent + (net.on ? '. Doʻstlaringiz oʻynayapti, oʻyin toʻxtamaydi' : ''); const m = missions.on && missions.cur; $('pzMis').hidden = !m; if (m) { $('pzMis').firstElementChild.textContent = m.t; $('pzRe').hidden = !!m.team; } M.ui(); $('pz').scrollTop = 0; $('pzGo').focus({ preventScroll: true });
  }
  M.ui = () => { for (const [i, v] of [['wkSound', audio.on], ['pzCar', traffic.on], ['pzNav', route.on], ['pzFps', fps.on], ['pzFull', !!document.fullscreenElement]]) $(i).setAttribute('aria-checked', !!v); };
  M.open = () => { want = true; try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {} M.sync(); };
  M.close = () => { want = false; if (!coarse && walk.on) lockPointer(); M.sync(); };
  /* the picture behind the menu is drawn again only when something in it changes */
  M.look = () => day.goal !== null || (dirty ? dirty-- : 0) > 0; const again = () => { dirty = 3; }; addEventListener('resize', again); pn.addEventListener('input', again); pn.addEventListener('click', again);
  /* questions stand in place of the line they belong to */
  function unask() { if (ask) { ask[0].remove(); ask[1].hidden = false; ask = null; } }
  function sure(b, q, yes, f) { unask(); const d = document.createElement('div'); d.className = 'pzAsk'; d.innerHTML = `<span>${q}</span><button>${yes}</button><button>Yoʻq</button>`; b.after(d); b.hidden = true; ask = [d, b]; const [y, n] = d.querySelectorAll('button'); y.onclick = () => { unask(); f(); }; n.onclick = () => { unask(); b.focus(); }; n.focus(); }
  const GO = { map: () => bigMap.open(), mis: () => missions.menu(true), pal: () => net.panel(true), help: () => { helpUI.show(true); }, gar: () => { gar = true; garage.show(true); }, ward: () => wardrobe.show(true), store: () => wardrobe.show(true, true), ars: () => ARSENAL.show(true) };
  nav.addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; if (b.dataset.p !== 'help' && b.dataset.p !== 'ward' && b.dataset.p !== 'store' && b.dataset.p !== 'ars') want = false; GO[b.dataset.p](); M.sync(); });
  $('pzGo').onclick = () => M.close(); $('menBtn').onclick = e => { e.currentTarget.blur(); M.open(); };
  $('wkReset').onclick = () => sure($('wkReset'), 'Darvozaga qaytasizmi?', 'Ha', () => { walkReset(); M.close(); });
  $('wkExit').onclick = () => { const f = () => { exitWalk(); M.sync(); }; if (missions.on || net.on) sure($('wkExit'), missions.on ? 'Topshiriq bekor boʻladi. Chiqasizmi?' : 'Oʻyindan chiqasizmi?', 'Chiqish', f); else f(); };
  $('pzRe').onclick = () => { $('mAgain').onclick(); M.close(); }; $('pzStop').onclick = () => { $('mStop').onclick(); M.close(); };
  for (const [i, f] of [['wkSound', () => audio.set(!audio.on)], ['pzCar', () => traffic.set(!traffic.on)], ['pzNav', () => route.set(!route.on)], ['pzFps', () => $('fpsSw').click()], ['pzFull', () => $('hmFull').onclick()]]) $(i).onclick = () => { f(); again(); M.ui(); };
  document.addEventListener('fullscreenchange', M.ui); if (!document.documentElement.requestFullscreen) $('pzFull').hidden = true;
  document.addEventListener('pointerlockchange', () => { if (walk.locked) want = false; else walk.lockAt = -1e9; M.sync(); });
  /* keys: Esc opens and closes, arrows walk through the lines, the letters written beside the lines work, nothing else reaches the game */
  addEventListener('keydown', e => {
    if (!walk.on || e.ctrlKey || e.metaKey || e.altKey) return; const c = e.code, stop = () => { e.stopImmediatePropagation(); };
    if (helpUI.on) { if (c === 'Escape') { helpUI.show(false); M.sync(); const b = nav.querySelector('[data-p=help]'); M.on && b.focus(); stop(); } else if (c === 'Space' || c === 'Enter') stop(); return; }
    if (!M.on) { if (c === 'Escape' && !walk.locked && !e.repeat && !M.panel()) { stop(); M.open(); } return; }
    if (c === 'Escape') { stop(); if (e.repeat) return; if (ask) { const b = ask[1]; unask(); b.focus(); } else M.close(); return; }
    if (/^(Tab|Enter|Space|Shift\w*|F\d+)$/.test(c)) return stop(); const inp = /INPUT/.test(e.target.tagName);
    if (/^Arrow/.test(c)) { stop(); if (inp) return; e.preventDefault(); const l = [...$('pz').querySelectorAll('button,input')].filter(b => b.offsetParent && !b.hidden), i = l.indexOf(document.activeElement), d = c === 'ArrowDown' || c === 'ArrowRight' ? 1 : -1; l[(i + d + l.length) % l.length].focus(); return; }
    if (c === 'KeyR') { stop(); return $('wkReset').onclick(); } if (c === 'KeyV') { stop(); want = false; GO.gar(); return M.sync(); } if (!/^Key[MJKTBGNP]$/.test(c)) return stop();
    if (/^Key[MJK]$/.test(c)) want = false; if (c === 'KeyG') { stop(); route.set(!route.on); } again(); setTimeout(() => { M.sync(); M.ui(); });
  }, true);
  return M;
})();
