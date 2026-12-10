const path = require('path');

const dataDir = path.resolve(process.cwd(), process.env.DATA_DIR || './data');
module.exports = {
  token: process.env.BOT_TOKEN,
  groupId: process.env.GROUP_ID,
  contactPhone: process.env.CONTACT_PHONE || '+99874 773-25-60',
  websiteUrl: process.env.WEBSITE_URL || 'https://gov.uz/buloqboshi',
  officeAddress: process.env.OFFICE_ADDRESS || '170500 Buloqboshi tumani, Shoxguzar MFY, Talabalar ko‘chasi',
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
