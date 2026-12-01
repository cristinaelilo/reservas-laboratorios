# Justificación de la arquitectura – LABU

## 1. Arquitectura seleccionada

Para el desarrollo del sistema de reservas de laboratorios seleccionamos la opción A, que consiste en utilizar un backend ligero con SQLite y un frontend desarrollado en React.

## 2. Tecnologías utilizadas

| Tecnología | Función |
|---|---|
| React | Desarrollo de interfaces de usuario. |
| Vite | Entorno de desarrollo del frontend. |
| Node.js | Ejecución del backend. |
| Express | Creación de la API REST. |
| SQLite | Almacenamiento de información. |
| JWT | Autenticación de usuarios. |
| bcryptjs | Protección de contraseñas mediante hash. |

## 3. Funcionamiento de la arquitectura

El sistema se encuentra dividido en tres capas:

- **Presentación:** permite la interacción de administradores, docentes y estudiantes con el sistema.
- **Lógica de negocio:** procesa las solicitudes, verifica los permisos y valida las operaciones.
- **Persistencia:** almacena la información en la base de datos SQLite.

La comunicación entre React y Express se realiza mediante una API REST utilizando HTTP y JSON.

## 4. Justificación de la elección

Elegimos esta arquitectura porque nos permite organizar el proyecto de manera sencilla y separar las responsabilidades del frontend y del backend.

React facilita la reutilización de componentes y la creación de interfaces adaptables a diferentes dispositivos. Express permite organizar las rutas, servicios y repositorios, mientras que SQLite facilita el almacenamiento de información sin instalar un servidor de base de datos adicional.

Esta estructura también nos permitió distribuir las actividades entre los integrantes del equipo y trabajar de manera colaborativa mediante GitHub.

## 5. Diagrama de arquitectura

```mermaid
flowchart TD
    A[Administrador] --> D[Frontend React + Vite]
    B[Docente] --> D
    C[Estudiante] --> D
    D <-->|HTTP y JSON| E[API REST - Express]
    E --> F[Servicios y validaciones]
    F --> G[Repositorios]
    G <--> H[(Base de datos SQLite)]
```

## 6. Ventajas

- Separación de responsabilidades.
- Facilidad de mantenimiento.
- Reutilización de componentes.
- Control de acceso mediante roles.
- Persistencia de los datos.
- Facilidad para realizar pruebas.
- Organización del trabajo colaborativo.

## 7. Limitaciones

SQLite puede presentar limitaciones cuando existen muchas operaciones de escritura simultáneas. Sin embargo, para el alcance académico del proyecto resulta una alternativa adecuada.

## 8. Conclusión

La arquitectura seleccionada permite integrar las funcionalidades de gestión de laboratorios, equipos, reservas, incidencias y notificaciones de manera organizada. Consideramos que cumple con las necesidades actuales del proyecto y facilita la incorporación de mejoras en el futuro.