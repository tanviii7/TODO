import type { TaskPeriod } from './types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toDateKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseDateKey(dateKey: string): Date {
  const parts = dateKey.split('-').map(Number);
  if (parts.length === 2) {
    return new Date(parts[0], parts[1] - 1, 1);
  }
  return new Date(parts[0], parts[1] - 1, parts[2]);
}

/**
 * Returns the Monday YYYY-MM-DD key for the week containing `date`.
 */
export function getWeekStartKey(date: Date): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = copy.getDay(); // 0=Sun..6=Sat
  const diffToMonday = day === 0 ? -6 : 1 - day;
  copy.setDate(copy.getDate() + diffToMonday);
  return toDateKey(copy);
}

export function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}`;
}

export function getCurrentPeriodKey(period: TaskPeriod, refDate = new Date()): string {
  if (period === 'daily') return toDateKey(refDate);
  if (period === 'weekly') return getWeekStartKey(refDate);
  return getMonthKey(refDate);
}

export function shiftPeriodKey(period: TaskPeriod, currentKey: string, delta: number): string {
  const base = parseDateKey(currentKey);
  if (period === 'daily') {
    base.setDate(base.getDate() + delta);
    return toDateKey(base);
  }
  if (period === 'weekly') {
    base.setDate(base.getDate() + delta * 7);
    return getWeekStartKey(base);
  }
  base.setMonth(base.getMonth() + delta);
  return getMonthKey(base);
}

export function formatPeriodTitle(period: TaskPeriod, key: string): string {
  const base = parseDateKey(key);
  if (period === 'daily') {
    return base.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }
  if (period === 'weekly') {
    const end = new Date(base);
    end.setDate(end.getDate() + 6);
    const startLabel = base.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endLabel = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    return `${startLabel} – ${endLabel}`;
  }
  return base.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function formatShortPeriodBadge(period: TaskPeriod, key: string): string {
  const todayKey = getCurrentPeriodKey(period);
  if (key === todayKey) {
    if (period === 'daily') return 'Today';
    if (period === 'weekly') return 'This Week';
    return 'This Month';
  }
  const base = parseDateKey(key);
  if (period === 'daily') {
    return base.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  if (period === 'weekly') {
    const end = new Date(base);
    end.setDate(end.getDate() + 6);
    return `${base.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  }
  return base.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}

export function getCalendarDays(year: number, monthIndex: number): Array<{ date: Date; key: string; inMonth: boolean }> {
  const firstOfMonth = new Date(year, monthIndex, 1);
  const startDay = firstOfMonth.getDay(); // 0=Sun..6=Sat
  const diffToMonday = startDay === 0 ? -6 : 1 - startDay;
  const gridStart = new Date(year, monthIndex, 1 + diffToMonday);

  const cells: Array<{ date: Date; key: string; inMonth: boolean }> = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(gridStart);
    d.setDate(gridStart.getDate() + i);
    cells.push({
      date: d,
      key: toDateKey(d),
      inMonth: d.getMonth() === monthIndex
    });
  }
  return cells;
}

export function isPastPeriodKey(period: TaskPeriod, key: string, refDate = new Date()): boolean {
  const current = getCurrentPeriodKey(period, refDate);
  return key < current;
}
