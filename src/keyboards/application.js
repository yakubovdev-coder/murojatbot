const { Markup } = require('telegraf');
const contact = () => Markup.keyboard([[Markup.button.contactRequest('📱 Raqamimni yuborish')], ['❌ Bekor qilish']]).resize();
const cancel = () => Markup.keyboard([['❌ Bekor qilish']]).resize();
const choices = (values, columns = 2) => {
  const rows = [];
  for (let i = 0; i < values.length; i += columns) rows.push(values.slice(i, i + columns));
  rows.push(['❌ Bekor qilish']);
  return Markup.keyboard(rows).resize();
};
const attachments = () => Markup.keyboard([['✅ Davom etish'], ['❌ Bekor qilish']]).resize();
const confirm = () => Markup.keyboard([['✅ Yuborish'], ['✏️ Qayta tahrirlash', '❌ Bekor qilish']]).resize();
module.exports = { contact, cancel, choices, attachments, confirm };
