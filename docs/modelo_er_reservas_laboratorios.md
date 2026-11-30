# Modelo Entidad-Relación - Reservas de Laboratorios

```mermaid
erDiagram
    USUARIOS ||--o{ RESERVAS : realiza
    USUARIOS ||--o{ INCIDENCIAS : reporta
    USUARIOS ||--o{ NOTIFICACIONES : recibe
    LABORATORIOS ||--o{ EQUIPOS : contiene
    LABORATORIOS ||--o{ HORARIOS : define
    LABORATORIOS ||--o{ BLOQUEOS : tiene
    LABORATORIOS ||--o{ RESERVAS : recibe
    HORARIOS ||--o{ RESERVAS : "franja de"
    EQUIPOS |o--o{ RESERVAS : "puesto de"
    EQUIPOS ||--o{ INCIDENCIAS : sufre
    RESERVAS |o--o{ NOTIFICACIONES : genera
    INCIDENCIAS |o--o{ NOTIFICACIONES : genera

    USUARIOS {
        int id PK
        text nombre
        text correo UK
        text password_hash
        text rol "ADMIN, DOCENTE, ESTUDIANTE"
        int activo
    }
    LABORATORIOS {
        int id PK
        text nombre UK
        text ubicacion
        int capacidad
        text software
        text foto
        text estado "DISPONIBLE, MANTENIMIENTO"
    }
    EQUIPOS {
        int id PK
        text codigo UK
        text tipo
        int laboratorio_id FK
        text estado "OPERATIVO, DANADO, EN_REPARACION"
    }
    HORARIOS {
        int id PK
        int laboratorio_id FK
        int dia_semana "1 a 7"
        text hora_inicio
        text hora_fin
    }
    BLOQUEOS {
        int id PK
        int laboratorio_id FK "NULL = todos"
        text fecha
        text hora_inicio
        text hora_fin
        text tipo "CLASE_FIJA, MANTENIMIENTO, FERIADO"
        text motivo
    }
    RESERVAS {
        int id PK
        int usuario_id FK
        int laboratorio_id FK
        int horario_id FK
        int equipo_id FK "NULL si es lab completo"
        text fecha
        text tipo "LABORATORIO, PUESTO"
        text asignatura
        text motivo
        text estado "PENDIENTE, APROBADA, RECHAZADA, CANCELADA, FINALIZADA"
        text mensaje_admin
        text creada_en
    }
    INCIDENCIAS {
        int id PK
        int equipo_id FK
        int usuario_id FK
        text descripcion
        text prioridad "BAJA, MEDIA, ALTA"
        text estado "ABIERTA, EN_REVISION, RESUELTA"
        text comentario_admin
        text creada_en
    }
    NOTIFICACIONES {
        int id PK
        int usuario_id FK
        text mensaje
        int leida
        int reserva_id FK "opcional"
        int incidencia_id FK "opcional"
        text creada_en
    }
```
