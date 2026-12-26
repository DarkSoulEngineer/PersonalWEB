const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parts(value: string): { year: string; month: string } {
  const [year, month] = value.split("-");
  return { year, month: MONTHS[Number(month) - 1] };
}

export function formatMonth(value: string): string {
  const { year, month } = parts(value);
  return `${month} ${year}`;
}

export function formatPeriod({ start, end, current }: { start?: string; end?: string; current: boolean }): string {
  if (current) return start ? `${formatMonth(start)} – Present` : "Present";
  if (!start || !end) return start ? formatMonth(start) : end ? formatMonth(end) : "";
  const from = parts(start);
  const to = parts(end);
  return from.year === to.year ? `${from.month}–${to.month} ${to.year}` : `${formatMonth(start)} – ${formatMonth(end)}`;
}
