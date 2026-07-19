const { getISTTime, toDateString, isTradingDay } = require('./SessionManager');

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

// Today's trading day as an IST 'YYYY-MM-DD' string. Used to label the
// still-forming bar and the row written at end-of-day.
function todayIST() {
  return toDateString(getISTTime());
}

// The most recent `count` trading days (weekends + NSE holidays skipped),
// in chronological order, ending at `endDate` (an IST Date; defaults to now).
// Returns an array of 'YYYY-MM-DD' strings.
function lastTradingDays(count, endDate = getISTTime()) {
  const days = [];
  // Walk backwards from endDate, collecting trading days.
  let cursor = new Date(endDate.getTime());
  while (days.length < count) {
    if (isTradingDay(cursor)) {
      days.push(toDateString(cursor));
    }
    cursor = new Date(cursor.getTime() - DAY_MS);
  }
  return days.reverse();
}

module.exports = { todayIST, lastTradingDays, IST_OFFSET_MS };
