import React, { useMemo, useState } from 'react';
import {
  Check,
  ExternalLink,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Unlock,
  X
} from 'lucide-react';
import { APP_NAME } from '../shared/brand';
import { formatShortPeriodBadge, getCurrentPeriodKey } from '../shared/dates';
import { getNextStatus, PALETTES, STATUS_META, STICKER_PACKS } from '../shared/themes';
import type {
  AppSettings,
  CreateTaskInput,
  TaskItem,
  TaskPeriod,
  TaskStatus
} from '../shared/types';
import { DoodleSticker } from './Doodles';

interface DesktopWidgetProps {
  tasks: TaskItem[];
  settings: AppSettings;
  previewMode?: boolean;
  onCreateTask: (input: CreateTaskInput) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
  onSelectPeriod: (period: TaskPeriod) => void;
  onToggleLock: () => void;
  onOpenMainApp?: () => void;
  onCloseWidget?: () => void;
}

export const DesktopWidget: React.FC<DesktopWidgetProps> = ({
  tasks,
  settings,
  previewMode = false,
  onCreateTask,
  onToggleComplete,
  onChangeStatus,
  onDeleteTask,
  onSelectPeriod,
  onToggleLock,
  onOpenMainApp,
  onCloseWidget
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const selectedPeriod = settings.widget.selectedPeriod;
  const currentKey = getCurrentPeriodKey(selectedPeriod);
  const palette = PALETTES[settings.palette];

  const widgetTasks = useMemo(() => {
    return tasks
      .filter((t) => t.period === selectedPeriod && t.dateKey === currentKey)
      .sort((a, b) => Number(a.completed) - Number(b.completed));
  }, [tasks, selectedPeriod, currentKey]);

  const packStickers = useMemo(() => {
    const found = STICKER_PACKS.find((p) => p.id === settings.stickerPack);
    return found ? found.stickers : STICKER_PACKS[0].stickers;
  }, [settings.stickerPack]);

  const cornerSticker = packStickers[0] ?? 'daisy';
  const bottomSticker = packStickers[1] ?? packStickers[0] ?? 'sparkle';

  const doneCount = widgetTasks.filter((t) => t.completed).length;

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    onCreateTask({
      title: trimmed,
      period: selectedPeriod,
      dateKey: currentKey,
      status: 'pending',
      sticker: settings.showDoodles ? packStickers[widgetTasks.length % packStickers.length] : undefined
    });
    setQuickTitle('');
  };

  const themeClass = `widget-theme--${settings.widgetTheme}`;
  const isLocked = settings.widget.lockedPosition;

  return (
    <div
      className={`widget-shell ${themeClass} ${previewMode ? 'is-preview' : ''}`}
      style={
        {
          '--w-paper': palette.vars.widgetPaper,
          '--w-paper-alt': palette.vars.widgetPaperAlt,
          '--w-line': palette.vars.widgetLine,
          '--w-tape': palette.vars.tapeColor,
          '--w-text': palette.vars.textPrimary,
          '--w-muted': palette.vars.textSecondary,
          '--w-accent': palette.vars.accent,
          '--w-accent-soft': palette.vars.accentSoft,
          '--w-border': palette.vars.border
        } as React.CSSProperties
      }
    >
      {/* Washi tape or Diary spiral top */}
      {settings.widgetTheme === 'sticky_note' && <div className="widget-washi-tape" />}
      {settings.widgetTheme === 'diary_page' && (
        <div className="widget-spiral-row" aria-hidden="true">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="widget-spiral-ring" />
          ))}
        </div>
      )}
      {settings.widgetTheme === 'kraft_card' && <div className="widget-paperclip" aria-hidden="true" />}

      {/* Header (draggable when unlocked in real window) */}
      <header
        className={`widget-header ${!previewMode && !isLocked ? 'widget-drag-region' : ''}`}
      >
        <div className="widget-title-group">
          {settings.showDoodles && <DoodleSticker id={cornerSticker} size={22} />}
          <div>
            <div className="widget-heading">
              {selectedPeriod.charAt(0).toUpperCase() + selectedPeriod.slice(1)} Note
            </div>
            <div className="widget-subheading">
              {formatShortPeriodBadge(selectedPeriod, currentKey)} • {doneCount}/{widgetTasks.length} done
            </div>
          </div>
        </div>

        <div className="widget-header-actions no-drag">
          <button
            type="button"
            className="widget-icon-btn"
            onClick={onToggleLock}
            title={isLocked ? 'Unlock note position' : 'Lock note position'}
          >
            {isLocked ? <Lock size={13} /> : <Unlock size={13} />}
          </button>
          {!previewMode && onOpenMainApp && (
            <button
              type="button"
              className="widget-icon-btn"
              onClick={onOpenMainApp}
              title={`Open full ${APP_NAME} planner`}
            >
              <ExternalLink size={13} />
            </button>
          )}
          {!previewMode && onCloseWidget && (
            <button
              type="button"
              className="widget-icon-btn widget-icon-btn--close"
              onClick={onCloseWidget}
              aria-label="Close sticky note widget"
              title="Close sticky note widget (re-open anytime from app or tray)"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </header>

      {/* Period Switcher Pill */}
      <div className="widget-period-switcher no-drag">
        {(['daily', 'weekly', 'monthly'] as TaskPeriod[]).map((p) => (
          <button
            key={p}
            type="button"
            className={`widget-period-pill ${selectedPeriod === p ? 'is-active' : ''}`}
            onClick={() => onSelectPeriod(p)}
          >
            {p.charAt(0).toUpperCase() + p.slice(1)}
          </button>
        ))}
      </div>

      {/* Task Checklist */}
      <div className="widget-task-list no-drag">
        {widgetTasks.length === 0 ? (
          <div className="widget-empty">
            {settings.showDoodles && <DoodleSticker id={bottomSticker} size={30} />}
            <p>No {selectedPeriod} tasks yet — jot one below!</p>
          </div>
        ) : (
          widgetTasks.map((task) => {
            const meta = STATUS_META[task.status];
            return (
              <div
                key={task.id}
                className={`widget-task-row ${task.completed ? 'is-done' : ''}`}
              >
                <button
                  type="button"
                  aria-label={task.completed ? 'Mark not done' : 'Mark done'}
                  className={`widget-checkbox ${task.completed ? 'is-checked' : ''}`}
                  style={{
                    borderColor: task.completed ? meta.color : 'var(--w-border)',
                    backgroundColor: task.completed ? meta.color : 'transparent'
                  }}
                  onClick={() => onToggleComplete(task.id, !task.completed)}
                >
                  {task.completed && <Check size={11} strokeWidth={3} color="#FFFFFF" />}
                </button>

                <span className={`widget-task-text ${task.completed ? 'is-done' : ''}`}>
                  {task.title}
                </span>

                <button
                  type="button"
                  className="widget-status-sign"
                  title={`${meta.label} — click to cycle status`}
                  style={{
                    color: meta.color,
                    backgroundColor: meta.bg,
                    borderColor: meta.border
                  }}
                  onClick={() => onChangeStatus(task.id, getNextStatus(task.status))}
                >
                  {meta.sign}
                </button>

                <button
                  type="button"
                  className="widget-delete-btn"
                  title="Remove task"
                  onClick={() => onDeleteTask(task.id)}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            );
          })
        )}
      </div>

      {/* Quick Add Input */}
      <form className="widget-add-form no-drag" onSubmit={handleQuickAdd}>
        <input
          type="text"
          className="widget-add-input"
          placeholder={`+ Add ${selectedPeriod} task...`}
          value={quickTitle}
          onChange={(e) => setQuickTitle(e.target.value)}
        />
        <button type="submit" className="widget-add-btn" title="Add task">
          <Plus size={14} />
        </button>
      </form>

      {/* Bottom corner doodle & folded corner */}
      {settings.showDoodles && (
        <div className="widget-footer-doodle" aria-hidden="true">
          <DoodleSticker id={bottomSticker} size={20} />
        </div>
      )}
      {settings.widgetTheme === 'sticky_note' && <div className="widget-folded-corner" aria-hidden="true" />}

      {!previewMode && isLocked && (
        <div className="widget-locked-hint">
          <RotateCcw size={10} /> Locked
        </div>
      )}
    </div>
  );
};
