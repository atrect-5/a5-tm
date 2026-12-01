import { ChangeDetectionStrategy, Component, computed, inject, signal, OnInit } from '@angular/core';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { TaskStore } from '../services/task-store';
import { PriorityLevel, Subtask, TaskItem } from '../models/task.model';
import { AppHeader } from '../components/app-header';
import { AppFooter } from '../components/app-footer';
import { TaskCard } from '../components/task-card';
import { CategoryCreator } from '../components/category-creator';
import { SubtaskItem } from '../components/subtask-item';
import { PRIORITY_OPTIONS } from '../utils/task-formatters';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-task-create',
  imports: [RouterLink, ReactiveFormsModule, AppHeader, AppFooter, TaskCard, CategoryCreator, SubtaskItem],
  template: `
    <app-header />

    <!-- Main Content Area -->
    <main class="w-full pt-20 bg-background max-w-7xl mx-auto px-margin-desktop min-h-screen">
      <div class="flex flex-col w-full pb-16">
        
        <!-- Sub-header & Navigation breadcrumbs -->
        <div class="py-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="flex flex-col gap-1.5">
            <nav class="flex items-center gap-2 text-on-surface-variant font-label-sm text-label-sm tracking-wide">
              <a routerLink="/" class="hover:text-primary transition-colors flex items-center gap-1 cursor-pointer">
                <span class="material-symbols-outlined text-[16px]">home</span>
                a5-tm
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
                  @for (opt of priorityOptions; track opt.level) {
                    @let isSelected = selectedPriority() === opt.level;
                    <button
                      type="button"
                      (click)="setPriority(opt.level)"
                      class="cursor-pointer relative flex flex-col p-3 rounded-xl transition-all group text-left"
                      [class]="isSelected ? opt.activeCardClass : opt.inactiveCardClass">
                      <div class="flex items-center justify-between mb-1">
                        <span class="w-2.5 h-2.5 rounded-full" [class]="opt.dotClass"></span>
                        <span
                          class="material-symbols-outlined text-[16px] transition-opacity"
                          [class]="opt.checkIconClass"
                          [class.opacity-100]="isSelected"
                          [class.opacity-0]="!isSelected">
                          check_circle
                        </span>
                      </div>
                      <span
                        class="font-headline-sm text-headline-sm"
                        [class]="isSelected ? opt.activeTextClass : 'text-on-surface'">
                        {{ opt.level }}
                      </span>
                      <span class="font-body-sm text-body-sm text-on-surface-variant mt-0.5">{{ opt.subtitle }}</span>
                    </button>
                  }
                </div>
              </div>

              <!-- Category Selection -->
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
                  <app-category-creator
                    [compact]="false"
                    (categoryAdded)="onCategoryAdded($event)"
                    (cancelled)="isAddingCategory.set(false)" />
                }

                <div class="app-select-wrapper w-full">
                  <span class="material-symbols-outlined select-icon">folder</span>
                  <select
                    id="category-select"
                    formControlName="category"
                    class="app-select py-3 text-sm">
                    @for (cat of store.categories(); track cat) {
                      <option [value]="cat">{{ cat }}</option>
                    }
                  </select>
                  <span class="material-symbols-outlined select-arrow">expand_more</span>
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
                  <div class="flex items-center gap-2.5 px-3.5 py-2.5 bg-surface-container-low/70 rounded-xl text-on-surface font-mono-data text-mono-data border border-outline-variant/60">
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
                      class="w-full pl-10 pr-3 py-2.5 bg-surface-container-low border border-outline-variant rounded-xl text-on-surface font-body-md text-body-md outline-none focus:bg-surface-container-lowest focus:border-primary focus:shadow-[0_0_0_3px_rgba(59,130,246,0.2)] transition-all cursor-pointer"
                      type="date" />
                  </div>

                  <!-- Quick Chips for fast date picking -->
                  <div class="flex items-center flex-wrap gap-1.5 mt-1">
                    <button type="button" (click)="setDueDateOffset(0)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container border border-outline-variant/70 text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      Hoy
                    </button>
                    <button type="button" (click)="setDueDateOffset(1)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container border border-outline-variant/70 text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      Mañana
                    </button>
                    <button type="button" (click)="setDueDateOffset(3)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container border border-outline-variant/70 text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      Fin de semana
                    </button>
                    <button type="button" (click)="setDueDateOffset(7)" class="px-2.5 py-1 bg-surface-container-low hover:bg-surface-container border border-outline-variant/70 text-on-surface-variant hover:text-on-surface rounded-lg font-label-sm text-label-sm transition-colors cursor-pointer">
                      En 1 semana
                    </button>
                  </div>
                </div>
              </div>

              <!-- Notification Toggle & Select -->
              <div class="p-4 bg-surface-container-low border border-outline-variant/70 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div class="flex items-center gap-3">
                  <label class="relative inline-flex items-center cursor-pointer" for="notification-toggle">
                    <input id="notification-toggle" formControlName="notify" class="sr-only peer" type="checkbox" />
                    <div class="w-11 h-6 bg-surface-container-highest peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    <span class="sr-only">Activar notificación anticipada</span>
                  </label>
                  <div>
                    <p class="font-label-md text-label-md text-on-surface font-semibold">Notificarme con anticipación</p>
                    <p class="font-body-sm text-body-sm text-on-surface-variant">Alertas de escritorio y recordatorio oportuno</p>
                  </div>
                </div>

                <div class="app-select-wrapper w-full sm:w-auto" id="reminder-options">
                  <span class="material-symbols-outlined select-icon">alarm</span>
                  <select formControlName="reminder" aria-label="Tiempo de recordatorio" class="app-select">
                    <option value="15 minutos antes">15 minutos antes</option>
                    <option value="1 hora antes">1 hora antes</option>
                    <option value="1 día antes">1 día antes</option>
                    <option value="El mismo día a las 09:00 AM">El mismo día a las 09:00 AM</option>
                  </select>
                  <span class="material-symbols-outlined select-arrow">expand_more</span>
                </div>
              </div>
            </section>

            <!-- Card: 4. Checklist de Subtareas -->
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
                @for (item of subtasks(); track item.id) {
                  <app-subtask-item
                    [subtask]="item"
                    [editable]="true"
                    (toggleComplete)="toggleSubtask($event)"
                    (textChange)="updateSubtaskText($event.id, $event.text)"
                    (remove)="removeSubtask($event)" />
                }
              </div>

              <!-- Add subtask fields -->
              <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 p-3 bg-surface-container-low rounded-xl border border-surface-container-high/40">
                <div class="w-9 h-9 rounded-lg bg-surface-container-lowest flex items-center justify-center text-primary shrink-0 shadow-xs">
                  <span class="material-symbols-outlined text-[20px]">add_task</span>
                </div>

                <input
                  id="new-subtask-input"
                  [formControl]="newSubtaskControl"
                  (keydown.enter)="addSubtask($event)"
                  placeholder="Título de la nueva subtarea..."
                  class="flex-1 px-3.5 py-2.5 bg-surface-container-lowest rounded-lg text-on-surface placeholder:text-outline font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary shadow-xs transition-all"
                  type="text" />

                <div class="flex items-center gap-2 shrink-0">
                  <input
                    type="date"
                    [formControl]="newSubtaskDueDateControl"
                    aria-label="Fecha de vencimiento de la subtarea"
                    title="Fecha de vencimiento para la subtarea (opcional)"
                    class="px-2.5 py-2 bg-surface-container-lowest rounded-lg text-on-surface font-body-sm text-body-sm outline-none focus:ring-2 focus:ring-primary cursor-pointer text-xs shadow-xs" />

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

              <app-task-card [task]="previewTask()" [preview]="true" />
            </div>

            <!-- Productivity Guide Widget -->
            <div class="bg-surface-container-low rounded-xl p-5 flex flex-col gap-3">
              <div class="flex items-center gap-2 text-primary">
                <span class="material-symbols-outlined text-[20px]">lightbulb</span>
                <span class="font-label-md text-label-md font-semibold">Consejos a5-tm</span>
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

    <app-footer />
  `
})
export class TaskCreate implements OnInit {
  readonly store = inject(TaskStore);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly priorityOptions = PRIORITY_OPTIONS;

  readonly isEditMode = signal<boolean>(false);
  readonly editingTaskId = signal<string | null>(null);
  readonly selectedPriority = signal<PriorityLevel>('Media');

  readonly subtasks = signal<Subtask[]>([]);
  readonly newSubtaskControl = new FormControl('');
  readonly newSubtaskDueDateControl = new FormControl('');
  readonly isAddingCategory = signal<boolean>(false);

  readonly taskForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    description: new FormControl(''),
    category: new FormControl('Trabajo'),
    dueDate: new FormControl(''),
    notify: new FormControl(false),
    reminder: new FormControl('1 hora antes')
  });

  readonly formValues = toSignal(this.taskForm.valueChanges, {
    initialValue: this.taskForm.getRawValue()
  });

  readonly titleLength = computed(() => (this.formValues().title || '').length);
  readonly subtasksCompletedCount = computed(() => this.subtasks().filter(s => s.completed).length);

  readonly previewTask = computed<TaskItem>(() => {
    const val = this.formValues();
    return {
      id: this.editingTaskId() ?? 'preview',
      title: val.title?.trim() || '',
      description: val.description?.trim() || '',
      priority: this.selectedPriority(),
      category: val.category || 'Trabajo',
      createdDate: new Date().toISOString().split('T')[0],
      dueDate: val.dueDate || null,
      completed: false,
      completedAt: null,
      subtasks: this.subtasks()
    };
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

  onCategoryAdded(name: string) {
    this.taskForm.patchValue({ category: name });
    this.isAddingCategory.set(false);
  }

  addSubtask(event?: Event) {
    if (event) event.preventDefault();
    const text = this.newSubtaskControl.value?.trim();
    if (!text) return;

    const newSub: Subtask = {
      id: `st-${Date.now()}`,
      text,
      completed: false,
      createdDate: new Date().toISOString().split('T')[0],
      dueDate: this.newSubtaskDueDateControl.value || null,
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

  updateSubtaskText(id: string, text: string) {
    this.subtasks.update(curr =>
      curr.map(s => (s.id === id ? { ...s, text } : s))
    );
  }

  removeSubtask(id: string) {
    this.subtasks.update(curr => curr.filter(s => s.id !== id));
  }

  applyFormat(type: 'bold' | 'italic' | 'list' | 'code') {
    const wrappers: Record<'bold' | 'italic' | 'list' | 'code', [string, string]> = {
      bold: ['**', '**'],
      italic: ['*', '*'],
      list: ['- ', ''],
      code: ['`', '`']
    };
    const [prefix, suffix] = wrappers[type];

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
