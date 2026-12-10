require('dotenv').config();
const http = require('http');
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

const port = Number(process.env.PORT) || 3000;
let botReady = false;
const healthServer = http.createServer((req, res) => {
  const pathname = new URL(req.url, 'http://localhost').pathname;
  if (req.method !== 'GET' || !['/', '/health', '/healthz'].includes(pathname)) {
    res.writeHead(404, { 'content-type': 'application/json; charset=utf-8' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }
  res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' });
  return res.end(JSON.stringify({ status: botReady ? 'ok' : 'starting' }));
});

healthServer.listen(port, '0.0.0.0', () => {
  console.log(`HTTP health endpoint 0.0.0.0:${port}`);
});

async function launch() {
  await store.init();
  await users.init();
  bot.botInfo = await bot.telegram.getMe();
  await bot.telegram.deleteWebhook();
  const polling = bot.startPolling();
  botReady = true;
  console.log(`Buloqboshi murojaatlar boti ishga tushdi (@${bot.botInfo.username}).`);
  await polling;
}
launch().catch((error) => { console.error('Botni ishga tushirib bo‘lmadi:', error.message); process.exit(1); });
process.once('SIGINT', () => { bot.stop('SIGINT'); healthServer.close(); });
process.once('SIGTERM', () => { bot.stop('SIGTERM'); healthServer.close(); });
