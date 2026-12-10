const path = require('path');

const dataDir = path.resolve(process.cwd(), process.env.DATA_DIR || './data');
module.exports = {
  token: process.env.BOT_TOKEN,
  groupId: process.env.GROUP_ID,
  contactPhone: process.env.CONTACT_PHONE || 'Rasmiy aloqa raqami bot sozlamalarida kiritiladi.',
  officeAddress: process.env.OFFICE_ADDRESS || 'Buloqboshi tumani hokimligi',
  dataDir,
  counterFile: path.join(dataDir, 'counter.json'),
  applicationsFile: path.join(dataDir, 'active_applications.json'),
  usersFile: path.join(dataDir, 'users.json'),
  // Hokimlik tasdiqlagan mahallalar nomlarini shu ro‘yxatga kiriting.
  mahallas: [],
  categories: [
    'Yo‘l va transport', 'Ichimlik suvi va kanalizatsiya', 'Elektr energiyasi',
    'Tabiiy gaz', 'Obodonlashtirish va chiqindilar', 'Uy-joy va kommunal xizmatlar',
    'Ta’lim', 'Sog‘liqni saqlash', 'Ijtimoiy yordam', 'Yer va kadastr',
    'Tadbirkorlik', 'Boshqa masalalar'
  ]
};
