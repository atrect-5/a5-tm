import { Routes } from '@angular/router';
import { TaskList } from './pages/task-list';
import { TaskCreate } from './pages/task-create';

export const routes: Routes = [
  {
    path: '',
    component: TaskList,
    title: 'a5-tm - Gestor de Tareas Personales'
  },
  {
    path: 'crear-tarea',
    component: TaskCreate,
    title: 'a5-tm - Crear Tarea'
  },
  {
    path: 'editar-tarea/:id',
    component: TaskCreate,
    title: 'a5-tm - Editar Tarea'
  },
  {
    path: 'nueva-tarea',
    redirectTo: 'crear-tarea'
  },
  {
    path: '**',
    redirectTo: ''
  }
];
