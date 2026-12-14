export function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function getTodayStr(): string {
  return formatDate(new Date());
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDate(dateStr);
  d.setDate(d.getDate() + days);
  return formatDate(d);
}

export function diffDays(startStr: string, endStr: string): number {
  const s = parseDate(startStr).getTime();
  const e = parseDate(endStr).getTime();
  return Math.round((e - s) / 86400000);
}

export function formatShortCn(dateStr: string): string {
  const [, m, d] = dateStr.split('-').map(Number);
  return `${m}月${d}日`;
}

export function getWeekdayCn(dateStr: string): string {
  const names = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return names[parseDate(dateStr).getDay()];
}

export function getMonthGrid(year: number, month: number): Array<{ date: string; inMonth: boolean }> {
  // month: 1-12
  const firstDay = new Date(year, month - 1, 1);
  const startWeekday = firstDay.getDay(); // 0=周日
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: Array<{ date: string; inMonth: boolean }> = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const d = new Date(year, month - 1, -i);
    cells.push({ date: formatDate(d), inMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const d = new Date(year, month - 1, day);
    cells.push({ date: formatDate(d), inMonth: true });
  }

  while (cells.length % 7 !== 0) {
    const offset = cells.length - (startWeekday + daysInMonth) + 1;
    const d = new Date(year, month, offset);
    cells.push({ date: formatDate(d), inMonth: false });
  }

  return cells;
}
