import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  History,
  ListTodo,
  Minus,
  Monitor,
  Palette,
  Square,
  X
} from 'lucide-react';
import logoImg from './assets/logo.png';
import { CalendarView } from './components/CalendarView';
import { CustomizeView } from './components/CustomizeView';
import { DesktopWidget } from './components/DesktopWidget';
import { CornerBotanicalDoodle, DoodleSticker } from './components/Doodles';
import { HistoryView } from './components/HistoryView';
import { ListsView } from './components/ListsView';
import { plannerClient } from './services/plannerClient';
import { APP_JOURNAL_HEADING, APP_NAME, APP_TAGLINE } from './shared/brand';
import { getCurrentPeriodKey } from './shared/dates';
import { PALETTES } from './shared/themes';
import type {
  CreateTaskInput,
  PlannerState,
  TaskPeriod,
  TaskStatus
} from './shared/types';
import type { PartialSettingsUpdate } from './vite-env';

type MainNavTab = 'lists' | 'calendar' | 'history' | 'customize';

function getWindowMode(): 'main' | 'widget' {
  const params = new URLSearchParams(window.location.search);
  return params.get('window') === 'widget' ? 'widget' : 'main';
}

export const App: React.FC = () => {
  const windowMode = useMemo(() => getWindowMode(), []);
  const [state, setState] = useState<PlannerState | null>(null);
  const [navTab, setNavTab] = useState<MainNavTab>('lists');
  const [activePeriod, setActivePeriod] = useState<TaskPeriod>('daily');
  const [periodKeys, setPeriodKeys] = useState<Record<TaskPeriod, string>>(() => ({
    daily: getCurrentPeriodKey('daily'),
    weekly: getCurrentPeriodKey('weekly'),
    monthly: getCurrentPeriodKey('monthly')
  }));

  useEffect(() => {
    document.body.classList.toggle('is-widget-window', windowMode === 'widget');
  }, [windowMode]);

  useEffect(() => {
    let mounted = true;
    plannerClient.getState().then((loaded) => {
      if (mounted) setState(loaded);
    });

    const unsubState = plannerClient.onStateUpdated((next) => {
      if (mounted) setState(next);
    });

    const unsubNav = plannerClient.onNavigateRequest((payload) => {
      if (payload.tab && ['lists', 'calendar', 'history', 'customize'].includes(payload.tab)) {
        setNavTab(payload.tab as MainNavTab);
      }
      if (payload.period) {
        setActivePeriod(payload.period);
        if (payload.dateKey) {
          setPeriodKeys((prev) => ({ ...prev, [payload.period!]: payload.dateKey! }));
        }
      }
    });

    return () => {
      mounted = false;
      unsubState();
      unsubNav();
    };
  }, []);

  if (!state) {
    return (
      <div className="loading-shell">
        <span>Opening your cozy planner...</span>
      </div>
    );
  }

  const handleCreateTask = async (input: CreateTaskInput) => {
    const next = await plannerClient.createTask(input);
    setState(next);
  };

  const handleToggleComplete = async (id: string, completed: boolean) => {
    const next = await plannerClient.updateTask({ id, completed });
    setState(next);
  };

  const handleChangeStatus = async (id: string, status: TaskStatus) => {
    const next = await plannerClient.updateTask({ id, status });
    setState(next);
  };

  const handleEditTask = async (id: string, title: string, notes?: string) => {
    const next = await plannerClient.updateTask({ id, title, notes });
    setState(next);
  };

  const handleDeleteTask = async (id: string) => {
    const next = await plannerClient.deleteTask(id);
    setState(next);
  };

  const handleUpdateSettings = async (partial: PartialSettingsUpdate) => {
    const next = await plannerClient.updateSettings(partial);
    setState(next);
  };

  const handleToggleWidget = async (enabled?: boolean) => {
    const next = await plannerClient.toggleWidget(enabled);
    setState(next);
  };

  const handleResetWidgetPosition = async () => {
    const next = await plannerClient.resetWidgetPosition();
    setState(next);
  };

  if (windowMode === 'widget') {
    return (
      <div className="widget-window-root">
        <DesktopWidget
          tasks={state.tasks}
          settings={state.settings}
          onCreateTask={handleCreateTask}
          onToggleComplete={handleToggleComplete}
          onChangeStatus={handleChangeStatus}
          onDeleteTask={handleDeleteTask}
          onSelectPeriod={(period) => handleUpdateSettings({ widget: { selectedPeriod: period } })}
          onToggleLock={() =>
            handleUpdateSettings({
              widget: { lockedPosition: !state.settings.widget.lockedPosition }
            })
          }
          onOpenMainApp={() => plannerClient.openMainApp({ tab: 'lists' })}
          onCloseWidget={() => handleToggleWidget(false)}
        />
      </div>
    );
  }

  const palette = PALETTES[state.settings.palette];
  const todayKey = getCurrentPeriodKey('daily');
  const todayTasks = state.tasks.filter((t) => t.period === 'daily' && t.dateKey === todayKey);
  const todayDone = todayTasks.filter((t) => t.completed).length;

  const paletteStyle = {
    '--bg-canvas': palette.vars.bgCanvas,
    '--bg-sidebar': palette.vars.bgSidebar,
    '--bg-card': palette.vars.bgCard,
    '--bg-card-hover': palette.vars.bgCardHover,
    '--bg-muted': palette.vars.bgMuted,
    '--border': palette.vars.border,
    '--text-primary': palette.vars.textPrimary,
    '--text-secondary': palette.vars.textSecondary,
    '--accent': palette.vars.accent,
    '--accent-soft': palette.vars.accentSoft,
    '--accent-text': palette.vars.accentText,
    '--secondary': palette.vars.secondary,
    '--secondary-soft': palette.vars.secondarySoft,
    '--tape-color': palette.vars.tapeColor
  } as React.CSSProperties;

  const navItems: Array<{ id: MainNavTab; label: string; icon: React.ReactNode }> = [
    { id: 'lists', label: 'Lists', icon: <ListTodo size={17} /> },
    { id: 'calendar', label: 'Calendar', icon: <Calendar size={17} /> },
    { id: 'history', label: 'History', icon: <History size={17} /> },
    { id: 'customize', label: 'Customize', icon: <Palette size={17} /> }
  ];

  return (
    <div
      className={`app-shell app-theme--${state.settings.appTheme}`}
      style={paletteStyle}
    >
      {/* Custom Cozy Titlebar */}
      <header className="app-titlebar">
        <div className="titlebar-brand">
          <img src={logoImg} alt={`${APP_NAME} logo`} className="titlebar-logo-img" />
          <span className="titlebar-name">{APP_NAME}</span>
          <span className="titlebar-badge">{APP_TAGLINE}</span>
        </div>

        <div className="titlebar-actions">
          <button
            type="button"
            className={`titlebar-widget-pill ${state.settings.widget.enabled ? 'is-on' : ''}`}
            onClick={() => handleToggleWidget(!state.settings.widget.enabled)}
            title="Show or hide the desktop sticky-note widget"
          >
            <Monitor size={13} />
            <span>
              Widget: {state.settings.widget.enabled ? state.settings.widget.selectedPeriod : 'Off'}
            </span>
          </button>

          {plannerClient.isElectron() && (
            <div className="window-controls">
              <button
                type="button"
                aria-label="Minimize"
                className="win-ctrl-btn"
                onClick={() => plannerClient.windowMinimize()}
              >
                <Minus size={14} />
              </button>
              <button
                type="button"
                aria-label="Maximize"
                className="win-ctrl-btn"
                onClick={() => plannerClient.windowMaximize()}
              >
                <Square size={12} />
              </button>
              <button
                type="button"
                aria-label="Close"
                className="win-ctrl-btn win-ctrl-btn--close"
                onClick={() => plannerClient.windowClose()}
              >
                <X size={14} />
              </button>
            </div>
          )}
        </div>
      </header>

      <div className="app-body">
        {/* Left Navigation Sidebar */}
        <aside className="app-sidebar">
          <div className="sidebar-brand-card">
            <div className="sidebar-brand-top">
              <img src={logoImg} alt={`${APP_NAME} logo`} className="sidebar-logo-img" />
              <div>
                <h1 className="handwritten-logo">{APP_JOURNAL_HEADING}</h1>
                <p className="sidebar-subtitle">Daily • Weekly • Monthly</p>
              </div>
            </div>
          </div>

          <nav className="sidebar-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-btn ${navTab === item.id ? 'is-active' : ''}`}
                onClick={() => setNavTab(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="sidebar-footer-card">
            <div className="sidebar-footer-head">
              <span className="sidebar-footer-label">Today’s Progress</span>
              {state.settings.showDoodles && <DoodleSticker id="coffee" size={18} />}
            </div>
            <div className="sidebar-footer-metric">
              {todayDone} / {todayTasks.length} completed
            </div>
            <div className="sidebar-widget-note">
              Desktop widget shows <strong>{state.settings.widget.selectedPeriod}</strong> tasks
            </div>
          </div>

          {state.settings.showDoodles && (
            <CornerBotanicalDoodle className="sidebar-corner-doodle" />
          )}
        </aside>

        {/* Main Workspace */}
        <main className="app-main">
          {navTab === 'lists' && (
            <ListsView
              tasks={state.tasks}
              settings={state.settings}
              activePeriod={activePeriod}
              periodKeys={periodKeys}
              onChangePeriod={setActivePeriod}
              onChangePeriodKey={(period, key) =>
                setPeriodKeys((prev) => ({ ...prev, [period]: key }))
              }
              onCreateTask={handleCreateTask}
              onToggleComplete={handleToggleComplete}
              onChangeStatus={handleChangeStatus}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              onPinToWidget={(period) =>
                handleUpdateSettings({ widget: { enabled: true, selectedPeriod: period } })
              }
            />
          )}

          {navTab === 'calendar' && (
            <CalendarView
              tasks={state.tasks}
              showDoodles={state.settings.showDoodles}
              onJumpToDate={(dateKey) => {
                setPeriodKeys((prev) => ({ ...prev, daily: dateKey }));
                setActivePeriod('daily');
                setNavTab('lists');
              }}
            />
          )}

          {navTab === 'history' && (
            <HistoryView
              tasks={state.tasks}
              showDoodles={state.settings.showDoodles}
              onToggleComplete={handleToggleComplete}
              onChangeStatus={handleChangeStatus}
              onEditTask={handleEditTask}
              onDeleteTask={handleDeleteTask}
              onOpenPeriod={(period, dateKey) => {
                setPeriodKeys((prev) => ({ ...prev, [period]: dateKey }));
                setActivePeriod(period);
                setNavTab('lists');
              }}
            />
          )}

          {navTab === 'customize' && (
            <CustomizeView
              tasks={state.tasks}
              settings={state.settings}
              onUpdateSettings={handleUpdateSettings}
              onToggleWidget={handleToggleWidget}
              onResetWidgetPosition={handleResetWidgetPosition}
              onCreateTask={handleCreateTask}
              onToggleComplete={handleToggleComplete}
              onChangeStatus={handleChangeStatus}
              onDeleteTask={handleDeleteTask}
            />
          )}
        </main>
      </div>
    </div>
  );
};
