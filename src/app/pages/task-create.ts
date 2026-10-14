import {ChangeDetectionStrategy, Component, computed, inject, signal, OnInit} from '@angular/core';
import {Router, RouterLink, ActivatedRoute} from '@angular/router';
import {ReactiveFormsModule, FormControl, FormGroup, Validators} from '@angular/forms';
import {toSignal} from '@angular/core/rxjs-interop';
import {TaskStore} from '../services/task-store';
import {PriorityLevel, Subtask, TaskItem} from '../models/task.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-task-create',
  imports: [RouterLink, ReactiveFormsModule],
  template: `
    <!-- App Navigation Header -->
    <header class="fixed top-0 left-0 right-0 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] border-b border-surface-container-high/40">
      <div class="h-20 max-w-7xl mx-auto px-margin-desktop flex items-center justify-between gap-space-lg">
        
        <!-- Logo -->
        <div class="flex items-center gap-space-sm cursor-pointer" routerLink="/">
          <div class="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-on-primary font-bold shadow-sm">
            <span class="material-symbols-outlined text-[20px]">task_alt</span>
          </div>
          <span class="font-headline-md text-headline-md text-primary tracking-tight font-semibold">TaskFlow</span>
        </div>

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

    <!-- Main Content Area -->
    <main class="w-full pt-20 bg-background max-w-7xl mx-auto px-margin-desktop min-h-screen">
      <div class="flex flex-col w-full pb-16">
        
        <!-- Sub-header & Navigation breadcrumbs -->
        <div class="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex flex-col gap-1.5">
            <nav class="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm tracking-wide">
              <a routerLink="/" class="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer">
                <span class="material-symbols-outlined text-[16px]">home</span>
                TaskFlow
              </a>
              <span class="text-outline-variant">/</span>
              <a routerLink="/" class="hover:text-primary transition-colors cursor-pointer">Todas las tareas</a>
              <span class="text-outline-variant">/</span>
              <span class="text-primary font-semibold">{{ isEditMode() ? 'Editar Tarea' : 'Nueva Tarea' }}</span>
            </nav>

            <div class="flex items-center gap-3 mt-1">
              <div class="w-2.5 h-7 bg-primary rounded-full hidden sm:block"></div>
              <div>
                <h1 class="font-display text-display text-on-surface tracking-tight">
                  {{ isEditMode() ? 'Editar Tarea' : 'Crear Nueva Tarea' }}
                </h1>
                <p class="font-body-md text-body-md text-on-surface-variant mt-0.5">
                  {{ isEditMode() ? 'Modifica los detalles, prioridades y subtareas para mantener tus metas actualizadas.' : 'Define los objetivos, asigna prioridades y planifica tus subtareas con precisión.' }}
                </p>
              </div>
            </div>
          </div>

          <!-- Quick action back button -->
          <a
            routerLink="/"
            class="inline-flex items-center gap-2 px-space-md py-space-sm bg-surface-container hover:bg-surface-container-high text-on-surface font-label-md text-label-md rounded-xl transition-all duration-150 self-start md:self-auto shadow-sm cursor-pointer">
            <span class="material-symbols-outlined text-[18px]">arrow_back</span>
            <span>Volver al listado</span>
          </a>
        </div>

        <!-- Main Asymmetric Workspace Layout -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <!-- Form Stream Column (8 Cols) -->
          <form [formGroup]="taskForm" (ngSubmit)="submitTask()" class="lg:col-span-8 flex flex-col gap-6" id="task-creation-form">
            
            <!-- Card: 1. Información Básica -->
            <section class="bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6 relative overflow-hidden">
              <div class="absolute top-0 left-0 w-1.5 h-full bg-primary"></div>
              
              <div class="flex items-center justify-between border-b border-surface-container-low pb-4">
                <div class="flex items-center gap-2.5">
                  <span class="w-7 h-7 rounded-lg bg-surface-container-low text-primary flex items-center justify-center font-mono-data text-mono-data font-bold">01</span>
                  <h2 class="font-headline-md text-headline-md text-on-surface">Información Básica</h2>
                </div>
                <span class="font-mono-data text-mono-data text-on-surface-variant bg-surface-container-low px-2 py-0.5 rounded text-xs">REQUERIDO</span>
              </div>

              <!-- Task Title -->
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between">
                  <label class="font-label-md text-label-md text-on-surface flex items-center gap-1 font-semibold" for="task-title-input">
                    Título de la tarea <span class="text-error">*</span>
                  </label>
                  <span class="font-mono-data text-mono-data text-on-surface-variant font-medium" id="title-counter">
                    {{ titleLength() }} / 120
                  </span>
                </div>
                <div class="relative">
                  <input
                    id="task-title-input"
                    formControlName="title"
                    maxlength="120"
                    placeholder="Ej. Diseñar arquitectura del microservicio de autenticación"
                    class="w-full px-4 py-3 bg-surface-container-low rounded-xl text-on-surface font-body-lg text-body-lg placeholder:text-outline shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.18)] focus:bg-surface-container-lowest outline-none transition-all"
                    type="text" />
                </div>
              </div>

              <!-- Task Description with formatting tools -->
              <div class="flex flex-col gap-2">
                <div class="flex items-center justify-between">
                  <label class="font-label-md text-label-md text-on-surface font-semibold" for="task-desc-input">
                    Descripción detallada
                  </label>
                  <span class="font-label-sm text-label-sm text-tertiary flex items-center gap-1">
                    <span class="material-symbols-outlined text-[14px]">notes</span>
                    Opcional
                  </span>
                </div>

                <!-- Text formatting ribbon -->
                <div class="bg-surface-container-low rounded-t-xl px-3 py-2 flex items-center flex-wrap gap-1 shadow-[inset_0_-1px_0_rgba(0,0,0,0.03)]">
                  <button type="button" (click)="applyFormat('bold')" class="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-colors cursor-pointer" title="Negrita">
                    <span class="material-symbols-outlined text-[18px]">format_bold</span>
                  </button>
                  <button type="button" (click)="applyFormat('italic')" class="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-colors cursor-pointer" title="Cursiva">
                    <span class="material-symbols-outlined text-[18px]">format_italic</span>
                  </button>
                  <button type="button" (click)="applyFormat('list')" class="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-colors cursor-pointer" title="Lista ordenada">
                    <span class="material-symbols-outlined text-[18px]">format_list_bulleted</span>
                  </button>
                  <button type="button" (click)="applyFormat('code')" class="p-1.5 rounded-lg text-on-surface-variant hover:text-primary hover:bg-surface-container-lowest transition-colors cursor-pointer" title="Código">
                    <span class="material-symbols-outlined text-[18px]">code</span>
                  </button>
                </div>

                <textarea
                  id="task-desc-input"
                  formControlName="description"
                  rows="4"
                  placeholder="Añade notas, especificaciones o detalles relevantes para este objetivo..."
                  class="w-full px-4 py-3 bg-surface-container-low rounded-b-xl text-on-surface font-body-md text-body-md placeholder:text-outline shadow-[0_1px_2px_rgba(0,0,0,0.04)] focus:shadow-[0_0_0_3px_rgba(37,99,235,0.18)] focus:bg-surface-container-lowest outline-none transition-all resize-y min-h-[110px]"></textarea>
              </div>
            </section>

            <!-- Card: 2. Clasificación & Prioridad -->
            <section class="bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
              <div class="flex items-center gap-2.5 pb-2">
                <span class="w-7 h-7 rounded-lg bg-surface-container-low text-primary flex items-center justify-center font-mono-data text-mono-data font-bold">02</span>
                <h2 class="font-headline-md text-headline-md text-on-surface">Clasificación & Prioridad</h2>
              </div>

              <!-- Priority Selector Cards -->
              <div class="flex flex-col gap-2.5">
                <span class="font-label-md text-label-md text-on-surface font-semibold">Nivel de Prioridad</span>
                <div class="grid grid-cols-2 sm:grid-cols-4 gap-3" id="priority-selector-group">
                  
                  <!-- Baja -->
                  <button
                    type="button"
                    (click)="setPriority('Baja')"
                    class="cursor-pointer relative flex flex-col p-3 rounded-xl transition-all group text-left"
                    [class.bg-surface-variant/50]="selectedPriority() === 'Baja'"
                    [class.ring-2]="selectedPriority() === 'Baja'"
                    [class.ring-primary]="selectedPriority() === 'Baja'"
                    [class.bg-surface-container-low]="selectedPriority() !== 'Baja'"
                    [class.hover:bg-surface-container]="selectedPriority() !== 'Baja'">
                    <div class="flex items-center justify-between mb-1">
                      <span class="w-2.5 h-2.5 rounded-full bg-secondary"></span>
                      <span
                        class="material-symbols-outlined text-[16px] text-primary transition-opacity"
                        [class.opacity-100]="selectedPriority() === 'Baja'"
                        [class.opacity-0]="selectedPriority() !== 'Baja'">
                        check_circle
                      </span>
                    </div>
                    <span class="font-headline-sm text-headline-sm" [class.text-primary]="selectedPriority() === 'Baja'" [class.font-bold]="selectedPriority() === 'Baja'" [class.text-on-surface]="selectedPriority() !== 'Baja'">Baja</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Flexible</span>
                  </button>

                  <!-- Media -->
                  <button
                    type="button"
                    (click)="setPriority('Media')"
                    class="cursor-pointer relative flex flex-col p-3 rounded-xl transition-all group text-left"
                    [class.bg-surface-variant/50]="selectedPriority() === 'Media'"
                    [class.ring-2]="selectedPriority() === 'Media'"
                    [class.ring-primary]="selectedPriority() === 'Media'"
                    [class.bg-surface-container-low]="selectedPriority() !== 'Media'"
                    [class.hover:bg-surface-container]="selectedPriority() !== 'Media'">
                    <div class="flex items-center justify-between mb-1">
                      <span class="w-2.5 h-2.5 rounded-full bg-primary"></span>
                      <span
                        class="material-symbols-outlined text-[16px] text-primary transition-opacity"
                        [class.opacity-100]="selectedPriority() === 'Media'"
                        [class.opacity-0]="selectedPriority() !== 'Media'">
                        check_circle
                      </span>
                    </div>
                    <span class="font-headline-sm text-headline-sm" [class.text-primary]="selectedPriority() === 'Media'" [class.font-bold]="selectedPriority() === 'Media'" [class.text-on-surface]="selectedPriority() !== 'Media'">Media</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Regular</span>
                  </button>

                  <!-- Alta -->
                  <button
                    type="button"
                    (click)="setPriority('Alta')"
                    class="cursor-pointer relative flex flex-col p-3 rounded-xl transition-all group text-left"
                    [class.bg-surface-variant/50]="selectedPriority() === 'Alta'"
                    [class.ring-2]="selectedPriority() === 'Alta'"
                    [class.ring-primary]="selectedPriority() === 'Alta'"
                    [class.bg-surface-container-low]="selectedPriority() !== 'Alta'"
                    [class.hover:bg-surface-container]="selectedPriority() !== 'Alta'">
                    <div class="flex items-center justify-between mb-1">
                      <span class="w-2.5 h-2.5 rounded-full bg-tertiary-container"></span>
                      <span
                        class="material-symbols-outlined text-[16px] text-primary transition-opacity"
                        [class.opacity-100]="selectedPriority() === 'Alta'"
                        [class.opacity-0]="selectedPriority() !== 'Alta'">
                        check_circle
                      </span>
                    </div>
                    <span class="font-headline-sm text-headline-sm" [class.text-primary]="selectedPriority() === 'Alta'" [class.font-bold]="selectedPriority() === 'Alta'" [class.text-on-surface]="selectedPriority() !== 'Alta'">Alta</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Importante</span>
                  </button>

                  <!-- Urgente -->
                  <button
                    type="button"
                    (click)="setPriority('Urgente')"
                    class="cursor-pointer relative flex flex-col p-3 rounded-xl transition-all group text-left"
                    [class.bg-error-container/40]="selectedPriority() === 'Urgente'"
                    [class.ring-2]="selectedPriority() === 'Urgente'"
                    [class.ring-error]="selectedPriority() === 'Urgente'"
                    [class.bg-surface-container-low]="selectedPriority() !== 'Urgente'"
                    [class.hover:bg-error-container/30]="selectedPriority() !== 'Urgente'">
                    <div class="flex items-center justify-between mb-1">
                      <span class="w-2.5 h-2.5 rounded-full bg-error"></span>
                      <span
                        class="material-symbols-outlined text-[16px] text-error transition-opacity"
                        [class.opacity-100]="selectedPriority() === 'Urgente'"
                        [class.opacity-0]="selectedPriority() !== 'Urgente'">
                        check_circle
                      </span>
                    </div>
                    <span class="font-headline-sm text-headline-sm" [class.text-error]="selectedPriority() === 'Urgente'" [class.font-bold]="selectedPriority() === 'Urgente'" [class.text-on-surface]="selectedPriority() !== 'Urgente'">Urgente</span>
                    <span class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">Crítica</span>
                  </button>

                </div>
              </div>

              <!-- Category Selection (with polished, clean new category button) -->
              <div class="flex flex-col gap-2 pt-2">
                <div class="flex items-center justify-between">
                  <label class="font-label-md text-label-md text-on-surface font-semibold" for="category-select">
                    Categoría
                  </label>
                  <button
                    type="button"
                    (click)="toggleAddingCategory()"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary/10 hover:bg-primary/20 text-primary rounded-lg text-xs font-semibold transition-all cursor-pointer shadow-xs active:scale-95">
                    <span class="material-symbols-outlined text-[16px]">{{ isAddingCategory() ? 'close' : 'add' }}</span>
                    <span>{{ isAddingCategory() ? 'Cancelar' : 'Nueva categoría' }}</span>
                  </button>
                </div>

                @if (isAddingCategory()) {
                  <div class="p-3 bg-surface-container-low rounded-xl flex items-center gap-2 border border-primary/20 animate-in fade-in duration-150">
                    <span class="material-symbols-outlined text-primary text-[20px] shrink-0">create_new_folder</span>
                    <input
                      [formControl]="newCategoryControl"
                      (keydown.enter)="confirmAddCategory($event)"
                      placeholder="Escribe el nombre de la categoría..."
                      class="flex-1 px-3 py-2 bg-surface-container-lowest rounded-lg text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary shadow-xs" />
                    <button
                      type="button"
                      (click)="confirmAddCategory()"
                      class="px-4 py-2 bg-primary text-on-primary font-semibold text-xs rounded-lg hover:bg-primary-container transition-all cursor-pointer shrink-0 shadow-xs">
                      Añadir
                    </button>
                    <button
                      type="button"
                      (click)="isAddingCategory.set(false)"
                      class="p-2 text-on-surface-variant hover:text-error hover:bg-surface-container rounded-lg transition-colors cursor-pointer"
                      title="Cancelar">
                      <span class="material-symbols-outlined text-[18px]">close</span>
                    </button>
                  </div>
                }

                <div class="relative">
                  <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-primary text-[20px] pointer-events-none">folder</span>
                  <select
                    id="category-select"
                    formControlName="category"
                    class="w-full pl-10 pr-10 py-3 bg-surface-container-low rounded-xl text-on-surface font-body-md text-body-md appearance-none focus:bg-surface-container-lowest focus:shadow-[0_0_0_3px_rgba(37,99,235,0.18)] outline-none transition-all cursor-pointer">
                    @for (cat of store.categories(); track cat) {
                      <option [value]="cat">{{ cat }}</option>
                    }
                  </select>
                  <span class="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-outline pointer-events-none text-[20px]">expand_more</span>
                </div>
              </div>
            </section>

            <!-- Card: 3. Fechas y Recordatorios -->
            <section class="bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
              <div class="flex items-center gap-2.5 pb-2">
                <span class="w-7 h-7 rounded-lg bg-surface-container-low text-primary flex items-center justify-center font-mono-data text-mono-data font-bold">03</span>
                <h2 class="font-headline-md text-headline-md text-on-surface">Fechas y Recordatorios</h2>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Creation Date -->
                <div class="flex flex-col gap-2">
                  <span class="font-label-md text-label-md text-on-surface-variant font-medium">Fecha de Creación</span>
                  <div class="flex items-center gap-2.5 px-3.5 py-2.5 bg-surface-container-low/70 rounded-xl text-on-surface font-mono-data text-mono-data">
                    <span class="material-symbols-outlined text-primary text-[20px]">calendar_today</span>
                    <span>{{ systemOpenDateFormatted }}</span>
                    <span class="ml-auto font-label-sm text-label-sm text-on-surface-variant bg-surface-container px-2 py-0.5 rounded">Sistema</span>
                  </div>
                </div>

                <!-- Due Date & Time Picker -->
                <div class="flex flex-col gap-2">
                  <div class="flex items-center justify-between">
                    <label class="font-label-md text-label-md text-on-surface font-semibold" for="due-date-input">
                      Fecha de Vencimiento
                    </label>
                    <span class="text-on-surface-variant font-body-sm text-body-sm font-normal">Opcional</span>
                  </div>

                  <div class="relative">
                    <span class="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-[20px] pointer-events-none">event</span>
                    <input
                      id="due-date-input"
                      formControlName="dueDate"
                      class="w-full pl-10 pr-3 py-2.5 bg-surface-container-low rounded-xl text-on-surface font-body-md text-body-md outline-none focus:bg-surface-container-lowest focus:shadow-[0_0_0_3px_rgba(37,99,235,0.18)] transition-all cursor-pointer"
                      type="date" />
                  </div>

                  <!-- Quick Chips for fast date picking -->
                  <div class="flex items-center flex-wrap gap-1.5 mt-1">
                    <button type="button" (click)="setDueDateOffset(0)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      Hoy
                    </button>
                    <button type="button" (click)="setDueDateOffset(1)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      Mañana
                    </button>
                    <button type="button" (click)="setDueDateOffset(3)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      Fin de semana
                    </button>
                    <button type="button" (click)="setDueDateOffset(7)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      En 1 semana
                    </button>
                  </div>
                </div>
              </div>

              <!-- Notification Toggle & Select -->
              <div class="p-4 bg-surface-container-low rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input id="notification-toggle" formControlName="notify" class="sr-only peer" type="checkbox" />
                    <div class="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                  <div>
                    <p class="font-label-md text-label-md text-on-surface font-semibold">Notificarme con anticipación</p>
                    <p class="font-body-sm text-body-sm text-on-surface-variant">Alertas de escritorio y recordatorio oportuno</p>
                  </div>
                </div>

                <div class="flex items-center gap-2 w-full sm:w-auto" id="reminder-options">
                  <span class="material-symbols-outlined text-outline text-[18px]">alarm</span>
                  <select formControlName="reminder" class="px-3 py-1.5 bg-surface-container-lowest text-on-surface rounded-lg font-label-md text-label-md outline-none focus:ring-2 focus:ring-primary shadow-sm cursor-pointer w-full sm:w-auto">
                    <option value="15 minutos antes">15 minutos antes</option>
                    <option value="1 hora antes">1 hora antes</option>
                    <option value="1 día antes">1 día antes</option>
                    <option value="El mismo día a las 09:00 AM">El mismo día a las 09:00 AM</option>
                  </select>
                </div>
              </div>
            </section>

            <!-- Card: 4. Checklist de Subtareas (con ícono externo a la izquierda sin estorbar texto) -->
            <section class="bg-surface-container-lowest rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2.5">
                  <span class="w-7 h-7 rounded-lg bg-surface-container-low text-primary flex items-center justify-center font-mono-data text-mono-data font-bold">04</span>
                  <h2 class="font-headline-md text-headline-md text-on-surface">Subtareas</h2>
                </div>
                <span class="font-mono-data text-mono-data text-primary font-semibold bg-surface-variant/40 px-2.5 py-1 rounded-lg" id="checklist-progress-text">
                  {{ subtasksCompletedCount() }} de {{ subtasks().length }} completadas
                </span>
              </div>

              <!-- Checklist Items List -->
              <div class="flex flex-col gap-3" id="checklist-container">
                @if (subtasks().length === 0) {
                  <p class="text-xs text-on-surface-variant italic py-2">No hay subtareas agregadas aún. Puedes agregar subtareas opcionales abajo.</p>
                }
                @for (item of subtasks(); track item.id; let idx = $index) {
                  <div class="flex flex-col gap-1.5 p-3 bg-surface-container-low rounded-xl group transition-all border border-surface-container-high/40">
                    <div class="flex items-center gap-3">
                      <input
                        type="checkbox"
                        [checked]="item.completed"
                        (change)="toggleSubtask(item.id)"
                        class="w-5 h-5 rounded-md text-primary accent-primary cursor-pointer checklist-check" />
                      <input
                        type="text"
                        [value]="item.text"
                        (input)="updateSubtaskText(item.id, $event)"
                        class="flex-1 bg-transparent border-none text-on-surface font-body-md text-body-md focus:outline-none"
                        [class.line-through]="item.completed"
                        [class.opacity-70]="item.completed" />
                      <button
                        type="button"
                        (click)="removeSubtask(item.id)"
                        class="checklist-remove text-outline hover:text-error p-1 rounded transition-colors cursor-pointer"
                        title="Eliminar subtarea">
                        <span class="material-symbols-outlined text-[18px]">delete</span>
                      </button>
                    </div>

                    <!-- Subtask Metadata Badges (Creación, Vencimiento, Finalización) -->
                    <div class="flex flex-wrap items-center gap-2 pl-8 text-[11px] font-mono-data text-on-surface-variant">
                      <span class="inline-flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded">
                        <span class="material-symbols-outlined text-[13px] text-outline">calendar_today</span>
                        Creada: {{ formatDateDisplay(item.createdDate) }}
                      </span>

                      @if (item.dueDate) {
                        <span class="inline-flex items-center gap-1 bg-surface-container-lowest px-2 py-0.5 rounded text-primary">
                          <span class="material-symbols-outlined text-[13px]">event</span>
                          Vence: {{ formatDateDisplay(item.dueDate) }}
                        </span>
                      }

                      @if (item.completed && item.completedAt) {
                        <span class="inline-flex items-center gap-1 bg-tertiary-fixed/30 text-on-tertiary-fixed-variant px-2 py-0.5 rounded font-semibold">
                          <span class="material-symbols-outlined text-[13px]">check_circle</span>
                          Finalizada: {{ formatDateDisplay(item.completedAt) }}
                        </span>
                      }
                    </div>
                  </div>
                }
              </div>

              <!-- Add subtask fields: Icon on the left OUTSIDE the text input -->
              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 bg-surface-container-low rounded-xl border border-surface-container-high/40">
                
                <!-- External left icon -->
                <div class="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-xs">
                  <span class="material-symbols-outlined text-[20px]">add_task</span>
                </div>

                <!-- Clean text input with no overlapping internal icon -->
                <input
                  id="new-subtask-input"
                  [formControl]="newSubtaskControl"
                  (keydown.enter)="addSubtask($event)"
                  placeholder="Título de la nueva subtarea..."
                  class="flex-1 px-3.5 py-2.5 bg-surface-container-lowest rounded-lg text-on-surface placeholder:text-outline font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary shadow-xs transition-all"
                  type="text" />

                <!-- Optional due date input -->
                <div class="flex items-center gap-2 shrink-0">
                  <input
                    type="date"
                    [formControl]="newSubtaskDueDateControl"
                    title="Fecha de vencimiento para la subtarea (opcional)"
                    class="px-2.5 py-2 bg-surface-container-lowest rounded-lg text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary cursor-pointer text-xs shadow-xs" />

                  <!-- Add Button -->
                  <button
                    type="button"
                    id="btn-add-subtask"
                    (click)="addSubtask()"
                    class="px-4 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-lg font-label-md text-label-md font-semibold transition-colors flex items-center gap-1.5 cursor-pointer shrink-0 shadow-xs active:scale-95">
                    <span class="material-symbols-outlined text-[18px]">add</span>
                    <span>Añadir</span>
                  </button>
                </div>
              </div>
            </section>

            <!-- Form Actions Sticky Footer Bar -->
            <div class="sticky bottom-4 z-20 bg-surface/90 backdrop-blur-md rounded-2xl p-4 shadow-xl flex items-center justify-end gap-3 mt-2 border border-surface-container-high/40">
              <button
                type="button"
                (click)="cancel()"
                class="px-5 py-2.5 rounded-xl font-label-md text-label-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer">
                Cancelar
              </button>

              <button
                type="submit"
                class="px-7 py-2.5 bg-primary hover:bg-primary-container text-on-primary rounded-xl font-label-md text-label-md font-semibold shadow-md hover:shadow-primary/30 transition-all flex items-center gap-2 transform active:scale-95 cursor-pointer">
                <span class="material-symbols-outlined text-[20px]">{{ isEditMode() ? 'save' : 'add' }}</span>
                <span>{{ isEditMode() ? 'Guardar Cambios' : 'Crear Tarea' }}</span>
              </button>
            </div>

          </form>

          <!-- Sidebar Column: Real-time Live Preview & Tips (4 Cols) -->
          <div class="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-28">
            
            <!-- Live Card Preview Container -->
            <div class="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4 relative overflow-hidden">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <span class="material-symbols-outlined text-primary text-[20px]">visibility</span>
                  <span class="font-label-md text-label-md text-on-surface font-semibold uppercase tracking-wider">Vista Previa Dinámica</span>
                </div>
                <span class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-surface-variant/40 text-primary font-mono-data text-mono-data">
                  <span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                  En vivo
                </span>
              </div>

              <p class="font-body-sm text-body-sm text-on-surface-variant">
                Así se visualizará la tarjeta dentro del tablero principal de tareas:
              </p>

              <!-- Dynamic Preview Card Surface -->
              <div class="bg-surface-container-low rounded-xl p-5 shadow-sm relative flex flex-col gap-3 transition-all duration-200" id="preview-task-card">
                <!-- Urgency Accent Stripe -->
                <div
                  class="absolute left-0 top-0 bottom-0 w-1.5 rounded-l-xl transition-colors duration-200"
                  [class.bg-secondary]="selectedPriority() === 'Baja'"
                  [class.bg-primary]="selectedPriority() === 'Media'"
                  [class.bg-tertiary-container]="selectedPriority() === 'Alta'"
                  [class.bg-error]="selectedPriority() === 'Urgente'"></div>

                <!-- Card Header Badges -->
                <div class="flex items-center justify-between gap-2">
                  <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-secondary-container text-on-secondary-fixed-variant font-label-sm text-label-sm font-semibold">
                    <span class="material-symbols-outlined text-[13px]">{{ previewCategoryIcon() }}</span>
                    {{ previewCategory() }}
                  </span>

                  <!-- Priority Badge in Preview -->
                  <span
                    class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md font-label-sm text-label-sm font-semibold"
                    [class.bg-secondary-container]="selectedPriority() === 'Baja'"
                    [class.text-on-secondary-fixed-variant]="selectedPriority() === 'Baja'"
                    [class.bg-primary-fixed]="selectedPriority() === 'Media'"
                    [class.text-on-primary-fixed-variant]="selectedPriority() === 'Media'"
                    [class.bg-tertiary-fixed]="selectedPriority() === 'Alta'"
                    [class.text-on-tertiary-fixed-variant]="selectedPriority() === 'Alta'"
                    [class.bg-error-container]="selectedPriority() === 'Urgente'"
                    [class.text-on-error-container]="selectedPriority() === 'Urgente'">
                    <span
                      class="w-1.5 h-1.5 rounded-full"
                      [class.bg-secondary]="selectedPriority() === 'Baja'"
                      [class.bg-primary]="selectedPriority() === 'Media'"
                      [class.bg-tertiary-container]="selectedPriority() === 'Alta'"
                      [class.bg-error]="selectedPriority() === 'Urgente'"></span>
                    {{ selectedPriority() }}
                  </span>
                </div>

                <!-- Dynamic Title in Card -->
                <div class="flex flex-col gap-1">
                  <h3 class="font-headline-sm text-headline-sm text-on-surface font-semibold line-clamp-2 leading-snug">
                    {{ previewTitle() }}
                  </h3>
                  <p class="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                    {{ previewDescription() }}
                  </p>
                </div>

                <!-- Card Footer Metadata -->
                <div class="flex items-center justify-between pt-3 mt-1 border-t border-surface-container-highest/60 text-on-surface-variant">
                  <div class="flex items-center gap-1 font-body-sm text-body-sm">
                    <span class="material-symbols-outlined text-[16px]">schedule</span>
                    <span>{{ previewDueDateFormatted() }}</span>
                  </div>

                  <div class="flex items-center gap-2">
                    <div class="flex items-center gap-1 font-mono-data text-mono-data text-on-surface-variant">
                      <span class="material-symbols-outlined text-[15px]">check_box</span>
                      <span>{{ subtasksCompletedCount() }}/{{ subtasks().length }}</span>
                    </div>
                  </div>
                </div>

              </div>
            </div>

            <!-- Productivity Guide Widget -->
            <div class="bg-surface-container-low rounded-xl p-5 flex flex-col gap-3">
              <div class="flex items-center gap-2 text-primary">
                <span class="material-symbols-outlined text-[20px]">lightbulb</span>
                <span class="font-label-md text-label-md font-semibold">Consejos TaskFlow</span>
              </div>
              <ul class="flex flex-col gap-2 font-body-sm text-body-sm text-on-surface-variant">
                <li class="flex items-start gap-2">
                  <span class="material-symbols-outlined text-primary text-[16px] shrink-0 mt-0.5">check</span>
                  <span>Usa títulos concisos con verbos en infinitivo para tener metas claras.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="material-symbols-outlined text-primary text-[16px] shrink-0 mt-0.5">check</span>
                  <span>Divide tareas complejas en subtareas con fechas independientes.</span>
                </li>
                <li class="flex items-start gap-2">
                  <span class="material-symbols-outlined text-primary text-[16px] shrink-0 mt-0.5">check</span>
                  <span>Las categorías te permiten organizar tus proyectos y filtrar sin esfuerzo.</span>
                </li>
              </ul>
            </div>

          </div>

        </div>

      </div>
    </main>

    <!-- Modal for Editing User Name -->
    @if (isEditingUserModal()) {
      <div class="fixed inset-0 z-50 flex items-center justify-center p-space-md bg-inverse-surface/40 backdrop-blur-sm animate-in fade-in duration-200">
        <div class="bg-surface-container-lowest w-full max-w-sm rounded-xl shadow-xl overflow-hidden flex flex-col p-6">
          <div class="flex items-center justify-between mb-4">
            <h3 class="font-headline-md text-headline-md text-on-surface">Nombre de Usuario</h3>
            <button
              type="button"
              (click)="closeEditUserModal()"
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
              placeholder="Ej. Juan Delgado" />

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

    <!-- Footer -->
    <footer class="w-full bg-surface-container-low mt-space-xl py-space-lg">
      <div class="max-w-7xl mx-auto px-margin-desktop flex flex-col sm:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm">
        <span>© 2025 TaskFlow. Gestor personal de alto rendimiento.</span>
        <div class="flex items-center gap-space-lg">
          <a class="hover:text-on-surface transition-colors font-label-md text-label-md" href="#">Privacidad</a>
          <a class="hover:text-on-surface transition-colors font-label-md text-label-md" href="#">Términos</a>
        </div>
      </div>
    </footer>
  `
})
export class TaskCreate implements OnInit {
  readonly store = inject(TaskStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly isEditMode = signal<boolean>(false);
  readonly editingTaskId = signal<string | null>(null);

  readonly selectedPriority = signal<PriorityLevel>('Media');

  readonly subtasks = signal<Subtask[]>([]);
  readonly newSubtaskControl = new FormControl('');
  readonly newSubtaskDueDateControl = new FormControl('');

  // Dynamic Category addition
  readonly isAddingCategory = signal<boolean>(false);
  readonly newCategoryControl = new FormControl('');

  // User Name Editing
  readonly isEditingUserModal = signal<boolean>(false);
  readonly userNameControl = new FormControl('');

  readonly taskForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    description: new FormControl(''),
    category: new FormControl('Trabajo'),
    dueDate: new FormControl(''),
    notify: new FormControl(false),
    reminder: new FormControl('1 hora antes')
  });

  // Reactive signal of all form values to trigger live computed updates on every keystroke
  readonly formValues = toSignal(this.taskForm.valueChanges, {
    initialValue: this.taskForm.getRawValue()
  });

  readonly titleLength = computed(() => (this.formValues().title || '').length);

  readonly previewTitle = computed(() => {
    const val = this.formValues().title?.trim();
    return val && val.length > 0 ? val : 'Sin título especificado';
  });

  readonly previewDescription = computed(() => {
    const val = this.formValues().description?.trim();
    return val && val.length > 0 ? val : 'Sin descripción...';
  });

  readonly previewCategory = computed(() => this.formValues().category || 'Trabajo');

  readonly previewDueDateFormatted = computed(() => {
    const dateVal = this.formValues().dueDate;
    if (!dateVal) return 'Sin fecha';
    const parts = dateVal.split('-');
    if (parts.length === 3) {
      const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
      const mIdx = parseInt(parts[1], 10) - 1;
      return `${parts[2]} ${months[mIdx] || parts[1]} ${parts[0]}`;
    }
    return dateVal;
  });

  readonly previewCategoryIcon = computed(() => {
    const cat = this.previewCategory();
    if (cat === 'Trabajo') return 'work';
    if (cat === 'Personal') return 'home';
    if (cat === 'Estudio') return 'school';
    if (cat === 'Salud') return 'fitness_center';
    return 'folder';
  });

  readonly subtasksCompletedCount = computed(() => {
    return this.subtasks().filter(s => s.completed).length;
  });

  readonly systemOpenDateFormatted = this.getTodayFormatted();

  ngOnInit() {
    const idFromRoute = this.route.snapshot.paramMap.get('id') || this.route.snapshot.queryParamMap.get('id');
    if (idFromRoute) {
      const task = this.store.getTaskById(idFromRoute);
      if (task) {
        this.isEditMode.set(true);
        this.editingTaskId.set(idFromRoute);
        this.selectedPriority.set(task.priority);
        this.taskForm.patchValue({
          title: task.title,
          description: task.description || '',
          category: task.category || 'Trabajo',
          dueDate: task.dueDate || '',
          notify: task.notify ?? false,
          reminder: task.reminder ?? '1 hora antes'
        });
        if (task.subtasks) {
          this.subtasks.set(task.subtasks.map(s => ({ ...s })));
        }
      }
    }
  }

  private getTodayFormatted(): string {
    const today = new Date();
    const months = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    return `Hoy, ${today.getDate()} de ${months[today.getMonth()]} de ${today.getFullYear()}`;
  }

  formatDateDisplay(dateStr: string | null | undefined): string {
    if (!dateStr) return '';
    const parts = dateStr.split('T')[0].split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  }

  setPriority(p: PriorityLevel) {
    this.selectedPriority.set(p);
  }

  setDueDateOffset(days: number) {
    const target = new Date();
    target.setDate(target.getDate() + days);
    const iso = target.toISOString().split('T')[0];
    this.taskForm.patchValue({ dueDate: iso });
  }

  toggleAddingCategory() {
    this.isAddingCategory.update(v => !v);
  }

  confirmAddCategory(event?: Event) {
    if (event) event.preventDefault();
    const name = this.newCategoryControl.value?.trim();
    if (!name) return;
    const added = this.store.addCategory(name);
    if (added) {
      this.taskForm.patchValue({ category: name });
      this.newCategoryControl.reset();
      this.isAddingCategory.set(false);
    }
  }

  addSubtask(event?: Event) {
    if (event) event.preventDefault();
    const text = this.newSubtaskControl.value?.trim();
    if (!text) return;

    const dueDateVal = this.newSubtaskDueDateControl.value || null;

    const newSub: Subtask = {
      id: `st-${Date.now()}`,
      text,
      completed: false,
      createdDate: new Date().toISOString().split('T')[0],
      dueDate: dueDateVal,
      completedAt: null
    };

    this.subtasks.update(curr => [...curr, newSub]);
    this.newSubtaskControl.reset();
    this.newSubtaskDueDateControl.reset();
  }

  toggleSubtask(id: string) {
    this.subtasks.update(curr =>
      curr.map(s => {
        if (s.id === id) {
          const nextState = !s.completed;
          return {
            ...s,
            completed: nextState,
            completedAt: nextState ? new Date().toISOString() : null
          };
        }
        return s;
      })
    );
  }

  updateSubtaskText(id: string, event: Event) {
    const input = event.target as HTMLInputElement;
    this.subtasks.update(curr =>
      curr.map(s => (s.id === id ? { ...s, text: input.value } : s))
    );
  }

  removeSubtask(id: string) {
    this.subtasks.update(curr => curr.filter(s => s.id !== id));
  }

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
    }
    this.closeEditUserModal();
  }

  applyFormat(type: 'bold' | 'italic' | 'list' | 'code') {
    let prefix = '';
    let suffix = '';
    switch (type) {
      case 'bold':
        prefix = '**';
        suffix = '**';
        break;
      case 'italic':
        prefix = '*';
        suffix = '*';
        break;
      case 'list':
        prefix = '- ';
        suffix = '';
        break;
      case 'code':
        prefix = '`';
        suffix = '`';
        break;
    }

    const textarea = document.getElementById('task-desc-input') as HTMLTextAreaElement | null;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentVal = textarea.value;
    const selected = currentVal.substring(start, end);
    const replacement = prefix + (selected || 'texto') + suffix;
    
    const newVal = currentVal.substring(0, start) + replacement + currentVal.substring(end);
    this.taskForm.patchValue({ description: newVal });
  }

  cancel() {
    this.router.navigate(['/']);
  }

  submitTask() {
    const val = this.taskForm.value;
    const title = val.title?.trim();
    if (!title) return;

    if (this.isEditMode() && this.editingTaskId()) {
      const taskId = this.editingTaskId()!;
      this.store.updateTask(taskId, {
        title,
        description: val.description?.trim() || '',
        priority: this.selectedPriority(),
        category: val.category || 'Trabajo',
        dueDate: val.dueDate || null,
        notify: val.notify ?? false,
        reminder: val.reminder ?? '1 hora antes',
        subtasks: this.subtasks()
      });
    } else {
      const newTask: TaskItem = {
        id: `t-${Date.now()}`,
        title,
        description: val.description?.trim() || '',
        priority: this.selectedPriority(),
        category: val.category || 'Trabajo',
        createdDate: new Date().toISOString().split('T')[0],
        dueDate: val.dueDate || null,
        completed: false,
        completedAt: null,
        subtasks: this.subtasks(),
        notify: val.notify ?? false,
        reminder: val.reminder ?? '1 hora antes',
        assignedTo: {
          name: this.store.userName(),
          initials: this.store.userInitials()
        }
      };
      this.store.addTask(newTask);
    }

    this.router.navigate(['/']);
  }
}
