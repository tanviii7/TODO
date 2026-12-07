import { DEFAULT_SETTINGS } from './themes';
import type {
  AppSettings,
  CreateTaskInput,
  PlannerState,
  TaskItem,
  TaskStatus,
  UpdateTaskInput
} from './types';

function makeId(): string {
  return `task_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createInitialState(): PlannerState {
  return {
    version: 1,
    tasks: [],
    settings: structuredClone(DEFAULT_SETTINGS)
  };
}

export function normalizeState(raw: unknown): PlannerState {
  if (!raw || typeof raw !== 'object') {
    return createInitialState();
  }
  const obj = raw as Partial<PlannerState>;
  const rawSettings = (obj.settings ?? {}) as Partial<AppSettings>;
  const rawWidget = rawSettings.widget ?? DEFAULT_SETTINGS.widget;

  const settings: AppSettings = {
    palette: rawSettings.palette ?? DEFAULT_SETTINGS.palette,
    appTheme: rawSettings.appTheme ?? DEFAULT_SETTINGS.appTheme,
    widgetTheme: rawSettings.widgetTheme ?? DEFAULT_SETTINGS.widgetTheme,
    stickerPack: rawSettings.stickerPack ?? DEFAULT_SETTINGS.stickerPack,
    showDoodles: rawSettings.showDoodles ?? DEFAULT_SETTINGS.showDoodles,
    minimizeToTray: rawSettings.minimizeToTray ?? DEFAULT_SETTINGS.minimizeToTray,
    widget: {
      enabled: rawWidget.enabled ?? DEFAULT_SETTINGS.widget.enabled,
      selectedPeriod: rawWidget.selectedPeriod ?? DEFAULT_SETTINGS.widget.selectedPeriod,
      lockedPosition: rawWidget.lockedPosition ?? DEFAULT_SETTINGS.widget.lockedPosition,
      pinBehindWindows: rawWidget.pinBehindWindows ?? DEFAULT_SETTINGS.widget.pinBehindWindows,
      opacity: typeof rawWidget.opacity === 'number' ? Math.min(1, Math.max(0.5, rawWidget.opacity)) : DEFAULT_SETTINGS.widget.opacity,
      bounds: {
        x: rawWidget.bounds?.x,
        y: rawWidget.bounds?.y,
        width: rawWidget.bounds?.width ?? DEFAULT_SETTINGS.widget.bounds.width,
        height: rawWidget.bounds?.height ?? DEFAULT_SETTINGS.widget.bounds.height
      }
    }
  };

  const tasks = Array.isArray(obj.tasks) ? obj.tasks.filter(Boolean) : [];
  return {
    version: 1,
    tasks,
    settings
  };
}

export function createTask(state: PlannerState, input: CreateTaskInput, nowDate = new Date()): PlannerState {
  const title = input.title.trim();
  if (!title) return state;

  const now = nowDate.toISOString();
  const status: TaskStatus = input.status ?? 'pending';
  const completed = status === 'done';

  const newTask: TaskItem = {
    id: makeId(),
    title,
    notes: input.notes?.trim() || undefined,
    period: input.period,
    dateKey: input.dateKey,
    completed,
    status,
    previousActiveStatus: status === 'done' ? 'pending' : status,
    sticker: input.sticker,
    createdAt: now,
    updatedAt: now,
    completedAt: completed ? now : undefined
  };

  return {
    ...state,
    tasks: [newTask, ...state.tasks]
  };
}

export function updateTask(state: PlannerState, patch: UpdateTaskInput, nowDate = new Date()): PlannerState {
  const now = nowDate.toISOString();
  let changed = false;

  const tasks = state.tasks.map((task) => {
    if (task.id !== patch.id) return task;
    changed = true;

    let nextStatus: TaskStatus = task.status;
    let nextCompleted = task.completed;
    let nextPrevActive = task.previousActiveStatus ?? (task.status === 'done' ? 'pending' : task.status);
    let nextCompletedAt = task.completedAt;

    if (patch.status !== undefined) {
      nextStatus = patch.status;
      nextCompleted = patch.status === 'done';
      if (patch.status === 'done') {
        if (task.status !== 'done') {
          nextPrevActive = task.status;
        }
        nextCompletedAt = now;
      } else {
        nextPrevActive = patch.status;
        nextCompletedAt = undefined;
      }
    } else if (patch.completed !== undefined) {
      nextCompleted = patch.completed;
      if (patch.completed) {
        if (task.status !== 'done') {
          nextPrevActive = task.status;
        }
        nextStatus = 'done';
        nextCompletedAt = now;
      } else {
        nextStatus = nextPrevActive;
        nextCompletedAt = undefined;
      }
    }

    return {
      ...task,
      title: patch.title !== undefined ? patch.title.trim() || task.title : task.title,
      notes: patch.notes !== undefined ? patch.notes.trim() || undefined : task.notes,
      period: patch.period ?? task.period,
      dateKey: patch.dateKey ?? task.dateKey,
      status: nextStatus,
      completed: nextCompleted,
      previousActiveStatus: nextPrevActive,
      sticker: patch.sticker === null ? undefined : (patch.sticker ?? task.sticker),
      updatedAt: now,
      completedAt: nextCompletedAt
    };
  });

  return changed ? { ...state, tasks } : state;
}

export function deleteTask(state: PlannerState, taskId: string): PlannerState {
  const filtered = state.tasks.filter((t) => t.id !== taskId);
  if (filtered.length === state.tasks.length) return state;
  return { ...state, tasks: filtered };
}

export function mergeSettings(
  state: PlannerState,
  partial: Partial<Omit<AppSettings, 'widget'>> & {
    widget?: Partial<Omit<AppSettings['widget'], 'bounds'>> & {
      bounds?: Partial<AppSettings['widget']['bounds']>;
    };
  }
): PlannerState {
  const cur = state.settings;
  const nextWidget = partial.widget
    ? {
        ...cur.widget,
        ...partial.widget,
        bounds: partial.widget.bounds
          ? { ...cur.widget.bounds, ...partial.widget.bounds }
          : cur.widget.bounds
      }
    : cur.widget;

  return {
    ...state,
    settings: {
      ...cur,
      ...partial,
      widget: nextWidget
    }
  };
}
