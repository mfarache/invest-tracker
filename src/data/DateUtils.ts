// Helper functions for date filtering
function isSameDay(date1:Date, date2: Date) {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth() &&
         date1.getDate() === date2.getDate();
}




function isSameWeek(date1:Date, date2: Date) {
  // Get year, month, day
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  
  // Get the first day of the week (assuming Sunday is the first day)
  const day1 = d1.getDay();
  const day2 = d2.getDay();
  
  // Adjust to the start of the week
  d1.setDate(d1.getDate() - day1);
  d2.setDate(d2.getDate() - day2);
  
  // Compare the dates
  return d1.getTime() === d2.getTime();
}

function isSameMonth(date1:Date, date2: Date) {
  return date1.getFullYear() === date2.getFullYear() &&
         date1.getMonth() === date2.getMonth();
}

function isSameYear(date1:Date, date2: Date) {
  return date1.getFullYear() === date2.getFullYear();
}

export {
    isSameDay,
    isSameWeek,
    isSameMonth,
    isSameYear
}
