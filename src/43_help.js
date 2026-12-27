/* ============================== controls: a drawn keyboard that lights the keys of the chosen situation. One panel for the start screen and for the pause in the game ============================== */
const helpUI = (() => {
  const H = document.getElementById('wkHelp'), B = document.body, M = { on: false }, L = { Mouse: 'Sichqoncha', MouseL: 'Chap tugma', MouseR: 'Oʻng tugma', Space: 'Probel', Shift: 'Shift', Enter: 'Enter', Esc: 'Esc', Up: '↑', Down: '↓', Left: '←', Right: '→', '-': '−' };
  /* name, picture of keys and what they do, the same for a phone */
  const G = [
    ['Piyoda', [['W A S D', 'yurish va suzish'], ['Mouse', 'atrofga qarash'], ['Shift', 'yugurish, suvda tez suzish'], ['Space', 'sakrash'], ['E', 'transportga minish, darvozani ochish va yopish'], ['C', 'oʻzingizni orqadan koʻrish'], ['X', 'qoʻl siltash'], ['R', 'darvozaga qaytish']],
      [['Chapdagi doira', 'yurish, chetigacha surilsa yugurish'], ['Ekranni surish', 'atrofga qarash'], ['Sakrash', 'sakrash'], ['Kamera', 'oʻzingizni orqadan koʻrish'], ['Minish', 'transport yoki eshik yonida chiqadi']]],
    ['Mashina', [['W', 'gaz'], ['S', 'tormoz va orqaga'], ['A D', 'burilish'], ['Space', 'qoʻl tormozi'], ['E', 'tushish'], ['C', 'kamera'], ['H', 'signal'], ['F', 'sirena (tez yordam, oʻt oʻchirish, patrul)'], ['MouseL', 'zirhli mashinada pulemyotdan otish'], ['G', 'belgilangan joygacha yoʻl strelkalari']],
      [['Chapdagi doira', 'oldinga gaz, orqaga tormoz, yonga burilish'], ['Tormoz', 'qoʻl tormozi'], ['Tushish', 'mashinadan tushish'], ['Kamera, Signal, Sirena', 'oʻng tomondagi tugmalar']]],
    ['Tank', [['W S', 'oldinga va orqaga'], ['A D', 'burilish, turgan joyida ham'], ['Mouse', 'minora va toʻpni nishonga burish'], ['MouseL', 'toʻpdan otish'], ['MouseR', 'pulemyotdan otish'], ['C', 'nishongoh, gʻildirak yaqinlashtiradi'], ['F', 'tutun pardasi'], ['Space', 'tormoz'], ['E', 'tushish']],
      [['Chapdagi doira', 'yurish va burilish'], ['Ekranni surish', 'minorani burish'], ['Otish', 'toʻp'], ['Pulemyot', 'bosib turilsa otadi'], ['Tutun', 'tutun pardasi'], ['Kamera', 'nishongoh']], 'Toʻp har otishdan keyin 3 soniyada qayta oʻqlanadi. Minora sekin buriladi: halqa yashil boʻlsa, toʻp nishonga yetgan.'],
    ['Robot', [['W S', 'oldinga va orqaga yurish'], ['A D', 'burilish, turgan joyida ham'], ['Left Right', 'yon tomonga yurish'], ['Shift', 'tez yurish'], ['Space', 'bosib turilsa choʻkadi'], ['F', 'oyoqlarida baland turish'], ['C', 'kabina yoki tashqi koʻrinish'], ['H', 'signal'], ['E', 'tushish']],
      [['Chapdagi doira', 'yurish va burilish, chetigacha surilsa tez'], ['Baland', 'oyoqlarida baland turish'], ['Choʻkish', 'bosib turilsa choʻkadi'], ['Kamera, Signal', 'oʻng tomondagi tugmalar']], 'Bordyur, oʻrindiq va tik qiyaliklardan bemalol oʻtadi: har oyogʻi yerdan oʻziga joy topadi. Yonida doʻstingizga ham oʻrin bor.'],
    ['Samolyot', [['W S', 'gazni oshirish va kamaytirish'], ['Down', 'burnini koʻtarish, uchish'], ['Up', 'burnini tushirish'], ['A D', 'burilish'], ['Space', 'tormoz, havoda ham'], ['C', 'kabina yoki tashqi koʻrinish'], ['E', 'yerda tushish, osmonda parashut bilan sakrash']],
      [['Gaz + va Gaz −', 'tezlik'], ['Doira pastga', 'burnini koʻtarish, uchish'], ['Doira yonga', 'burilish'], ['Tormoz', 'sekinlash'], ['Sakrash', 'osmonda parashut bilan sakrash']], 'Yoʻlakda gazni toʻliq oching, tezlik yetganda burnini koʻtaring.'],
    ['Vertolyot', [['W S', 'koʻtarilish va pasayish'], ['Up Down', 'oldinga va orqaga'], ['Left Right', 'yonga'], ['A D', 'burilish'], ['Space', 'havoda toʻxtash'], ['C', 'kabina'], ['E', 'yerda tushish, osmonda parashut bilan sakrash']],
      [['Yuqori va Past', 'koʻtarilish va pasayish'], ['Chapdagi doira', 'oldinga, orqaga va burilish'], ['Tormoz', 'havoda toʻxtash'], ['Sakrash', 'osmonda parashut bilan sakrash']]],
    ['Parashut', [['Space', 'parashutni ochish'], ['A D', 'burilish'], ['W', 'tezroq'], ['S', 'sekinlash'], ['C', 'kamera']],
      [['Parashut', 'ochish'], ['Doira yonga', 'burilish'], ['Doira oldinga', 'tezroq'], ['Doira orqaga', 'sekinlash']], 'Yerga yaqinlashganda sekinlasangiz, yumshoq qoʻnasiz.'],
    ['Qayiq', [['W', 'gaz'], ['S', 'sekinlash va orqaga'], ['A D', 'burilish'], ['Space', 'tormoz'], ['E', 'minish va tushish'], ['C', 'kamera'], ['H', 'signal']],
      [['Chapdagi doira', 'gaz, orqaga va burilish'], ['Tormoz', 'sekinlash'], ['Tushish', 'pristanga yoki qirgʻoqqa'], ['Kamera, Signal', 'oʻng tomondagi tugmalar']]],
    ['Avtobus va metro', [['E', 'bekatda avtobusga chiqish, tushish, metroga kirish'], ['Enter', 'kutish yoki keyingi bekatga tez yetish'], ['Q', 'bekatda boshqa yoʻnalishni tanlash'], ['Left Right', 'avtobusda oʻrindiqni almashtirish'], ['C', 'avtobusda ichki yoki tashqi koʻrinish']],
      [['Metro yoki avtobus tugmasi', 'bekat yonida chiqadi'], ['Yoʻnalish qatori', 'bosib, avtobusni tanlash']], 'Metro poyezdiga eshigi ochilganda yurib kirasiz. Kirish joyi qizil M belgisi bilan koʻrsatilgan.'],
    ['Poyezd', [['O', 'poyezdlar jadvali'], ['E', 'poyezdga chiqish, tushish, oʻrindiqqa oʻtirish'], ['W A S D', 'vagonda yurish'], ['Enter', 'poyezdni kutish yoki keyingi bekatga tez yetish'], ['Q', 'bekatda poyezdni tanlash'], ['C', 'vagon ichi, tashqaridan, haydovchi kabinasi']],
      [['Poyezd qatori', 'bosib, poyezd kelguncha kutasiz'], ['Doira', 'vagonda yurish'], ['Kamera', 'vagon ichi, tashqaridan, haydovchi kabinasi']], 'Ochiq eshikdan yurib kirsangiz ham boʻladi. Poyezdlar haqiqiy jadval bilan yuradi, bekatlar xaritada koʻk chiziqda.'],
    ['Osma yoʻl', [['W A S D', 'ochiq eshikdan kirish, kabinada yurish'], ['E', 'kabinaga chiqish, tushish, oʻtirish va turish'], ['Enter', 'keyingi stansiyaga tez yetish'], ['C', 'kabina ichi, tashqaridan, arqon ustidan'], ['Mouse', 'atrofga qarash']],
      [['Chiqish', 'ochiq kabina yonida chiqadi'], ['Tez yetish', 'keyingi stansiyaga'], ['Kamera', 'kabina ichi, tashqaridan, arqon ustidan']], 'Chinorkent majmuasi Chorvoq yoʻlida, xaritada qizil chiziq bilan. Kabinalar stansiyada sekinlashib, eshigini oʻzi ochadi.'],
    ['Kruiz kemasi', [['W A S D', 'palubalarda yurish; rulda: tezlik va rul'], ['E', 'lift, rulga oʻtish, ruldan ketish'], ['1', 'liftda: 1–9 joyni tanlash'], ['Space', 'rulda: toʻxtash'], ['Enter', 'rulda: pristanga bogʻlash'], ['C', 'kema ichi, tashqaridan, tepadan oldinga'], ['H', 'gudok']],
      [['Doira', 'yurish; rulda: tezlik va rul'], ['Kema tugmasi', 'lift va rul yonida'], ['Kamera', 'kema ichi yoki tashqaridan']], 'Kema Chorvoqdagi pristanda, trap orqali kirasiz. Rul 8-palubada, kapitan koʻprigida. Ruldan ketsangiz, avtopilot kursni ushlab turadi.'],
    ['Transport chaqirish', [['1', 'mashina'], ['2', 'skuter'], ['3', 'yengil samolyot'], ['4', 'motorli qayiq'], ['5', 'kater'], ['6', 'yaxta'], ['7', 'oʻt oʻchirish mashinasi'], ['8', 'tez yordam'], ['9', 'patrul mashinasi'], ['0', 'zirhli mashina'], ['-', 'vertolyot'], ['=', 'qiruvchi samolyot'], ['Z', 'tank'], ['~', 'olti oyoqli robot'], ['V', 'hammasining roʻyxati']],
      [['Mashina belgisi', 'yuqori paneldagi roʻyxatdan tanlaysiz']], 'Transport yoningizga tushadi. Qayiqlar faqat Chorvoq qirgʻogʻida chaqiriladi.'],
    ['Doʻstlar', [['K', 'xona ochish va xonaga kirish'], ['L', 'xabar yozish'], ['X', 'qoʻl siltash'], ['E', 'doʻst mashinasi yonida: yoniga oʻtirish'], ['U', 'poyga yoki topshiriqqa qoʻshilish'], ['I', 'chaqiruvni rad etish'], ['1', 'jamoada: 1–7 bilan yoʻl aytish']],
      [['Ikki kishi belgisi', 'yuqori panelda: xona, ism va poyga'], ['Minish', 'doʻst mashinasi yonida chiqadi']]],
    ['Xarita va sozlash', [['M', 'katta xarita'], ['J', 'topshiriqlar'], ['T', 'kun vaqti'], ['N', 'ovoz'], ['B', 'koʻcha harakatini oʻchirish va yoqish'], ['P', 'FPS koʻrsatkichi'], ['Esc', 'sichqonchani boʻshatish, yana bossangiz bosh sahifa']],
      [['Kichik xarita', 'bosilsa katta xarita ochiladi'], ['Bayroqcha', 'topshiriqlar'], ['Quyosh', 'kun vaqti'], ['Chiqish', 'bosh sahifaga qaytish']]]];
  const K = [[['Esc', 1.1], '~', ...'1234567890-='.split(''), ['', .9]], [['', 1.6], ...'QWERTYUIOP'.split(''), '', '', ['', 1.4]], [['', 1.9], ...'ASDFGHJKL'.split(''), '', '', ['Enter', 2.1]], [['Shift', 2.4], ...'ZXCVBNM'.split(''), '', '', '', ['Shift', 2.6]], [['', 1.3], ['', 1.3], ['', 1.3], ['Space', 6.4], ['', 1.3], ['', 1.3], ['', 2.1]]];
  const key = q => { const [k, w] = Array.isArray(q) ? q : [q, 1]; return `<i style="flex:${w} 1 0"${k ? ` data-k="${k}"` : ''}>${L[k] || k}</i>`; }, tag = k => `<kbd>${L[k] || k}</kbd>`;
  const $ = s => H.querySelector(s), tabs = $('.ctTabs'), list = $('.ctList'), note = $('.ctNote');
  $('.ctKeys').innerHTML = K.map(r => `<div>${r.map(key).join('')}</div>`).join(''); $('.ctArrows').innerHTML = `<div><b></b>${key('Up')}<b></b></div><div>${key('Left')}${key('Down')}${key('Right')}</div>`;
  tabs.innerHTML = G.map((g, i) => `<button role="tab" data-i="${i}">${g[0]}</button>`).join('');
  const caps = [...H.querySelectorAll('[data-k]')], paint = (a, c) => { for (const e of caps) e.classList.toggle(c, a.includes(e.dataset.k)); }; let cur = -1;
  M.pick = i => {
    cur = i; const g = G[i], t = coarse; [...tabs.children].forEach((b, k) => { b.setAttribute('aria-selected', k === i); if (k === i && tabs.scrollWidth > tabs.clientWidth) tabs.scrollLeft = b.offsetLeft - 40; });
    list.innerHTML = (t ? g[2] : g[1]).map(([k, s]) => t ? `<li><strong>${k}</strong><span>${s}</span></li>` : `<li data-r="${k}"><em>${k.split(' ').map(tag).join('')}</em><span>${s}</span></li>`).join(''); note.textContent = g[3] || ''; note.hidden = !g[3]; $('.ctMain').scrollTop = 0;
    paint(t ? [] : g[1].flatMap(r => r[0].split(' ')), 'lit'); paint([], 'hot'); $('.ctBoard').classList.remove('one');
  };
  tabs.onclick = e => { const b = e.target.closest('button'); if (b) M.pick(+b.dataset.i); };
  tabs.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); e.stopPropagation(); M.pick((cur + d + G.length) % G.length); tabs.children[cur].focus(); };
  /* a line shows its keys, a key shows its line */
  const hot = a => { paint(a, 'hot'); $('.ctBoard').classList.toggle('one', a.length > 0); for (const l of list.children) l.classList.toggle('hot', a.length > 0 && !!l.dataset.r && l.dataset.r.split(' ').some(k => a.includes(k))); };
  H.addEventListener('pointerover', e => { if (coarse) return; const l = e.target.closest('li'), k = e.target.closest('.lit'); hot(l ? l.dataset.r.split(' ') : k ? [k.dataset.k] : []); }); H.addEventListener('pointerleave', () => hot([]));
  /* the drawn key goes down with the real one */
  const name = e => ({ Space: 'Space', Enter: 'Enter', Escape: 'Esc', ShiftLeft: 'Shift', ShiftRight: 'Shift', ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right', Minus: '-', Equal: '=', Backquote: '~' })[e.code] || e.code.replace(/^(Key|Digit)/, ''), shown = () => M.on || walk.on && !walk.locked && !B.classList.contains('touch') && !B.classList.contains('free');
  addEventListener('keydown', e => { if (!shown()) return; const n = name(e); for (const c of caps) if (c.dataset.k === n) c.classList.add('down'); if (M.on && !/^(Escape|Tab|Enter|Space|Shift\w*|F\d+|Arrow\w+)$/.test(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey) e.stopImmediatePropagation(); }, true);
  addEventListener('keyup', e => { const n = name(e); for (const c of caps) if (c.dataset.k === n) c.classList.remove('down'); }, true); addEventListener('blur', () => { for (const c of caps) c.classList.remove('down'); });
  /* on the start screen */
  M.show = v => { M.on = v; B.classList.toggle('ctl', v); if (v) { M.pick(cur < 0 ? 0 : cur); $('#ctX').focus(); } };
  /* in the game: what you are riding now comes first */
  const now = () => { const c = B.classList, v = drive.on && drive.v; return c.contains('para') ? 6 : c.contains('heli') ? 5 : c.contains('fly') ? 4 : TRK.rail && TRK.rail.ride ? 9 : ROPE.r && ROPE.r.ride ? 10 : SHIP.r && SHIP.r.aboard ? 11 : metro.on || buses.ride ? 8 : v && v.boat ? 7 : v === robot ? 3 : v === tank ? 2 : v ? 1 : 0; };
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement && walk.on && !(TRK.rail && TRK.rail.open)) M.pick(now()); });
  $('#ctX').onclick = () => M.on ? M.show(false) : lockPointer(); H.classList.toggle('touch-help', coarse); M.pick(0); M.now = now; return M;
})();
