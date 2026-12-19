# 🎲 Tycoon World

Telegram Mini App ichidagi biznes o'yin (Monopoliya lite): kubik tashla, shaharlarni sotib ol, ijara yig', raqiblarni bankrot qil.

- 24 katakli doska, 2–4 o'yinchi (VIP xona — 6 tagacha), botlar
- 13 xarita, 39 shahar. Tekin: 🇺🇿 O'zbekiston (2 ta), 🇷🇺 Rossiya, 🇰🇿 Qozog'iston. VIP: 🇹🇷 🇦🇪 🇺🇸 🇬🇧 🇫🇷 🇮🇹 🇯🇵 🇰🇷 🌍
- Standart stol (hamma uchun) va **Premium stol** (VIP): joylarning fotosuratlari (Wikipedia'dan avtomatik), yorug' izlar, uchqunlar, animatsiyalar
- Kunlik bonus (7 kun), omad g'ildiragi, kunlik vazifalar, 15 nishon, ligalar, haftalik reyting (top-3 ga olmos), do'st taklif qilish (+100 💎)
- Admin panel (Profil → Admin panel): statistika, userlar (VIP/olmos/reyting/ban/xabar), jonli o'yinlar va tarix, hammaga xabar
- 3 til: o'zbek / rus / ingliz (Telegram tilidan avtomatik)
- VIP — Telegram Stars: 1 oy obuna (69 ⭐) va 3 oy (199 ⭐)
- Server hamma narsani hisoblaydi (kubik ham) — chit qilib bo'lmaydi
- Uzilib qolsangiz, qayta kirganda o'yin davom etadi

## Tuzilma

```
server/
  index.js     — HTTP + WebSocket server, keep-alive
  engine.js    — o'yin qoidalari (dvigatel)
  group.js     — guruhdagi /game: ro'yxat, yozilish, bot bilan / Boshlash, natija
  hub.js       — xonalar, tezkor o'yin navbati, botlar, mukofotlar
  maps.js      — doska va davlatlar (yangi davlat = shu faylga bitta obyekt)
  telegram.js  — bot: /start, Mini App tugmasi, Stars to'lovlari
  auth.js      — Telegram initData tekshiruvi
  db.js        — Postgres (yoki DATABASE_URL bo'lmasa — xotira)
  progress.js  — kunlik bonus, vazifalar, g'ildirak, nishonlar, ligalar, haftalik reyting
  images.js    — joylarning rasmlari (/api/img, Wikipedia + kesh)
public/        — klient (build kerak emas, oddiy JS)
test/          — sim.js (2000 ta bot o'yini), smoke.js (WebSocket test)
```

---

## 🚀 Ishga tushirish (bir marta, ~15 daqiqa)

### 1-qadam. Ma'lumotlar bazasi — Neon (bepul)

1. https://neon.tech saytiga kiring → **Sign up** (GitHub bilan kirish mumkin)
2. **Create project** → nom: `tycoon-world`, region: **Europe (Frankfurt)** → Create
3. Ochilgan oynada **Connection string** ni ko'rasiz (`postgresql://...` bilan boshlanadi) → **Copy**
4. Shu satrni saqlab qo'ying — 2-qadamda kerak bo'ladi. Jadvallarni server o'zi yaratadi.

### 2-qadam. Render'da yangi Web Service

1. https://dashboard.render.com → yuqorida **+ New** → **Web Service**
2. **Git Provider** → **GitHub** → (birinchi marta bo'lsa **Configure account** → `tycoon-world` repo'siga ruxsat bering) → ro'yxatdan **FayzullayevF/tycoon-world** ni tanlang → **Connect**
3. Sozlamalar:
   | Maydon | Qiymat |
   |---|---|
   | Name | `tycoon-world` (URL shundan bo'ladi: `https://tycoon-world.onrender.com`) |
   | Region | **Frankfurt (EU Central)** — O'zbekistonga eng yaqini |
   | Branch | `main` |
   | Runtime / Language | **Node** |
   | Build Command | `npm install` |
   | Start Command | `npm start` |
   | Instance Type | **Free** |
4. Pastda **Environment Variables** → **Add Environment Variable**:
   | Key | Value |
   |---|---|
   | `BOT_TOKEN` | @BotFather bergan token (hech kimga ko'rsatmang) |
   | `DATABASE_URL` | 1-qadamda nusxalangan Neon satri |
   | `ADMIN_USERNAMES` | `fatxullofayzullayev` |
   | `VIP_PRICE_1M` | `69` |
   | `VIP_PRICE_3M` | `199` |
5. **Advanced** → **Health Check Path**: `/health`
6. **Deploy Web Service** ni bosing. 2–3 daqiqada log'da shunday yozuvlar chiqadi:
   ```
   [db] postgres
   [keepalive] har 10 daqiqada https://tycoon-world.onrender.com/health
   [server] http://localhost:10000 ...
   [bot] @TycoonWorldBot tayyor, webApp=https://tycoon-world.onrender.com
   ```
7. Tekshirish: brauzerda `https://<sizning-url>/health` → `{"ok":true,...}` chiqsa hammasi joyida.

> Keyin har safar GitHub'ga yangi kod push qilinsa, Render avtomatik qayta deploy qiladi (Auto-Deploy: On).

### 3-qadam. Telegram bot

Server ishga tushganda botga **"Play" menyu tugmasini o'zi qo'yadi** — BotFather'da qo'shimcha sozlash shart emas. Botga `/start` yozing → **🎮 O'ynash** tugmasi chiqadi.

Ixtiyoriy (chiroyli link uchun `t.me/TycoonWorldBot/play`):
1. @BotFather → `/newapp` → botni tanlang → nom, tavsif, rasm (640×360) yuboring
2. **Web App URL**: `https://<sizning-url>`
3. **Short name**: `play`
4. Render → Environment → `APP_SHORT_NAME` = `play` qo'shing. Endi "Telegramda ulashish" tugmasi to'g'ridan-to'g'ri o'yinni ochadigan link yuboradi.

Bot profili uchun (ixtiyoriy): `/setdescription`, `/setabouttext`, `/setuserpic`.

### Bot profili (rasm, tavsif, chatlar ro'yxatidagi tugma)

- Server ishga tushganda bot tavsiflarini (uz/ru/en) va "🎮 Play" menyu tugmasini **o'zi** qo'yadi.
- Bot rasmi: @BotFather → `/setuserpic` → `TycoonWorld_avatar_640.png`
- "Bu bot nima qila oladi?" rasmi: @BotFather → /mybots → bot → Edit Bot → Edit Description Picture → `TycoonWorld_description_640x360.png`
- Chatlar ro'yxatida tugma chiqishi uchun: @BotFather → /mybots → bot → Bot Settings → Configure Mini App → Enable Mini App → `https://<url>`
  (bu tugmaning yozuvini Telegram o'zi qo'yadi — "Open"/"Открыть"; uni o'zgartirib bo'lmaydi. Chat ichidagi menyu tugmasi — "🎮 Play".)

### Rasmlar

Joylarning rasmlari Wikipedia'dan avtomatik olinadi (faqat standart o'lchamlar: 250 va 500 px), bazaga saqlanadi va `/api/img` orqali tarqatiladi.
Topilmagan yoki yoqmagan rasmni admin panel → **Rasmlar** bo'limidan telefondan yuklash mumkin. Tekshirish: `/api/img/debug?m=uz&c=15`.

### 4-qadam. Stars to'lovlari

Qo'shimcha sozlash kerak emas — Telegram Stars (XTR) to'lovlari bot tokeni bilan ishlaydi.
- **1 oy** — obuna: har 30 kunda avtomatik yechiladi, har to'lovda VIP +30 kun
- **3 oy** — bir martalik to'lov, VIP +90 kun
- Admin (`ADMIN_USERNAMES`) doim VIP — to'lovsiz test qilasiz

Yig'ilgan Stars: @BotFather → botingiz → **Balance** (yoki Telegram ilovasida bot profilida).

---

## 💤 Keep-alive (server uxlab qolmasligi uchun)

Render'ning bepul tarifida server bir muddat so'rov kelmasa uxlab qoladi. Server o'ziga har **10 daqiqada** `/health` so'rovini yuboradi (Render o'zi beradigan `RENDER_EXTERNAL_URL` orqali), shuning uchun uxlamaydi. O'chirish: `KEEPALIVE_MINUTES=0`.

⚠️ Bepul tarifda oyiga cheklangan "ishlash soati" bor va u bitta akkauntdagi **barcha** bepul servislar uchun umumiy. Bitta servis 24/7 ishlasa limitga yaqin yetadi. Agar shu akkauntda boshqa bepul servis ham 24/7 ishlasa (masalan Smart Market), limit oy oxiriga yetmay qolishi mumkin. Odamlarga chiqarganda **Starter** tarifiga o'tish tavsiya qilinadi.

Zaxira variant: https://uptimerobot.com da bepul monitor oching → `https://<url>/health`, har 5 daqiqa.

---

## 🧪 Lokal ishga tushirish va test

```bash
npm install
npm run dev            # http://localhost:3000/?dev=Ali  (boshqa tabda ?dev=Vali)
npm test               # 2000 ta bot o'yini + WebSocket smoke test
```

`BOT_TOKEN` bo'lmasa server DEV rejimda ishlaydi: brauzerda `?dev=Ism` bilan kirish mumkin, bot o'chiq. Production'da `BOT_TOKEN` bor — faqat Telegram orqali kiriladi.

## 🌍 Yangi davlat qo'shish

`server/maps.js` → `MAPS` ga bitta obyekt qo'shing: 3 shahar, 6 juft joy (arzonidan qimmatiga), 4 transport. Narxlar va doska bir xil qoladi.

## 📜 O'yin qoidalari (qisqacha)

- Boshlang'ich pul 1500, START'dan o'tganda +200
- 2 kubik, dubl → yana yurish, 3 dubl → turma
- Bo'sh joy → sotib olish / o'tkazish. Birovniki → ijara
- Ijara: narxning 10%; guruh to'liq ×2; 1 uy ×5; 2 uy ×15; mehmonxona ×30
- Transport: 25 / 50 / 100 / 200 (nechtasi bo'lishiga qarab)
- Uy narxi = joy narxining 50%, guruh to'liq bo'lsa quriladi, maksimum 3
- Garov: +50%, qaytarish −55%
- Turma: 50 to'lash, dubl yoki karta; 3-urinishda majburiy 50
- Pul yetmasa — avtomatik uylar sotiladi va garovga qo'yiladi, baribir yetmasa — bankrot
- Yurish 30 soniya. 3 marta ketma-ket vaqt o'tsa — avto-rejim (bot o'ynaydi), istalgan tugmani bosganda qaytadi
- O'yin 20 daqiqa yoki bitta o'yinchi qolguncha. Vaqt tugasa — eng boy g'olib
- Reyting (4 kishi): +25 / +10 / −10 / −20
