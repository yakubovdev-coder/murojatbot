const { Markup } = require('telegraf');
const status = (id) => Markup.inlineKeyboard([
  [Markup.button.callback('🟡 Ko‘rib chiqilmoqda', `status:${id}:review`) ],
  [Markup.button.callback('🟢 Hal qilindi', `status:${id}:resolved`), Markup.button.callback('🔴 Rad etildi', `status:${id}:rejected`)]
]);
module.exports = { status };
