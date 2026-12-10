const mainKeyboard = require('../keyboards/main');
const store = require('../services/application');
async function cancel(ctx) {
  const key = `${ctx.chat.id}:${ctx.from.id}`;
  await store.remove(key);
  return ctx.reply('Murojaat yuborish bekor qilindi.', mainKeyboard);
}
function registerCommands(bot) {
  bot.command('cancel', cancel);
  bot.command('help', (ctx) => ctx.reply('📝 Murojaat yuborish tugmasi orqali bosqichlarni bajaring. Istalgan paytda /cancel bilan bekor qilishingiz mumkin. Murojaat holati o‘zgarganda bot sizga xabar yuboradi.', mainKeyboard));
  bot.command('myid', (ctx) => ctx.reply(`Telegram ID: ${ctx.from.id}`));
}
module.exports = registerCommands;
