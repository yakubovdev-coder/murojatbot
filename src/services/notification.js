async function notifyStatus(telegram, app, status) {
  try {
    await telegram.sendMessage(app.chatId, `Murojaatingiz (${app.id}) holati yangilandi: ${status.label}.\nVaqt: ${status.at}`);
  } catch (error) {
    if (!['403', '400'].includes(String(error.response?.error_code))) throw error;
  }
}
module.exports = { notifyStatus };
