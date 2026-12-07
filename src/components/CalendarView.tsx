import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getCalendarDays, getMonthKey, getWeekStartKey, toDateKey } from '../shared/dates';
import { STATUS_META, STATUS_ORDER } from '../shared/themes';
import type { TaskItem } from '../shared/types';
import { DoodleSticker } from './Doodles';

interface CalendarViewProps {
  tasks: TaskItem[];
  showDoodles: boolean;
  onJumpToDate: (dateKey: string) => void;
}

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const CalendarView: React.FC<CalendarViewProps> = ({
  tasks,
  showDoodles,
  onJumpToDate
}) => {
  const now = new Date();
  const [cursor, setCursor] = useState({ year: now.getFullYear(), month: now.getMonth() });
  const [hoveredKey, setHoveredKey] = useState<string | null>(toDateKey(now));

  const todayKey = toDateKey(now);
  const cells = useMemo(() => getCalendarDays(cursor.year, cursor.month), [cursor]);

  const dailyTasksByDate = useMemo(() => {
    const map = new Map<string, TaskItem[]>();
    for (const t of tasks) {
      if (t.period !== 'daily') continue;
      const list = map.get(t.dateKey) ?? [];
      list.push(t);
      map.set(t.dateKey, list);
    }
    return map;
  }, [tasks]);

  const currentMonthKey = getMonthKey(new Date(cursor.year, cursor.month, 1));
  const monthlyTasks = useMemo(
    () => tasks.filter((t) => t.period === 'monthly' && t.dateKey === currentMonthKey),
    [tasks, currentMonthKey]
  );

  const hoveredDateTasks = hoveredKey ? dailyTasksByDate.get(hoveredKey) ?? [] : [];
  const hoveredWeekKey = hoveredKey
    ? getWeekStartKey(
        new Date(
          Number(hoveredKey.slice(0, 4)),
          Number(hoveredKey.slice(5, 7)) - 1,
          Number(hoveredKey.slice(8, 10))
        )
      )
    : null;
  const hoveredWeekTasks = hoveredWeekKey
    ? tasks.filter((t) => t.period === 'weekly' && t.dateKey === hoveredWeekKey)
    : [];

  const monthLabel = new Date(cursor.year, cursor.month, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric'
  });

  const shiftMonth = (delta: number) => {
    const d = new Date(cursor.year, cursor.month + delta, 1);
    setCursor({ year: d.getFullYear(), month: d.getMonth() });
  };

  return (
    <div className="view-shell">
      <div className="calendar-topbar">
        <div className="calendar-month-nav">
          <button
            type="button"
            className="icon-btn-outlined"
            onClick={() => shiftMonth(-1)}
            title="Previous month"
          >
            <ChevronLeft size={16} />
          </button>
          <h2 className="handwritten-title calendar-month-title">{monthLabel}</h2>
          <button
            type="button"
            className="icon-btn-outlined"
            onClick={() => shiftMonth(1)}
            title="Next month"
          >
            <ChevronRight size={16} />
          </button>
          <button
            type="button"
            className="btn-soft btn-soft--accent"
            onClick={() => {
              setCursor({ year: now.getFullYear(), month: now.getMonth() });
              setHoveredKey(todayKey);
            }}
          >
            Today
          </button>
        </div>

        {/* Status Color + Sign Legend */}
        <div className="calendar-legend">
          {STATUS_ORDER.map((s) => {
            const meta = STATUS_META[s];
            return (
              <span key={s} className="legend-chip" style={{ color: meta.color, backgroundColor: meta.bg }}>
                <span>{meta.sign}</span>
                <span>{meta.label}</span>
              </span>
            );
          })}
        </div>
      </div>

      <div className="calendar-layout">
        <div className="calendar-board">
          <div className="calendar-weekdays">
            {WEEKDAYS.map((wd) => (
              <div key={wd} className="calendar-weekday-cell">
                {wd}
              </div>
            ))}
          </div>

          <div className="calendar-grid">
            {cells.map((cell) => {
              const dayTasks = dailyTasksByDate.get(cell.key) ?? [];
              const isToday = cell.key === todayKey;
              const isSelected = cell.key === hoveredKey;

              return (
                <button
                  key={cell.key}
                  type="button"
                  onMouseEnter={() => setHoveredKey(cell.key)}
                  onClick={() => onJumpToDate(cell.key)}
                  className={`calendar-day-cell ${!cell.inMonth ? 'is-outside' : ''} ${
                    isToday ? 'is-today' : ''
                  } ${isSelected ? 'is-focused' : ''}`}
                >
                  <div className="calendar-day-top">
                    <span className="calendar-day-num">{cell.date.getDate()}</span>
                    {dayTasks.length > 0 && (
                      <span className="calendar-day-count">{dayTasks.length}</span>
                    )}
                  </div>

                  {/* Colored status signs on the date */}
                  <div className="calendar-day-markers">
                    {dayTasks.slice(0, 6).map((t) => {
                      const meta = STATUS_META[t.status];
                      return (
                        <span
                          key={t.id}
                          className="calendar-marker-pill"
                          title={`${meta.label}: ${t.title}`}
                          style={{
                            color: meta.color,
                            backgroundColor: meta.bg,
                            borderColor: meta.border
                          }}
                        >
                          {meta.sign}
                        </span>
                      );
                    })}
                    {dayTasks.length > 6 && (
                      <span className="calendar-more">+{dayTasks.length - 6}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Side Cozy Day Preview */}
        <aside className="calendar-side-preview">
          <div className="preview-header">
            {showDoodles && <DoodleSticker id="tulip" size={22} />}
            <div>
              <h3 className="handwritten-subtitle">
                {hoveredKey
                  ? new Date(
                      Number(hoveredKey.slice(0, 4)),
                      Number(hoveredKey.slice(5, 7)) - 1,
                      Number(hoveredKey.slice(8, 10))
                    ).toLocaleDateString('en-US', {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric'
                    })
                  : 'Pick a date'}
              </h3>
              <p className="preview-hint">Click any date on the calendar to jump to that day’s list.</p>
            </div>
          </div>

          {hoveredKey && (
            <button
              type="button"
              className="btn-primary btn-full"
              onClick={() => onJumpToDate(hoveredKey)}
            >
              Open This Day’s List
            </button>
          )}

          <div className="preview-section">
            <span className="preview-section-title">Daily Tasks ({hoveredDateTasks.length})</span>
            {hoveredDateTasks.length === 0 ? (
              <p className="preview-empty">No daily tasks on this date.</p>
            ) : (
              <ul className="preview-task-list">
                {hoveredDateTasks.map((t) => {
                  const meta = STATUS_META[t.status];
                  return (
                    <li key={t.id} className="preview-task-item">
                      <span
                        className="preview-sign"
                        style={{ color: meta.color, backgroundColor: meta.bg }}
                      >
                        {meta.sign}
                      </span>
                      <span className={t.completed ? 'is-done' : ''}>{t.title}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="preview-section">
            <span className="preview-section-title">
              That Week ({hoveredWeekTasks.length}) • {monthLabel.split(' ')[0]} ({monthlyTasks.length})
            </span>
            <p className="preview-empty">
              Weekly & monthly goals stay in their own tabs while remaining visible here for context.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
