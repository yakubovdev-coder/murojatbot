const config = require('../config/config');
const { readJson, writeJson } = require('../utils/helpers');
let users = {};
let ready;
let writes = Promise.resolve();

function init() {
  ready = readJson(config.usersFile, {}).then((data) => { users = data && typeof data === 'object' ? data : {}; });
  return ready;
}
async function register(ctx) {
  if (ctx.chat?.type !== 'private') return;
  await ready;
  const id = String(ctx.chat.id);
  if (users[id]) return;
  users[id] = { chatId: ctx.chat.id, userId: ctx.from.id, firstSeenAt: new Date().toISOString() };
  writes = writes.catch(() => {}).then(() => writeJson(config.usersFile, users));
  await writes;
}
async function list() { await ready; return Object.values(users); }
module.exports = { init, register, list };
