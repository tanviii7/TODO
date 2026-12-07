import { contextBridge, ipcRenderer } from 'electron';
import type {
  AppSettings,
  CreateTaskInput,
  PlannerState,
  TaskPeriod,
  UpdateTaskInput
} from '../src/shared/types';

export type PartialSettingsUpdate = Partial<Omit<AppSettings, 'widget'>> & {
  widget?: Partial<Omit<AppSettings['widget'], 'bounds'>> & {
    bounds?: Partial<AppSettings['widget']['bounds']>;
  };
};

const api = {
  getState: (): Promise<PlannerState> => ipcRenderer.invoke('planner:getState'),
  createTask: (input: CreateTaskInput): Promise<PlannerState> =>
    ipcRenderer.invoke('planner:createTask', input),
  updateTask: (input: UpdateTaskInput): Promise<PlannerState> =>
    ipcRenderer.invoke('planner:updateTask', input),
  deleteTask: (id: string): Promise<PlannerState> =>
    ipcRenderer.invoke('planner:deleteTask', id),
  updateSettings: (partial: PartialSettingsUpdate): Promise<PlannerState> =>
    ipcRenderer.invoke('planner:updateSettings', partial),
  toggleWidget: (enabled?: boolean): Promise<PlannerState> =>
    ipcRenderer.invoke('planner:toggleWidget', enabled),
  resetWidgetPosition: (): Promise<PlannerState> =>
    ipcRenderer.invoke('planner:resetWidgetPosition'),
  openMainApp: (payload?: { tab?: string; period?: TaskPeriod; dateKey?: string }): Promise<void> =>
    ipcRenderer.invoke('planner:openMainApp', payload),
  windowMinimize: (): void => ipcRenderer.send('window:minimize'),
  windowMaximize: (): void => ipcRenderer.send('window:maximize'),
  windowClose: (): void => ipcRenderer.send('window:close'),
  onStateUpdated: (callback: (state: PlannerState) => void): (() => void) => {
    const listener = (_event: Electron.IpcRendererEvent, nextState: PlannerState) => {
      callback(nextState);
    };
    ipcRenderer.on('planner:stateUpdated', listener);
    return () => ipcRenderer.removeListener('planner:stateUpdated', listener);
  },
  onNavigateRequest: (
    callback: (payload: { tab?: string; period?: TaskPeriod; dateKey?: string }) => void
  ): (() => void) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      payload: { tab?: string; period?: TaskPeriod; dateKey?: string }
    ) => {
      callback(payload);
    };
    ipcRenderer.on('planner:navigate', listener);
    return () => ipcRenderer.removeListener('planner:navigate', listener);
  }
};

contextBridge.exposeInMainWorld('petalAPI', api);
