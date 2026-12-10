const sharp = require('sharp');
const config = require('../config/config');

const number = (value) => new Intl.NumberFormat('uz-UZ').format(Number(value) || 0);

function createSvg(stats, usersCount, updatedAt) {
  const rows = [
    { label: 'Ko‘rib chiqilmoqda', count: stats.review, color: '#E9A528' },
    { label: 'Hal qilindi', count: stats.resolved, color: '#22A06B' },
    { label: 'Rad etildi', count: stats.rejected, color: '#E05252' }
  ];
  const max = Math.max(1, ...rows.map((row) => row.count));
  const barWidth = 720;
  const bars = rows.map((row, index) => {
    const y = 672 + index * 94;
    const width = row.count ? Math.max(10, Math.round((row.count / max) * barWidth)) : 0;
    return `<text x="100" y="${y}" class="label">${row.label}</text>
      <text x="1000" y="${y}" class="value" text-anchor="end">${number(row.count)}</text>
      <rect x="100" y="${y + 18}" width="${barWidth}" height="22" rx="11" fill="#E8EDF4"/>
      ${width ? `<rect x="100" y="${y + 18}" width="${width}" height="22" rx="11" fill="${row.color}"/>` : ''}`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1100" height="1080" viewBox="0 0 1100 1080">
    <defs>
      <linearGradient id="header" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#12233F"/><stop offset="1" stop-color="#244D7C"/></linearGradient>
      <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="8" stdDeviation="12" flood-color="#1A3555" flood-opacity=".09"/></filter>
      <style>
        text { font-family: Arial, sans-serif; }
        .eyebrow { fill:#B9D5F2; font-size:22px; font-weight:700; letter-spacing:2px; }
        .title { fill:#FFFFFF; font-size:48px; font-weight:700; }
        .subtitle { fill:#D6E4F2; font-size:22px; }
        .card-label { fill:#67758A; font-size:19px; font-weight:600; }
        .card-value { fill:#14243A; font-size:46px; font-weight:700; }
        .section { fill:#172B46; font-size:27px; font-weight:700; }
        .label { fill:#31435B; font-size:22px; font-weight:600; }
        .value { fill:#172B46; font-size:23px; font-weight:700; }
        .foot { fill:#75839A; font-size:17px; }
      </style>
    </defs>
    <rect width="1100" height="1080" fill="#F3F6FA"/>
    <rect width="1100" height="300" rx="0" fill="url(#header)"/>
    <circle cx="1030" cy="62" r="115" fill="#FFFFFF" opacity=".05"/>
    <circle cx="1000" cy="270" r="170" fill="#56A3DE" opacity=".08"/>
    <text x="76" y="88" class="eyebrow">BULOQBOSHI TUMANI HOKIMLIGI</text>
    <text x="76" y="158" class="title">Murojaatlar statistikasi</text>
    <text x="76" y="205" class="subtitle">Fuqarolar murojaatlari bo‘yicha joriy ko‘rsatkichlar</text>

    <g filter="url(#shadow)">
      <rect x="70" y="248" width="300" height="190" rx="22" fill="#FFFFFF"/>
      <rect x="400" y="248" width="300" height="190" rx="22" fill="#FFFFFF"/>
      <rect x="730" y="248" width="300" height="190" rx="22" fill="#FFFFFF"/>
    </g>
    <circle cx="112" cy="297" r="9" fill="#3478C5"/>
    <text x="135" y="304" class="card-label">Jami murojaatlar</text>
    <text x="100" y="382" class="card-value">${number(stats.total)}</text>
    <circle cx="442" cy="297" r="9" fill="#7957C8"/>
    <text x="465" y="304" class="card-label">Foydalanuvchilar</text>
    <text x="430" y="382" class="card-value">${number(usersCount)}</text>
    <circle cx="772" cy="297" r="9" fill="#209A87"/>
    <text x="795" y="304" class="card-label">Video va hujjatlar</text>
    <text x="760" y="382" class="card-value">${number(stats.attachments)}</text>

    <g filter="url(#shadow)"><rect x="70" y="480" width="960" height="450" rx="22" fill="#FFFFFF"/></g>
    <text x="100" y="545" class="section">Murojaatlar holati</text>
    <text x="100" y="588" class="foot">Holatlar soni va o‘zaro taqqoslanishi</text>
    ${bars}
    <text x="70" y="1000" class="foot">Yangilandi: ${updatedAt}</text>
    <text x="1030" y="1000" class="foot" text-anchor="end">Buloqboshi tumani hokimligi</text>
  </svg>`;
}

async function renderStatistics(stats, usersCount, updatedAt) {
  const svg = createSvg(stats, usersCount, updatedAt);
  return sharp(Buffer.from(svg)).png().toBuffer();
}

async function sendStatisticsPhoto(chatId, image, caption) {
  const form = new FormData();
  form.append('chat_id', String(chatId));
  form.append('photo', new Blob([image], { type: 'image/png' }), 'buloqboshi-statistika.png');
  form.append('caption', caption);
  const response = await fetch(`https://api.telegram.org/bot${config.token}/sendPhoto`, {
    method: 'POST',
    body: form,
    signal: AbortSignal.timeout(20000)
  });
  const result = await response.json();
  if (!response.ok || !result.ok) {
    throw new Error(result.description || `Telegram API xatosi (${response.status})`);
  }
  return result.result;
}

module.exports = { renderStatistics, sendStatisticsPhoto };
