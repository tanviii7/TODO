import {
  createInitialState,
  createTask,
  deleteTask,
  mergeSettings,
  normalizeState,
  updateTask
} from '../shared/plannerStore';
import type { CreateTaskInput, PlannerState, TaskPeriod, UpdateTaskInput } from '../shared/types';
import type { PartialSettingsUpdate } from '../vite-env';

const STORAGE_KEY = 'petalnote_fallback_state_v1';
const fallbackListeners = new Set<(state: PlannerState) => void>();

function readFallbackState(): PlannerState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    return normalizeState(JSON.parse(raw));
  } catch {
    return createInitialState();
  }
}

function writeFallbackState(next: PlannerState): PlannerState {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  fallbackListeners.forEach((cb) => cb(next));
  return next;
}

export const plannerClient = {
  isElectron(): boolean {
    return Boolean(window.petalAPI);
  },

  async getState(): Promise<PlannerState> {
    if (window.petalAPI) return window.petalAPI.getState();
    return readFallbackState();
  },

  async createTask(input: CreateTaskInput): Promise<PlannerState> {
    if (window.petalAPI) return window.petalAPI.createTask(input);
    return writeFallbackState(createTask(readFallbackState(), input));
  },

  async updateTask(input: UpdateTaskInput): Promise<PlannerState> {
    if (window.petalAPI) return window.petalAPI.updateTask(input);
    return writeFallbackState(updateTask(readFallbackState(), input));
  },

  async deleteTask(id: string): Promise<PlannerState> {
    if (window.petalAPI) return window.petalAPI.deleteTask(id);
    return writeFallbackState(deleteTask(readFallbackState(), id));
  },

  async updateSettings(partial: PartialSettingsUpdate): Promise<PlannerState> {
    if (window.petalAPI) return window.petalAPI.updateSettings(partial);
    return writeFallbackState(mergeSettings(readFallbackState(), partial));
  },

  async toggleWidget(enabled?: boolean): Promise<PlannerState> {
    if (window.petalAPI) return window.petalAPI.toggleWidget(enabled);
    const cur = readFallbackState();
    return writeFallbackState(
      mergeSettings(cur, { widget: { enabled: enabled ?? !cur.settings.widget.enabled } })
    );
  },

  async resetWidgetPosition(): Promise<PlannerState> {
    if (window.petalAPI) return window.petalAPI.resetWidgetPosition();
    return readFallbackState();
  },

  async openMainApp(payload?: { tab?: string; period?: TaskPeriod; dateKey?: string }): Promise<void> {
    if (window.petalAPI) {
      await window.petalAPI.openMainApp(payload);
    }
  },

  windowMinimize(): void {
    window.petalAPI?.windowMinimize();
  },

  windowMaximize(): void {
    window.petalAPI?.windowMaximize();
  },

  windowClose(): void {
    window.petalAPI?.windowClose();
  },

  onStateUpdated(cb: (state: PlannerState) => void): () => void {
    if (window.petalAPI) return window.petalAPI.onStateUpdated(cb);
    fallbackListeners.add(cb);
    return () => fallbackListeners.delete(cb);
  },

  onNavigateRequest(
    cb: (payload: { tab?: string; period?: TaskPeriod; dateKey?: string }) => void
  ): () => void {
    if (window.petalAPI) return window.petalAPI.onNavigateRequest(cb);
    return () => {};
  }
};
