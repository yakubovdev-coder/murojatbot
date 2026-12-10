const config = require('../config/config');
const store = require('../services/application');
const { formatApplication } = require('../services/telegram');
const { notifyStatus } = require('../services/notification');
const { nowTashkent } = require('../utils/helpers');
const { status: statusKeyboard } = require('../keyboards/admin');
const users = require('../services/users');
const { renderStatistics, sendStatisticsPhoto } = require('../services/statistics-image');

const composing = new Set();
const drafts = new Map();
const broadcasting = new Set();
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function isAuthorized(ctx) {
  return String(ctx.chat?.id) === String(config.groupId);
}
function broadcastKeyboard() {
  const { Markup } = require('telegraf');
  return Markup.inlineKeyboard([[Markup.button.callback('✅ Barchaga yuborish', 'broadcast:yes'), Markup.button.callback('❌ Bekor qilish', 'broadcast:no')]]);
}
function draftCaption(draft) {
  if (draft.media) return `📎 Biriktirilgan ${draft.media.type === 'photo' ? 'rasm' : draft.media.type === 'video' ? 'video' : 'hujjat'}\n\n${draft.text || '(izohsiz)'}`;
  return draft.text;
}
async function showDraft(ctx, draft) {
  const mediaDescription = draft.media ? `\nMedia: ${draft.media.type}` : '';
  return ctx.reply(`Quyidagi e’lon ${draft.userCount} ta foydalanuvchiga yuboriladi. Tasdiqlaysizmi?${mediaDescription}\n\n${draft.text || '(matn yo‘q)'}`, broadcastKeyboard());
}

const states = {
  review: { label: 'Ko‘rib chiqilmoqda', emoji: '🟡' },
  resolved: { label: 'Hal qilindi', emoji: '🟢' },
  rejected: { label: 'Rad etildi', emoji: '🔴' }
};
function registerAdmin(bot) {
  bot.command('stats', async (ctx) => {
    if (!isAuthorized(ctx)) return ctx.reply('Bu komanda faqat guruhdagi ruxsatli mas’ullar uchun.');
    const [stats, recipients] = await Promise.all([store.statistics(), users.list()]);
    const updatedAt = nowTashkent();
    const chart = await renderStatistics(stats, recipients.length, updatedAt);
    const caption = `📊 Buloqboshi tumani hokimligi\n\n👥 Foydalanuvchilar: ${recipients.length}\n📩 Jami murojaatlar: ${stats.total}\n📎 Video va hujjatlar: ${stats.attachments}\n🟢 Hal qilindi: ${stats.resolved}\n🔴 Rad etildi: ${stats.rejected}\n🟡 Ko‘rib chiqilmoqda: ${stats.review}`;
    try {
      await sendStatisticsPhoto(ctx.chat.id, chart, caption);
    } catch (error) {
      console.error(`[statistika rasmi] ${error.message}`);
      return ctx.reply(caption);
    }
  });

  bot.command('send', async (ctx) => {
    if (!isAuthorized(ctx)) return ctx.reply('Bu komanda faqat guruhdagi ruxsatli mas’ullar uchun.');
    if (broadcasting.size) return ctx.reply('Hozir boshqa e’lon yuborilmoqda. Birozdan so‘ng urinib ko‘ring.');
    const text = ctx.message.text.replace(/^\/send(?:@\w+)?\s*/i, '').trim();
    const recipients = await users.list();
    if (!recipients.length) return ctx.reply('Hozircha botni ishga tushirgan foydalanuvchilar ro‘yxati bo‘sh.');
    if (!text) {
      composing.add(ctx.from.id);
      return ctx.reply('Barcha foydalanuvchilarga yuboriladigan e’lon matnini yoki rasm/video/hujjatni yuboring. Qabul qilingach, yuborishni tasdiqlashingiz so‘raladi.');
    }
    const draft = { adminId: ctx.from.id, text: text.slice(0, 4000), userCount: recipients.length };
    drafts.set(ctx.from.id, draft);
    return showDraft(ctx, draft);
  });

  bot.action('broadcast:no', async (ctx) => {
    const draft = drafts.get(ctx.from.id);
    if (!draft || draft.adminId !== ctx.from.id || String(ctx.chat?.id) !== String(config.groupId)) return ctx.answerCbQuery('E’lon topilmadi yoki ruxsat yo‘q.', { show_alert: true });
    drafts.delete(ctx.from.id);
    await ctx.editMessageReplyMarkup({ inline_keyboard: [] });
    return ctx.answerCbQuery('E’lon bekor qilindi.');
  });

  bot.action('broadcast:yes', async (ctx) => {
    const draft = drafts.get(ctx.from.id);
    if (!draft || draft.adminId !== ctx.from.id || String(ctx.chat?.id) !== String(config.groupId)) return ctx.answerCbQuery('E’lon topilmadi yoki ruxsat yo‘q.', { show_alert: true });
    if (broadcasting.size) return ctx.answerCbQuery('Boshqa e’lon yuborilmoqda.', { show_alert: true });
    drafts.delete(ctx.from.id); broadcasting.add(ctx.from.id);
    await ctx.answerCbQuery('E’lon yuborish boshlandi.');
    await ctx.editMessageReplyMarkup({ inline_keyboard: [] });
    const recipients = await users.list();
    let sent = 0; let failed = 0;
    try {
      for (const recipient of recipients) {
        try {
          if (draft.media) {
            const method = draft.media.type === 'photo' ? 'sendPhoto' : draft.media.type === 'video' ? 'sendVideo' : 'sendDocument';
            await ctx.telegram[method](recipient.chatId, draft.media.file_id, { caption: draftCaption(draft).slice(0, 1024) });
          } else await ctx.telegram.sendMessage(recipient.chatId, draft.text);
          sent += 1;
        } catch (error) {
          failed += 1;
          console.error(`[ommaviy e’lon] ${recipient.chatId}: ${error.message}`);
        }
        await sleep(50);
      }
      await ctx.reply(`📣 Ommaviy e’lon yakunlandi.\n✅ Yuborildi: ${sent}\n⚠️ Yetkazilmadi: ${failed}`);
    } finally {
      broadcasting.delete(ctx.from.id);
    }
  });

  bot.on('message', async (ctx, next) => {
    if (String(ctx.chat?.id) !== String(config.groupId) || !composing.has(ctx.from.id)) return next();
    if (ctx.message.text?.startsWith('/')) return next();
    const message = ctx.message;
    const media = message.photo?.length ? { type: 'photo', file_id: message.photo.at(-1).file_id }
      : message.video ? { type: 'video', file_id: message.video.file_id }
      : message.document ? { type: 'document', file_id: message.document.file_id } : null;
    const text = message.text?.trim() || message.caption?.trim() || '';
    if (!text && !media) return ctx.reply('E’lon matni yoki rasm, video yoxud hujjat yuboring.');
    if (!media && text.length > 4000) return ctx.reply('E’lon matni 4000 belgidan oshmasin.');
    composing.delete(ctx.from.id);
    const recipients = await users.list();
    const draft = { adminId: ctx.from.id, text, media, userCount: recipients.length };
    drafts.set(ctx.from.id, draft);
    return showDraft(ctx, draft);
  });

  bot.action(/^status:(#[0-9]{6}):(review|resolved|rejected)$/, async (ctx) => {
    if (String(ctx.chat?.id) !== String(config.groupId)) return ctx.answerCbQuery('Bu tugma faqat hokimlik guruhida ishlaydi.', { show_alert: true });
    let member;
    try { member = await ctx.telegram.getChatMember(config.groupId, ctx.from.id); }
    catch (error) {
      console.error(`[guruh administratori tekshiruvi] ${ctx.from.id}: ${error.message}`);
      return ctx.answerCbQuery('Guruhdagi vakolatni tekshirib bo‘lmadi. Bot guruh administratori ekanini tekshiring.', { show_alert: true });
    }
    if (!['administrator', 'creator'].includes(member.status)) return ctx.answerCbQuery('Holatni faqat guruh administratorlari o‘zgartira oladi.', { show_alert: true });
    const [, id, key] = ctx.match; const app = await store.get(id);
    if (!app) return ctx.answerCbQuery('Murojaat ma’lumoti topilmadi.', { show_alert: true });
    const state = { ...states[key], at: nowTashkent(), by: ctx.from.id };
    app.status = state; await store.set(id, app);
    await ctx.editMessageText(formatApplication(app, state), { parse_mode: 'HTML', ...statusKeyboard(id) });
    await notifyStatus(ctx.telegram, app, state);
    return ctx.answerCbQuery(`Holat yangilandi: ${state.label}`);
  });
}
module.exports = registerAdmin;
