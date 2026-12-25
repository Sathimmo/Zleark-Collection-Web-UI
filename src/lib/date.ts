const inPhnomPenh = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Phnom_Penh', ...options });
const day = inPhnomPenh({ day: 'numeric', month: 'short', year: 'numeric' });
const time = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Phnom_Penh', hour: 'numeric', minute: '2-digit' });

/** 24 Dec 2026 */
export const formatDay = (iso: string) => day.format(new Date(iso)).replace('Sept', 'Sep');
/** 2:15 PM */
export const formatTime = (iso: string) => time.format(new Date(iso)).replace(/\s/, ' ');
export const formatDayTime = (iso: string) => `${formatDay(iso)}, ${formatTime(iso)}`;
const longDay = inPhnomPenh({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortWeekday = inPhnomPenh({ weekday: 'short' });
/** Thursday, 24 December 2026 */
export const formatLongDay = (day: string) => longDay.format(new Date(day)).replace(/^(\w+) /, '$1, ');
export const formatWeekday = (day: string) => shortWeekday.format(new Date(day));
/** 2026-12-24 */
export const dayInPhnomPenh = (now = new Date()) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Phnom_Penh' }).format(now);
