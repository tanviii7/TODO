import React from 'react';
import { Monitor, RotateCcw, Sparkles } from 'lucide-react';
import {
  APP_THEMES,
  PALETTES,
  STICKER_PACKS,
  WIDGET_THEMES
} from '../shared/themes';
import type {
  AppSettings,
  CreateTaskInput,
  PaletteId,
  TaskItem,
  TaskPeriod,
  TaskStatus
} from '../shared/types';
import type { PartialSettingsUpdate } from '../vite-env';
import { DesktopWidget } from './DesktopWidget';
import { DoodleSticker } from './Doodles';

interface CustomizeViewProps {
  tasks: TaskItem[];
  settings: AppSettings;
  onUpdateSettings: (partial: PartialSettingsUpdate) => void;
  onToggleWidget: (enabled?: boolean) => void;
  onResetWidgetPosition: () => void;
  onCreateTask: (input: CreateTaskInput) => void;
  onToggleComplete: (id: string, completed: boolean) => void;
  onChangeStatus: (id: string, status: TaskStatus) => void;
  onDeleteTask: (id: string) => void;
}

export const CustomizeView: React.FC<CustomizeViewProps> = ({
  tasks,
  settings,
  onUpdateSettings,
  onToggleWidget,
  onResetWidgetPosition,
  onCreateTask,
  onToggleComplete,
  onChangeStatus,
  onDeleteTask
}) => {
  const paletteList = Object.values(PALETTES);

  return (
    <div className="view-shell customize-layout">
      <div className="customize-controls-col">
        {/* Color Palettes */}
        <section className="customize-section">
          <div className="customize-section-head">
            <h3 className="handwritten-subtitle">Pastel Color Palettes</h3>
            <span className="customize-hint">Syncs across both Main App & Desktop Widget</span>
          </div>
          <div className="palette-grid">
            {paletteList.map((pal) => {
              const active = settings.palette === pal.id;
              return (
                <button
                  key={pal.id}
                  type="button"
                  className={`choice-card ${active ? 'is-selected' : ''}`}
                  onClick={() => onUpdateSettings({ palette: pal.id as PaletteId })}
                >
                  <div className="swatch-row">
                    {pal.swatches.map((hex) => (
                      <span
                        key={hex}
                        className="swatch-dot"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <div className="choice-card-title">{pal.name}</div>
                  <div className="choice-card-desc">{pal.tagline}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main App Theme */}
        <section className="customize-section">
          <div className="customize-section-head">
            <h3 className="handwritten-subtitle">Main App Theme</h3>
            <span className="customize-hint">Paper texture & workspace atmosphere</span>
          </div>
          <div className="choice-grid-2">
            {APP_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`choice-card ${settings.appTheme === t.id ? 'is-selected' : ''}`}
                onClick={() => onUpdateSettings({ appTheme: t.id })}
              >
                <div className="choice-card-title">{t.name}</div>
                <div className="choice-card-desc">{t.description}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Widget Theme */}
        <section className="customize-section">
          <div className="customize-section-head">
            <h3 className="handwritten-subtitle">Desktop Widget Theme</h3>
            <span className="customize-hint">Sticky note or diary page style</span>
          </div>
          <div className="choice-grid-2">
            {WIDGET_THEMES.map((wt) => (
              <button
                key={wt.id}
                type="button"
                className={`choice-card ${settings.widgetTheme === wt.id ? 'is-selected' : ''}`}
                onClick={() => onUpdateSettings({ widgetTheme: wt.id })}
              >
                <div className="choice-card-title">{wt.name}</div>
                <div className="choice-card-desc">{wt.description}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Doodle & Sticker Pack */}
        <section className="customize-section">
          <div className="customize-section-head">
            <h3 className="handwritten-subtitle">Doodles & Aesthetic Stickers</h3>
            <label className="cozy-toggle-inline">
              <input
                type="checkbox"
                checked={settings.showDoodles}
                onChange={(e) => onUpdateSettings({ showDoodles: e.target.checked })}
              />
              <span>Show doodles</span>
            </label>
          </div>
          <div className="choice-grid-2">
            {STICKER_PACKS.map((pack) => (
              <button
                key={pack.id}
                type="button"
                className={`choice-card ${settings.stickerPack === pack.id ? 'is-selected' : ''}`}
                onClick={() => onUpdateSettings({ stickerPack: pack.id })}
              >
                <div className="pack-preview-row">
                  {pack.stickers.slice(0, 4).map((st) => (
                    <DoodleSticker key={st} id={st} size={18} />
                  ))}
                </div>
                <div className="choice-card-title">{pack.name}</div>
                <div className="choice-card-desc">{pack.description}</div>
              </button>
            ))}
          </div>
        </section>

        {/* Desktop Widget Behavior */}
        <section className="customize-section">
          <div className="customize-section-head">
            <h3 className="handwritten-subtitle">Desktop Sticky Note Settings</h3>
            <span className="customize-hint">Control what appears on your wallpaper</span>
          </div>

          <div className="widget-settings-box">
            <div className="setting-row">
              <div>
                <div className="setting-label">Show Desktop Widget</div>
                <div className="setting-sub">Displays your sticky note directly on the desktop</div>
              </div>
              <button
                type="button"
                className={`btn-soft ${settings.widget.enabled ? 'btn-soft--accent' : ''}`}
                onClick={() => onToggleWidget(!settings.widget.enabled)}
              >
                <Monitor size={14} />
                <span>{settings.widget.enabled ? 'Visible' : 'Hidden'}</span>
              </button>
            </div>

            <div className="setting-row">
              <div>
                <div className="setting-label">Displayed List</div>
                <div className="setting-sub">Choose which list is shown on the desktop widget</div>
              </div>
              <div className="segmented-mini">
                {(['daily', 'weekly', 'monthly'] as TaskPeriod[]).map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={settings.widget.selectedPeriod === p ? 'is-active' : ''}
                    onClick={() => onUpdateSettings({ widget: { selectedPeriod: p } })}
                  >
                    {p.charAt(0).toUpperCase() + p.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <label className="setting-row setting-row--check">
              <div>
                <div className="setting-label">Stay behind normal windows (wallpaper layer)</div>
                <div className="setting-sub">Keeps the sticky note on your desktop behind open apps</div>
              </div>
              <input
                type="checkbox"
                checked={settings.widget.pinBehindWindows}
                onChange={(e) =>
                  onUpdateSettings({ widget: { pinBehindWindows: e.target.checked } })
                }
              />
            </label>

            <label className="setting-row setting-row--check">
              <div>
                <div className="setting-label">Lock sticky note position & size</div>
                <div className="setting-sub">Prevents accidental dragging on your desktop</div>
              </div>
              <input
                type="checkbox"
                checked={settings.widget.lockedPosition}
                onChange={(e) =>
                  onUpdateSettings({ widget: { lockedPosition: e.target.checked } })
                }
              />
            </label>

            <label className="setting-row setting-row--check">
              <div>
                <div className="setting-label">Keep widget open in tray when closing main app</div>
                <div className="setting-sub">Closing the planner minimizes to system tray</div>
              </div>
              <input
                type="checkbox"
                checked={settings.minimizeToTray}
                onChange={(e) => onUpdateSettings({ minimizeToTray: e.target.checked })}
              />
            </label>

            <div className="setting-row">
              <div>
                <div className="setting-label">
                  Widget Opacity ({Math.round(settings.widget.opacity * 100)}%)
                </div>
              </div>
              <input
                type="range"
                min={0.75}
                max={1}
                step={0.01}
                value={settings.widget.opacity}
                onChange={(e) =>
                  onUpdateSettings({ widget: { opacity: parseFloat(e.target.value) } })
                }
              />
            </div>

            <div className="setting-row">
              <div className="setting-sub">Lost the sticky note off-screen?</div>
              <button type="button" className="btn-soft" onClick={onResetWidgetPosition}>
                <RotateCcw size={13} />
                <span>Reset Widget Position</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Live Sticky Note Preview Column */}
      <aside className="customize-preview-col">
        <div className="preview-stage-card">
          <div className="preview-stage-badge">
            <Sparkles size={13} />
            <span>Live Interactive Widget Preview</span>
          </div>
          <div className="preview-wallpaper-frame">
            <DesktopWidget
              tasks={tasks}
              settings={settings}
              previewMode
              onCreateTask={onCreateTask}
              onToggleComplete={onToggleComplete}
              onChangeStatus={onChangeStatus}
              onDeleteTask={onDeleteTask}
              onSelectPeriod={(period) => onUpdateSettings({ widget: { selectedPeriod: period } })}
              onToggleLock={() =>
                onUpdateSettings({
                  widget: { lockedPosition: !settings.widget.lockedPosition }
                })
              }
            />
          </div>
        </div>
      </aside>
    </div>
  );
};
