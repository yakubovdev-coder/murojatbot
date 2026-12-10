const config = require('../config/config');
const { readJson, writeJson } = require('../utils/helpers');
let counter = 0;
let counterReady;
let applications = {};
let applicationsReady;
let allocation = Promise.resolve();

async function init() {
  await require('fs/promises').mkdir(config.dataDir, { recursive: true });
  counterReady = readJson(config.counterFile, { value: 0 }).then((x) => { counter = Number(x.value) || 0; });
  applicationsReady = readJson(config.applicationsFile, {}).then((x) => { applications = x && typeof x === 'object' ? x : {}; });
  await Promise.all([counterReady, applicationsReady]);
}
async function nextId() {
  await counterReady;
  const operation = allocation.then(async () => {
    counter += 1;
    await writeJson(config.counterFile, { value: counter });
    return `#${String(counter).padStart(6, '0')}`;
  });
  allocation = operation.catch(() => {});
  return operation;
}
async function get(key) { await applicationsReady; return applications[key] || null; }
async function set(key, value) { await applicationsReady; applications[key] = value; await writeJson(config.applicationsFile, applications); }
async function remove(key) { await applicationsReady; delete applications[key]; await writeJson(config.applicationsFile, applications); }
async function all() { await applicationsReady; return applications; }
async function statistics() {
  const data = await all();
  const submitted = Object.entries(data).filter(([key, value]) => key.startsWith('#') && value?.id);
  const stats = { total: submitted.length, resolved: 0, rejected: 0, review: 0, attachments: 0 };
  for (const [, app] of submitted) {
    if (app.status?.label === 'Hal qilindi') stats.resolved += 1;
    else if (app.status?.label === 'Rad etildi') stats.rejected += 1;
    else stats.review += 1;
    stats.attachments += (app.files || []).filter((file) => file.type === 'video' || file.type === 'document').length;
  }
  return stats;
}
module.exports = { init, nextId, get, set, remove, all, statistics };
