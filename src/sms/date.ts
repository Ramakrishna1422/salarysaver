export const parseMessageDate = (
  message: string,
  selectedMonth: string,
): string | null => {
  const [selectedYear, selectedMonthNumber] = selectedMonth
    .split("-")
    .map(Number);
  const numericDate = message.match(
    /\b(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})\b/,
  );

  if (numericDate) {
    const day = Number(numericDate[1]);
    const month = Number(numericDate[2]);
    const rawYear = Number(numericDate[3]);
    const year = rawYear < 100 ? 2000 + rawYear : rawYear;

    return year === selectedYear && month === selectedMonthNumber
      ? formatIsoDate(year, month, day)
      : null;
  }

  const namedDate = message.match(
    /\b(\d{1,2})[-\s](jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*[-\s]?(\d{2,4})?\b/i,
  );

  if (namedDate) {
    const monthNames = [
      "jan",
      "feb",
      "mar",
      "apr",
      "may",
      "jun",
      "jul",
      "aug",
      "sep",
      "oct",
      "nov",
      "dec",
    ];
    const day = Number(namedDate[1]);
    const month = monthNames.indexOf(namedDate[2].slice(0, 3).toLowerCase()) + 1;
    const rawYear = namedDate[3] ? Number(namedDate[3]) : selectedYear;
    const year = rawYear < 100 ? 2000 + rawYear : rawYear;

    return year === selectedYear && month === selectedMonthNumber
      ? formatIsoDate(year, month, day)
      : null;
  }

  const currentMonth = new Date().toISOString().substring(0, 7);
  return selectedMonth === currentMonth
    ? new Date().toISOString().substring(0, 10)
    : null;
};

const formatIsoDate = (year: number, month: number, day: number): string =>
  `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
