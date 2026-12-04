/** Units of time, for code that counts or shows it. */
export const MS_PER_SECOND = 1000;
export const SECONDS_PER_MINUTE = 60;
export const MINUTES_PER_HOUR = 60;
export const SECONDS_PER_HOUR = SECONDS_PER_MINUTE * MINUTES_PER_HOUR;
/** Minutes and seconds on a clock are always two digits: 4:05, never 4:5. */
export const CLOCK_DIGITS = 2;
/** Under this many seconds, something happened "now". */
export const JUST_NOW_SECONDS = 45;
const HOURS_PER_DAY = 24;
export const DAYS_PER_WEEK = 7;
export const MS_PER_DAY = MS_PER_SECOND * SECONDS_PER_HOUR * HOURS_PER_DAY;
/** The months, short, as a date says them: "12 Mar 2026", "Joined Jan 2024". */
export const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
