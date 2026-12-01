import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Subtask } from '../models/task.model';
import { formatDateDisplay } from '../utils/task-formatters';

/**
 * Renders a single subtask item in either editable form mode or compact list mode.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-subtask-item',
  template: `
    @if (editable()) {
      <div class="flex flex-col gap-1.5 p-3 bg-surface-container-low rounded-xl group transition-all border border-surface-container-high/40">
        <div class="flex items-center gap-3">
          <input
            type="checkbox"
            [checked]="subtask().completed"
            (change)="toggleComplete.emit(subtask().id)"
            aria-label="Marcar subtarea como completada"
            class="w-5 h-5 rounded-md text-primary accent-primary cursor-pointer checklist-check" />
          <input
            type="text"
            [value]="subtask().text"
            (input)="onTextInput($event)"
            aria-label="Texto de la subtarea"
            class="flex-1 bg-transparent border-none text-on-surface font-body-md text-body-md focus:outline-none"
            [class.line-through]="subtask().completed"
            [class.opacity-70]="subtask().completed" />
          <button
            type="button"
            (click)="remove.emit(subtask().id)"
            class="checklist-remove text-outline hover:text-error p-1 rounded transition-colors cursor-pointer"
            title="Eliminar subtarea">
            <span class="material-symbols-outlined text-[18px]">delete</span>
          </button>
        </div>

        <div class="flex flex-wrap items-center gap-2 pl-8 text-[11px] font-mono-data text-on-surface-variant">
          <span class="inline-flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded">
            <span class="material-symbols-outlined text-[13px] text-outline">calendar_today</span>
            Creada: {{ createdFormatted() }}
          </span>

          @if (dueFormatted()) {
            <span class="inline-flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded text-primary">
              <span class="material-symbols-outlined text-[13px]">event</span>
              Vence: {{ dueFormatted() }}
            </span>
          }

          @if (subtask().completed && completedFormatted()) {
            <span class="inline-flex items-center gap-1 bg-tertiary-fixed/30 text-on-tertiary-fixed-variant px-2 py-0.5 rounded font-semibold">
              <span class="material-symbols-outlined text-[13px]">check_circle</span>
              Finalizada: {{ completedFormatted() }}
            </span>
          }
        </div>
      </div>
    } @else {
      <div class="flex flex-col gap-0.5 p-1.5 bg-surface-container-low rounded-lg text-xs">
        <div class="flex items-center gap-2">
          <input
            type="checkbox"
            [checked]="subtask().completed"
            (change)="toggleComplete.emit(subtask().id)"
            aria-label="Marcar subtarea como completada"
            class="w-4 h-4 rounded text-primary accent-primary cursor-pointer shrink-0" />
          <span
            class="text-on-surface font-body-sm text-body-sm flex-1 break-words"
            [class.line-through]="subtask().completed"
            [class.opacity-60]="subtask().completed">
            {{ subtask().text }}
          </span>
        </div>
        <div class="flex flex-wrap items-center gap-1 pl-6 text-[10px] text-outline font-mono-data">
          <span>Creada: {{ createdFormatted() }}</span>
          @if (dueFormatted()) {
            <span>• Vence: {{ dueFormatted() }}</span>
          }
          @if (subtask().completed && completedFormatted()) {
            <span class="text-primary font-semibold">• Finalizada: {{ completedFormatted() }}</span>
          }
        </div>
      </div>
    }
  `
})
export class SubtaskItem {
  readonly subtask = input.required<Subtask>();
  readonly editable = input<boolean>(false);

  readonly toggleComplete = output<string>();
  readonly textChange = output<{ id: string; text: string }>();
  readonly remove = output<string>();

  readonly createdFormatted = computed(() => formatDateDisplay(this.subtask().createdDate));
  readonly dueFormatted = computed(() => formatDateDisplay(this.subtask().dueDate));
  readonly completedFormatted = computed(() => formatDateDisplay(this.subtask().completedAt));

  onTextInput(event: Event) {
    const inputEl = event.target as HTMLInputElement;
    this.textChange.emit({ id: this.subtask().id, text: inputEl.value });
  }
}
