const config = require('../config/config');
const { escapeHtml, nowTashkent } = require('../utils/helpers');
const { status } = require('../keyboards/admin');

function formatApplication(app, currentStatus) {
  const files = (app.files || []).filter((file) => file.type === 'video' || file.type === 'document');
  const lines = [
    '🏛 <b>BULOQBOSHI TUMANI HOKIMLIGI</b>',
    '📨 <b>YANGI MUROJAAT</b>',
    '',
    `🆔 Raqam: <b>${escapeHtml(app.id)}</b>`,
    '',
    '👤 <b>Fuqaro</b>',
    `F.I.Sh.: ${escapeHtml(app.name)}`,
    `Telefon: ${escapeHtml(app.phone)}`,
    `Mahalla: ${escapeHtml(app.mahalla)}`,
    '',
    `📂 <b>Yo‘nalish:</b> ${escapeHtml(app.category)}`,
    '',
    '📝 <b>Murojaat matni</b>',
    escapeHtml(app.message),
    '',
    `📎 Video yoki hujjat: ${files.length ? `${files.length} ta` : 'yo‘q'}`,
    `🕒 Qabul qilindi: ${escapeHtml(app.createdAt)}`
  ];
  if (currentStatus) lines.push('', `📌 Holat: <b>${escapeHtml(currentStatus.label)}</b>`, `🕒 Yangilandi: ${escapeHtml(currentStatus.at)}`);
  return lines.join('\n');
}

async function sendApplication(telegram, app) {
  const sent = await telegram.sendMessage(config.groupId, formatApplication(app), { parse_mode: 'HTML', ...status(app.id) });
  app.groupMessageId = sent.message_id;
  const files = (app.files || []).filter((file) => file.type === 'video' || file.type === 'document');
  for (const type of ['video', 'document']) {
    const typedFiles = files.filter((file) => file.type === type);
    for (let i = 0; i < typedFiles.length; i += 10) {
      const batch = typedFiles.slice(i, i + 10);
      const caption = `📎 ${app.id} — ${type === 'video' ? 'video' : 'hujjat'} (${i + 1}/${typedFiles.length})`;
      if (batch.length === 1) {
        const method = type === 'video' ? 'sendVideo' : 'sendDocument';
        await telegram[method](config.groupId, batch[0].file_id, { caption });
      } else {
        const media = batch.map((file, index) => ({
          type,
          media: file.file_id,
          ...(index === 0 ? { caption } : {})
        }));
        await telegram.sendMediaGroup(config.groupId, media);
      }
    }
  }
  return sent;
}
module.exports = { formatApplication, sendApplication };
