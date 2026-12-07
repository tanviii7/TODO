import React, { useMemo, useState } from 'react';
import { ArrowUpRight, Search } from 'lucide-react';
import { formatPeriodTitle, isPastPeriodKey } from '../shared/dates';
import { STATUS_META, STATUS_ORDER } from '../shared/themes';
import type { TaskItem, TaskPeriod, TaskStatus } from '../shared/types';
import { DoodleSticker } from './Doodles';
import { TaskRow } from './TaskRow';

interface HistoryViewProps {
  tasks: TaskItem[];
  showDoodles: boolean;
  onToggleComplete: (id: string, completed: boolean) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onEditTask: (id: string, title: string, notes?: string) => void;
  onDeleteTask: (id: string) => void;
  onOpenPeriod: (period: TaskPeriod, dateKey: string) => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  tasks,
  showDoodles,
  onToggleComplete,
  onChangeStatus,
  onEditTask,
  onDeleteTask,
  onOpenPeriod
}) => {
  const [periodFilter, setPeriodFilter] = useState<TaskPeriod | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [onlyPast, setOnlyPast] = useState(false);
  const [query, setQuery] = useState('');

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (periodFilter !== 'all' && t.period !== periodFilter) return false;
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (onlyPast && !isPastPeriodKey(t.period, t.dateKey)) return false;
      if (q && !t.title.toLowerCase().includes(q) && !(t.notes ?? '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [tasks, periodFilter, statusFilter, onlyPast, query]);

  const grouped = useMemo(() => {
    const map = new Map<string, { period: TaskPeriod; dateKey: string; items: TaskItem[] }>();
    for (const t of filteredTasks) {
      const k = `${t.period}:${t.dateKey}`;
      const existing = map.get(k);
      if (existing) {
        existing.items.push(t);
      } else {
        map.set(k, { period: t.period, dateKey: t.dateKey, items: [t] });
      }
    }
    return [...map.values()].sort((a, b) => b.dateKey.localeCompare(a.dateKey));
  }, [filteredTasks]);

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      done: tasks.filter((t) => t.status === 'done').length,
      inProgress: tasks.filter((t) => t.status === 'in_progress').length,
      started: tasks.filter((t) => t.status === 'started').length,
      pending: tasks.filter((t) => t.status === 'pending').length
    };
  }, [tasks]);

  return (
    <div className="view-shell">
      <div className="history-stats-grid">
        <div className="stat-card">
          <span className="stat-num">{stats.total}</span>
          <span className="stat-label">All Tasks</span>
        </div>
        {STATUS_ORDER.map((s) => {
          const meta = STATUS_META[s];
          const count =
            s === 'done'
              ? stats.done
              : s === 'in_progress'
                ? stats.inProgress
                : s === 'started'
                  ? stats.started
                  : stats.pending;
          return (
            <div key={s} className="stat-card" style={{ borderColor: meta.border }}>
              <span className="stat-num" style={{ color: meta.color }}>
                {meta.sign} {count}
              </span>
              <span className="stat-label">{meta.label}</span>
            </div>
          );
        })}
      </div>

      <div className="history-controls">
        <div className="search-box">
          <Search size={15} />
          <input
            type="text"
            placeholder="Search task history..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="history-filter-group">
          {(['all', 'daily', 'weekly', 'monthly'] as const).map((p) => (
            <button
              key={p}
              type="button"
              className={`filter-pill ${periodFilter === p ? 'is-active' : ''}`}
              onClick={() => setPeriodFilter(p)}
            >
              {p === 'all' ? 'All Lists' : p.charAt(0).toUpperCase() + p.slice(1)}
            </button>
          ))}
        </div>

        <label className="cozy-toggle-inline">
          <input
            type="checkbox"
            checked={onlyPast}
            onChange={(e) => setOnlyPast(e.target.checked)}
          />
          <span>Past periods only</span>
        </label>
      </div>

      <div className="filter-bar">
        <button
          type="button"
          className={`filter-pill ${statusFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          Any Status
        </button>
        {STATUS_ORDER.map((s) => {
          const meta = STATUS_META[s];
          return (
            <button
              key={s}
              type="button"
              className={`filter-pill ${statusFilter === s ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              <span style={{ color: meta.color }}>{meta.sign}</span>
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      <div className="history-groups">
        {grouped.length === 0 ? (
          <div className="empty-journal-card">
            {showDoodles && <DoodleSticker id="cat" size={44} />}
            <p className="handwritten-empty">No tasks found in this history view.</p>
            <span className="empty-sub">Try clearing a filter or adding tasks to your lists.</span>
          </div>
        ) : (
          grouped.map((group) => (
            <section key={`${group.period}:${group.dateKey}`} className="history-group-card">
              <div className="history-group-header">
                <div className="history-group-title">
                  <span className="period-chip">{group.period.toUpperCase()}</span>
                  <h3>{formatPeriodTitle(group.period, group.dateKey)}</h3>
                </div>
                <button
                  type="button"
                  className="btn-soft"
                  onClick={() => onOpenPeriod(group.period, group.dateKey)}
                >
                  <span>Open List</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>

              <div className="task-list-stack">
                {group.items.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    showDoodles={showDoodles}
                    onToggleComplete={onToggleComplete}
                    onChangeStatus={onChangeStatus}
                    onEditTitle={onEditTask}
                    onDelete={onDeleteTask}
                  />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
};
