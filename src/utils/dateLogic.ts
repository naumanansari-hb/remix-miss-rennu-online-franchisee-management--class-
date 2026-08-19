export const ALL_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December'
];

/**
 * Returns the month name (e.g. "August") for a given date string (e.g. "2026-08-19").
 * If no date is provided, uses current local date.
 */
export function getCurrentMonthFromDate(dateStr?: string): string {
  const date = dateStr ? new Date(dateStr) : new Date();
  if (isNaN(date.getTime())) return ALL_MONTHS[new Date().getMonth()];
  return ALL_MONTHS[date.getMonth()];
}

/**
 * Returns an array of accessible month names based on the selected date.
 * A month is accessible if:
 * 1. It is a past month in the current year, OR
 * 2. It is the current month, OR
 * 3. It is the NEXT month AND the next month starts within 7 days of the selected date.
 */
export function getAccessibleMonths(currentDateStr?: string): string[] {
  const date = currentDateStr ? new Date(currentDateStr) : new Date();
  if (isNaN(date.getTime())) return [ALL_MONTHS[new Date().getMonth()]];

  const currentMonthIdx = date.getMonth();
  const currentYear = date.getFullYear();

  // Next month calculation
  let nextMonthIdx = currentMonthIdx + 1;
  let nextMonthYear = currentYear;
  if (nextMonthIdx > 11) {
    nextMonthIdx = 0;
    nextMonthYear++;
  }

  // Check if next month starts within 7 days
  const firstOfNextMonth = new Date(nextMonthYear, nextMonthIdx, 1);
  const diffTime = firstOfNextMonth.getTime() - date.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  const accessibleMonths = [];
  
  // Rule: For a school year or simple visibility, we might just allow all past months and current month.
  // The requirements said: "If the lesson has the same month assigned as currently running month... 
  // If the lesson has any month assigned which is going to start in next 7 days then again it should be accessible"
  // It didn't explicitly restrict PAST months, usually past content remains accessible. 
  // Let's assume all months up to current are accessible.
  for (let i = 0; i <= currentMonthIdx; i++) {
    accessibleMonths.push(ALL_MONTHS[i]);
  }

  // If next month is within 7 days, it's accessible too
  if (diffDays <= 7 && diffDays > 0) {
    if (!accessibleMonths.includes(ALL_MONTHS[nextMonthIdx])) {
      accessibleMonths.push(ALL_MONTHS[nextMonthIdx]);
    }
  }

  return accessibleMonths;
}
