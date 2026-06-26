export type DateParts = {
  year: string;
  month: string;
  day: string;
};

export function padDatePart(value: string | number): string {
  return String(value).padStart(2, "0");
}

export function buildDateString(year: string, month: string, day: string): string {
  return `${year}-${padDatePart(month)}-${padDatePart(day)}`;
}

export function normalizeArchiveDate(year: string, month?: string, day?: string) {
  return {
    year,
    month: month ? padDatePart(month) : undefined,
    day: day ? padDatePart(day) : undefined
  };
}

export function compareDateStringsDesc(left: string, right: string): number {
  return right.localeCompare(left);
}

export function compareYearStringsDesc(left: string, right: string): number {
  return right.localeCompare(left);
}

export function formatDisplayDate(input: string): string {
  const [year, month, day] = input.split("-");

  if (!year || !month || !day) {
    throw new Error(`Invalid date string "${input}". Expected format: YYYY-MM-DD.`);
  }

  return buildDateString(year, month, day);
}

export function formatYearMonthLabel(year: string, month: string): string {
  return `${year}-${padDatePart(month)}`;
}
