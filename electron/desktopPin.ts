import type { BrowserWindow } from 'electron';

let win32SetWindowPos:
  | ((hwnd: Buffer, hWndInsertAfter: number, x: number, y: number, cx: number, cy: number, uFlags: number) => boolean)
  | null = null;
let win32InitAttempted = false;

const HWND_BOTTOM = 1;
const SWP_NOSIZE = 0x0001;
const SWP_NOMOVE = 0x0002;
const SWP_NOACTIVATE = 0x0010;

function ensureWin32(): typeof win32SetWindowPos {
  if (process.platform !== 'win32') return null;
  if (win32InitAttempted) return win32SetWindowPos;
  win32InitAttempted = true;
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const koffi = require('koffi');
    const user32 = koffi.load('user32.dll');
    win32SetWindowPos = user32.func(
      'bool __stdcall SetWindowPos(void *hWnd, intptr_t hWndInsertAfter, int X, int Y, int cx, int cy, uint32 uFlags)'
    );
  } catch (err) {
    console.warn('Could not initialize Win32 SetWindowPos via koffi:', err);
    win32SetWindowPos = null;
  }
  return win32SetWindowPos;
}

export function sendWindowToWallpaperLayer(win: BrowserWindow | null): void {
  if (!win || win.isDestroyed()) return;

  if (process.platform === 'win32') {
    const setPos = ensureWin32();
    if (!setPos) return;
    try {
      const handle = win.getNativeWindowHandle();
      setPos(handle, HWND_BOTTOM, 0, 0, 0, 0, SWP_NOMOVE | SWP_NOSIZE | SWP_NOACTIVATE);
    } catch (err) {
      console.warn('Failed to push widget window to HWND_BOTTOM:', err);
    }
    return;
  }

  // On macOS / Linux X11, `type: 'desktop'` already places it at desktop level,
  // and ensuring alwaysOnTop is false avoids floating over normal windows.
  try {
    win.setAlwaysOnTop(false);
  } catch {
    // ignore unsupported platform calls
  }
}

export function attachDesktopPinBehavior(
  win: BrowserWindow,
  isPinEnabled: () => boolean
): () => void {
  const pushBehind = () => {
    if (!isPinEnabled() || win.isDestroyed()) return;
    sendWindowToWallpaperLayer(win);
  };

  const delayedPush = () => {
    setTimeout(pushBehind, 15);
  };

  win.on('ready-to-show', pushBehind);
  win.on('show', delayedPush);
  win.on('focus', delayedPush);
  win.on('blur', pushBehind);
  win.on('move', delayedPush);
  win.on('resize', delayedPush);

  // Periodic gentle guard on Windows in case Explorer/DWM reorders windows
  const interval = setInterval(() => {
    if (win.isDestroyed()) {
      clearInterval(interval);
      return;
    }
    if (isPinEnabled() && win.isVisible()) {
      pushBehind();
    }
  }, 1500);

  return () => {
    clearInterval(interval);
    if (!win.isDestroyed()) {
      win.removeListener('ready-to-show', pushBehind);
      win.removeListener('show', delayedPush);
      win.removeListener('focus', delayedPush);
      win.removeListener('blur', pushBehind);
      win.removeListener('move', delayedPush);
      win.removeListener('resize', delayedPush);
    }
  };
}
