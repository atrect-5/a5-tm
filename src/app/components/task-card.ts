import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TaskItem } from '../models/task.model';
import { formatDateDisplay, formatShortDate, getDueInfo, getPriorityMeta } from '../utils/task-formatters';
import { PriorityBadge } from './priority-badge';
import { CategoryBadge } from './category-badge';
import { SubtaskItem } from './subtask-item';

/**
 * Reusable task card that supports both interactive dashboard mode
 * and read-only live preview mode in the task creation/edition form.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-task-card',
  imports: [PriorityBadge, CategoryBadge, SubtaskItem],
  template: `
    @if (preview()) {
      <div class="bg-surface-container-low rounded-xl p-5 shadow-sm relative flex flex-col gap-3 transition-all duration-200 overflow-hidden" id="preview-task-card">
        <!-- Urgency Accent Stripe -->
        <div
          class="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-xl transition-colors duration-200"
          [class]="priorityMeta().stripeClass"></div>

        <!-- Card Header Badges -->
        <div class="flex items-center justify-between gap-2 pl-1">
          <app-category-badge [category]="task().category" variant="tinted" />
          <app-priority-badge [priority]="task().priority" />
        </div>

        <!-- Dynamic Title & Description in Card -->
        <div class="flex flex-col gap-1 pl-1">
          <h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold line-clamp-2 leading-snug">
            {{ task().title || 'Sin título especificado' }}
          </h3>
          <p class="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
            {{ task().description || 'Sin descripción...' }}
          </p>
        </div>

        <!-- Card Footer Metadata -->
        <div class="flex items-center justify-between pt-3 mt-1 pl-1 border-t border-surface-container-highest/60 text-on-surface-variant">
          <div class="flex items-center gap-1 font-body-sm text-body-sm">
            <span class="material-symbols-outlined text-[16px]">schedule</span>
            <span>{{ previewDueDateLabel() }}</span>
          </div>

          <div class="flex items-center gap-1 font-mono-data text-mono-data text-on-surface-variant">
            <span class="material-symbols-outlined text-[15px]">check_box</span>
            <span>{{ completedSubtasksCount() }}/{{ totalSubtasksCount() }}</span>
          </div>
        </div>
      </div>
    } @else {
      <div
        class="group relative bg-surface-container-lowest rounded-xl p-space-md shadow-sm hover:shadow-md transition-all flex flex-col justify-between overflow-hidden border border-surface-container-high/40"
        [class.opacity-75]="task().completed"
        [class.bg-surface-container-low/40]="task().completed">

        <!-- Urgency Color Stripe -->
        <div class="absolute left-0 top-0 bottom-0 w-1.5" [class]="priorityMeta().stripeClass"></div>

        <div class="pl-2">
          <!-- Top Row: Checkbox, Title & Action Menu -->
          <div class="flex items-start justify-between gap-space-sm mb-space-xs">
            <div class="flex items-start gap-space-sm flex-1 min-w-0">
              <button
                type="button"
                (click)="toggleComplete.emit(task().id)"
                aria-label="Marcar tarea como completada"
                class="mt-0.5 flex-shrink-0 w-5 h-5 rounded flex items-center justify-center transition-colors cursor-pointer"
                [class.bg-primary]="task().completed"
                [class.text-on-primary]="task().completed"
                [class.bg-surface-container-low]="!task().completed"
                [class.hover:bg-surface-container]="!task().completed"
                [class.text-transparent]="!task().completed">
                <span class="material-symbols-outlined text-[16px]" [class.opacity-100]="task().completed" [class.opacity-0]="!task().completed">check</span>
              </button>

              <div class="min-w-0 flex-1">
                <h3
                  class="font-headline-sm text-headline-sm text-on-surface tracking-tight leading-snug break-words"
                  [class.line-through]="task().completed"
                  [class.text-outline]="task().completed">
                  {{ task().title }}
                </h3>
              </div>
            </div>

            <!-- Card Context Actions: Edit & Delete -->
            <div class="flex items-center gap-0.5 flex-shrink-0 opacity-80 group-hover:opacity-100 transition-opacity">
              <button
                type="button"
                (click)="edit.emit(task())"
                title="Editar tarea en formulario completo"
                class="w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-surface-container transition-colors cursor-pointer">
                <span class="material-symbols-outlined text-[18px]">edit</span>
              </button>
              <button
                type="button"
                (click)="delete.emit(task().id)"
                title="Eliminar tarea"
                class="w-7 h-7 rounded flex items-center justify-center text-on-surface-variant hover:text-error hover:bg-error-container transition-colors cursor-pointer">
                <span class="material-symbols-outlined text-[18px]">delete</span>
              </button>
            </div>
          </div>

          <!-- Task Body Description -->
          @if (task().description) {
            <p class="font-body-sm text-body-sm text-on-surface-variant mt-1 mb-space-sm line-clamp-3 leading-relaxed">
              {{ task().description }}
            </p>
          } @else {
            <div class="h-2"></div>
          }

          <!-- Completed Timestamp Badge if completed -->
          @if (task().completed && completedAtFormatted()) {
            <div class="inline-flex items-center gap-1 text-[11px] font-mono-data text-primary mb-space-sm bg-surface-variant/50 px-2 py-0.5 rounded font-semibold">
              <span class="material-symbols-outlined text-[14px]">done_all</span>
              <span>Completada: {{ completedAtFormatted() }}</span>
            </div>
          }

          <!-- Category, Priority & Due Date Pills -->
          <div class="flex flex-wrap items-center gap-space-xs mt-space-xs pt-space-xs">
            <app-priority-badge [priority]="task().priority" />
            <app-category-badge [category]="task().category" variant="neutral" />

            @if (dueInfo(); as due) {
              <span
                class="font-label-sm text-label-sm px-2 py-0.5 rounded-full flex items-center gap-1"
                [class.text-error]="due.isOverdue"
                [class.bg-error-container]="due.isOverdue"
                [class.font-semibold]="due.isOverdue || due.isNear"
                [class.text-on-tertiary-fixed-variant]="due.isNear && !due.isOverdue"
                [class.bg-secondary-fixed]="due.isNear && !due.isOverdue"
                [class.text-on-surface-variant]="!due.isOverdue && !due.isNear"
                [class.bg-surface-container-low]="!due.isOverdue && !due.isNear">
                <span class="material-symbols-outlined text-[14px]">{{ due.icon }}</span>
                <span>{{ due.label }}</span>
              </span>
            }
          </div>

          <!-- Subtasks Checklist inside Card -->
          @if (totalSubtasksCount() > 0) {
            <div class="mt-space-md pt-space-xs border-t border-surface-container-high/40 flex flex-col gap-1.5">
              <div class="flex items-center justify-between text-[11px] font-mono-data text-on-surface-variant">
                <span class="font-semibold flex items-center gap-1">
                  <span class="material-symbols-outlined text-[14px] text-primary">checklist</span>
                  Subtareas ({{ completedSubtasksCount() }}/{{ totalSubtasksCount() }})
                </span>
              </div>

              <div class="flex flex-col gap-1.5 max-h-48 overflow-y-auto pr-1">
                @for (sub of task().subtasks; track sub.id) {
                  <app-subtask-item
                    [subtask]="sub"
                    [editable]="false"
                    (toggleComplete)="toggleSubtask.emit({ taskId: task().id, subtaskId: $event })" />
                }
              </div>
            </div>
          }
        </div>

        <!-- Card Bottom Creation Metadata -->
        <div class="mt-space-md pt-space-xs pl-2 flex items-center justify-between text-outline font-mono-data text-[11px] border-t border-surface-container-high/30">
          <span>ID: {{ task().id.replace('t-', '-') }}</span>
          <span>Creada: {{ createdDateFormatted() }}</span>
        </div>
      </div>
    }
  `
})
export class TaskCard {
  readonly task = input.required<TaskItem>();
  readonly preview = input<boolean>(false);

  readonly toggleComplete = output<string>();
  readonly edit = output<TaskItem>();
  readonly delete = output<string>();
  readonly toggleSubtask = output<{ taskId: string; subtaskId: string }>();

  readonly priorityMeta = computed(() => getPriorityMeta(this.task().priority));
  readonly completedSubtasksCount = computed(() => (this.task().subtasks ?? []).filter(s => s.completed).length);
  readonly totalSubtasksCount = computed(() => (this.task().subtasks ?? []).length);
  readonly previewDueDateLabel = computed(() => formatShortDate(this.task().dueDate));
  readonly completedAtFormatted = computed(() => formatDateDisplay(this.task().completedAt));
  readonly createdDateFormatted = computed(() => formatDateDisplay(this.task().createdDate));

  readonly dueInfo = computed(() => {
    const dueDate = this.task().dueDate;
    return dueDate ? getDueInfo(dueDate, this.task().completed) : null;
  });
}
