import path from 'node:path';
import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  nativeImage,
  screen,
  Tray
} from 'electron';
import { APP_NAME, APP_TAGLINE } from '../src/shared/brand';
import {
  createTask,
  deleteTask,
  mergeSettings,
  updateTask
} from '../src/shared/plannerStore';
import type {
  CreateTaskInput,
  PlannerState,
  TaskPeriod,
  UpdateTaskInput
} from '../src/shared/types';
import { attachDesktopPinBehavior, sendWindowToWallpaperLayer } from './desktopPin';
import { loadPlannerState, savePlannerState } from './storage';

let mainWindow: BrowserWindow | null = null;
let widgetWindow: BrowserWindow | null = null;
let tray: Tray | null = null;
let detachWidgetPin: (() => void) | null = null;
let isQuitting = false;
let state: PlannerState;

const isDev = !app.isPackaged && process.argv.includes('--dev');

function loadWindowContent(win: BrowserWindow, windowType: 'main' | 'widget'): void {
  if (isDev) {
    win.loadURL(`http://localhost:5173/?window=${windowType}`).catch(() => {
      const indexPath = path.join(__dirname, '..', '..', 'dist', 'index.html');
      win.loadFile(indexPath, { query: { window: windowType } });
    });
    return;
  }
  const indexPath = path.join(__dirname, '..', '..', 'dist', 'index.html');
  win.loadFile(indexPath, { query: { window: windowType } });
}

function broadcastState(): void {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('planner:stateUpdated', state);
  }
  if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.webContents.send('planner:stateUpdated', state);
  }
  refreshTrayMenu();
}

function commitState(nextState: PlannerState): PlannerState {
  state = nextState;
  savePlannerState(state);
  broadcastState();
  return state;
}

function getDefaultWidgetBounds(): { x: number; y: number; width: number; height: number } {
  const display = screen.getPrimaryDisplay();
  const wa = display.workArea;
  const width = state.settings.widget.bounds.width || 320;
  const height = state.settings.widget.bounds.height || 430;
  return {
    x: state.settings.widget.bounds.x ?? wa.x + wa.width - width - 36,
    y: state.settings.widget.bounds.y ?? wa.y + 42,
    width,
    height
  };
}

function createMainWindow(): BrowserWindow {
  const logoImg = getLogoImage();
  const win = new BrowserWindow({
    width: 1140,
    height: 760,
    minWidth: 880,
    minHeight: 600,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#F6F1FA',
    icon: logoImg && !logoImg.isEmpty() ? logoImg : undefined,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  loadWindowContent(win, 'main');

  win.once('ready-to-show', () => {
    win.show();
  });

  win.on('close', (event) => {
    if (!isQuitting && state.settings.minimizeToTray) {
      event.preventDefault();
      win.hide();
    }
  });

  win.on('closed', () => {
    mainWindow = null;
  });

  return win;
}

function createWidgetWindow(): BrowserWindow {
  const bounds = getDefaultWidgetBounds();
  const isDesktopType = process.platform === 'darwin' || process.platform === 'linux';

  const win = new BrowserWindow({
    x: bounds.x,
    y: bounds.y,
    width: bounds.width,
    height: bounds.height,
    minWidth: 260,
    minHeight: 280,
    maxWidth: 520,
    maxHeight: 760,
    frame: false,
    transparent: true,
    hasShadow: false,
    skipTaskbar: true,
    minimizable: false,
    maximizable: false,
    resizable: !state.settings.widget.lockedPosition,
    movable: !state.settings.widget.lockedPosition,
    type: isDesktopType && state.settings.widget.pinBehindWindows ? 'desktop' : undefined,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  win.setOpacity(state.settings.widget.opacity ?? 0.97);

  loadWindowContent(win, 'widget');

  win.once('ready-to-show', () => {
    win.showInactive();
    if (state.settings.widget.pinBehindWindows) {
      sendWindowToWallpaperLayer(win);
    }
  });

  detachWidgetPin = attachDesktopPinBehavior(win, () => state.settings.widget.pinBehindWindows);

  let saveBoundsTimer: NodeJS.Timeout | null = null;
  const scheduleBoundsSave = () => {
    if (saveBoundsTimer) clearTimeout(saveBoundsTimer);
    saveBoundsTimer = setTimeout(() => {
      if (win.isDestroyed()) return;
      const b = win.getBounds();
      state = mergeSettings(state, {
        widget: {
          bounds: {
            x: b.x,
            y: b.y,
            width: b.width,
            height: b.height
          }
        }
      });
      savePlannerState(state);
    }, 300);
  };

  win.on('move', scheduleBoundsSave);
  win.on('resize', scheduleBoundsSave);

  win.on('closed', () => {
    if (detachWidgetPin) {
      detachWidgetPin();
      detachWidgetPin = null;
    }
    widgetWindow = null;
  });

  return win;
}

function syncWidgetWindow(): void {
  const shouldShow = state.settings.widget.enabled;
  if (shouldShow) {
    if (!widgetWindow || widgetWindow.isDestroyed()) {
      widgetWindow = createWidgetWindow();
    } else {
      widgetWindow.setMovable(!state.settings.widget.lockedPosition);
      widgetWindow.setResizable(!state.settings.widget.lockedPosition);
      widgetWindow.setOpacity(state.settings.widget.opacity ?? 0.97);
      if (!widgetWindow.isVisible()) {
        widgetWindow.showInactive();
      }
      if (state.settings.widget.pinBehindWindows) {
        sendWindowToWallpaperLayer(widgetWindow);
      }
    }
  } else if (widgetWindow && !widgetWindow.isDestroyed()) {
    widgetWindow.close();
  }
}

function getLogoImage(): Electron.NativeImage | null {
  const candidates = [
    path.join(__dirname, '..', '..', 'Logo.png'),
    path.join(process.resourcesPath ?? '', 'Logo.png')
  ];
  for (const candidate of candidates) {
    try {
      const img = nativeImage.createFromPath(candidate);
      if (!img.isEmpty()) return img;
    } catch {
      // try next path
    }
  }
  return null;
}

function createTrayIconImage(): Electron.NativeImage {
  const logo = getLogoImage();
  if (logo && !logo.isEmpty()) {
    return logo.resize({ width: 16, height: 16 });
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">
    <rect x="4" y="4" width="24" height="24" rx="7" fill="#C8B6E2" stroke="#6E5485" stroke-width="2"/>
    <circle cx="16" cy="16" r="4" fill="#FFFDF9"/>
  </svg>`;
  const dataUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`;
  return nativeImage.createFromDataURL(dataUrl).resize({ width: 16, height: 16 });
}

function refreshTrayMenu(): void {
  if (!tray) return;
  const period = state.settings.widget.selectedPeriod;
  const contextMenu = Menu.buildFromTemplate([
    {
      label: `Open ${APP_NAME}`,
      click: () => showMainWindow()
    },
    { type: 'separator' },
    {
      label: state.settings.widget.enabled ? 'Hide Desktop Sticky Note' : 'Show Desktop Sticky Note',
      click: () => {
        commitState(
          mergeSettings(state, {
            widget: { enabled: !state.settings.widget.enabled }
          })
        );
        syncWidgetWindow();
      }
    },
    {
      label: 'Widget List',
      submenu: (['daily', 'weekly', 'monthly'] as TaskPeriod[]).map((p) => ({
        label: p.charAt(0).toUpperCase() + p.slice(1),
        type: 'radio' as const,
        checked: period === p,
        click: () => {
          commitState(mergeSettings(state, { widget: { selectedPeriod: p } }));
        }
      }))
    },
    { type: 'separator' },
    {
      label: `Quit ${APP_NAME}`,
      click: () => {
        isQuitting = true;
        app.quit();
      }
    }
  ]);
  tray.setContextMenu(contextMenu);
}

function showMainWindow(navPayload?: { tab?: string; period?: TaskPeriod; dateKey?: string }): void {
  if (!mainWindow || mainWindow.isDestroyed()) {
    mainWindow = createMainWindow();
  }
  if (mainWindow.isMinimized()) {
    mainWindow.restore();
  }
  mainWindow.show();
  mainWindow.focus();
  if (navPayload) {
    mainWindow.webContents.send('planner:navigate', navPayload);
  }
}

function registerIpcHandlers(): void {
  ipcMain.handle('planner:getState', () => state);

  ipcMain.handle('planner:createTask', (_e, input: CreateTaskInput) => {
    return commitState(createTask(state, input));
  });

  ipcMain.handle('planner:updateTask', (_e, input: UpdateTaskInput) => {
    return commitState(updateTask(state, input));
  });

  ipcMain.handle('planner:deleteTask', (_e, id: string) => {
    return commitState(deleteTask(state, id));
  });

  ipcMain.handle('planner:updateSettings', (_e, partial) => {
    const next = commitState(mergeSettings(state, partial));
    syncWidgetWindow();
    return next;
  });

  ipcMain.handle('planner:toggleWidget', (_e, enabled?: boolean) => {
    const nextEnabled = enabled ?? !state.settings.widget.enabled;
    const next = commitState(mergeSettings(state, { widget: { enabled: nextEnabled } }));
    syncWidgetWindow();
    return next;
  });

  ipcMain.handle('planner:resetWidgetPosition', () => {
    const display = screen.getPrimaryDisplay();
    const wa = display.workArea;
    const width = 320;
    const height = 430;
    const x = wa.x + wa.width - width - 36;
    const y = wa.y + 42;
    const next = commitState(
      mergeSettings(state, {
        widget: {
          enabled: true,
          bounds: { x, y, width, height }
        }
      })
    );
    if (widgetWindow && !widgetWindow.isDestroyed()) {
      widgetWindow.setBounds({ x, y, width, height });
    }
    syncWidgetWindow();
    return next;
  });

  ipcMain.handle('planner:openMainApp', (_e, payload) => {
    showMainWindow(payload);
  });

  ipcMain.on('window:minimize', (e) => {
    BrowserWindow.fromWebContents(e.sender)?.minimize();
  });

  ipcMain.on('window:maximize', (e) => {
    const win = BrowserWindow.fromWebContents(e.sender);
    if (!win) return;
    if (win.isMaximized()) {
      win.unmaximize();
    } else {
      win.maximize();
    }
  });

  ipcMain.on('window:close', (e) => {
    BrowserWindow.fromWebContents(e.sender)?.close();
  });
}

const gotSingleLock = app.requestSingleInstanceLock();
if (!gotSingleLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showMainWindow();
  });

  app.whenReady().then(() => {
    state = loadPlannerState();
    registerIpcHandlers();

    tray = new Tray(createTrayIconImage());
    tray.setToolTip(`${APP_NAME} — ${APP_TAGLINE}`);
    tray.on('double-click', () => showMainWindow());
    refreshTrayMenu();

    mainWindow = createMainWindow();
    if (state.settings.widget.enabled) {
      widgetWindow = createWidgetWindow();
    }

    if (process.argv.includes('--smoke-test')) {
      const waitLoad = (w: BrowserWindow | null) =>
        new Promise<void>((resolve) => {
          if (!w) return resolve();
          w.webContents.once('did-finish-load', () => resolve());
        });
      Promise.all([waitLoad(mainWindow), waitLoad(widgetWindow)]).then(() => {
        console.log(
          JSON.stringify({
            smoke: 'OK',
            tasksCount: state.tasks.length,
            widgetEnabled: state.settings.widget.enabled,
            widgetPeriod: state.settings.widget.selectedPeriod,
            mainLoaded: Boolean(mainWindow && !mainWindow.isDestroyed()),
            widgetLoaded: Boolean(widgetWindow && !widgetWindow.isDestroyed())
          })
        );
        isQuitting = true;
        app.exit(0);
      });
    }

    app.on('activate', () => {
      showMainWindow();
    });
  });

  app.on('before-quit', () => {
    isQuitting = true;
  });
}

// Keep unused isDev lint quiet if needed
void isDev;
