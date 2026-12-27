# CSPU 3D — realistik ochiq dunyo

Chirchiq davlat pedagogika universiteti va uning atrofidagi shahar — brauzerda ishlaydigan realistik 3D model, haqiqiy o‘lchamda (1 birlik = 0,5 m). Ichki xonalar [cspu.uz virtual turi](https://cspu.uz/virtual-tur/yangi-bino) asosida yaratilgan. Lego ko‘rinishidagi versiyasi: [cspu-lego](https://github.com/ss-diyor/cspu-lego).

## Imkoniyatlar
- **Bosh sahifa** — orqada jonli shahar, pastda Toshkentdan Chorvoqqacha bo‘lgan yo‘lning haqiqiy relyef chizig‘i. Undan boshlanish joyi tanlanadi: Toshkent markazi, Teleminora, Chirchiq, Aerodrom, G‘azalkent, Bo‘stonliq tumani IM yoki Chorvoq (`←` `→` — joyni almashtirish, `Enter` — o‘ynash). “Davom etish” oxirgi turgan joyingizdan boshlaydi
- **Boshqaruv oynasi** — tugmalar vaziyatlarga bo‘lingan (piyoda, mashina, samolyot, vertolyot, parashut, qayiq, avtobus va metro va boshqalar), chizilgan klaviaturada kerakli tugmalar yonadi; o‘yinda `Esc` bilan ochiladi va hozirgi transportni o‘zi tanlaydi
- **3D model** — aylantirish, yaqinlashtirish, qavatlarni (1–4) birma-bir ochish
- **Turdagi 20 ta joy** va **360° ichki ko‘rinish**
- **Do‘stlar bilan o‘ynash** (`K`) — xona ochib, havolasini yuborasiz: do‘stlaringiz ism yozib, shu shaharga kiradi (bir xonaga 10 kishigacha). Bir-biringizni kubikli figura ko‘rinishida (8 xil kiyim), mashina, skuter, qayiq, samolyot, vertolyot va parashutda ko‘rasiz; ismlar va xaritadagi nuqtalar, do‘st yoniga bir bosishda o‘tish, chat (`L`), hammaga bir xil kun vaqti. Do‘st transportiga yo‘lovchi bo‘lib o‘tirish (`E`), xona ichida poyga (8 yo‘l, umumiy start va natijalar jadvali), avtobus va metroda birga yurish, qo‘l siltash (`X`), o‘zingizni orqadan ko‘rish (`C`). Ko‘cha harakati har kimda o‘ziniki, poygada mashinalar bir-biriga urilmaydi. Server kerak: `server/` papkasi (Cloudflare, bepul tarif), qo‘llanma — `server/README.md`
- **Yurish rejimi** — darvozadan boshlab bino ichida va shahar ko‘chalarida; telefonda joystik
- **Katta xarita (M)** — surish, yaqinlashtirish, belgi qo‘yish va tanlangan joyga o‘tish
- **Shahar, 10 × 10 km** — butun Chirchiq: vokzal, bozorlar, bog‘lar, zavodlar, Chirchiq daryosi, atrofdagi mahalla va dalalar; ko‘chalar, binolar, kanal, ko‘l, temir yo‘l, elektr tarmog‘i
- **Toshkent** — karta Qibray orqali butun Toshkentgacha davom etadi (qo‘shilgan hudud taxminan 560 km²): 364 mingga yaqin bino, 75 mingga yaqin yo‘l va yo‘lak bo‘lagi, bog‘lar, kanallar, temir yo‘l, xalqaro aeroportning ikkita yo‘lagi. Shahar atrofingizda 750 metrli bo‘laklab quriladi, orqangizda qolgani xotiradan o‘chadi. Xaritada TIQXMMI, JIDU, NewUU (Hamid Olimjon metrosi yonidagi bino), teleminora, Chorsu va boshqa joylar belgilangan; ko‘cha harakati va yo‘l strelkalari Toshkentda ham ishlaydi
- **Uch universitet, ichiga kirib ko‘rish mumkin** — TIQXMMI (madaniyat saroyi, bosh korpus va axborot-resurs markazi, IT Park, oshxona, 5-o‘quv binosi, ikki sport zali, mexanika, gidrotexnika va yog‘ochga ishlov berish laboratoriyalari), JIDU (bosh bino, B binosi, sport markazi va basseyn, axborot-resurs markazi, oshxona) va NewUU (Movarounnahr ko‘chasidagi bino, aylana zal, laboratoriyalar). Jami 16 bino, har birida qavatlar, zinapoyalar, jihozlangan xonalar bor. Kampus yaqinlashganingizda quriladi.
- **Metro** — to‘rtta yo‘nalish va 50 ta bekat o‘zining haqiqiy joyida. Qizil **M** belgisi yonida `E` bilan pastga tushiladi, poyezdga eshigi ochilganda yurib kiriladi, keyingi bekatda yurib chiqiladi; `Enter` — poyezdni kutish yoki keyingi bekatga tez yetish. O‘tish bekatlari ishlaydi. Halqa yo‘li va Chilonzor yo‘lining Choshtepa — Chinor qismi ko‘prik ustida: oynadan shahar ko‘rinadi, poyezdlar ko‘chadan ham ko‘rinib turadi
- **Kruiz kemasi “Chorvoq”** — qayiqlar pristani yonidagi alohida prichalda turgan o‘ylab topilgan kema, o‘lchami haqiqiy Panamax kemalaridek: uzunligi 294 m, eni 32 m, 12 paluba. Trap orqali kirib, hamma joyini yurib ko‘rish mumkin: atrium, restoran, do‘konlar, teatr, kafe, zal, kayutalar, basseyn, bufet, quyosh palubasi, vertolyot maydonchasi. Zinapoya va lift (`E`, keyin `1`–`9`) bor. 8-palubadagi kapitan ko‘prigida rulga o‘tasiz: `W`/`S` tezlik, `A`/`D` rul, `Space` to‘xtash, `Enter` pristanga bog‘lash, `H` gudok; ekranlarda kurs, xarita va radar jonli. Ruldan ketsangiz, avtopilot kursni ushlab turadi va qirg‘oq oldida to‘xtaydi. Do‘stlar bilan bitta kemada suzish mumkin
- **Poyezdlar** — Toshkent (Janubiy vokzal) – Xo‘jakent elektropoyezdlari va Chinorkent ekspresslari 77,6 km yo‘lda, 25 ta bekatda [tashtrans.uz](https://tashtrans.uz) ning 2026-yil dekabr jadvali bo‘yicha yuradi (7205 va 7206 faqat shanba va yakshanba). Ochiq eshikdan yurib kiriladi, olti vagon bo‘ylab yuriladi, `E` — o‘tirish va tushish, `C` — vagon ichi, tashqaridan, haydovchi kabinasi, `Enter` — poyezdni kutish yoki keyingi bekat, `O` — jadval. O‘yin soati endi haqiqiy tezlikda yuradi, poyezdlar shu soatga qaraydi. G‘azalkentga kirishda poyezd ko‘cha ustidagi baland ko‘prikdan o‘tadi, piyodalar uning ikki yonidagi arkali yo‘lakdan yuradi. Boshqa temir yo‘l kesishmalarida to‘siq tushadi va mashinalar kutadi; xonadagi do‘stlar bitta poyezdga chiqa oladi
- **Chinorkent va osma yo‘l** — Chorvoq yo‘li bo‘yidagi majmua va tepalikka chiqadigan osma yo‘l haqiqiy joyida: uzunligi 1,6 km, 52 ta kabina, 10 ta ustun, tezligi 5 m/s, bir tomonga 5 daqiqa 25 soniya. Zaldan ikkinchi qavatga chiqib, ochiq eshikli kabinaga yurib kiriladi yoki `E` bosiladi; `Enter` — keyingi stansiyaga tez yetish, `C` — kabina ichi, tashqaridan, arqon ustidan. Tepada maydon, restoran, ko‘zgu favvora, bolalar maydonchasi va 100 metrlik sirpanish bor
- **Haqiqiy relyef** — vodiy, qirlar va qorli tog‘lar 30 metrli ochiq balandlik ma’lumotidan qurilgan (taxminan 53 × 53 km); yo‘l, uy, daraxt va mashinalar yer shakliga ergashadi, tepalikda mashina sekinlashadi, samolyot tog‘ga urilishi mumkin
- **Chorvoq** — G‘azalkentdan Xo‘jakent orqali to‘g‘ongacha yo‘l, baland ustunli ko‘priklar va yo‘l o‘tkazgichlar, 168 metrli tosh to‘g‘on (ustida yurish va haydash mumkin), suv oluvchi inshoot, GES, butun suv ombori, plyajlar va sohil qishloqlari: Yusufxona, Burchmullo, Sijjak, Nanay va boshqalar
- **Qayiqlar** — suv omborining to‘g‘on orqasidagi yog‘och pristanida motorli qayiq (45 km/soat), tezkor kater (90 km/soat) va kabinali yaxta (50 km/soat) turadi; ularni butun suv ombori bo‘ylab haydash va pristan yoki qirg‘oqqa tushish mumkin (telefonda ham). Xaritada: «Qayiqlar pristani»
- **Transport chaqirish** — `1` mashina, `2` skuter, `3` samolyot, `4` motorli qayiq, `5` kater, `6` yaxta, `7` o‘t o‘chirish mashinasi, `8` tez yordam, `9` patrul, `0` zirhli mashina, `-` vertolyot, `=` qiruvchi samolyot, `Z` tank, `Y` olti oyoqli robot; tanlangani yoningizga osmondan tushadi (`V` — ro‘yxat, telefonda yuqoridagi mashina tugmasi). Qayiq faqat suv ombori qirg‘og‘ida, samolyot va vertolyot ochiq joyda tushadi
- **Vertolyot** — ikki o‘rinli qora vertolyot (o‘z dizaynimiz, qurolsiz): muallaq turadi, ko‘chaga, to‘g‘onga va tekis tomga qo‘nadi
- **Parashut** — samolyot yoki vertolyotdan `E` bilan sakrash (kamida 75 m balandlikda), `Probel` bilan ochish; ochilmasa, 100 metrda o‘zi ochiladi
- **Qiruvchi samolyot** (`=`) — kulrang, ikki motorli, o‘z dizaynimiz, qurolsiz; forsaj bilan 2 300 km/soatdan oshadi, tovush tezligidan o‘tganda atrofida bulut hosil bo‘ladi. Butun relyef ustida ucha oladi
- **Aerodrom** — haqiqiy uchish-qo‘nish yo‘lagi yonida o‘ylab topilgan aerodrom: terminal, boshqaruv minorasi, ichiga kirsa bo‘ladigan to‘rtta angar, yoqilg‘i ombori va perron. Unda 12 xil samolyot turadi (9 ta yo‘lovchi: ikki qavatli gigantdan 19 o‘rinligacha; 3 ta yuk), hammasini haydash mumkin. Aviakompaniya nomi va logotipi yo‘q
- **Avtobuslar** — [tashtrans.uz](https://tashtrans.uz/marshruti-chirchika/) dagi 1, 2, 3, 5, 8, 10, 12, 21, 26, 503, 504, 518 va 273-yo‘nalishlar o‘yindagi haqiqiy ko‘chalar bo‘ylab yuradi; bekatlarda soyabon va kelish vaqti bor. Bekatda `E` — chiqish, `Q` — yo‘nalish tanlash, `Enter` — avtobus kelguncha kutish; ichida `Enter` — keyingi bekatga tez yetish, `←` / `→` — joy almashtirish, `C` — kamera, `E` — tushish. Yo‘nalishlar katta xaritada ham ko‘rinadi
- **Kun vaqti** — tong, kunduz, shom, tun yoki istalgan soat; tunda ko‘cha chiroqlari, derazalar va faralar yonadi
- **Harakat** — haqiqiy ko‘chalar bo‘ylab yuradigan mashina va mikroavtobuslar; piyodaga to‘xtaydi
- **Suv** — 20 metrgacha kenglikdagi ariq, soy va kanallardan piyoda ham, transportda ham kechib o‘tiladi; daryo va ko‘llarda piyoda suzasiz, transportga ko‘prik kerak
- **Tank** — o‘z dizaynimiz, hech qaysi armiyaning belgisi yo‘q. Zanjirlari aylanadi, turgan joyida buriladi, minorasi sichqonchaga ergashadi. Chap tugma — to‘p (3 soniyada qayta o‘qlanadi), o‘ng tugma — pulemyot, `C` — nishongoh (g‘ildirak yaqinlashtiradi), `F` — tutun pardasi. “Tank poligoni” topshirig‘ida sakkizta zirhli nishon bor; odamlar va binolar zarar ko‘rmaydi
- **Topshiriqlar** (`J`) — 26 ta, besh bo‘limda: piyoda va skuter (universitet bilan tanishuv, darsga kechikma, to‘g‘on ustida yugurish, yotoqxonalar), mashina (shahar poygasi, dovon yo‘li, tungi poyga), xizmat mashinalari (tez yordam, ikki yong‘in, kunduzgi va tungi ta’qib, yo‘lsizlik sinovi, adir cho‘qqisi), havo (halqalar, aniq qo‘nish, parashutda nishonga sakrash, dori yetkazish, tomdan tomga), suv (buylar orasida, yaxtada sayr, qutqaruv). Har birida 1–3 yulduz (jami 72), vaqt yoki aniqlik va shaxsiy rekord; natijalar brauzerda saqlanadi
- **Jamoaviy topshiriqlar** (`J` → Birga yoki `K` oynasida) — oltita, faqat xonadagi do‘stlar bilan: **Shturman** (haydovchi yo‘lni ko‘rmaydi, uni yonidagi do‘sti `1`–`5` bilan yo‘llaydi), **Ko‘zim sensan** (harfingizni faqat do‘stingiz ko‘radi, birga so‘z yig‘iladi), **Olov brigadasi** (katta olovni faqat ikkita mashina birga o‘chiradi), **Dori estafetasi** (tez yordam → kater → vertolyot → osma yo‘l), **Qochoq va patrul**, **Karvon** (hamrohlar nishonlarni otib, tez yordamga yo‘l ochadi). Chaqiruvga `U` bilan qo‘shiladi, `I` bilan rad etiladi
- **Olti oyoqli robot** (`Y`) — ikki o‘rinli, gidravlik oyoqli yuruvchi mashina (diametri 5,7 m, balandligi 3 m, o‘z dizaynimiz). Hasharotdek uch oyoqdan navbat bilan qadam tashlaydi, har oyog‘i zina, bordyur va qiyalikda o‘ziga joy topadi: `W` `S` yurish, `A` `D` burilish, `←` `→` yonga yurish, `Shift` tez, `Z` cho‘kish, `F` baland turish; do‘st yoningizga o‘tira oladi. `Probel`ni bosib turib qo‘yib yuborilsa 30 metrgacha sakraydi (tushish joyi halqa bilan ko‘rinadi, past uylar tomiga ham qo‘nadi). Chap tugma arqon otadi: robot tortilib boradi, devorga o‘rgimchakdek yopishadi va tomga chiqadi. O‘ng tugma oldingi ikki oyog‘ini mexanik qo‘lga aylantiradi: quti, bochka, beton blok, skuter va mashinani ko‘taradi, qo‘yadi, yukni otadi. `X` salom, ikki marta bosilsa raqs
- **Bo‘sh yo‘l** — `B` ko‘chadagi barcha harakatlanayotgan mashinalarni o‘chiradi va qayta yoqadi (xaritada va transport ro‘yxatida ham tugmasi bor, telefonda ham); tanlov eslab qolinadi
- **Xizmat mashinalari** — sirena va chirog‘i bor tez yordam (103), o‘t o‘chirish (101) va yo‘l patrul (102) mashinasi, shuningdek zirhli mashina (chap tugma — pulemyot, sichqoncha nishonga oladi; “Otish mashqi” topshirig‘ida temir nishonlar bor, odamlar va binolar zarar ko‘rmaydi); ularni haydash ham mumkin, sirena yoqilsa boshqalar yo‘l beradi; ko‘chada ham boshqalar tez yordam va o‘t o‘chirish mashinasiga yo‘l beradi
- **Haydash** — asosiy darvoza oldida mashina va skuter turadi; ularga minib shahar bo‘ylab yurish mumkin (telefonda ham)
- **Yo‘l ko‘rsatkich** — xaritada joy belgilansa, mashina yoki skuterda ketayotganda asfaltda strelkalar chiqadi, burilishlar aytib turiladi, yo‘ldan chiqilsa qayta hisoblanadi; `G` bilan yoqiladi va o‘chiriladi
- **G‘azalkent va maktab** — karta Chorvoq yo‘li va Chirchiq daryosi bo‘ylab G‘azalkentgacha davom etadi; Bo‘stonliq tumani ixtisoslashtirilgan maktabining hovlisi, darvozasi va uch qavati ichiga kirish mumkin
- **Samolyot** — turargohda yengil samolyot turadi: Amir Temur ko‘chasidan uchib, shahar ustida aylanib, ko‘chaga yoki shahar chetidagi uchish-qo‘nish yo‘lagiga qo‘nish mumkin (telefonda ham)
- **Darvozalar** — asosiy bino va Turizm fakulteti 1-binosi darvozasi `E` bilan ochilib-yopiladi, mashina yoki skuter bilan urilganda ham ochilib ketadi
- **Toshkent ko‘chalari** — polosa va chekka chiziqlari, chorrahalarda to‘xtash chizig‘i va piyoda o‘tish joylari (bir qismi OpenStreetMap’dan, qolgani chorrahalar bo‘yicha taxminiy); ko‘cha kengligi atrofdagi binolarga moslangan
- **Ko‘prik va tunnellar** — Toshkentdagi yo‘l o‘tkazgichlar, yer osti yo‘llari, piyoda va temiryo‘l ko‘priklari OpenStreetMap’dagi sathlar bo‘yicha ko‘tarilgan yoki chuqurlashtirilgan; ustidan ham, ostidan ham haydash va yurish mumkin. Balandlik va qiyaliklar taxminiy
- **FPS ko‘rsatkichi** (`P`) — sekundiga chizilgan kadrlar va oxirgi 10 soniyadagi eng past ko‘rsatkich; xaritadagi tugma bilan ham yoqiladi va o‘chiriladi
- **Tovush** — shamol, qush, suv, mashina va qadam tovushlari (dasturda sintez qilingan)
- **Realistik ko‘rinish** — osmon va bulutlar, soyalar, oynadagi akslar, bargli daraxtlar, o‘t, suv

## Boshqaruv
`W A S D` — yurish, sichqoncha — qarash, `Shift` — yugurish, `Probel` — sakrash, `M` — xarita, `T` — kun vaqti, `N` — ovoz, `R` — darvozaga qaytish, `Esc` — sichqonchani bo‘shatish

Samolyotda: `W` / `S` — gaz, `A` / `D` — burilish, `↓` — burnini ko‘tarish, `↑` — tushirish, `Probel` — tormoz (havoda ham), `C` — kabina yoki tashqi ko‘rinish, `E` — chiqish va tushish. Uchish: ko‘cha bo‘ylab to‘liq gaz, taxminan 85 km/soatda `↓`.

Qiruvchi va aerodrom samolyotlarida boshqaruv shu bilan bir xil: yo‘lakda to‘liq gaz, uchish tezligiga yetganda `↓`; qiruvchida `W` bosib turilsa forsaj yonadi. Shassi va qanotchalar o‘zi ochilib-yopiladi.

Poyezdda: `W A S D` — vagonda yurish, `E` — o‘tirish, turish va tushish, `Enter` — keyingi bekat, `C` — ko‘rinish, `O` — jadval.

Darvoza oldida: `E` — ochish va yopish.

Vertolyotda: `W` / `S` — balandlik, `↑` / `↓` — oldinga va orqaga, `A` / `D` — burilish, `←` / `→` — yonga, `Probel` — to‘xtash, `C` — kabina.

Parashutda: `A` / `D` — burilish, `W` — tezroq, `S` — sekinlash (yer yaqinida bossangiz, yumshoq qo‘nasiz), `C` — kamera.

Transportda: `E` — minish va tushish, `W` — gaz, `S` — tormoz va orqaga, `A D` — burilish, `Probel` — qo‘l tormozi, `C` — kamera, `H` — signal, `F` — sirena (o‘t o‘chirish, tez yordam, patrul). `R` mashina va skuterni ham darvozaga qaytaradi.

Qayiqda: `E` — minish va tushish, `W` — gaz, `S` — sekinlash va orqaga, `A` / `D` — burilish, `Probel` — tormoz, `C` — kamera, `H` — signal.

## Ishga tushirish
Sayt bir nechta fayldan iborat: `index.html` (sahifa), `app.js` (dastur), `data/` (xarita bo‘laklari). three.js (r160, MIT litsenziyasi, `lib/`) `app.js` ichiga qo‘shilgan, o‘yin boshqa saytdan hech narsa kutmaydi. GitHub Pages: *Settings → Pages → Deploy from a branch → `main` / root*. Kompyuterda sinash uchun shu papkada `python3 -m http.server` buyrug‘ini ishga tushirib, `http://localhost:8000` ni oching.

Avval Chirchiq xaritasi (taxminan 2,5 MB) yuklanadi va kampus ko‘rinadi, Toshkent va tog‘lardagi daraxtlar fonda keladi. Bino, yo‘l, daraxt va chiroqlar faqat yaqinlashganda quriladi, uzoqlashganda xotiradan o‘chiriladi. Qurilma sekin ishlasa, sahifa tasvir sifatini o‘zi pasaytiradi.

## Kodni o‘zgartirish
| Joy | Nima |
|---|---|
| `src/NN_*.js` | dastur qismlari, raqam tartibida bitta modulga qo‘shiladi (masalan `11_city.js` — shahar, `34_metro.js` — metro, `36_uni*.js` — universitetlar) |
| `src/page.html` | sahifa va uning ko‘rinishi |
| `data/*.bin` | siqilgan xarita: `city` (Chirchiq — Chorvoq va relyef), `trees0`, `trees1` (daraxtlar), `tash` (Toshkent), `rail` (temir yo‘l, bekatlar, jadval), `bus`, `mtn` |
| `server/` | birga o‘ynash serveri (Cloudflare Worker); manzili `src/page.html` dagi `CSPU_NET` ga yoziladi |
| `build.py` | `python3 build.py` — `index.html` va `app.js` ni yig‘adi; `python3 build.py --offline` — hammasi bitta `CSPU-3D.html` faylda |

## Ma’lumot manbalari
- Toshkent binolari, ko‘chalari va hududlari: [Overture Maps Foundation](https://overturemaps.org) 2026-12-16.0 (OpenStreetMap, Microsoft ML Buildings va boshqalar), ODbL litsenziyasi; metro yo‘llari va bekatlari: OpenStreetMap
- Ko‘chalar, binolar, suv, elektr tarmog‘i: © [OpenStreetMap mualliflari](https://www.openstreetmap.org/copyright), ODbL litsenziyasi
- Avtobus yo‘nalishlari: [tashtrans.uz](https://tashtrans.uz/marshruti-chirchika/); bekatlar joyi OpenStreetMap bo‘yicha
- Poyezdlar jadvali: [tashtrans.uz](https://tashtrans.uz), 2026-yil dekabr; temir yo‘l izi, platformalar va kesishmalar: OpenStreetMap; bekatlar ko‘rinishi ochiq suratlarga qarab chizilgan
- Relyef: [Mapzen Terrain Tiles](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) (AWS Open Data)
- Chinorkent: osma yo‘l izi, stansiyalar va ustunlar joyi — OpenStreetMap; uzunlik (1661 m), balandlik farqi (472 m) va tezlik — ishlab chiqaruvchining 2023-yilgi yilnomasi; majmua ko‘rinishi va ish vaqti — [chinorkent.uz](https://chinorkent.uz) hamda sayohatchilar suratlari

## Taxminiy qismlar
Chinorkentda ustunlar balandligi, binolarning ichki rejasi, tepadagi restoran ko‘rinishi va pastki stansiya qobig‘i taxminiy; stansiyalar atrofidagi yer relyefi suratlarga qarab tekislangan. Toshkentda binolarning o‘rni va shakli xaritadan olingan, fasadi, rangi, daraxtlar va qavati ko‘rsatilmagan binolar balandligi taxminiy. Yo‘l o‘tkazgichlar va tunnellarning aniq balandligi ma’lumotda yo‘q: ular taxminan 6 metr balandlik yoki chuqurlikda. Metro bekatlarining ichki bezagi, poyezd modeli, kirish pavilyonlari joyi va qatnov jadvali o‘ylab topilgan. Teleminora va Chorsu gumbazi sodda model.

Poyezd o‘z dizaynimiz, hech qaysi kompaniyaning belgisi yo‘q. Janubiy, Shimoliy, Chirchiq, Xo‘jakent, Salor va Chinorkent bekatlari suratlarga o‘xshatib qurilgan, kichik bekatlarning binosi, platformalar balandligi va relslar balandligi taxminiy. Poyezdlar bitta izli joylarda faqat uchrashuv yo‘llarida bir-birini o‘tkazadi, shuning uchun ba’zi bekatlardan jadvalga nisbatan 1–3 daqiqa kech jo‘naydi.

Universitetlar binolarining shakli xaritadan olingan. TIQXMMI ko‘rinishi va xonalari [rasmiy virtual tur](https://virtualtour.tiiame.uz/), JIDU ko‘rinishi universitetning binolar haqidagi hujjati, NewUU ko‘rinishi ochiq suratlar asosida qurilgan; suratlarning o‘zi ishlatilmagan. Xonalarning qavatlar bo‘yicha aniq joylashuvi, oddiy auditoriyalar raqami va kafedra nomlari taxminiy.

Devor, tom va yer teksturalari dasturda yaratilgan, suratdan olinmagan. OSM’da chizilmagan hovli uylar, daraxtlarning ko‘p qismi, oddiy binolar fasadi, qavati ko‘rsatilmagan binolar balandligi va jome masjidi gumbazi taxminiy. Universitet, maktab va uchish-qo‘nish yo‘laklari maydoni tekislangan, boshqa joyda relyef haqiqiy, lekin 30 metrdan mayda shakllar yo‘q. Suv ombori to‘la holatda (890 m) ko‘rsatilgan. To‘g‘on, suv oluvchi inshoot, GES binosi va ko‘prik ustunlari suratlar va xarita bo‘yicha taxminiy o‘lchamda; pristan va uchta haydaladigan qayiq modeli, boshqa qayiqlar, soyabon va suzuvchi maydoncha haqiqiy obyektdan olinmagan. Aerodrom, undagi samolyotlar, bekat soyabonlari va avtobus modeli o‘ylab topilgan. Saytda faqat asosiy bekatlar berilgani uchun ular orasidagi yo‘l dasturda hisoblangan; Tug‘ruqxona va Bolalar shifoxonasi bekatlari taxminiy joyda, xaritadan topilmagan DOSAAF, Azotchik, Selmash, 17-maktab va 36-kollej bekatlari kiritilmagan, shuning uchun 26-yo‘nalish Karvon bozoridan Shahar bog‘igacha yuradi. Avtobuslar oralig‘i va jadvali ham taxminiy.

Bosh sahifa shrifti: [Unbounded](https://fonts.google.com/specimen/Unbounded), SIL Open Font License 1.1.
