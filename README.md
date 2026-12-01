# a5-tm — Gestor de tareas

a5-tm es una aplicación web de gestión personal de tareas desarrollada con Angular y TypeScript. Permite organizar pendientes en un tablero, dar seguimiento a su prioridad y fecha de vencimiento, y conservar la información en el almacenamiento local del navegador.

La interfaz está en español y ofrece temas claro y oscuro.

## Funcionalidades

- **Gestión de tareas:** crear, editar, completar y eliminar tareas. Después de eliminar una tarea, es posible deshacer la acción desde el aviso temporal.
- **Información detallada:** título, descripción opcional, fechas de creación, vencimiento y finalización, prioridad y categoría.
- **Prioridades:** baja, media, alta y urgente; las tareas vencidas o próximas a vencer se identifican en el tablero.
- **Categorías personalizables:** incluye Trabajo, Personal, Estudio y Salud. Se pueden añadir categorías propias y eliminar las que no estén asociadas a tareas.
- **Subtareas:** crear y editar una lista de pasos, asignar vencimientos opcionales y marcar cada paso como completado. La tarjeta muestra el progreso y las fechas disponibles.
- **Búsqueda y organización:** buscar por texto en títulos, descripciones, categorías y subtareas; filtrar por estado, categoría o prioridad, y ordenar por vencimiento, fecha de creación, prioridad o título.
- **Vista de progreso:** consultar totales de tareas, pendientes y completadas, además del porcentaje de avance.
- **Preferencias personales:** cambiar el nombre mostrado y alternar entre tema claro y oscuro.
- **Persistencia local:** tareas, categorías, nombre y tema se guardan automáticamente en `localStorage`.
- **Creación rápida:** añadir una tarea básica desde el tablero, además del formulario completo.

## Requisitos

- Node.js y npm instalados.
- Un navegador moderno con soporte para `localStorage`.

## Instalación y ejecución

Desde la carpeta raíz del proyecto, instala las dependencias y arranca el servidor de desarrollo:

```bash
npm install
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador. El servidor de desarrollo recarga la aplicación al detectar cambios en el código.

## Uso básico

1. Desde el tablero, selecciona **Nueva Tarea** para abrir el formulario completo, o utiliza **Captura Rápida** para registrar un pendiente con un título.
2. En el formulario, completa el título y, si lo necesitas, añade descripción, prioridad, categoría, vencimiento y subtareas.
3. Guarda la tarea. Desde su tarjeta puedes marcarla como completada, editarla o eliminarla.
4. Usa los controles de búsqueda, filtros y orden para localizar y priorizar tareas.
5. Añade categorías o cambia el nombre y el tema desde los controles de la interfaz.

El formulario completo se comparte para crear y editar tareas. Las categorías personalizadas y las preferencias también se conservan localmente.

## Scripts disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo en el puerto 3000. |
| `npm start` | Inicia Angular CLI con su configuración predeterminada. |
| `npm run build` | Genera la compilación de producción. |
| `npm test` | Ejecuta las pruebas configuradas para el proyecto. |
| `npm run lint` | Ejecuta el análisis estático configurado. |

## Tecnologías

- Angular 21 y TypeScript
- Tailwind CSS 4
- Angular Router y formularios reactivos
- `localStorage` para la persistencia en el navegador

## Almacenamiento y alcance

Los datos se guardan en el navegador y perfil donde se utiliza la aplicación; no se sincronizan con un servidor ni con otros dispositivos. Borrar los datos del sitio o del navegador puede eliminar la información guardada. Para conservarla, evita limpiar el almacenamiento del navegador.

## Probar la app

Puedes probar la app en el siguiente enlace:
[https://a5-tm.pages.dev/](https://a5-tm.pages.dev/)

## Estructura del proyecto

- `src/components/`: componentes reutilizables.
- `src/app/models/`: tipos de tareas y subtareas.
- `src/app/pages/`: tablero y formulario compartido para crear o editar tareas.
- `src/app/services/`: estado de la aplicación y persistencia local.
- `src/app/utils/`: funciones de utilidad, como el formato de fechas o el cálculo del progreso.
