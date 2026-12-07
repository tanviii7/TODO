export type TaskPeriod = 'daily' | 'weekly' | 'monthly';

export type TaskStatus = 'pending' | 'started' | 'in_progress' | 'done';

export type PaletteId =
  | 'lavender_mist'
  | 'matcha_oat'
  | 'cozy_mocha'
  | 'pastel_garden';

export type AppThemeId =
  | 'paper_journal'
  | 'soft_cream'
  | 'botanical_desk'
  | 'lavender_cloud';

export type WidgetThemeId =
  | 'sticky_note'
  | 'diary_page'
  | 'dot_grid'
  | 'kraft_card';

export type StickerPackId =
  | 'mixed'
  | 'flowers'
  | 'animals'
  | 'work'
  | 'minimal';

export type StickerId =
  | 'daisy'
  | 'tulip'
  | 'clover'
  | 'bunny'
  | 'cat'
  | 'bear'
  | 'frog'
  | 'coffee'
  | 'notebook'
  | 'sparkle'
  | 'star'
  | 'pencil';

export interface TaskItem {
  id: string;
  title: string;
  notes?: string;
  period: TaskPeriod;
  /**
   * Canonical period key:
   * - daily:   YYYY-MM-DD
   * - weekly:  YYYY-MM-DD (Monday of that week)
   * - monthly: YYYY-MM
   */
  dateKey: string;
  completed: boolean;
  status: TaskStatus;
  previousActiveStatus?: Exclude<TaskStatus, 'done'>;
  sticker?: StickerId;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export interface WidgetBounds {
  x?: number;
  y?: number;
  width: number;
  height: number;
}

export interface WidgetSettings {
  enabled: boolean;
  selectedPeriod: TaskPeriod;
  lockedPosition: boolean;
  pinBehindWindows: boolean;
  opacity: number;
  bounds: WidgetBounds;
}

export interface AppSettings {
  palette: PaletteId;
  appTheme: AppThemeId;
  widgetTheme: WidgetThemeId;
  stickerPack: StickerPackId;
  showDoodles: boolean;
  minimizeToTray: boolean;
  widget: WidgetSettings;
}

export interface PlannerState {
  version: number;
  tasks: TaskItem[];
  settings: AppSettings;
}

export interface CreateTaskInput {
  title: string;
  notes?: string;
  period: TaskPeriod;
  dateKey: string;
  status?: TaskStatus;
  sticker?: StickerId;
}

export interface UpdateTaskInput {
  id: string;
  title?: string;
  notes?: string;
  period?: TaskPeriod;
  dateKey?: string;
  completed?: boolean;
  status?: TaskStatus;
  sticker?: StickerId | null;
}

export interface StatusMeta {
  id: TaskStatus;
  label: string;
  sign: string;
  color: string;
  bg: string;
  border: string;
}
