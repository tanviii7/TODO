/// <reference types="vite/client" />
import type {
  AppSettings,
  CreateTaskInput,
  PlannerState,
  TaskPeriod,
  UpdateTaskInput
} from './shared/types';

export type PartialSettingsUpdate = Partial<Omit<AppSettings, 'widget'>> & {
  widget?: Partial<Omit<AppSettings['widget'], 'bounds'>> & {
    bounds?: Partial<AppSettings['widget']['bounds']>;
  };
};

export interface PetalBridgeAPI {
  getState: () => Promise<PlannerState>;
  createTask: (input: CreateTaskInput) => Promise<PlannerState>;
  updateTask: (input: UpdateTaskInput) => Promise<PlannerState>;
  deleteTask: (id: string) => Promise<PlannerState>;
  updateSettings: (partial: PartialSettingsUpdate) => Promise<PlannerState>;
  toggleWidget: (enabled?: boolean) => Promise<PlannerState>;
  resetWidgetPosition: () => Promise<PlannerState>;
  openMainApp: (payload?: { tab?: string; period?: TaskPeriod; dateKey?: string }) => Promise<void>;
  windowMinimize: () => void;
  windowMaximize: () => void;
  windowClose: () => void;
  onStateUpdated: (callback: (state: PlannerState) => void) => () => void;
  onNavigateRequest: (
    callback: (payload: { tab?: string; period?: TaskPeriod; dateKey?: string }) => void
  ) => () => void;
}

declare global {
  interface Window {
    petalAPI?: PetalBridgeAPI;
  }
}
