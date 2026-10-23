import { Injectable, computed, signal } from '@angular/core';
import { TaskItem } from '../models/task.model';

const STORAGE_KEY = 'taskflow_tasks_v2';
const CATEGORIES_KEY = 'taskflow_categories_v2';
const USER_NAME_KEY = 'taskflow_user_name_v2';
const THEME_KEY = 'taskflow_theme_v2';

const DEFAULT_CATEGORIES: string[] = ['Trabajo', 'Personal', 'Estudio', 'Salud'];

@Injectable({
  providedIn: 'root'
})
export class TaskStore {
  readonly tasks = signal<TaskItem[]>(this.getInitialTasks());
  readonly categories = signal<string[]>(this.getInitialCategories());
  readonly userName = signal<string>(this.getInitialUserName());
  readonly theme = signal<'light' | 'dark'>(this.getInitialTheme());

  readonly isDarkMode = computed(() => this.theme() === 'dark');

  readonly userInitials = computed(() => {
    const name = this.userName().trim();
    if (!name) return 'US';
    const parts = name.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  });

  readonly totalCount = computed(() => this.tasks().length);
  readonly completedCount = computed(() => this.tasks().filter(t => t.completed).length);
  readonly pendingCount = computed(() => this.tasks().length - this.completedCount());
  readonly completionRate = computed(() => {
    const total = this.totalCount();
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  constructor() {
    this.applyTheme(this.theme());
  }

  // --- Initializers from localStorage without seed mock data ---

  private getInitialTasks(): TaskItem[] {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
      } catch (e) {
        console.warn('Error reading tasks from localStorage', e);
      }
    }
    return [];
  }

  private getInitialCategories(): string[] {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(CATEGORIES_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      } catch (e) {
        console.warn('Error reading categories from localStorage', e);
      }
    }
    return [...DEFAULT_CATEGORIES];
  }

  private getInitialUserName(): string {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(USER_NAME_KEY);
        if (stored && stored.trim().length > 0) {
          return stored.trim();
        }
      } catch (e) {
        console.warn('Error reading user name from localStorage', e);
      }
    }
    return 'Juan Delgado';
  }

  private getInitialTheme(): 'light' | 'dark' {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(THEME_KEY);
        if (stored === 'dark' || stored === 'light') {
          return stored;
        }
      } catch (e) {
        console.warn('Error reading theme from localStorage', e);
      }
    }
    return 'dark';
  }

  // --- Theme toggling & persistence ---

  toggleTheme(): 'light' | 'dark' {
    const nextTheme: 'light' | 'dark' = this.theme() === 'dark' ? 'light' : 'dark';
    this.theme.set(nextTheme);
    this.applyTheme(nextTheme);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(THEME_KEY, nextTheme);
      } catch (e) {
        console.warn('Error saving theme', e);
      }
    }
    return nextTheme;
  }

  private applyTheme(theme: 'light' | 'dark') {
    if (typeof document !== 'undefined') {
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }

  // --- User profile persistence ---

  setUserName(newName: string) {
    const trimmed = newName.trim();
    if (!trimmed) return;
    this.userName.set(trimmed);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(USER_NAME_KEY, trimmed);
      } catch (e) {
        console.warn('Error saving user name', e);
      }
    }
  }

  // --- Categories management & persistence ---

  addCategory(category: string): boolean {
    const trimmed = category.trim();
    if (!trimmed) return false;
    const current = this.categories();
    const exists = current.some(c => c.toLowerCase() === trimmed.toLowerCase());
    if (exists) return false;

    const updated = [...current, trimmed];
    this.categories.set(updated);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Error saving categories', e);
      }
    }
    return true;
  }

  /** Deletes a category only if no task is currently using it. Returns true if deleted. */
  deleteCategory(category: string): boolean {
    const isUsed = this.tasks().some(t => t.category === category);
    if (isUsed) return false;

    const updated = this.categories().filter(c => c !== category);
    this.categories.set(updated);
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(CATEGORIES_KEY, JSON.stringify(updated));
      } catch (e) {
        console.warn('Error saving categories', e);
      }
    }
    return true;
  }

  // --- Tasks CRUD & persistence ---

  private persist(tasks: TaskItem[]) {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      } catch (e) {
        console.warn('Error saving to localStorage', e);
      }
    }
  }

  getTaskById(id: string): TaskItem | undefined {
    return this.tasks().find(t => t.id === id);
  }

  addTask(task: TaskItem) {
    this.tasks.update(current => {
      const updated = [task, ...current];
      this.persist(updated);
      return updated;
    });
  }

  updateTask(id: string, partial: Partial<TaskItem>) {
    this.tasks.update(current => {
      const updated = current.map(item => {
        if (item.id === id) {
          return { ...item, ...partial };
        }
        return item;
      });
      this.persist(updated);
      return updated;
    });
  }

  deleteTask(id: string): TaskItem | null {
    let deletedItem: TaskItem | null = null;
    this.tasks.update(current => {
      const found = current.find(t => t.id === id);
      if (found) {
        deletedItem = found;
      }
      const updated = current.filter(t => t.id !== id);
      this.persist(updated);
      return updated;
    });
    return deletedItem;
  }

  restoreTask(task: TaskItem) {
    this.tasks.update(current => {
      const updated = [task, ...current];
      this.persist(updated);
      return updated;
    });
  }

  toggleComplete(id: string): boolean {
    let nowCompleted = false;
    this.tasks.update(current => {
      const updated = current.map(t => {
        if (t.id === id) {
          nowCompleted = !t.completed;
          return {
            ...t,
            completed: nowCompleted,
            completedAt: nowCompleted ? new Date().toISOString() : null
          };
        }
        return t;
      });
      this.persist(updated);
      return updated;
    });
    return nowCompleted;
  }

  toggleSubtask(taskId: string, subtaskId: string): boolean {
    let subtaskCompleted = false;
    this.tasks.update(current => {
      const updated = current.map(t => {
        if (t.id === taskId && t.subtasks) {
          const updatedSubtasks = t.subtasks.map(s => {
            if (s.id === subtaskId) {
              subtaskCompleted = !s.completed;
              return {
                ...s,
                completed: subtaskCompleted,
                completedAt: subtaskCompleted ? new Date().toISOString() : null
              };
            }
            return s;
          });
          return { ...t, subtasks: updatedSubtasks };
        }
        return t;
      });
      this.persist(updated);
      return updated;
    });
    return subtaskCompleted;
  }
}
