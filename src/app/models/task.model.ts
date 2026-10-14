export type PriorityLevel = 'Baja' | 'Media' | 'Alta' | 'Urgente';

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  createdDate: string;
  dueDate?: string | null;
  completedAt?: string | null;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  priority: PriorityLevel;
  category: string;
  createdDate: string;
  dueDate: string | null;
  completed: boolean;
  completedAt: string | null;
  subtasks?: Subtask[];
  tags?: string[];
  notify?: boolean;
  reminder?: string;
  assignedTo?: {
    name: string;
    initials: string;
  };
}
