import {Routes} from '@angular/router';
import {TaskList} from './pages/task-list';
import {TaskCreate} from './pages/task-create';

export const routes: Routes = [
  {
    path: '',
    component: TaskList,
    title: 'TaskFlow - Gestor de Tareas Personales'
  },
  {
    path: 'crear-tarea',
    component: TaskCreate,
    title: 'TaskFlow - Formulario de Tarea'
  },
  {
    path: 'editar-tarea/:id',
    component: TaskCreate,
    title: 'TaskFlow - Editar Tarea'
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
