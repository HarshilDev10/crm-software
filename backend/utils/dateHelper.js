// Shift UTC time by +5:30 hours so date comparisons match Indian Standard Time (IST)
function getNowIST() {
  return new Date(Date.now() + 5.5 * 60 * 60 * 1000);
}

// Return today's date in YYYY-MM-DD format (IST)
function getTodayIST() {
  return getNowIST().toISOString().split("T")[0];
}

// Return current 1-based month and full year in IST
function getMonthYearIST() {
  const nowIST = getNowIST();
  return {
    month: nowIST.getUTCMonth() + 1,
    year: nowIST.getUTCFullYear(),
  };
}

module.exports = {
  getNowIST,
  getTodayIST,
  getMonthYearIST,
};

