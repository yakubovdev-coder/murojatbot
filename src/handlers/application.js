const config = require('../config/config');
const store = require('../services/application');
const { normalizePhone, validName, validText } = require('../utils/validation');
const { nowTashkent } = require('../utils/helpers');
const kb = require('../keyboards/application');
const mainKeyboard = require('../keyboards/main');
const { sendApplication } = require('../services/telegram');

const keyFor = (ctx) => `${ctx.chat.id}:${ctx.from.id}`;
function summary(app) {
  const attachments = app.files.filter((file) => file.type !== 'photo');
  return `📋 MUROJAAT MA’LUMOTLARI\n\n👤 F.I.Sh.: ${app.name}\n📞 Telefon: ${app.phone}\n📍 Mahalla: ${app.mahalla}\n📂 Yo‘nalish: ${app.category}\n\n📝 Murojaat matni:\n${app.message}\n\n📎 Video yoki hujjat: ${attachments.length ? `${attachments.length} ta` : 'biriktirilmagan'}\n\nMa’lumotlar to‘g‘rimi? Yuborishni tasdiqlang.`;
}
function mediaFrom(ctx) {
  const m = ctx.message;
  if (m.video) return { type: 'video', file_id: m.video.file_id };
  if (m.document) return { type: 'document', file_id: m.document.file_id };
  return null;
}
async function begin(ctx) {
  await store.set(keyFor(ctx), { step: 'name', files: [], userId: ctx.from.id, chatId: ctx.chat.id });
  return ctx.reply('1/6. Ism-familiyangizni kiriting (kamida 5 ta belgi).', kb.cancel());
}
function registerApplication(bot) {
  bot.hears('📝 Murojaat yuborish', async (ctx) => {
    if (await store.get(keyFor(ctx))) return ctx.reply('Sizda davom etayotgan murojaat bor. Uni yakunlang yoki /cancel bilan bekor qiling.');
    return begin(ctx);
  });
  bot.hears('❌ Bekor qilish', async (ctx) => {
    if (!(await store.get(keyFor(ctx)))) return ctx.reply('Faol murojaat topilmadi.', mainKeyboard);
    await store.remove(keyFor(ctx)); return ctx.reply('Murojaat yuborish bekor qilindi.', mainKeyboard);
  });
  bot.hears('✏️ Qayta tahrirlash', async (ctx) => {
    const app = await store.get(keyFor(ctx)); if (!app) return ctx.reply('Faol murojaat topilmadi.', mainKeyboard);
    app.step = 'name'; app.name = app.phone = app.mahalla = app.category = app.message = undefined; app.files = [];
    await store.set(keyFor(ctx), app); return ctx.reply('Ma’lumotlarni qayta kiriting. 1/6. Ism-familiyangiz:', kb.cancel());
  });
  bot.hears('✅ Davom etish', async (ctx) => {
    const app = await store.get(keyFor(ctx)); if (!app || app.step !== 'files') return;
    app.step = 'confirm'; await store.set(keyFor(ctx), app); return ctx.reply(summary(app), kb.confirm());
  });
  bot.hears('✅ Yuborish', async (ctx) => {
    const key = keyFor(ctx); const app = await store.get(key);
    if (!app || app.step !== 'confirm') return;
    await ctx.reply('Murojaatingiz yuborilmoqda…');
    try {
      app.id = await store.nextId(); app.createdAt = nowTashkent();
      await sendApplication(ctx.telegram, app);
      await store.set(app.id, { ...app, status: null });
      await store.remove(key);
      return ctx.reply(`Murojaatingiz Buloqboshi tumani hokimligiga muvaffaqiyatli yuborildi.\n\nMurojaat raqamingiz: ${app.id}\n\nMurojaatingiz uchun rahmat.`, mainKeyboard);
    } catch (error) {
      console.error(`[murojaat yuborish] ${app.id || 'yangi'}:`, error.message);
      return ctx.reply('Murojaatni yuborishda xatolik yuz berdi. Ma’lumotlaringiz saqlandi. Birozdan so‘ng ✅ Yuborish tugmasini qayta bosing.');
    }
  });

  bot.on('contact', async (ctx) => {
    const app = await store.get(keyFor(ctx)); if (!app || app.step !== 'phone') return;
    if (ctx.message.contact.user_id && ctx.message.contact.user_id !== ctx.from.id) return ctx.reply('Iltimos, o‘zingizning telefon raqamingizni yuboring.');
    const phone = normalizePhone(ctx.message.contact.phone_number);
    if (!phone) return ctx.reply('Telefon raqami noto‘g‘ri. Qayta yuboring yoki raqamni qo‘lda kiriting.');
    app.phone = phone; app.step = 'mahalla'; await store.set(keyFor(ctx), app);
    return ctx.reply(config.mahallas.length ? '3/6. Mahallangizni tanlang.' : '3/6. Mahallangiz nomini kiriting.', config.mahallas.length ? kb.choices(config.mahallas) : kb.cancel());
  });

  bot.on('message', async (ctx, next) => {
    const key = keyFor(ctx); const app = await store.get(key);
    if (!app) return next();
    const text = ctx.message.text?.trim();
    if (ctx.message.text?.startsWith('/')) return next();
    if (app.step === 'files') {
      if (text === '✅ Davom etish') return next();
      const media = mediaFrom(ctx);
      if (!media) return ctx.reply('Rasm biriktirish o‘chirilgan. Video yoki hujjat yuboring yoxud ✅ Davom etish tugmasini bosing.', kb.attachments());
      if (app.files.length >= 10) return ctx.reply('Bir murojaatga ko‘pi bilan 10 ta fayl biriktirish mumkin.', kb.attachments());
      app.files.push(media); await store.set(key, app);
      return ctx.reply(`Fayl qabul qilindi (${app.files.length}/10). Yana fayl yuboring yoki ✅ Davom etish tugmasini bosing.`, kb.attachments());
    }
    if (!text) return ctx.reply('Iltimos, so‘ralgan ma’lumotni matn ko‘rinishida yuboring.');
    if (app.step === 'name') {
      if (!validName(text)) return ctx.reply('Ism-familiyangizni to‘liq kiriting (kamida 5 ta belgi).');
      app.name = text.slice(0, 100); app.step = 'phone'; await store.set(key, app);
      return ctx.reply('2/6. Telefon raqamingizni kiriting yoki tugma orqali yuboring.', kb.contact());
    }
    if (app.step === 'phone') {
      const phone = normalizePhone(text); if (!phone) return ctx.reply('Telefon raqami noto‘g‘ri. Masalan: +998901234567', kb.contact());
      app.phone = phone; app.step = 'mahalla'; await store.set(key, app);
      return ctx.reply(config.mahallas.length ? '3/6. Mahallangizni tanlang.' : '3/6. Mahallangiz nomini kiriting.', config.mahallas.length ? kb.choices(config.mahallas) : kb.cancel());
    }
    if (app.step === 'mahalla') {
      if (config.mahallas.length && !config.mahallas.includes(text)) return ctx.reply('Mahalla nomini ro‘yxatdan tanlang.', kb.choices(config.mahallas));
      if (text.length < 2) return ctx.reply('Mahalla nomini to‘liq kiriting.');
      app.mahalla = text; app.step = 'category'; await store.set(key, app);
      return ctx.reply('4/6. Murojaat yo‘nalishini tanlang.', kb.choices(config.categories));
    }
    if (app.step === 'category') {
      if (!config.categories.includes(text)) return ctx.reply('Yo‘nalishni tugmalardan tanlang.', kb.choices(config.categories));
      app.category = text; app.step = 'message'; await store.set(key, app);
      return ctx.reply('5/6. Muammo yoki taklifingizni batafsil yozing (kamida 10 ta belgi).', kb.cancel());
    }
    if (app.step === 'message') {
      if (!validText(text)) return ctx.reply('Murojaatni batafsilroq yozing (kamida 10 ta belgi).');
      app.message = text.slice(0, 3000); app.step = 'files'; await store.set(key, app);
      return ctx.reply('6/6. Video yoki hujjatni ixtiyoriy biriktiring. Rasm qabul qilinmaydi. Tugatgach ✅ Davom etish tugmasini bosing.', kb.attachments());
    }
    if (app.step === 'confirm') return ctx.reply(summary(app), kb.confirm());
    return next();
  });
}
module.exports = registerApplication;
