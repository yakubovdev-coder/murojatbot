const mainKeyboard = require('../keyboards/main');
const config = require('../config/config');
const users = require('../services/users');

function registerStart(bot) {
  bot.start(async (ctx) => {
    await users.register(ctx);
    await ctx.reply('Assalomu alaykum!\n\nBuloqboshi tumani hokimligining virtual murojaatlar markaziga xush kelibsiz.\n\nSiz ushbu bot orqali tuman hokimligiga murojaat, taklif yoki shikoyat yuborishingiz mumkin.', mainKeyboard);
  });
  bot.hears('📖 Murojaat yuborish tartibi', (ctx) => ctx.reply('Murojaat yuborish uchun ism-familiya, telefon raqami, mahalla, yo‘nalish va muammo tavsifini kiriting. Foto, video yoki hujjatlarni ham biriktirishingiz mumkin. Yuborishdan oldin ma’lumotlarni tekshirib, tasdiqlaysiz. Bekor qilish uchun /cancel buyrug‘ini yuboring.', mainKeyboard));
  bot.hears('☎️ Bog‘lanish', (ctx) => ctx.reply(`Bog‘lanish: ${config.contactPhone}\nManzil: ${config.officeAddress}`, mainKeyboard));
  bot.hears('🏛 Hokimlik haqida', (ctx) => ctx.reply('Buloqboshi tumani hokimligi — tuman hududidagi mahalliy davlat boshqaruvi organi. Ushbu bot fuqarolarning murojaatlarini elektron shaklda qabul qilish uchun xizmat qiladi.', mainKeyboard));
}
module.exports = registerStart;
