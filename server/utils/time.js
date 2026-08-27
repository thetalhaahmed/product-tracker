function nowIso() {
  return new Date().toISOString();
}

function daysAgoIso(days) {
  const value = new Date();
  value.setDate(value.getDate() - days);
  return value.toISOString();
}

function isWithinDays(dateString, days) {
  if (!dateString) {
    return false;
  }
  const input = new Date(dateString).getTime();
  const cutoff = new Date(daysAgoIso(days)).getTime();
  return input >= cutoff;
}

module.exports = {
  nowIso,
  daysAgoIso,
  isWithinDays
};
