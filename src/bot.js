require('dotenv').config();
const { Telegraf } = require('telegraf');
const config = require('./config/config');
const store = require('./services/application');
const users = require('./services/users');
const registerStart = require('./handlers/start');
const registerCommands = require('./handlers/commands');
const registerApplication = require('./handlers/application');
const registerAdmin = require('./handlers/admin');

if (!config.token || !config.groupId) {
  console.error('BOT_TOKEN va GROUP_ID .env faylida sozlanishi kerak.');
  process.exit(1);
}
const bot = new Telegraf(config.token);
registerStart(bot);
registerCommands(bot);
registerApplication(bot);
registerAdmin(bot);

bot.catch((error, ctx) => {
  console.error(`[telegram ${ctx.updateType}]`, error.message);
  if (ctx.chat) ctx.reply('Kutilmagan xatolik yuz berdi. Iltimos, birozdan so‘ng qayta urinib ko‘ring.').catch(() => {});
});

async function launch() {
  await store.init();
  await users.init();
  await bot.launch();
  console.log('Buloqboshi murojaatlar boti ishga tushdi.');
}
launch().catch((error) => { console.error('Botni ishga tushirib bo‘lmadi:', error.message); process.exit(1); });
process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
