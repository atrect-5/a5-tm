import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormControl, FormGroup } from '@angular/forms';
import { TaskStore } from '../services/task-store';
import { TaskItem } from '../models/task.model';
import { AppHeader } from '../components/app-header';
import { AppFooter } from '../components/app-footer';
import { TaskCard } from '../components/task-card';
import { CategoryCreator } from '../components/category-creator';
import { getCategoryIcon } from '../utils/task-formatters';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-task-list',
  imports: [ReactiveFormsModule, AppHeader, AppFooter, TaskCard, CategoryCreator],
  template: `
    <app-header (userNameUpdated)="onUserNameUpdated()" />

    <!-- Main Workspace Container -->
    <main class="w-full pt-20 bg-background max-w-7xl mx-auto px-margin-desktop min-h-screen">
      <div class="flex flex-col w-full">

        <!-- Top Stats & Velocity Overview Banner (Asymmetric Bento Header) -->
        <section id="metrics-panel" class="w-full mb-space-xl pt-space-md">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-space-md items-stretch">
            
            <!-- Primary Status Card with Live Progress Ring -->
            <div class="lg:col-span-7 bg-surface-container-lowest rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div class="absolute -right-8 -top-8 w-48 h-48 bg-primary/5 rounded-full blur-2xl pointer-events-none"></div>
              
              <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md z-10">
                <div>
                  <div class="flex items-center gap-space-xs mb-space-xs">
                    <span class="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
                    <span class="font-label-sm text-label-sm uppercase tracking-wider text-primary font-semibold">Panel de Rendimiento</span>
                  </div>
                  <h1 class="font-headline-lg text-headline-lg text-on-surface tracking-tight">Mi Espacio de Ejecución</h1>
                  <p class="font-body-md text-body-md text-on-surface-variant mt-1">Organiza, prioriza y despacha tus objetivos diarios sin fricción.</p>
                </div>

                <!-- Circular Progress Counter -->
                <div class="flex items-center gap-space-md bg-surface-container-low px-space-md py-space-sm rounded-xl">
                  <div class="relative w-14 h-14 flex items-center justify-center">
                    <svg class="w-14 h-14 -rotate-90" viewBox="0 0 48 48">
                      <circle class="text-surface-variant" cx="24" cy="24" fill="transparent" r="20" stroke="currentColor" stroke-width="4"></circle>
                      <circle
                        class="text-primary transition-all duration-700 ease-out"
                        cx="24" cy="24"
                        fill="transparent"
                        r="20"
                        stroke="currentColor"
                        stroke-linecap="round"
                        stroke-width="4"
                        stroke-dasharray="125.66"
                        [style.stroke-dashoffset]="progressCircleOffset()"></circle>
                    </svg>
                    <span class="absolute font-mono-data text-mono-data font-bold text-on-surface">
                      {{ store.completionRate() }}%
                    </span>
                  </div>
                  <div class="flex flex-col">
                    <span class="font-label-sm text-label-sm text-on-surface-variant uppercase">Efectividad</span>
                    <span class="font-headline-sm text-headline-sm text-on-surface font-semibold">
                      {{ store.completedCount() }} / {{ store.totalCount() }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Linear Progress Bar & Context Counters -->
              <div class="mt-space-lg pt-space-md z-10">
                <div class="w-full bg-surface-container rounded-full h-2 overflow-hidden mb-space-sm">
                  <div
                    class="bg-primary h-2 rounded-full transition-all duration-500 ease-out"
                    [style.width.%]="store.completionRate()"></div>
                </div>
                <div class="flex flex-wrap items-center justify-between text-on-surface-variant font-label-md text-label-md">
                  <span class="flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-primary text-[18px]">verified</span>
                    <span>{{ streakLabel() }}</span>
                  </span>
                  <span class="font-mono-data text-mono-data text-on-surface-variant">Sincronizado con LocalStorage</span>
                </div>
              </div>
            </div>

            <!-- Quick Action / Add Hero Bento Box -->
            <div class="lg:col-span-5 bg-gradient-to-br from-primary to-primary-container text-on-primary rounded-xl p-space-lg shadow-sm flex flex-col justify-between relative overflow-hidden">
              <div class="absolute right-0 bottom-0 translate-x-6 translate-y-6 opacity-10 pointer-events-none">
                <span class="material-symbols-outlined text-[140px]">bolt</span>
              </div>
              <div>
                <span class="font-mono-data text-mono-data px-space-sm py-1 bg-on-primary/15 rounded-lg text-on-primary font-semibold">ACCESO INMEDIATO</span>
                <h2 class="font-headline-md text-headline-md text-on-primary mt-space-sm tracking-tight">Captura Rápida</h2>
                <p class="font-body-sm text-body-sm text-on-primary/80 mt-1 max-w-sm">Registra una idea o tarea antes de perder el foco de atención.</p>
              </div>

              <form [formGroup]="quickForm" (ngSubmit)="submitQuickAdd()" class="mt-space-md flex flex-col sm:flex-row gap-space-xs">
                <input
                  formControlName="title"
                  class="flex-1 h-11 px-space-md rounded-lg bg-surface-container-lowest text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-on-primary"
                  placeholder="Ej. Revisar informe financiero del Q2..."
                  type="text" />
                <button
                  type="submit"
                  class="h-11 px-space-lg bg-on-primary text-primary font-label-md text-label-md font-bold rounded-lg flex items-center justify-center gap-space-xs shadow-md hover:bg-surface-bright active:scale-95 transition-all cursor-pointer">
                  <span class="material-symbols-outlined text-[20px]">add</span>
                  <span>Añadir</span>
                </button>
              </form>
            </div>
          </div>
        </section>

        <!-- Main Toolbar: Full Creation Button, Filters, Search & Sorters -->
        <section class="w-full bg-surface-container-lowest rounded-xl p-space-md shadow-sm mb-space-lg border border-surface-container-high/40">
          <div class="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-space-md">
            
            <!-- Search Box & Filter Chips -->
            <div class="flex flex-col md:flex-row items-stretch md:items-center gap-space-sm flex-1">
              <div class="relative min-w-[240px] md:w-72">
                <span class="material-symbols-outlined absolute left-3 top-2.5 text-outline text-[20px]">search</span>
                <input
                  [value]="searchText()"
                  (input)="onSearchInput($event)"
                  class="w-full h-10 pl-10 pr-space-md bg-surface-container-low rounded-lg text-on-surface placeholder:text-outline font-body-sm text-body-sm focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface-container-lowest transition-all"
                  placeholder="Filtrar por texto o categoría..."
                  type="search" />
              </div>

              <!-- Status Filter Segmented Button Group -->
              <div class="flex items-center p-1 bg-surface-container-low rounded-lg overflow-x-auto">
                <button
                  (click)="setStatusFilter('all')"
                  type="button"
                  class="px-space-md py-1.5 rounded font-label-md text-label-md transition-all cursor-pointer"
                  [class.bg-surface-container-lowest]="statusFilter() === 'all'"
                  [class.text-primary]="statusFilter() === 'all'"
                  [class.shadow-xs]="statusFilter() === 'all'"
                  [class.font-semibold]="statusFilter() === 'all'"
                  [class.text-on-surface-variant]="statusFilter() !== 'all'">
                  Todas ({{ store.totalCount() }})
                </button>
                <button
                  (click)="setStatusFilter('pending')"
                  type="button"
                  class="px-space-md py-1.5 rounded font-label-md text-label-md transition-all cursor-pointer"
                  [class.bg-surface-container-lowest]="statusFilter() === 'pending'"
                  [class.text-primary]="statusFilter() === 'pending'"
                  [class.shadow-xs]="statusFilter() === 'pending'"
                  [class.font-semibold]="statusFilter() === 'pending'"
                  [class.text-on-surface-variant]="statusFilter() !== 'pending'">
                  Pendientes ({{ store.pendingCount() }})
                </button>
                <button
                  (click)="setStatusFilter('completed')"
                  type="button"
                  class="px-space-md py-1.5 rounded font-label-md text-label-md transition-all cursor-pointer"
                  [class.bg-surface-container-lowest]="statusFilter() === 'completed'"
                  [class.text-primary]="statusFilter() === 'completed'"
                  [class.shadow-xs]="statusFilter() === 'completed'"
                  [class.font-semibold]="statusFilter() === 'completed'"
                  [class.text-on-surface-variant]="statusFilter() !== 'completed'">
                  Completadas ({{ store.completedCount() }})
                </button>
              </div>
            </div>

            <!-- Priority Filter & Sorter Controls + Detailed Add Task Button -->
            <div class="flex flex-wrap items-center gap-space-sm">
              <!-- Priority Select Filter -->
              <div class="app-select-wrapper">
                <span class="material-symbols-outlined select-icon">flag</span>
                <select
                  [value]="priorityFilter()"
                  (change)="onPriorityFilterChange($event)"
                  aria-label="Filtrar por prioridad"
                  class="app-select">
                  <option value="all">Todas las Prioridades</option>
                  <option value="Urgente">🚨 Urgente</option>
                  <option value="Alta">🔴 Alta</option>
                  <option value="Media">🟡 Media</option>
                  <option value="Baja">🔵 Baja</option>
                </select>
                <span class="material-symbols-outlined select-arrow">expand_more</span>
              </div>

              <!-- Sort Control -->
              <div class="app-select-wrapper">
                <span class="material-symbols-outlined select-icon">sort</span>
                <select
                  [value]="sortBy()"
                  (change)="onSortChange($event)"
                  aria-label="Ordenar tareas"
                  class="app-select">
                  <option value="due_date">Vence más pronto</option>
                  <option value="created_desc">Creadas recientemente</option>
                  <option value="priority_desc">Mayor prioridad</option>
                  <option value="title_asc">Alfabético (A-Z)</option>
                </select>
                <span class="material-symbols-outlined select-arrow">expand_more</span>
              </div>

              <!-- Button to Unified Form: #openCreateModalBtn -->
              <button
                id="openCreateModalBtn"
                (click)="openCreateScreen()"
                type="button"
                class="h-10 px-5 bg-primary hover:bg-primary-container text-white rounded-xl font-label-md text-label-md font-bold flex items-center gap-space-xs shadow-md shadow-primary/25 active:scale-95 transition-all cursor-pointer">
                <span class="material-symbols-outlined text-[18px]">add_task</span>
                <span>Nueva Tarea</span>
              </button>
            </div>
          </div>

          <!-- Dynamic Active Category Badges bar + Add functional category -->
          <div class="mt-space-sm pt-space-xs flex items-center gap-space-xs overflow-x-auto pb-1">
            <span class="font-label-sm text-label-sm text-outline uppercase tracking-wider mr-1 shrink-0">Categorías:</span>
            
            <button
              (click)="filterByCategory('all')"
              type="button"
              class="px-space-sm py-1 rounded-full text-label-sm font-label-sm transition-all cursor-pointer shrink-0"
              [class.bg-primary]="activeCategory() === 'all'"
              [class.text-on-primary]="activeCategory() === 'all'"
              [class.font-semibold]="activeCategory() === 'all'"
              [class.bg-surface-container-low]="activeCategory() !== 'all'"
              [class.text-on-surface-variant]="activeCategory() !== 'all'">
              Todas
            </button>

            @for (cat of store.categories(); track cat) {
              <div class="group/catbtn relative flex items-center shrink-0">
                <button
                  (click)="filterByCategory(cat)"
                  type="button"
                  class="px-space-sm py-1 rounded-full text-label-sm font-label-sm transition-all cursor-pointer flex items-center gap-1"
                  [class.bg-primary]="activeCategory() === cat"
                  [class.text-on-primary]="activeCategory() === cat"
                  [class.font-semibold]="activeCategory() === cat"
                  [class.bg-surface-container-low]="activeCategory() !== cat"
                  [class.text-on-surface-variant]="activeCategory() !== cat">
                  <span class="material-symbols-outlined text-[14px]">{{ categoryIcon(cat) }}</span>
                  <span>{{ cat }}</span>
                </button>
                @if (!isCategoryUsed(cat)) {
                  <button
                    type="button"
                    (click)="deleteCategory(cat)"
                    title="Eliminar categoría (sin usar)"
                    class="opacity-0 group-hover/catbtn:opacity-100 transition-all duration-150 absolute -top-1 -right-1 w-4 h-4 rounded-full bg-surface-container-highest text-on-surface-variant hover:bg-error hover:text-white border border-outline-variant/70 hover:border-transparent flex items-center justify-center cursor-pointer hover:scale-110 active:scale-90 shadow-sm"
                    aria-label="Eliminar categoría">
                    <svg class="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                      <line x1="18" y1="6" x2="6" y2="18"></line>
                      <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                  </button>
                }
              </div>
            }

            @if (isAddingCategory()) {
              <app-category-creator
                [compact]="true"
                (categoryAdded)="onCategoryAdded($event)"
                (cancelled)="isAddingCategory.set(false)" />
            } @else {
              <button
                type="button"
                (click)="isAddingCategory.set(true)"
                class="px-space-sm py-1 rounded-full text-label-sm font-label-sm text-primary hover:bg-surface-container-low transition-all cursor-pointer shrink-0 flex items-center gap-1 border border-primary/20">
                <span class="material-symbols-outlined text-[14px]">add</span>
                <span>Nueva Categoría</span>
              </button>
            }
          </div>
        </section>

        <!-- Task Cards Dynamic Grid -->
        @if (filteredTasks().length > 0) {
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-space-md items-start">
            @for (task of filteredTasks(); track task.id) {
              <app-task-card
                [task]="task"
                (toggleComplete)="toggleTaskComplete($event)"
                (edit)="editTask($event)"
                (delete)="deleteTask($event)"
                (toggleSubtask)="toggleSubtask($event.taskId, $event.subtaskId)" />
            }
          </div>
        } @else {
          <!-- Empty State Container -->
          <div class="flex flex-col items-center justify-center p-space-xl bg-surface-container-lowest rounded-xl shadow-sm text-center my-space-lg border border-surface-container-high/40">
            <div class="w-20 h-20 bg-surface-container-low rounded-full flex items-center justify-center text-primary mb-space-md">
              <span class="material-symbols-outlined text-[44px]">checklist</span>
            </div>
            <h3 class="font-headline-md text-headline-md text-on-surface tracking-tight">Sin tareas registradas</h3>
            <p class="font-body-md text-body-md text-on-surface-variant max-w-md mt-1">
              Comienza a organizar tu día creando tu primera tarea. Todos tus cambios se guardarán automáticamente en tu almacenamiento local.
            </p>
            <button
              (click)="openCreateScreen()"
              type="button"
              class="mt-space-md h-10 px-space-lg bg-primary text-on-primary font-label-md text-label-md font-semibold rounded-lg shadow-sm hover:bg-primary-container transition-all cursor-pointer">
              Crear Primera Tarea
            </button>
          </div>
        }

      </div>
    </main>

    <!-- Toast Notification / Undo Banner -->
    @if (toastMessage()) {
      <div class="fixed bottom-6 right-6 z-50 transition-all duration-300 flex items-center gap-space-md px-space-lg py-space-md bg-inverse-surface text-inverse-on-surface rounded-xl shadow-xl animate-in slide-in-from-bottom-5">
        <div class="flex items-center gap-space-xs">
          <span class="material-symbols-outlined text-[20px] text-tertiary-fixed">{{ toastIcon() }}</span>
          <span class="font-body-md text-body-md font-medium">{{ toastMessage() }}</span>
        </div>
        @if (canUndo()) {
          <button
            type="button"
            (click)="undoDelete()"
            class="px-space-sm py-0.5 rounded text-primary-fixed bg-surface-container-highest/20 hover:bg-surface-container-highest/40 font-label-md text-label-md font-bold transition-all cursor-pointer">
            Deshacer
          </button>
        }
      </div>
    }

    <app-footer />
  `
})
export class TaskList {
  readonly store = inject(TaskStore);
  private readonly router = inject(Router);

  readonly statusFilter = signal<'all' | 'pending' | 'completed'>('all');
  readonly activeCategory = signal<string>('all');
  readonly priorityFilter = signal<string>('all');
  readonly sortBy = signal<string>('due_date');
  readonly searchText = signal<string>('');
  readonly isAddingCategory = signal<boolean>(false);

  readonly quickForm = new FormGroup({
    title: new FormControl('')
  });

  // Toast state
  readonly toastMessage = signal<string | null>(null);
  readonly toastIcon = signal<string>('info');
  readonly canUndo = signal<boolean>(false);
  private recentlyDeleted: TaskItem | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | null = null;

  readonly filteredTasks = computed(() => {
    let list = this.store.tasks();
    const status = this.statusFilter();
    const category = this.activeCategory();
    const priority = this.priorityFilter();
    const search = this.searchText().toLowerCase().trim();

    list = list.filter(task => {
      if (status === 'pending' && task.completed) return false;
      if (status === 'completed' && !task.completed) return false;
      if (category !== 'all' && task.category !== category) return false;
      if (priority !== 'all' && task.priority !== priority) return false;

      if (search) {
        const matchesTitle = task.title.toLowerCase().includes(search);
        const matchesDesc = (task.description || '').toLowerCase().includes(search);
        const matchesCat = task.category.toLowerCase().includes(search);
        const matchesSubtasks = (task.subtasks || []).some(s => s.text.toLowerCase().includes(search));
        if (!matchesTitle && !matchesDesc && !matchesCat && !matchesSubtasks) {
          return false;
        }
      }

      return true;
    });

    const sort = this.sortBy();
    return [...list].sort((a, b) => {
      if (sort === 'due_date') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (sort === 'created_desc') {
        return b.createdDate.localeCompare(a.createdDate);
      }
      if (sort === 'priority_desc') {
        const weights: Record<string, number> = { Urgente: 4, Alta: 3, Media: 2, Baja: 1 };
        return (weights[b.priority] || 0) - (weights[a.priority] || 0);
      }
      if (sort === 'title_asc') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });
  });

  readonly progressCircleOffset = computed(() => {
    const rate = this.store.completionRate();
    const circumference = 125.66;
    return circumference - (rate / 100) * circumference;
  });

  readonly streakLabel = computed(() => {
    const rate = this.store.completionRate();
    const total = this.store.totalCount();
    if (total === 0) return 'Sin tareas registradas';
    if (rate === 100) return '¡Todas las metas alcanzadas!';
    if (rate >= 50) return 'Excelente ritmo de ejecución';
    return 'Productividad constante';
  });

  categoryIcon(cat: string): string {
    return getCategoryIcon(cat);
  }

  openCreateScreen() {
    this.router.navigate(['/crear-tarea']);
  }

  editTask(task: TaskItem) {
    this.router.navigate(['/editar-tarea', task.id]);
  }

  setStatusFilter(filter: 'all' | 'pending' | 'completed') {
    this.statusFilter.set(filter);
  }

  filterByCategory(cat: string) {
    this.activeCategory.set(cat);
  }

  onCategoryAdded(name: string) {
    this.activeCategory.set(name);
    this.isAddingCategory.set(false);
    this.showToast(`Categoría "${name}" añadida`, 'folder');
  }

  onUserNameUpdated() {
    this.showToast('Nombre de usuario actualizado', 'person');
  }

  onSearchInput(event: Event) {
    const target = event.target as HTMLInputElement;
    this.searchText.set(target.value);
  }

  onPriorityFilterChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.priorityFilter.set(target.value);
  }

  onSortChange(event: Event) {
    const target = event.target as HTMLSelectElement;
    this.sortBy.set(target.value);
  }

  submitQuickAdd() {
    const title = this.quickForm.value.title?.trim();
    if (!title) return;

    const defaultCategory = this.store.categories()[0] || 'Trabajo';

    const newTask: TaskItem = {
      id: `t-${Date.now()}`,
      title,
      description: '',
      priority: 'Media',
      category: defaultCategory,
      createdDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      completed: false,
      completedAt: null,
      subtasks: [],
      assignedTo: {
        name: this.store.userName(),
        initials: this.store.userInitials()
      }
    };

    this.store.addTask(newTask);
    this.quickForm.reset();
    this.showToast('Tarea añadida con éxito', 'check_circle');
  }

  toggleTaskComplete(id: string) {
    const isNowDone = this.store.toggleComplete(id);
    if (isNowDone) {
      this.showToast('Tarea completada. ¡Buen trabajo!', 'celebration');
    } else {
      this.showToast('Tarea reactivada', 'replay');
    }
  }

  toggleSubtask(taskId: string, subtaskId: string) {
    const isDone = this.store.toggleSubtask(taskId, subtaskId);
    if (isDone) {
      this.showToast('Subtarea completada', 'check_circle');
    } else {
      this.showToast('Subtarea reactivada', 'replay');
    }
  }

  deleteTask(id: string) {
    const deleted = this.store.deleteTask(id);
    if (deleted) {
      this.recentlyDeleted = deleted;
      this.showToast('Tarea eliminada', 'delete', true);
    }
  }

  undoDelete() {
    if (this.recentlyDeleted) {
      this.store.restoreTask(this.recentlyDeleted);
      this.showToast('Tarea restaurada', 'restore');
      this.recentlyDeleted = null;
      this.canUndo.set(false);
    }
  }

  showToast(message: string, icon = 'info', allowUndo = false) {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastMessage.set(message);
    this.toastIcon.set(icon);
    this.canUndo.set(allowUndo);

    this.toastTimer = setTimeout(() => {
      this.toastMessage.set(null);
      this.canUndo.set(false);
    }, 4000);
  }

  isCategoryUsed(cat: string): boolean {
    return this.store.tasks().some(t => t.category === cat);
  }

  deleteCategory(cat: string) {
    const deleted = this.store.deleteCategory(cat);
    if (deleted) {
      if (this.activeCategory() === cat) {
        this.activeCategory.set('all');
      }
      this.showToast(`Categoría "${cat}" eliminada`, 'folder_delete');
    }
  }
}
