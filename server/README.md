# Birga o‘ynash serveri

Kichik server: bitta xonadagi o‘yinchilar orasida faqat joylashuv, ism va chat xabarlarini uzatadi. Hech narsani saqlamaydi, ro‘yxatdan o‘tish yo‘q. Bitta xonaga 10 kishigacha kiradi.

## Cloudflare’da ishga tushirish (bepul, karta shart emas)

1. https://dash.cloudflare.com ga kiring (akkaunt bo‘lmasa, oching).
2. **Workers & Pages** → **Create application** → **Import a repository** yonidagi **Get started**.
3. GitHub’ni ulang va `cspu-3d` repozitoriysini tanlang.
4. Sozlamalar:
   - Project name: `cspu-3d` (aynan shu, `wrangler.toml` dagi nom bilan bir xil)
   - Build command: bo‘sh
   - Deploy command: `npx wrangler deploy`
   - Root directory (Advanced ichida bo‘lishi mumkin): `server`
5. **Save and Deploy**. Bir-ikki daqiqada `https://cspu-3d.<ism>.workers.dev` manzili chiqadi. Uni ochsangiz, “CSPU 3D server ishlayapti” degan yozuv ko‘rinadi.
6. Shu manzilni `src/page.html` dagi `window.CSPU_NET=''` ichiga yozing va `python3 build.py . --offline` bilan qayta yig‘ing.

## Chegaralar (bepul tarif)

Kuniga 100 000 so‘rov, kelgan 20 ta xabar 1 so‘rov hisoblanadi. Yaqin yurgan o‘yinchi sekundiga 10 tagacha xabar yuboradi, uzoqdagisi 2–5 ta, yolg‘iz qolgani esa yubormaydi. Bu 5 kishining kamida 11 soat uzluksiz o‘yiniga yetadi. Chegara tugasa, o‘yin yolg‘iz davom etadi, server Toshkent vaqti bilan soat 05:00 da yana ishlaydi.

Server faqat `worker.js` boshidagi `PAGES` ro‘yxatidagi sahifalardan ulanishni qabul qiladi. Boshqa manzilda joylashtirsangiz, uni shu ro‘yxatga qo‘shing.

Kompyuterda sinash: `npm install`, `npx wrangler dev`, so‘ng o‘yinni `http://localhost:8000/?server=ws://127.0.0.1:8787` orqali oching.
