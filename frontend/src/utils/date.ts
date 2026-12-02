// Helpers to convert Gregorian to Jalali dates

export const toPersianDigits = (num: number | string): string => {
  const farsiDigits = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  return num.toString().replace(/\d/g, (x) => farsiDigits[parseInt(x, 10)]);
};

export const JALALI_MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد',
  'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر',
  'دی', 'بهمن', 'اسفند'
];

export const JALALI_WEEK_DAYS = [
  'یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه', 'شنبه'
];

// Gregorian to Jalali conversion
export function gregorianToJalali(gy: number, gm: number, gd: number): { jy: number; jm: number; jd: number } {
  const g_d_m = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
  let gy2 = gm > 2 ? gy + 1 : gy;
  let days = 355666 + 365 * gy + Math.floor((gy2 + 3) / 4) - Math.floor((gy2 + 99) / 100) + Math.floor((gy2 + 399) / 400) + gd + g_d_m[gm - 1];
  let jy = -1595 + 33 * Math.floor(days / 12053);
  days %= 12053;
  jy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    jy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let jm = days < 186 ? 1 + Math.floor(days / 31) : 7 + Math.floor((days - 186) / 30);
  let jd = 1 + (days < 186 ? days % 31 : (days - 186) % 30);
  return { jy, jm, jd };
}

// Jalali to Gregorian conversion
export function jalaliToGregorian(jy: number, jm: number, jd: number): { gy: number; gm: number; gd: number } {
  let jy_adj = jy + 1595;
  let days = -355668 + 365 * jy_adj + Math.floor(jy_adj / 33) * 8 + Math.floor(((jy_adj % 33) + 3) / 4) + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  let gy = 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days++;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  let gd = days + 1;
  const sal_a = [0, 31, ((gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  for (gm = 0; gm < 13; gm++) {
    const v = sal_a[gm];
    if (gd <= v) break;
    gd -= v;
  }
  return { gy, gm, gd };
}

// Format a Jalali date for tables and cards
export function formatShamsi(dateInput: string | Date | null | undefined, format: 'long' | 'short' | 'with-time' = 'long'): string {
  if (!dateInput) return '—';

  // Check for a Gregorian date string or a Date object
  let gy: number, gm: number, gd: number;
  let hours = 0, minutes = 0;

  if (typeof dateInput === 'string') {
    if (dateInput.includes('T') || dateInput.includes(' ')) {
      const d = new Date(dateInput);
      if (!isNaN(d.getTime())) {
        gy = d.getFullYear();
        gm = d.getMonth() + 1;
        gd = d.getDate();
        hours = d.getHours();
        minutes = d.getMinutes();
      } else {
        const parts = dateInput.split(/[- :T]/);
        gy = parseInt(parts[0], 10);
        gm = parseInt(parts[1], 10);
        gd = parseInt(parts[2], 10);
      }
    } else {
      const parts = dateInput.split('-');
      gy = parseInt(parts[0], 10);
      gm = parseInt(parts[1], 10);
      gd = parseInt(parts[2], 10);
    }
  } else {
    gy = dateInput.getFullYear();
    gm = dateInput.getMonth() + 1;
    gd = dateInput.getDate();
    hours = dateInput.getHours();
    minutes = dateInput.getMinutes();
  }

  if (isNaN(gy) || isNaN(gm) || isNaN(gd)) {
    return String(dateInput);
  }

  const { jy, jm, jd } = gregorianToJalali(gy, gm, gd);

  if (format === 'short') {
    const mm = jm < 10 ? `0${jm}` : `${jm}`;
    const dd = jd < 10 ? `0${jd}` : `${jd}`;
    return toPersianDigits(`${jy}/${mm}/${dd}`);
  }

  if (format === 'with-time') {
    const hStr = hours < 10 ? `0${hours}` : `${hours}`;
    const mStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
    return `${toPersianDigits(jd)} ${JALALI_MONTH_NAMES[jm - 1]} ${toPersianDigits(jy)}، ساعت ${toPersianDigits(`${hStr}:${mStr}`)}`;
  }

  return `${toPersianDigits(jd)} ${JALALI_MONTH_NAMES[jm - 1]} ${toPersianDigits(jy)}`;
}

// Show today's Jalali date with the weekday
export function getTodayShamsiString(): string {
  const now = new Date();
  const dayOfWeek = JALALI_WEEK_DAYS[now.getDay()];
  return `${dayOfWeek}، ${formatShamsi(now, 'long')}`;
}
