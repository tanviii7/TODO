import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Pin,
  Plus,
  Sparkles
} from 'lucide-react';
import {
  formatPeriodTitle,
  formatShortPeriodBadge,
  getCurrentPeriodKey,
  shiftPeriodKey
} from '../shared/dates';
import { STATUS_META, STATUS_ORDER, STICKER_PACKS } from '../shared/themes';
import type {
  AppSettings,
  CreateTaskInput,
  StickerId,
  TaskItem,
  TaskPeriod,
  TaskStatus
} from '../shared/types';
import { DoodleSticker, STICKER_LABELS } from './Doodles';
import { TaskRow } from './TaskRow';

interface ListsViewProps {
  tasks: TaskItem[];
  settings: AppSettings;
  activePeriod: TaskPeriod;
  periodKeys: Record<TaskPeriod, string>;
  onChangePeriod: (period: TaskPeriod) => void;
  onChangePeriodKey: (period: TaskPeriod, key: string) => void;
  onCreateTask: (input: CreateTaskInput) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onEditTask: (id: string, title: string, notes?: string) => void;
  onDeleteTask: (id: string) => void;
  onPinToWidget: (period: TaskPeriod) => void;
}

const PERIOD_TABS: Array<{ id: TaskPeriod; label: string; hint: string }> = [
  { id: 'daily', label: 'Daily', hint: 'Day-by-day tasks' },
  { id: 'weekly', label: 'Weekly', hint: 'This week’s goals' },
  { id: 'monthly', label: 'Monthly', hint: 'Big monthly plans' }
];

export const ListsView: React.FC<ListsViewProps> = ({
  tasks,
  settings,
  activePeriod,
  periodKeys,
  onChangePeriod,
  onChangePeriodKey,
  onCreateTask,
  onToggleComplete,
  onChangeStatus,
  onEditTask,
  onDeleteTask,
  onPinToWidget
}) => {
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [newStatus, setNewStatus] = useState<TaskStatus>('pending');
  const [selectedSticker, setSelectedSticker] = useState<StickerId | undefined>('daisy');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');

  const currentKey = periodKeys[activePeriod];
  const todayKey = getCurrentPeriodKey(activePeriod);
  const isPinnedToWidget = settings.widget.selectedPeriod === activePeriod;

  const availableStickers = useMemo(() => {
    const pack = STICKER_PACKS.find((p) => p.id === settings.stickerPack);
    return pack ? pack.stickers : STICKER_PACKS[0].stickers;
  }, [settings.stickerPack]);

  const periodTasks = useMemo(() => {
    return tasks.filter((t) => t.period === activePeriod && t.dateKey === currentKey);
  }, [tasks, activePeriod, currentKey]);

  const visibleTasks = useMemo(() => {
    const filtered =
      statusFilter === 'all'
        ? periodTasks
        : periodTasks.filter((t) => t.status === statusFilter);
    return [...filtered].sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [periodTasks, statusFilter]);

  const doneCount = periodTasks.filter((t) => t.completed).length;
  const totalCount = periodTasks.length;
  const progressPct = totalCount === 0 ? 0 : Math.round((doneCount / totalCount) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreateTask({
      title: title.trim(),
      notes: notes.trim() || undefined,
      period: activePeriod,
      dateKey: currentKey,
      status: newStatus,
      sticker: settings.showDoodles ? selectedSticker : undefined
    });
    setTitle('');
    setNotes('');
    setNewStatus('pending');
  };

  return (
    <div className="view-shell">
      {/* Separate Tabs for Daily, Weekly, Monthly */}
      <div className="lists-header-row">
        <div className="period-tabs" role="tablist" aria-label="Task list periods">
          {PERIOD_TABS.map((tab) => {
            const isActive = activePeriod === tab.id;
            const count = tasks.filter(
              (t) => t.period === tab.id && t.dateKey === periodKeys[tab.id] && !t.completed
            ).length;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`period-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => onChangePeriod(tab.id)}
              >
                <span>{tab.label}</span>
                <span className="period-tab-count">{count}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          className={`widget-pin-btn ${isPinnedToWidget ? 'is-pinned' : ''}`}
          onClick={() => onPinToWidget(activePeriod)}
          title="Display this list on the desktop sticky-note widget"
        >
          <Pin size={14} />
          <span>
            {isPinnedToWidget
              ? `Shown on Widget (${activePeriod})`
              : `Show ${activePeriod} on Widget`}
          </span>
        </button>
      </div>

      {/* Date / Period Navigator */}
      <div className="period-nav-card">
        <div className="period-nav-left">
          <button
            type="button"
            className="icon-btn-outlined"
            onClick={() =>
              onChangePeriodKey(activePeriod, shiftPeriodKey(activePeriod, currentKey, -1))
            }
            title="Previous"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="period-title-block">
            <div className="period-title-top">
              <h2 className="handwritten-title">{formatPeriodTitle(activePeriod, currentKey)}</h2>
              <span className="period-chip">{formatShortPeriodBadge(activePeriod, currentKey)}</span>
            </div>
            <div className="period-progress-row">
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
              <span className="progress-label">
                {doneCount}/{totalCount} done
              </span>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn-outlined"
            onClick={() =>
              onChangePeriodKey(activePeriod, shiftPeriodKey(activePeriod, currentKey, 1))
            }
            title="Next"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="period-nav-right">
          {activePeriod === 'daily' && (
            <label className="date-jump-pill" title="Pick a specific date">
              <CalendarDays size={14} />
              <input
                type="date"
                value={currentKey}
                onChange={(e) => {
                  if (e.target.value) onChangePeriodKey('daily', e.target.value);
                }}
              />
            </label>
          )}
          {currentKey !== todayKey && (
            <button
              type="button"
              className="btn-soft btn-soft--accent"
              onClick={() => onChangePeriodKey(activePeriod, todayKey)}
            >
              Jump to {activePeriod === 'daily' ? 'Today' : activePeriod === 'weekly' ? 'This Week' : 'This Month'}
            </button>
          )}
        </div>
      </div>

      {/* Add Task Composer */}
      <form className="composer-card" onSubmit={handleAdd}>
        <div className="composer-main-row">
          <input
            type="text"
            className="cozy-input composer-title-input"
            placeholder={`Add a ${activePeriod} task...`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit" className="btn-primary">
            <Plus size={16} />
            <span>Add Task</span>
          </button>
        </div>

        <div className="composer-meta-row">
          <input
            type="text"
            className="cozy-input cozy-input--sm composer-notes-input"
            placeholder="Optional note or reminder..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />

          <div className="composer-pickers">
            <div className="mini-status-picker" title="Initial status">
              {STATUS_ORDER.map((s) => {
                const meta = STATUS_META[s];
                const active = newStatus === s;
                return (
                  <button
                    key={s}
                    type="button"
                    className={`mini-status-chip ${active ? 'is-selected' : ''}`}
                    style={{
                      color: meta.color,
                      backgroundColor: active ? meta.bg : 'transparent',
                      borderColor: active ? meta.border : 'transparent'
                    }}
                    onClick={() => setNewStatus(s)}
                  >
                    <span>{meta.sign}</span>
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>

            {settings.showDoodles && (
              <div className="sticker-picker-row" title="Choose a cozy doodle sticker">
                <button
                  type="button"
                  className={`sticker-pick-btn ${!selectedSticker ? 'is-selected' : ''}`}
                  onClick={() => setSelectedSticker(undefined)}
                  title="No sticker"
                >
                  <Sparkles size={13} />
                </button>
                {availableStickers.slice(0, 6).map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`sticker-pick-btn ${selectedSticker === st ? 'is-selected' : ''}`}
                    onClick={() => setSelectedSticker(st)}
                    title={STICKER_LABELS[st]}
                  >
                    <DoodleSticker id={st} size={17} />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="filter-bar">
        <button
          type="button"
          className={`filter-pill ${statusFilter === 'all' ? 'is-active' : ''}`}
          onClick={() => setStatusFilter('all')}
        >
          All ({totalCount})
        </button>
        {STATUS_ORDER.map((s) => {
          const meta = STATUS_META[s];
          const count = periodTasks.filter((t) => t.status === s).length;
          return (
            <button
              key={s}
              type="button"
              className={`filter-pill ${statusFilter === s ? 'is-active' : ''}`}
              onClick={() => setStatusFilter(s)}
            >
              <span style={{ color: meta.color }}>{meta.sign}</span>
              <span>
                {meta.label} ({count})
              </span>
            </button>
          );
        })}
      </div>

      {/* Task List */}
      <div className="task-list-stack">
        {visibleTasks.length === 0 ? (
          <div className="empty-journal-card">
            {settings.showDoodles && <DoodleSticker id="bunny" size={44} />}
            <p className="handwritten-empty">
              {totalCount === 0
                ? `Nothing written in your ${activePeriod} page yet.`
                : 'No tasks match this status filter.'}
            </p>
            <span className="empty-sub">
              Add a task above — it will automatically sync with your calendar & desktop sticky note.
            </span>
          </div>
        ) : (
          visibleTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              showDoodles={settings.showDoodles}
              onToggleComplete={onToggleComplete}
              onChangeStatus={onChangeStatus}
              onEditTitle={onEditTask}
              onDelete={onDeleteTask}
            />
          ))
        )}
      </div>
    </div>
  );
};
