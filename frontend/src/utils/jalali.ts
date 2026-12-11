import moment from "jalali-moment";

export const PERSIAN_MONTHS = [
  "فروردین",
  "اردیبهشت",
  "خرداد",
  "تیر",
  "مرداد",
  "شهریور",
  "مهر",
  "آبان",
  "آذر",
  "دی",
  "بهمن",
  "اسفند",
];

export const PERSIAN_WEEKDAYS = ["ش", "ی", "د", "س", "چ", "پ", "ج"];

export function toJalaliDisplay(isoDate?: string | null): string {
  if (!isoDate) return "-";
  const m = moment(isoDate, "YYYY-MM-DD", true);
  if (!m.isValid()) {
    const fallback = moment(isoDate);
    return fallback.isValid() ? fallback.format("jYYYY/jMM/jDD") : isoDate;
  }
  return m.format("jYYYY/jMM/jDD");
}

export function jalaliToIso(jYear: number, jMonth: number, jDay: number): string {
  const padded = `${jYear}/${String(jMonth).padStart(2, "0")}/${String(jDay).padStart(2, "0")}`;
  return moment.from(padded, "fa", "jYYYY/jMM/jDD").locale("en").format("YYYY-MM-DD");
}

export function isoToJalaliParts(isoDate?: string | null): {
  year: number;
  month: number;
  day: number;
} {
  const m = isoDate ? moment(isoDate, "YYYY-MM-DD") : moment();
  const valid = m.isValid() ? m : moment();
  return {
    year: valid.jYear(),
    month: valid.jMonth() + 1,
    day: valid.jDate(),
  };
}

export function getJalaliMonthDays(jYear: number, jMonth: number): number {
  return moment.jDaysInMonth(jYear, jMonth - 1);
}

export function getJalaliFirstWeekday(jYear: number, jMonth: number): number {
  const iso = jalaliToIso(jYear, jMonth, 1);
  const jsDay = moment(iso, "YYYY-MM-DD").day();
  return (jsDay + 1) % 7;
}
