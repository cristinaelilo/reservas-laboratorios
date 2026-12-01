# Sistema Web de Gestión de Reservas de Laboratorios

**Proyecto Integrador – Programación y Plataformas Web**

**Integrantes:**
- Cristina Loja
- Denisse Paredes
- Brandon Collaguazo

---

## 1. Descripción del proyecto

El proyecto consiste en desarrollar una aplicación web para gestionar las reservas de laboratorios y equipos de la carrera de Computación.

El sistema permite administrar laboratorios, usuarios, equipos, horarios, reservas, solicitudes, incidencias y notificaciones.

La aplicación cuenta con tres roles principales: Administrador, Docente y Estudiante. Cada uno tiene acceso a diferentes funcionalidades según sus responsabilidades.

La información se almacena en una base de datos SQLite.

## 2. Tecnologías utilizadas

### Frontend
- React 19
- Vite
- JavaScript
- CSS
- Axios
- React Router DOM

### Backend
- Node.js
- Express
- SQLite
- Better-SQLite3
- JSON Web Token (JWT)
- bcryptjs
- node-cron

### Herramientas
- Visual Studio Code
- Git
- GitHub
- GitHub Projects
- Navegador web

## 3. Funcionalidades del sistema

### 3.1 Administrador

- Iniciar sesión en el sistema.
- Gestionar laboratorios.
- Registrar, editar y eliminar usuarios.
- Gestionar equipos.
- Administrar horarios.
- Crear bloqueos por clases, mantenimiento y feriados.
- Consultar y gestionar reservas.
- Consultar y actualizar incidencias.
- Actualizar el estado de los equipos.
- Consultar notificaciones.
- Consultar el calendario semanal.
- Visualizar reportes del sistema.

### 3.2 Docente

- Iniciar sesión.
- Consultar laboratorios disponibles.
- Consultar horarios disponibles.
- Solicitar la reserva de un laboratorio.
- Consultar sus solicitudes.
- Reportar incidencias.
- Consultar notificaciones.

### 3.3 Estudiante

- Iniciar sesión.
- Consultar laboratorios disponibles.
- Consultar disponibilidad de puestos.
- Realizar reservas de puestos.
- Consultar el historial de reservas.
- Cancelar reservas.
- Reportar incidencias.
- Consultar notificaciones.
- Visualizar el calendario.

## 4. Estructura del proyecto

El proyecto está organizado en dos carpetas principales: `frontend` y `backend`.

```text
reservas-laboratorios/
│
├── backend/
│   ├── data/
│   ├── pruebas/
│   │   ├── disponibilidad.service.test.js
│   │   ├── equipos.historial.test.js
│   │   ├── incidencias.service.test.js
│   │   ├── notificaciones.integracion.test.js
│   │   ├── reservas.validaciones.test.js
│   │   └── solicitudes.service.test.js
│   │
│   ├── src/
│   │   ├── db/
│   │   │   ├── connection.js
│   │   │   ├── init.js
│   │   │   ├── schema.sql
│   │   │   └── seed.js
│   │   │
│   │   ├── jobs/
│   │   │   └── reservas.cron.js
│   │   │
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js
│   │   │   └── roles.middleware.js
│   │   │
│   │   ├── repositories/
│   │   │   ├── bloqueos.repo.js
│   │   │   ├── disponibilidad.repo.js
│   │   │   ├── equipos.repo.js
│   │   │   ├── gestionReservas.repo.js
│   │   │   ├── horarios.repo.js
│   │   │   ├── incidencias.repo.js
│   │   │   ├── laboratorios.repo.js
│   │   │   ├── notificaciones.repo.js
│   │   │   ├── reportes.repo.js
│   │   │   ├── reservas.repo.js
│   │   │   └── usuarios.repo.js
│   │   │
│   │   ├── routes/
│   │   │   ├── auth.routes.js
│   │   │   ├── bloqueos.routes.js
│   │   │   ├── calendario.routes.js
│   │   │   ├── disponibilidad.routes.js
│   │   │   ├── equipos.routes.js
│   │   │   ├── gestionReservas.routes.js
│   │   │   ├── horarios.routes.js
│   │   │   ├── incidencias.routes.js
│   │   │   ├── laboratorios.routes.js
│   │   │   ├── notificaciones.routes.js
│   │   │   ├── reportes.routes.js
│   │   │   ├── reservas.routes.js
│   │   │   ├── solicitudes.routes.js
│   │   │   └── usuarios.routes.js
│   │   │
│   │   ├── services/
│   │   │   ├── avisos.service.js
│   │   │   ├── bloqueos.service.js
│   │   │   ├── disponibilidad.service.js
│   │   │   ├── equipos.service.js
│   │   │   ├── gestionReservas.service.js
│   │   │   ├── horarios.service.js
│   │   │   ├── incidencias.service.js
│   │   │   ├── laboratorios.service.js
│   │   │   ├── notificaciones.service.js
│   │   │   ├── reportes.service.js
│   │   │   ├── reservas.service.js
│   │   │   ├── reservas.validaciones.js
│   │   │   ├── solicitudes.service.js
│   │   │   └── usuarios.service.js
│   │   │
│   │   └── server.js
│   │
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── guards/
│   │   ├── layouts/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── docente/
│   │   │   └── Incidencias/
│   │   ├── services/
│   │   ├── App.css
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   │
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
│
├── docs/
│   ├── modelo_E-R.jpeg
│   └── modelo_er_reservas_laboratorios.md
│
├── Evidencias/
│
├── reports/
│
├── .gitignore
└── README.md
```

## 5. Requisitos para ejecutar el proyecto

Antes de iniciar, se necesita tener instalado:

- Node.js 22 LTS.
- npm.
- Git.
- Visual Studio Code.
- Un navegador web.

Se recomienda comprobar las versiones desde la terminal:

```bash
node -v
npm -v
git --version
```

## 6. Instalación y ejecución del proyecto

### 6.1 Clonar el repositorio

Abrir una terminal y ejecutar:

```bash
git clone https://github.com/cristinaelilo/reservas-laboratorios.git
```

Ingresar a la carpeta:

```bash
cd reservas-laboratorios
```

### 6.2 Configurar el backend

Ingresar a la carpeta del backend:

```bash
cd backend
```

Instalar las dependencias:

```bash
npm install
```

Crear el archivo de configuración `.env` a partir del ejemplo:

```powershell
Copy-Item .env.example .env
```

Abrir el archivo `backend/.env` y configurar las siguientes variables:

```env
PORT=3000
JWT_SECRET=colocar_una_clave_secreta
DB_PATH=./data/reservas.db
```

**Importante:** El valor de `JWT_SECRET` debe reemplazarse por una clave secreta propia. Se puede generar desde Node.js con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

El archivo `.env` es local y no debe subirse al repositorio. Cada integrante debe crear su propio archivo a partir de `.env.example`.

### 6.3 Inicializar la base de datos

Desde la carpeta `backend`, ejecutar:

```bash
npm run db:reset
```

Este comando ejecuta la inicialización de la base de datos y posteriormente carga los datos de prueba.

**Importante:** Al utilizar `db:reset` se reinicializa la base de datos. Los registros anteriores pueden perderse. Utilizarlo cuando se necesite comenzar con los datos de prueba.

### 6.4 Ejecutar el backend

Desde la carpeta `backend`, ejecutar:

```bash
npm run dev
```

El servidor estará disponible en:

```text
http://localhost:3000
```

Para comprobar que funciona, abrir:

```text
http://localhost:3000/api/health
```

La respuesta esperada es:

```json
{
  "ok": true
}
```

### 6.5 Ejecutar el frontend

Abrir una segunda terminal desde la carpeta principal del proyecto.

Ingresar a frontend:

```bash
cd frontend
```

Instalar las dependencias:

```bash
npm install
```

Iniciar la aplicación:

```bash
npm run dev
```

Abrir en el navegador:

```text
http://localhost:5173
```

**Importante:** Mantener abiertas las dos terminales, una para el backend y otra para el frontend, mientras se utiliza el sistema.

## 7. Usuarios de prueba

Después de ejecutar `npm run db:reset`, se crean usuarios para probar los diferentes roles.

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@lab.edu.ec | admin123 |
| Docente | docente@lab.edu.ec | docente123 |
| Estudiante | estudiante@lab.edu.ec | estudiante123 |

También se crean usuarios adicionales para pruebas:

| Rol | Correo | Contraseña |
|---|---|---|
| Docente | docente2@lab.edu.ec | docente123 |
| Estudiante | estudiante2@lab.edu.ec | estudiante123 |

Estas credenciales son únicamente para pruebas y demostración. No deben utilizarse en un entorno de producción.

## 8. Reglas y validaciones del sistema

El sistema contempla las siguientes reglas:

- Los usuarios ingresan según sus credenciales y rol.
- Las contraseñas se almacenan utilizando hash mediante bcryptjs.
- Las rutas protegidas verifican la autenticación y los permisos correspondientes.
- Se comprueba la disponibilidad de los laboratorios y sus horarios.
- No se permiten reservas que se superpongan con otras reservas o bloqueos.
- Se consideran las fechas pasadas y los días no disponibles.
- Se verifica la capacidad disponible.
- Los equipos dañados no deben utilizarse para nuevas reservas.
- El administrador puede aprobar o rechazar solicitudes de docentes.
- Los docentes pueden consultar el estado de sus solicitudes.
- Los estudiantes pueden consultar y gestionar sus reservas.
- Las incidencias pueden ser reportadas y actualizadas por los responsables correspondientes.
- Se generan notificaciones cuando ocurren determinados eventos del sistema.
- Las reservas cuentan con un proceso de finalización automática mediante una tarea programada.

## 9. API del sistema

El backend utiliza Express para exponer las rutas que permiten la comunicación entre el frontend y la base de datos.

Las principales rutas son:

| Ruta | Funcionalidad |
|---|---|
| `/api/health` | Comprobar el funcionamiento del servidor |
| `/api/auth` | Autenticación |
| `/api/laboratorios` | Gestión de laboratorios |
| `/api/solicitudes` | Solicitudes de docentes |
| `/api/disponibilidad` | Consulta de disponibilidad |
| `/api/equipos` | Gestión de equipos |
| `/api/usuarios` | Gestión de usuarios |
| `/api/horarios` | Gestión de horarios |
| `/api/bloqueos` | Gestión de bloqueos |
| `/api/incidencias` | Gestión de incidencias |
| `/api/notificaciones` | Notificaciones |
| `/api/gestion-reservas` | Gestión administrativa de reservas |
| `/api/reservas` | Reservas de estudiantes |
| `/api/calendario` | Calendario semanal |
| `/api/reportes` | Reportes administrativos |

## 10. Base de datos

El sistema utiliza SQLite mediante la dependencia Better-SQLite3.

La estructura de la base de datos se encuentra en:

```text
backend/src/db/schema.sql
```

La conexión se configura en:

```text
backend/src/db/connection.js
```

Los scripts para inicializar y cargar información de prueba son:

```text
backend/src/db/init.js
backend/src/db/seed.js
```

La base de datos almacena información relacionada con usuarios, laboratorios, equipos, horarios, reservas, solicitudes, incidencias, bloqueos y notificaciones.

El proyecto incluye el modelo entidad-relación en la carpeta `docs/`.

## 11. Pruebas del sistema

El backend cuenta con pruebas automatizadas ubicadas en:

```text
backend/pruebas/
```

Entre las pruebas desarrolladas se encuentran:

- Validación de disponibilidad.
- Validación de reservas.
- Pruebas de solicitudes.
- Pruebas de incidencias.
- Integración de notificaciones.
- Protección del historial de equipos.

Para ejecutar las pruebas desde la carpeta `backend`, utilizar:

```bash
node --test --test-concurrency=1
```

Para comprobar la compilación del frontend, desde la carpeta `frontend`, ejecutar:

```bash
npm run build
```

## 12. Evidencias y comprobación del funcionamiento (C12)

En este apartado se presentan las evidencias visuales obtenidas durante el desarrollo y las pruebas del sistema.

Las imágenes se encuentran almacenadas en la carpeta `Evidencias/` del repositorio.

### 12.1 Inicialización de la base de datos y servidor

**Inicialización de la base de datos y carga de datos de prueba.**

![Inicialización de base de datos](Evidencias/C2-C4-db-reset.png)

**Servidor backend en funcionamiento.**

![API escuchando](Evidencias/api-escuchando.png)

### 12.2 Gestión de laboratorios (C5 y C6)

**Listado de laboratorios.**

![Listado de laboratorios](Evidencias/C5-listado-navegador.png)

**Pruebas de la API de laboratorios.**

![Pruebas de API](Evidencias/C5-pruebas-api-laboratorios.png)

**Listado de laboratorios en el panel administrativo.**

![Lista de laboratorios](Evidencias/C6-lista.png)

**Registro exitoso.**

![Crear laboratorio](Evidencias/C6-crear-exito.png)

**Edición de información.**

![Editar laboratorio](Evidencias/C6-editar.png)

**Confirmación de eliminación.**

![Eliminar laboratorio](Evidencias/C6-eliminar-confirmacion.png)

**Validación de errores en formularios.**

![Errores de formulario](Evidencias/C6-formulario-errores.png)

### 12.3 Validaciones de reservas (C7)

Se realizaron pruebas para comprobar las reglas de disponibilidad y las restricciones de las reservas.

![Pruebas de validaciones](Evidencias/C7-pruebas-validaciones.png)

### 12.4 Solicitudes del Docente (C8)

Se comprobó el proceso de consulta de disponibilidad, registro de solicitudes y consulta de las solicitudes realizadas por el docente.

**Consulta de disponibilidad.**

![Consulta de disponibilidad](Evidencias/C8-consulta-disponibilidad.png)

**Formulario para solicitar laboratorio.**

![Formulario de solicitud](Evidencias/C8-pantalla-formulario.png)

**Mis solicitudes.**

![Mis solicitudes](Evidencias/C8-pantalla-mis-solicitudes.png)

**Pruebas de solicitudes.**

![Pruebas de solicitudes](Evidencias/C8-pruebas-solicitud.png)

**Pruebas de disponibilidad.**

![Pruebas de disponibilidad](Evidencias/C8-pruebas-disponibilidad.png)

### 12.5 Incidencias (C9)

Se comprobó el registro de incidencias, la consulta de las incidencias reportadas y su actualización.

**Formulario para reportar incidencia.**

![Reportar incidencia](Evidencias/C9-reportar-incidencia.png)

**Mis incidencias actualizadas.**

![Mis incidencias](Evidencias/C9-mis-incidencias-actualizada.png)

**Pruebas de incidencias.**

![Pruebas de incidencias](Evidencias/C9-pruebas-incidencias.png)

### 12.6 Administración de incidencias (C10)

Se comprobó la consulta de incidencias y la visualización de sus detalles desde el panel administrativo.

**Listado de incidencias.**

![Listado administrativo](Evidencias/C10-admin-lista.png)

**Detalle de incidencia.**

![Detalle administrativo](Evidencias/C10-admin-detalle.png)

### 12.7 Notificaciones e integración

Se verificó la generación de notificaciones relacionadas con las solicitudes y las incidencias.

**Panel de notificaciones del administrador.**

![Notificaciones](Evidencias/C8-C9-notificaciones-admin.png)

**Pruebas de integración de notificaciones.**

![Pruebas de integración](Evidencias/C8-C9-pruebas-notificaciones.png)

### 12.8 Diseño responsive del panel Administrador (C11)

Se realizaron comprobaciones de la visualización del panel administrativo en dispositivos móviles.

**Menú del administrador.**

![Menú administrador móvil](Evidencias/C11-menu-admin-movil.png)

**Panel administrativo.**

![Panel administrador móvil](Evidencias/C11-panel-admin-movil.png)

**Vista de laboratorios.**

![Laboratorios móvil](Evidencias/C11-laboratorios-movil.png)

**Vista de equipos.**

![Equipos móvil](Evidencias/C11-equipos-movil.png)

**Vista de horarios.**

![Horarios móvil](Evidencias/C11-horarios-movil.png)

**Vista de reservas.**

![Reservas móvil](Evidencias/C11-reservas-movil.png)

**Vista de usuarios.**

![Usuarios móvil](Evidencias/C11-usuarios-movil.png)

### 12.9 Pruebas generales del backend

Se ejecutaron las pruebas automatizadas de los módulos desarrollados para comprobar su funcionamiento.

![Pruebas generales del backend](Evidencias/BACKEND-pruebas-generales.png)

### 12.10 Prueba de instalación y ejecución en otra computadora

Se comprobó el procedimiento de instalación siguiendo las instrucciones de este README.

Los pasos realizados fueron:

1. Clonar el repositorio desde GitHub.
2. Instalar las dependencias del backend.
3. Crear y configurar el archivo `.env`.
4. Inicializar la base de datos.
5. Cargar los usuarios y datos de prueba.
6. Ejecutar el servidor backend.
7. Instalar las dependencias del frontend.
8. Ejecutar la aplicación web desde Vite.
9. Ingresar al sistema utilizando las credenciales de prueba.

La prueba permitió comprobar el procedimiento de instalación y ejecución en otro equipo.

### 12.11 Prueba del flujo Docente y Administrador

Se comprobó el funcionamiento del flujo de solicitudes entre el Docente y el Administrador.

El procedimiento realizado fue:

1. Ingresar al sistema con el usuario Docente.
2. Consultar los laboratorios y horarios disponibles.
3. Registrar una solicitud de laboratorio.
4. Consultar la solicitud en el apartado Mis solicitudes.
5. Ingresar al sistema con el usuario Administrador.
6. Consultar la solicitud recibida.
7. Aprobar o rechazar la solicitud.
8. Comprobar el resultado de la gestión desde el usuario Docente.
9. Verificar las notificaciones correspondientes.

Las evidencias de los formularios, solicitudes, gestión administrativa y notificaciones se presentan en los apartados anteriores.

### 12.12 Resultados

Las pruebas realizadas permitieron comprobar el funcionamiento de los principales módulos de la aplicación.

Se verificaron las operaciones de los tres roles, la comunicación entre frontend y backend, las validaciones de reservas, la gestión de incidencias, las notificaciones y la ejecución del sistema.

Las capturas complementarias de los módulos y las pruebas se encuentran disponibles en la carpeta `Evidencias/`.

## 13. Repositorio y organización del trabajo

El desarrollo del proyecto se organizó mediante Git y GitHub.

Se utilizaron ramas para trabajar en las diferentes funcionalidades, commits para registrar los cambios y Pull Requests para integrar las modificaciones a la rama principal.

También se utilizó GitHub Projects para organizar las actividades de los integrantes mediante los estados:

- To Do.
- In Progress.
- Done.

**Repositorio del proyecto:**

https://github.com/cristinaelilo/reservas-laboratorios

**Tablero de trabajo:**

https://github.com/users/cristinaelilo/projects/1
