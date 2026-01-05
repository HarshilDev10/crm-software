export const isSameDay = (date1, date2) => {
  if (!date1 || !date2) return false;

  return (
    date1.getDate() === date2.getDate() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getFullYear() === date2.getFullYear()
  );
};


export const isToday = (date) => {
  return isSameDay(date, new Date());
};

export const getMonthGrid = (year, month) => {
  const firstDayOfMonth = new Date(year, month, 1);
  const startWeekDay = firstDayOfMonth.getDay(); // 0 = Sunday

  const days = [];

  // PREVIOUS MONTH FILLERS
  for (let i = startWeekDay - 1; i >= 0; i--) {
    days.push(new Date(year, month, -i));
  }

  // CURRENT MONTH DAYS
  const totalDays = new Date(year, month + 1, 0).getDate();
  for (let d = 1; d <= totalDays; d++) {
    days.push(new Date(year, month, d));
  }

  // NEXT MONTH FILLERS
  while (days.length < 42) {
    const lastDate = days[days.length - 1];
    days.push(
      new Date(
        lastDate.getFullYear(),
        lastDate.getMonth(),
        lastDate.getDate() + 1
      )
    );
  }

  return days;
};

export const getEventDate = (event) => {
  const raw =
    event.end_datetime ||
    event.start_datetime;

  if (!raw) return null;

  const date = new Date(raw);
  date.setHours(0, 0, 0, 0); // normalize

  return date;
};

