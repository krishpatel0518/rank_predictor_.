function isNonEmptyString(v) {
  return typeof v === "string" && v.trim().length > 0;
}

function parsePositiveInt(v) {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  const i = Math.floor(n);
  if (i < 1) return null;
  return i;
}

function parseIntInRange(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return null;
  const i = Math.floor(n);
  if (i < min || i > max) return null;
  return i;
}

function isEmail(v) {
  return typeof v === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
}

module.exports = {
  isNonEmptyString,
  isEmail,
  parsePositiveInt,
  parseIntInRange
};

