import { ChangeDetectionStrategy, Component, inject, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TaskStore } from '../services/task-store';

/**
 * Shared top navigation header with task statistics, theme toggle,
 * and user profile name editor modal.
 */
@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-header',
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <header class="fixed top-0 left-0 right-0 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-surface-container-high/40">
      <div class="h-20 max-w-7xl mx-auto px-margin-desktop flex items-center justify-between gap-space-lg">
        <!-- Logo -->
        <a routerLink="/" class="flex items-center gap-space-sm cursor-pointer">
          <div class="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold shadow-sm">
            <span class="material-symbols-outlined text-[20px]">task_alt</span>
          </div>
          <span class="font-headline-md text-headline-md text-primary tracking-tight font-semibold">a5-tm</span>
        </a>

        <!-- Header Right Stats & Controls -->
        <div class="flex items-center gap-space-md">
          <div class="hidden xl:flex items-center gap-space-xs px-space-sm py-space-xs bg-surface-container-low rounded-xl">
            <div class="flex items-center gap-space-xs px-space-xs">
              <span class="font-label-sm text-label-sm text-on-surface-variant">Total</span>
              <span class="font-mono-data text-mono-data px-space-xs bg-surface-container-highest rounded text-on-surface font-semibold">{{ store.totalCount() }}</span>
            </div>
            <span class="w-px h-4 bg-outline-variant"></span>
            <div class="flex items-center gap-space-xs px-space-xs">
              <span class="w-2 h-2 rounded-full bg-primary"></span>
              <span class="font-label-sm text-label-sm text-on-surface-variant">Pendientes</span>
              <span class="font-mono-data text-mono-data px-space-xs bg-secondary-container text-on-secondary-fixed-variant rounded font-semibold">{{ store.pendingCount() }}</span>
            </div>
            <span class="w-px h-4 bg-outline-variant"></span>
            <div class="flex items-center gap-space-xs px-space-xs">
              <span class="w-2 h-2 rounded-full bg-tertiary-container"></span>
              <span class="font-label-sm text-label-sm text-on-surface-variant">Completadas</span>
              <span class="font-mono-data text-mono-data px-space-xs bg-surface-variant text-primary font-semibold rounded">{{ store.completedCount() }}</span>
            </div>
          </div>

          <!-- Theme Toggle -->
          <button
            (click)="store.toggleTheme()"
            aria-label="Cambiar tema"
            class="w-9 h-9 rounded-xl flex items-center justify-center bg-surface-container-low text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
            type="button">
            <span class="material-symbols-outlined text-[20px]">{{ store.isDarkMode() ? 'dark_mode' : 'light_mode' }}</span>
          </button>

          <!-- User Profile & Edit Name Trigger -->
          <button
            type="button"
            (click)="openEditUserModal()"
            class="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer"
            title="Editar nombre de usuario">
            <div class="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary font-semibold text-xs shadow-xs">
              <span>{{ store.userInitials() }}</span>
            </div>
            <span class="hidden sm:inline text-xs font-semibold text-on-surface max-w-[120px] truncate">{{ store.userName() }}</span>
            <span class="material-symbols-outlined text-[16px] text-outline">edit</span>
          </button>
        </div>
      </div>
    </header>

    <!-- Modal for Editing User Name -->
    @if (isEditingUserModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-space-md bg-inverse-surface/40 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-surface-container-lowest w-full max-w-sm rounded-xl shadow-xl overflow-hidden flex flex-col p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-headline-md text-headline-md text-on-surface">Nombre de Usuario</h3>
            <button
              type="button"
              (click)="closeEditUserModal()"
              aria-label="Cerrar modal"
              class="w-8 h-8 rounded-lg flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors cursor-pointer">
              <span class="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          <div class="flex flex-col gap-3">
            <label for="edit-user-input" class="text-xs font-semibold text-on-surface-variant">Escribe tu nombre o apodo</label>
            <input
              id="edit-user-input"
              [formControl]="userNameControl"
              (keydown.enter)="saveUserName()"
              class="px-3.5 py-2.5 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:bg-surface-container-lowest focus:ring-2 focus:ring-primary outline-none"
              placeholder="Ej. Alejandro Gonzalez" />

            <div class="flex items-center justify-end gap-2 mt-2">
              <button
                type="button"
                (click)="closeEditUserModal()"
                class="px-4 py-2 rounded-lg text-on-surface-variant hover:bg-surface-container text-xs font-semibold cursor-pointer">
                Cancelar
              </button>
              <button
                type="button"
                (click)="saveUserName()"
                class="px-4 py-2 bg-primary text-on-primary rounded-lg text-xs font-semibold hover:bg-primary-container transition-all cursor-pointer">
                Guardar
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class AppHeader {
  readonly store = inject(TaskStore);
  readonly userNameUpdated = output<string>();

  readonly isEditingUserModal = signal<boolean>(false);
  readonly userNameControl = new FormControl('');

  openEditUserModal() {
    this.userNameControl.setValue(this.store.userName());
    this.isEditingUserModal.set(true);
  }

  closeEditUserModal() {
    this.isEditingUserModal.set(false);
  }

  saveUserName() {
    const val = this.userNameControl.value?.trim();
    if (val) {
      this.store.setUserName(val);
      this.userNameUpdated.emit(val);
    }
    this.closeEditUserModal();
  }
}
