import { PriorityLevel } from '../models/task.model';

export interface PriorityMeta {
  level: PriorityLevel;
  subtitle: string;
  dotClass: string;
  stripeClass: string;
  badgeClass: string;
  activeCardClass: string;
  inactiveCardClass: string;
  activeTextClass: string;
  checkIconClass: string;
  isBoldBadge: boolean;
}

export const PRIORITY_OPTIONS: readonly PriorityMeta[] = [
  {
    level: 'Baja',
    subtitle: 'Flexible',
    dotClass: 'bg-secondary',
    stripeClass: 'bg-secondary',
    badgeClass: 'bg-surface-variant text-primary',
    activeCardClass: 'bg-surface-variant/50 ring-2 ring-primary',
    inactiveCardClass: 'bg-surface-container-low hover:bg-surface-container',
    activeTextClass: 'text-primary font-bold',
    checkIconClass: 'text-primary',
    isBoldBadge: false
  },
  {
    level: 'Media',
    subtitle: 'Regular',
    dotClass: 'bg-primary',
    stripeClass: 'bg-primary',
    badgeClass: 'bg-secondary-container text-on-secondary-fixed-variant',
    activeCardClass: 'bg-surface-variant/50 ring-2 ring-primary',
    inactiveCardClass: 'bg-surface-container-low hover:bg-surface-container',
    activeTextClass: 'text-primary font-bold',
    checkIconClass: 'text-primary',
    isBoldBadge: false
  },
  {
    level: 'Alta',
    subtitle: 'Importante',
    dotClass: 'bg-tertiary-container',
    stripeClass: 'bg-tertiary-container',
    badgeClass: 'bg-tertiary-fixed text-on-tertiary-fixed-variant',
    activeCardClass: 'bg-surface-variant/50 ring-2 ring-primary',
    inactiveCardClass: 'bg-surface-container-low hover:bg-surface-container',
    activeTextClass: 'text-primary font-bold',
    checkIconClass: 'text-primary',
    isBoldBadge: true
  },
  {
    level: 'Urgente',
    subtitle: 'Crítica',
    dotClass: 'bg-error',
    stripeClass: 'bg-error',
    badgeClass: 'bg-error-container text-error',
    activeCardClass: 'bg-error-container/40 ring-2 ring-error',
    inactiveCardClass: 'bg-surface-container-low hover:bg-error-container/30',
    activeTextClass: 'text-error font-bold',
    checkIconClass: 'text-error',
    isBoldBadge: true
  }
] as const;

const PRIORITY_MAP: Record<PriorityLevel, PriorityMeta> = {
  Baja: PRIORITY_OPTIONS[0],
  Media: PRIORITY_OPTIONS[1],
  Alta: PRIORITY_OPTIONS[2],
  Urgente: PRIORITY_OPTIONS[3]
};

export function getPriorityMeta(priority: PriorityLevel): PriorityMeta {
  return PRIORITY_MAP[priority] ?? PRIORITY_MAP.Media;
}

const CATEGORY_ICONS: Record<string, string> = {
  Trabajo: 'work',
  Personal: 'home',
  Estudio: 'school',
  Salud: 'fitness_center'
};

export function getCategoryIcon(category: string): string {
  return CATEGORY_ICONS[category] || 'folder';
}

export function formatDateDisplay(dateStr: string | null | undefined, emptyFallback = ''): string {
  if (!dateStr) return emptyFallback;
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

export function formatShortDate(dateStr: string | null | undefined, emptyFallback = 'Sin fecha'): string {
  if (!dateStr) return emptyFallback;
  const parts = dateStr.split('T')[0].split('-');
  if (parts.length === 3) {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const mIdx = parseInt(parts[1], 10) - 1;
    return `${parts[2]} ${months[mIdx] || parts[1]} ${parts[0]}`;
  }
  return dateStr;
}

export interface DueDateInfo {
  label: string;
  isOverdue: boolean;
  isNear: boolean;
  icon: string;
}

export function getDueInfo(dueDateStr: string, isCompleted: boolean): DueDateInfo {
  if (isCompleted) {
    return {
      label: formatDateDisplay(dueDateStr, 'Sin fecha'),
      isOverdue: false,
      isNear: false,
      icon: 'event'
    };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const parts = dueDateStr.split('-');
  const due = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const diffDays = Math.ceil((due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { label: `Venció hace ${Math.abs(diffDays)}d`, isOverdue: true, isNear: false, icon: 'warning' };
  }
  if (diffDays === 0) {
    return { label: 'Vence hoy', isOverdue: false, isNear: true, icon: 'schedule' };
  }
  if (diffDays === 1) {
    return { label: 'Vence mañana', isOverdue: false, isNear: true, icon: 'schedule' };
  }
  return {
    label: formatDateDisplay(dueDateStr, 'Sin fecha'),
    isOverdue: false,
    isNear: false,
    icon: 'event'
  };
}
