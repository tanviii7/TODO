import type {
  AppSettings,
  AppThemeId,
  PaletteId,
  StatusMeta,
  StickerId,
  StickerPackId,
  TaskStatus,
  WidgetThemeId
} from './types';

export interface PaletteDefinition {
  id: PaletteId;
  name: string;
  tagline: string;
  swatches: [string, string, string, string];
  vars: {
    bgCanvas: string;
    bgSidebar: string;
    bgCard: string;
    bgCardHover: string;
    bgMuted: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    accent: string;
    accentSoft: string;
    accentText: string;
    secondary: string;
    secondarySoft: string;
    widgetPaper: string;
    widgetPaperAlt: string;
    widgetLine: string;
    tapeColor: string;
  };
}

export const PALETTES: Record<PaletteId, PaletteDefinition> = {
  lavender_mist: {
    id: 'lavender_mist',
    name: 'Lavender Mist',
    tagline: 'Soft lilac, cream paper & plum ink',
    swatches: ['#C8B6E2', '#F7F1E5', '#A7C4A0', '#7B618F'],
    vars: {
      bgCanvas: '#F6F1FA',
      bgSidebar: '#EFE6F6',
      bgCard: '#FFFDF9',
      bgCardHover: '#FAF5FF',
      bgMuted: '#EDE4F3',
      border: '#DECFE8',
      textPrimary: '#43354F',
      textSecondary: '#7B6B89',
      accent: '#9E7BB5',
      accentSoft: '#EAE0F5',
      accentText: '#FFFFFF',
      secondary: '#86A789',
      secondarySoft: '#E7F1E6',
      widgetPaper: '#FCF8FF',
      widgetPaperAlt: '#F3EBFA',
      widgetLine: '#E6D8F2',
      tapeColor: '#D6C4EA'
    }
  },
  matcha_oat: {
    id: 'matcha_oat',
    name: 'Matcha & Oat',
    tagline: 'Sage green, oat beige & warm cocoa',
    swatches: ['#A8C3A0', '#F5EFE2', '#C49A78', '#5D6B53'],
    vars: {
      bgCanvas: '#F4F2EA',
      bgSidebar: '#EAE7DB',
      bgCard: '#FFFDF8',
      bgCardHover: '#F7F6EE',
      bgMuted: '#E6E2D4',
      border: '#D6D1BF',
      textPrimary: '#3E4637',
      textSecondary: '#737A68',
      accent: '#7E9F77',
      accentSoft: '#E3EFE0',
      accentText: '#FFFFFF',
      secondary: '#B48B6B',
      secondarySoft: '#F3E8DE',
      widgetPaper: '#FAFDF7',
      widgetPaperAlt: '#EEF4EA',
      widgetLine: '#DCE5D5',
      tapeColor: '#C5D8BE'
    }
  },
  cozy_mocha: {
    id: 'cozy_mocha',
    name: 'Cozy Mocha',
    tagline: 'Warm latte, parchment beige & espresso',
    swatches: ['#C8A586', '#F8F1E4', '#9E785F', '#5C4435'],
    vars: {
      bgCanvas: '#F7EFE4',
      bgSidebar: '#EFE3D3',
      bgCard: '#FFFBF4',
      bgCardHover: '#FBF3E8',
      bgMuted: '#EADCC9',
      border: '#DECBB5',
      textPrimary: '#4A3629',
      textSecondary: '#856B59',
      accent: '#A97E61',
      accentSoft: '#F1E2D5',
      accentText: '#FFFFFF',
      secondary: '#8DA388',
      secondarySoft: '#E8EFE5',
      widgetPaper: '#FFF9EF',
      widgetPaperAlt: '#F6EBD9',
      widgetLine: '#E8D9C3',
      tapeColor: '#DFC3AA'
    }
  },
  pastel_garden: {
    id: 'pastel_garden',
    name: 'Pastel Garden',
    tagline: 'Meadow sage, lilac bloom & warm cream',
    swatches: ['#B8A4DC', '#A6C7A8', '#F6EBD8', '#D9A7B0'],
    vars: {
      bgCanvas: '#FBF6EE',
      bgSidebar: '#F2EAE0',
      bgCard: '#FFFEFA',
      bgCardHover: '#F9F3FA',
      bgMuted: '#ECE4D8',
      border: '#E1D4C6',
      textPrimary: '#493D45',
      textSecondary: '#7E7078',
      accent: '#A88BC9',
      accentSoft: '#EFE6F8',
      accentText: '#FFFFFF',
      secondary: '#87B08C',
      secondarySoft: '#E4F1E5',
      widgetPaper: '#FFFDF7',
      widgetPaperAlt: '#F4EDE2',
      widgetLine: '#E7DDD0',
      tapeColor: '#D6CBEB'
    }
  }
};

export const APP_THEMES: Array<{ id: AppThemeId; name: string; description: string }> = [
  { id: 'paper_journal', name: 'Paper Journal', description: 'Warm scrapbook paper with gentle dot texture' },
  { id: 'soft_cream', name: 'Soft Cream', description: 'Clean cozy stationery cards with airy spacing' },
  { id: 'botanical_desk', name: 'Botanical Desk', description: 'Soft sage & wood-toned borders like a desk mat' },
  { id: 'lavender_cloud', name: 'Lavender Cloud', description: 'Dreamy pastel wash with frosted card edges' }
];

export const WIDGET_THEMES: Array<{ id: WidgetThemeId; name: string; description: string }> = [
  { id: 'sticky_note', name: 'Sticky Note', description: 'Washi tape strip & folded paper corner' },
  { id: 'diary_page', name: 'Diary Page', description: 'Ruled notebook lines, margin & spiral loops' },
  { id: 'dot_grid', name: 'Dot Grid Card', description: 'Bullet journal dot pattern with pastel frame' },
  { id: 'kraft_card', name: 'Kraft Memo', description: 'Warm textured parchment with stitched border' }
];

export const STICKER_PACKS: Array<{
  id: StickerPackId;
  name: string;
  description: string;
  stickers: StickerId[];
}> = [
  {
    id: 'mixed',
    name: 'Pinterest Mix',
    description: 'Flowers, cute critters & cozy desk stickers',
    stickers: ['daisy', 'bunny', 'coffee', 'cat', 'tulip', 'notebook', 'sparkle', 'bear']
  },
  {
    id: 'flowers',
    name: 'Doodle Flowers',
    description: 'Daisies, tulips & lucky clovers',
    stickers: ['daisy', 'tulip', 'clover', 'sparkle']
  },
  {
    id: 'animals',
    name: 'Cozy Critters',
    description: 'Bunny, sleepy cat, bear & tiny frog',
    stickers: ['bunny', 'cat', 'bear', 'frog']
  },
  {
    id: 'work',
    name: 'Study & Desk',
    description: 'Coffee cup, notebook, pencil & stars',
    stickers: ['coffee', 'notebook', 'pencil', 'star', 'sparkle']
  },
  {
    id: 'minimal',
    name: 'Minimal Sparkle',
    description: 'Subtle stars and tiny sparkles only',
    stickers: ['sparkle', 'star']
  }
];

export const STATUS_META: Record<TaskStatus, StatusMeta> = {
  pending: {
    id: 'pending',
    label: 'Pending',
    sign: '○',
    color: '#8D7B68',
    bg: '#F2EAE0',
    border: '#D9CBB9'
  },
  started: {
    id: 'started',
    label: 'Started',
    sign: '◔',
    color: '#7E5FA8',
    bg: '#ECE2F8',
    border: '#CDBAE8'
  },
  in_progress: {
    id: 'in_progress',
    label: 'In Progress',
    sign: '◐',
    color: '#B57B45',
    bg: '#FAECDC',
    border: '#E8CAA8'
  },
  done: {
    id: 'done',
    label: 'Done',
    sign: '✓',
    color: '#4F7E58',
    bg: '#E2F0E4',
    border: '#B8D8BD'
  }
};

export const STATUS_ORDER: TaskStatus[] = ['pending', 'started', 'in_progress', 'done'];

export function getNextStatus(current: TaskStatus): TaskStatus {
  const idx = STATUS_ORDER.indexOf(current);
  return STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
}

export const DEFAULT_SETTINGS: AppSettings = {
  palette: 'lavender_mist',
  appTheme: 'paper_journal',
  widgetTheme: 'sticky_note',
  stickerPack: 'mixed',
  showDoodles: true,
  minimizeToTray: true,
  widget: {
    enabled: true,
    selectedPeriod: 'daily',
    lockedPosition: false,
    pinBehindWindows: true,
    opacity: 0.97,
    bounds: {
      width: 320,
      height: 430
    }
  }
};
