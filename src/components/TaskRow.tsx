import React, { useState } from 'react';
import { Check, Pencil, Trash2, X } from 'lucide-react';
import { STATUS_META } from '../shared/themes';
import type { TaskItem, TaskStatus } from '../shared/types';
import { DoodleSticker } from './Doodles';
import { StatusBadge } from './StatusBadge';

interface TaskRowProps {
  task: TaskItem;
  showDoodles: boolean;
  onToggleComplete: (id: string, completed: boolean) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onEditTitle: (id: string, title: string, notes?: string) => void;
  onDelete: (id: string) => void;
}

export const TaskRow: React.FC<TaskRowProps> = ({
  task,
  showDoodles,
  onToggleComplete,
  onChangeStatus,
  onEditTitle,
  onDelete
}) => {
  const [editing, setEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const [draftNotes, setDraftNotes] = useState(task.notes ?? '');

  const statusMeta = STATUS_META[task.status];

  const handleSave = () => {
    const trimmed = draftTitle.trim();
    if (trimmed) {
      onEditTitle(task.id, trimmed, draftNotes.trim() || undefined);
    } else {
      setDraftTitle(task.title);
    }
    setEditing(false);
  };

  return (
    <div
      className={`task-card ${task.completed ? 'is-completed' : ''}`}
      style={{ borderLeftColor: statusMeta.color }}
    >
      <button
        type="button"
        aria-label={task.completed ? 'Mark as not done' : 'Mark as done'}
        className={`cozy-checkbox ${task.completed ? 'is-checked' : ''}`}
        style={{
          borderColor: task.completed ? statusMeta.color : 'var(--border)',
          backgroundColor: task.completed ? statusMeta.color : 'transparent'
        }}
        onClick={() => onToggleComplete(task.id, !task.completed)}
      >
        {task.completed && <Check size={13} strokeWidth={3} color="#FFFFFF" />}
      </button>

      <div className="task-card-body">
        {editing ? (
          <div className="task-edit-form">
            <input
              type="text"
              value={draftTitle}
              onChange={(e) => setDraftTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
                if (e.key === 'Escape') {
                  setDraftTitle(task.title);
                  setDraftNotes(task.notes ?? '');
                  setEditing(false);
                }
              }}
              className="cozy-input cozy-input--sm"
              autoFocus
            />
            <input
              type="text"
              placeholder="Optional tiny note..."
              value={draftNotes}
              onChange={(e) => setDraftNotes(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSave();
              }}
              className="cozy-input cozy-input--xs"
            />
            <div className="task-edit-actions">
              <button type="button" className="btn-soft btn-soft--accent" onClick={handleSave}>
                Save
              </button>
              <button
                type="button"
                className="btn-soft"
                onClick={() => {
                  setDraftTitle(task.title);
                  setDraftNotes(task.notes ?? '');
                  setEditing(false);
                }}
              >
                <X size={13} /> Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="task-title-line">
              {showDoodles && task.sticker && (
                <span className="task-sticker-inline" aria-hidden="true">
                  <DoodleSticker id={task.sticker} size={18} />
                </span>
              )}
              <span className={`task-title ${task.completed ? 'is-done' : ''}`}>{task.title}</span>
            </div>
            {task.notes && <p className="task-notes">{task.notes}</p>}
          </>
        )}
      </div>

      <div className="task-card-right">
        <StatusBadge
          status={task.status}
          onChange={(nextStatus) => onChangeStatus(task.id, nextStatus)}
        />
        {!editing && (
          <div className="task-row-actions">
            <button
              type="button"
              className="icon-btn"
              title="Edit task"
              onClick={() => {
                setDraftTitle(task.title);
                setDraftNotes(task.notes ?? '');
                setEditing(true);
              }}
            >
              <Pencil size={14} />
            </button>
            <button
              type="button"
              className="icon-btn icon-btn--danger"
              title="Remove task"
              onClick={() => onDelete(task.id)}
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
