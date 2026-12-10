async function notifyStatus(bot, app, status) {
  try {
    await bot.telegram.sendMessage(app.chatId, `Murojaatingiz (${app.id}) holati yangilandi: ${status.label}.\nVaqt: ${status.at}`);
  } catch (error) {
    if (!['403', '400'].includes(String(error.response?.error_code))) throw error;
  }
}
module.exports = { notifyStatus };
