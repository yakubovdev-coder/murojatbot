# Buloqboshi tumani hokimligi — murojaatlar Telegram boti

Fuqarolardan murojaatlarni bosqichma-bosqich qabul qiladi, tasdiqlangach hokimlikning yopiq Telegram guruhiga yuboradi. Murojaatlar ma’lumotlar bazasida saqlanmaydi; faqat faol jarayonlar va yuborilgan murojaatlarning holat bildirishnomalari uchun JSON texnik fayllari ishlatiladi.

## Talablar

- Node.js 20 yoki undan yangi
- Telegram bot tokeni (BotFather orqali)
- Bot yuborishi mumkin bo‘lgan yopiq guruh va guruh IDsi

## O‘rnatish va sozlash

```bash
npm install
Copy-Item .env.example .env
```

`.env` faylini tahrir qiling:

- `BOT_TOKEN` — BotFather bergan token.
- `GROUP_ID` — murojaatlar yuboriladigan guruh IDsi (odatda `-100...`). Botni guruhga qo‘shing, unga xabar yuborish va tahrirlash huquqini bering.
- `CONTACT_PHONE`, `OFFICE_ADDRESS` — bog‘lanish menyusidagi ma’lumotlar.
- `DATA_DIR` — JSON fayllari joylashuvi; odatiy qiymat `./data`.

Mahallalar ro‘yxatini `src/config/config.js` ichidagi `mahallas` massiviga kiriting. Ro‘yxat bo‘sh turganda fuqaro mahalla nomini matn bilan kiritadi. Yo‘nalishlar ham shu konfiguratsiya faylida.

## Ishga tushirish

```bash
npm start
```

Bot polling usulida ishlaydi. Hostingda jarayon doimiy ishlashini ta’minlang. Yangilanishlar yo‘qolmasligi uchun `data/` papkasini saqlab qoling va zaxiralang.

### Render

Render Web Service ishlatilganda bot `PORT` muhit o‘zgaruvchisidagi portni `0.0.0.0` da ochadi (`/health` health endpointi). Start command `npm start` bo‘lsin. Telegram polling shu HTTP endpoint bilan bitta jarayonda ishlaydi; `PORT` ni qo‘lda belgilash shart emas.

## Foydalanuvchi buyruqlari

- `/start` — asosiy menyu.
- `/help` — yordam.
- `/cancel` — amaldagi murojaatni bekor qilish.
- `/myid` — Telegram IDni ko‘rish.

## Saqlash va murojaatni ko‘rib chiqish

- `data/counter.json` — server qayta ishga tushganda raqamlar takrorlanmasligi uchun hisoblagich.
- `data/active_applications.json` — tugallanmagan suhbatlar va murojaat holati uchun minimal texnik JSON saqlovi; parallel yozishlar vaqtinchalik faylga atomik yozish bilan ketma-ketlashtiriladi.
- `data/users.json` — `/start` qilgan foydalanuvchilarning chat IDlari; `/stats` va ommaviy e’lon uchun kerak bo‘ladi.
- `/stats` va `/send` faqat `GROUP_ID` dagi guruhdan ishlaydi; Telegram foydalanuvchi IDlarini `.env` ga kiritish shart emas. Holat tugmalarini faqat Telegram guruh administratorlari bosishi mumkin. Buning uchun botni guruhga administrator qilib qo‘shing.
- Har bir murojaatga 10 tagacha video yoki hujjat biriktirish mumkin. Rasm biriktirish o‘chirilgan. Ilovalar guruhga Telegram `file_id` orqali uzatiladi.
- Guruhda `/stats` buyrug‘i statistikani grafik PNG infografika va uning ostidagi qisqa raqamli izoh bilan yuboradi. Holati hali belgilanmagan murojaatlar ham ko‘rib chiqilayotganlar soniga qo‘shiladi.
- Ommaviy e’lon uchun guruhda `/send` yozing, bot so‘raganda matn yoki bitta media xabarini yuboring va tasdiqlang. Matnni komandaga qo‘shib `/send E’lon matni` shaklida ham yuborish mumkin. Bot xabarni `/start` qilgan foydalanuvchilarga navbat bilan yuborib, yetkazilgan va yetkazilmagan sonini bildiradi.

Bot tokeni va shaxsiy sozlamalarni `.env` ichida saqlang; bu fayl Git’dan `.gitignore` orqali chiqarilgan.
# murojatbot
"# murojatbot" 
"# murojatbot" 
"# buloqboshi-hokimlik" 
"# buloqboshi-hokimlik" 
