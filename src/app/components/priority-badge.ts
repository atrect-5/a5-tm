import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { PriorityLevel } from '../models/task.model';
import { getPriorityMeta } from '../utils/task-formatters';

/**
 * Displays a task priority pill with consistent semantic colors.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-priority-badge',
  template: `
    <span
      class="font-label-sm text-label-sm px-2 py-0.5 rounded-full inline-flex items-center gap-1"
      [class]="meta().badgeClass"
      [class.font-semibold]="meta().isBoldBadge">
      <span class="w-1.5 h-1.5 rounded-full" [class]="meta().dotClass"></span>
      <span>{{ priority() }}</span>
    </span>
  `
})
export class PriorityBadge {
  readonly priority = input.required<PriorityLevel>();
  readonly meta = computed(() => getPriorityMeta(this.priority()));
}
