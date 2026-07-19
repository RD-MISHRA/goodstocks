const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

const NSE_HOLIDAYS_2026 = new Set([
  '2026-01-26', '2026-03-25', '2026-04-02', '2026-04-14',
  '2026-04-17', '2026-05-01', '2026-08-15', '2026-10-02',
  '2026-10-20', '2026-10-21', '2026-11-04', '2026-12-25',
]);

const SESSIONS = {
  INDIAN_PRIME:    { label: 'INDIAN_PRIME',    description: 'Market Open',  multiplier: 1.0 },
  PRE_MARKET:      { label: 'PRE_MARKET',      description: 'Pre-Market',   multiplier: 0.2 },
  INDIAN_EXTENDED: { label: 'INDIAN_EXTENDED', description: 'After Hours',  multiplier: 0.3 },
  NIGHT_ARENA:     { label: 'NIGHT_ARENA',     description: 'Night Arena',  multiplier: 0.6 },
  WEEKEND_TURBO:   { label: 'WEEKEND_TURBO',   description: 'Weekend Turbo',multiplier: 0.8 },
};

function getISTTime() {
  return new Date(Date.now() + IST_OFFSET_MS);
}

function toDateString(ist) {
  const y = ist.getUTCFullYear();
  const m = String(ist.getUTCMonth() + 1).padStart(2, '0');
  const d = String(ist.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getCurrentSession() {
  const ist = getISTTime();
  const dow = ist.getUTCDay(); // 0=Sun, 6=Sat
  const hours = ist.getUTCHours();
  const minutes = ist.getUTCMinutes();
  const totalMin = hours * 60 + minutes;
  const dateStr = toDateString(ist);

  const isWeekend = dow === 0 || dow === 6;
  const isHoliday = NSE_HOLIDAYS_2026.has(dateStr);

  if (isWeekend) return 'WEEKEND_TURBO';

  // NIGHT_ARENA: 23:00-06:00 IST on any weekday
  if (totalMin >= 23 * 60 || totalMin < 6 * 60) return 'NIGHT_ARENA';

  if (isHoliday) return 'INDIAN_EXTENDED';

  // Mon-Fri non-holiday
  if (totalMin >= 9 * 60 && totalMin < 9 * 60 + 15) return 'PRE_MARKET';
  if (totalMin >= 9 * 60 + 15 && totalMin < 15 * 60 + 30) return 'INDIAN_PRIME';

  return 'INDIAN_EXTENDED';
}

function getVolatilityMultiplier() {
  return SESSIONS[getCurrentSession()].multiplier;
}

function getStatus() {
  const ist = getISTTime();
  const session = getCurrentSession();
  const dow = ist.getUTCDay();
  const dateStr = toDateString(ist);
  const hh = String(ist.getUTCHours()).padStart(2, '0');
  const mm = String(ist.getUTCMinutes()).padStart(2, '0');
  const ss = String(ist.getUTCSeconds()).padStart(2, '0');

  return {
    session,
    description: SESSIONS[session].description,
    ist: `${hh}:${mm}:${ss} IST`,
    isWeekend: dow === 0 || dow === 6,
    isHoliday: NSE_HOLIDAYS_2026.has(dateStr),
    multiplier: SESSIONS[session].multiplier,
  };
}

function isTradingDay(ist) {
  const dow = ist.getUTCDay();
  if (dow === 0 || dow === 6) return false;
  if (NSE_HOLIDAYS_2026.has(toDateString(ist))) return false;
  return true;
}

module.exports = {
  getCurrentSession,
  getVolatilityMultiplier,
  getStatus,
  getISTTime,
  toDateString,
  isTradingDay,
  NSE_HOLIDAYS_2026,
};
