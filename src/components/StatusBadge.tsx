import React, { useEffect, useRef, useState } from 'react';
import { STATUS_META, STATUS_ORDER, getNextStatus } from '../shared/themes';
import type { TaskStatus } from '../shared/types';

interface StatusBadgeProps {
  status: TaskStatus;
  onChange: (nextStatus: TaskStatus) => void;
  compact?: boolean;
  cycleOnly?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  onChange,
  compact = false,
  cycleOnly = false
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const meta = STATUS_META[status];

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [open]);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (cycleOnly) {
      onChange(getNextStatus(status));
    } else {
      setOpen((prev) => !prev);
    }
  };

  return (
    <div ref={ref} className="status-badge-wrap">
      <button
        type="button"
        onClick={handleClick}
        title={cycleOnly ? `Status: ${meta.label} (click to cycle)` : `Status: ${meta.label} (click to change)`}
        className={`status-pill ${compact ? 'status-pill--compact' : ''}`}
        style={{
          color: meta.color,
          backgroundColor: meta.bg,
          borderColor: meta.border
        }}
      >
        <span className="status-sign" aria-hidden="true">
          {meta.sign}
        </span>
        {!compact && <span className="status-label">{meta.label}</span>}
      </button>

      {open && !cycleOnly && (
        <div className="status-popover" role="menu">
          {STATUS_ORDER.map((s) => {
            const item = STATUS_META[s];
            const active = s === status;
            return (
              <button
                key={s}
                type="button"
                role="menuitem"
                className={`status-popover-item ${active ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(s);
                  setOpen(false);
                }}
              >
                <span
                  className="status-popover-dot"
                  style={{
                    color: item.color,
                    backgroundColor: item.bg,
                    borderColor: item.border
                  }}
                >
                  {item.sign}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
