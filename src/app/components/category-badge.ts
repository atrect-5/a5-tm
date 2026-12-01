import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { getCategoryIcon } from '../utils/task-formatters';

/**
 * Displays a task category pill with its corresponding icon.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-category-badge',
  template: `
    <span
      class="font-label-sm text-label-sm px-2 py-0.5 rounded-full inline-flex items-center gap-1"
      [class.bg-secondary-container]="variant() === 'tinted'"
      [class.text-on-secondary-fixed-variant]="variant() === 'tinted'"
      [class.font-semibold]="variant() === 'tinted'"
      [class.bg-surface-container]="variant() === 'neutral'"
      [class.text-on-surface-variant]="variant() === 'neutral'"
      [class.font-medium]="variant() === 'neutral'">
      <span class="material-symbols-outlined text-[14px]">{{ icon() }}</span>
      <span>{{ category() }}</span>
    </span>
  `
})
export class CategoryBadge {
  readonly category = input.required<string>();
  readonly variant = input<'neutral' | 'tinted'>('neutral');

  readonly icon = computed(() => getCategoryIcon(this.category()));
}
