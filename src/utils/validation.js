function normalizePhone(value) {
  const raw = String(value || '').trim();
  const digits = raw.replace(/\D/g, '');
  if (digits.length < 9 || digits.length > 15) return null;
  return raw.startsWith('+') ? `+${digits}` : `+${digits}`;
}
function validName(value) { return String(value || '').trim().replace(/\s+/g, ' ').length >= 5; }
function validText(value) { return String(value || '').trim().length >= 10; }
module.exports = { normalizePhone, validName, validText };
