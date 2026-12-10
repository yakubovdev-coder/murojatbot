const config = require('../config/config');
const { escapeHtml, nowTashkent } = require('../utils/helpers');
const { status } = require('../keyboards/admin');

function formatApplication(app, currentStatus) {
  const files = app.files?.length ? `${app.files.length} ta fayl biriktirilgan` : 'Biriktirilmagan';
  let text = `━━━━━━━━━━━━━━━━━━\n🏛 <b>BULOQBOSHI TUMANI HOKIMLIGI</b>\n📩 <b>YANGI FUQAROLAR MUROJAATI</b>\n━━━━━━━━━━━━━━━━━━\n\n`+
    `🆔 Murojaat raqami: <b>${escapeHtml(app.id)}</b>\n\n👤 F.I.SH: ${escapeHtml(app.name)}\n📞 Telefon: ${escapeHtml(app.phone)}\n📍 Mahalla: ${escapeHtml(app.mahalla)}\n📂 Yo‘nalish: ${escapeHtml(app.category)}\n\n📝 <b>MUROJAAT MAZMUNI:</b>\n${escapeHtml(app.message)}\n\n📎 Biriktirilgan fayllar: ${files}\n🕒 Sana: ${escapeHtml(app.createdAt)}\n`;
  if (currentStatus) text += `\n📌 Holat: <b>${escapeHtml(currentStatus.label)}</b>\n🕒 Holat yangilangan: ${escapeHtml(currentStatus.at)}\n`;
  return `${text}\n━━━━━━━━━━━━━━━━━━\n📌 BULOQBOSHI TUMANI HOKIMLIGI\n━━━━━━━━━━━━━━━━━━`;
}

async function sendApplication(bot, app) {
  const sent = await bot.telegram.sendMessage(config.groupId, formatApplication(app), { parse_mode: 'HTML', ...status(app.id) });
  app.groupMessageId = sent.message_id;
  if (app.files?.length) {
    for (let i = 0; i < app.files.length; i += 10) {
      const media = app.files.slice(i, i + 10).map((file) => ({ type: file.type, media: file.file_id }));
      if (media.length === 1) {
        const one = media[0];
        const method = one.type === 'photo' ? 'sendPhoto' : one.type === 'video' ? 'sendVideo' : 'sendDocument';
        await bot.telegram[method](config.groupId, one.media, { caption: `📎 ${app.id} — ilova (${i + 1}/${app.files.length})` });
      } else await bot.telegram.sendMediaGroup(config.groupId, media);
    }
  }
  return sent;
}
module.exports = { formatApplication, sendApplication };
