import { ChangeDetectionStrategy, Component, inject, input, output } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TaskStore } from '../services/task-store';

/**
 * Inline input control to create a new functional category in TaskStore.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-category-creator',
  imports: [ReactiveFormsModule],
  template: `
    @if (compact()) {
      <div class="inline-flex items-center gap-1 bg-surface-container-low p-1 rounded-lg shrink-0">
        <input
          [formControl]="categoryControl"
          (keydown.enter)="confirm($event)"
          placeholder="Nueva categoría..."
          class="px-2 py-0.5 text-xs bg-surface-container-lowest rounded text-on-surface outline-none focus:ring-1 focus:ring-primary w-28" />
        <button
          type="button"
          (click)="confirm()"
          class="px-2 py-0.5 bg-primary text-on-primary text-xs font-semibold rounded hover:bg-primary-container cursor-pointer">
          OK
        </button>
        <button
          type="button"
          (click)="cancel()"
          aria-label="Cancelar"
          class="p-0.5 text-outline hover:text-error cursor-pointer">
          <span class="material-symbols-outlined text-[14px]">close</span>
        </button>
      </div>
    } @else {
      <div class="p-3 bg-surface-container-low rounded-xl flex items-center gap-2 border border-primary/20 animate-in fade-in duration-150">
        <span class="material-symbols-outlined text-primary text-[20px] shrink-0">create_new_folder</span>
        <input
          [formControl]="categoryControl"
          (keydown.enter)="confirm($event)"
          placeholder="Escribe el nombre de la categoría..."
          class="flex-1 px-3 py-2 bg-surface-container-lowest rounded-lg text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary shadow-xs" />
        <button
          type="button"
          (click)="confirm()"
          class="px-4 py-2 bg-primary text-on-primary font-semibold text-xs rounded-lg hover:bg-primary-container transition-all cursor-pointer shrink-0 shadow-xs">
          Añadir
        </button>
        <button
          type="button"
          (click)="cancel()"
          class="p-2 text-on-surface-variant hover:text-error hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
          title="Cancelar">
          <span class="material-symbols-outlined text-[18px]">close</span>
        </button>
      </div>
    }
  `
})
export class CategoryCreator {
  private readonly store = inject(TaskStore);

  readonly compact = input<boolean>(false);
  readonly categoryAdded = output<string>();
  readonly cancelled = output<void>();

  readonly categoryControl = new FormControl('');

  confirm(event?: Event) {
    if (event) event.preventDefault();
    const name = this.categoryControl.value?.trim();
    if (!name) return;

    const added = this.store.addCategory(name);
    if (added) {
      this.categoryControl.reset();
      this.categoryAdded.emit(name);
    }
  }

  cancel() {
    this.categoryControl.reset();
    this.cancelled.emit();
  }
}
