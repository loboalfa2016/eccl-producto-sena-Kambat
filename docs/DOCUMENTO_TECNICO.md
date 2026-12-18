# Documento Técnico — Sistema de Gestión de Tareas Kanban (Estilo Trello)

> **Programa / Certificación:** Evaluación y Certificación de Competencias Laborales — SENA  
> **Norma de Competencia Laboral:** 220501096 — *Desarrollar solución de software de acuerdo con especificaciones de diseño y marcos de referencia*  
> **Versión:** 1.0  

---

## 1. Propósito y Alcance

Este documento describe las decisiones de arquitectura, diseño de base de datos, estructura de capas del backend en **.NET 10 (C#)**, arquitectura modular del frontend en **React 19 + TypeScript**, flujo de peticiones HTTP y despliegue contenerizado con **Docker Compose** de la aplicación web **Kanban SENA**.

---

## 2. Arquitectura General de Despliegue

La solución se ejecuta mediante tres contenedores aislados conectados a través de la red interna de Docker Compose:

```mermaid
flowchart LR
    User["Navegador Web del Usuario"]
    FE["Contenedor frontend\nNginx + React 19 / TS\nPuerto 3000 -> 80"]
    BE["Contenedor backend\nASP.NET Core 10 Web API\nPuerto 8080"]
    DB["Contenedor db\nPostgreSQL 16 + Volumen Persistente\nPuerto 5432"]

    User -- "HTTP :3000 (SPA)" --> FE
    User -- "HTTP :8080/api (REST JSON)" --> BE
    User -- "HTTP :8080/swagger" --> BE
    BE -- "EF Core / Npgsql :5432" --> DB
```

- **`db` (PostgreSQL 16 Alpine):** Persiste los datos en el volumen nombrado `postgres_data`, incluye `healthcheck` con `pg_isready` y precarga `database/schema_and_seed.sql` al inicializarse por primera vez.
- **`backend` (ASP.NET Core 10):** Espera a que `db` reporte estado saludable (`service_healthy`), expone la API REST y la documentación interactiva en `/swagger` en el puerto `8080`.
- **`frontend` (React 19 + Vite + Nginx):** Se compila en una imagen *multi-stage* (Node 22 → Nginx 1.27 Alpine) con soporte para rutas SPA (`try_files`) y sirve la interfaz en el puerto `3000`.

---

## 3. Arquitectura del Backend (.NET 10 / Clean Architecture)

El backend está organizado en una solución `.slnx` (`backend/KanbanApp.slnx`) dividida en cuatro proyectos con dependencias estrictamente dirigidas hacia el núcleo del dominio:

```mermaid
flowchart TD
    API["KanbanApp.API\nControladores REST, Middleware, CORS, Swagger"]
    INFRA["KanbanApp.Infrastructure\nAppDbContext, EF Core, Repositorios, Seeder"]
    APP["KanbanApp.Application\nDTOs, Interfaces, Servicios de Negocio"]
    DOM["KanbanApp.Domain\nEntidades, Enums, Excepciones de Dominio"]

    API --> APP
    API --> INFRA
    INFRA --> APP
    INFRA --> DOM
    APP --> DOM
```

### 3.1 Responsabilidades por Capa

1. **`KanbanApp.Domain` (Núcleo del negocio):**
   - Sin dependencias externas.
   - Contiene las entidades `Board`, `ColumnList` y `TaskCard`, el enumerado `TaskPriority` (`Low`, `Medium`, `High`) y las excepciones de dominio (`DomainValidationException`, `NotFoundException`).
   - Encapsula invariantes y validaciones de negocio (títulos obligatorios, longitudes máximas, posiciones no negativas, fechas en UTC).

2. **`KanbanApp.Application` (Casos de uso):**
   - Define contratos inmutables (`record`) para entrada y salida: `BoardSummaryDto`, `BoardDetailDto`, `CreateBoardDto`, `ColumnListDto`, `CreateColumnDto`, `UpdateColumnDto`, `TaskCardDto`, `CreateTaskDto`, `UpdateTaskDto`, `MoveTaskDto`.
   - Declara interfaces de repositorios (`IBoardRepository`, `IColumnRepository`, `ITaskRepository`) aplicando inversión de dependencias (DIP).
   - Implementa la lógica de negocio en `BoardService`, `ColumnService` y `TaskService`, incluyendo la renormalización secuencial de posiciones al mover o eliminar columnas y tarjetas.

3. **`KanbanApp.Infrastructure` (Persistencia y adaptadores):**
   - Configura `AppDbContext` con *Fluent API* (`BoardConfiguration`, `ColumnListConfiguration`, `TaskCardConfiguration`) sobre el proveedor `Npgsql.EntityFrameworkCore.PostgreSQL`.
   - Implementa los repositorios concretos y `DatabaseInitializer` para asegurar la creación del esquema e insertar datos iniciales de forma idempotente.

4. **`KanbanApp.API` (Presentación HTTP):**
   - Expone controladores REST delgados: `BoardsController`, `ColumnsController` y `TasksController`.
   - Intercepta errores mediante `GlobalExceptionMiddleware`, traduciéndolos a respuestas JSON uniformes con códigos HTTP semánticos (`200`, `201`, `204`, `400`, `404`, `500`).
   - Habilita CORS para el frontend (`http://localhost:3000` y `http://localhost:5173`) y serializa enumerados como cadenas JSON (`JsonStringEnumConverter`).

---

## 4. Arquitectura Modular del Frontend (React 19 + TypeScript)

El proyecto en `/frontend` utiliza **TypeScript en modo estricto** (`"strict": true`, `"noUnusedLocals": true`, `"noUncheckedIndexedAccess": true`), **Vite** y **Tailwind CSS v4**:

```text
frontend/src/
├── types/kanban.ts             # Contratos TypeScript espejo de los DTOs del backend
├── services/api.ts             # Cliente HTTP centralizado (fetch + VITE_API_URL + ApiError)
├── components/
│   ├── Navbar.tsx              # Selector de tableros, creación/eliminación y acceso a Swagger
│   ├── KanbanBoard.tsx         # Contenedor horizontal de columnas, filtro por prioridad y "+ columna"
│   ├── KanbanColumn.tsx        # Columna con contador, renombrado inline, eliminación y dropzone
│   ├── TaskCardItem.tsx        # Tarjeta con prioridad, fecha límite y botones rápidos <- / ->
│   └── TaskModal.tsx           # Modal tipado para crear, editar y eliminar tarjetas
├── App.tsx                     # Orquestación de estado, sincronización con la API y alertas
└── main.tsx                    # Punto de entrada React 19
```

---

## 5. Flujo Completo de una Petición HTTP

El siguiente diagrama muestra el recorrido completo cuando el usuario mueve una tarjeta hacia la columna derecha mediante el botón `->` (o arrastrando la tarjeta):

```mermaid
sequenceDiagram
    actor Usuario
    participant Card as TaskCardItem.tsx
    participant App as App.tsx
    participant ApiClient as services/api.ts
    participant Middleware as GlobalExceptionMiddleware
    participant Controller as TasksController
    participant Service as TaskService
    participant Repo as TaskRepository (EF Core)
    participant PG as PostgreSQL

    Usuario->>Card: Clic en botón "->" (mover derecha)
    Card->>App: onMoveTask(taskId, targetColumnId)
    App->>ApiClient: tasksApi.move(taskId, { targetColumnId })
    ApiClient->>Middleware: PATCH /api/tasks/{id}/move (JSON)
    Middleware->>Controller: Move(id, MoveTaskDto)
    Controller->>Service: MoveAsync(id, dto)
    Service->>Repo: Consultar tarjeta y columnas origen/destino
    Repo->>PG: SELECT task_cards / columns
    PG-->>Repo: Registros actuales
    Service->>Service: Reordenar posiciones en origen y destino (0..n-1)
    Service->>Repo: SaveChangesAsync()
    Repo->>PG: UPDATE task_cards SET column_id, position, updated_at
    PG-->>Repo: Commit OK
    Service-->>Controller: TaskCardDto actualizado
    Controller-->>ApiClient: HTTP 200 OK (JSON)
    ApiClient-->>App: TaskCard tipado
    App->>App: Recargar detalle del tablero y actualizar UI
    App-->>Usuario: Tarjeta visible en la nueva columna
```

---

## 6. Modelo de Datos — Diagrama Entidad-Relación

El esquema implementado en `database/schema_and_seed.sql` y mapeado en `AppDbContext` responde al siguiente modelo relacional:

```mermaid
erDiagram
    BOARDS ||--o{ COLUMNS : "contiene (ON DELETE CASCADE)"
    COLUMNS ||--o{ TASK_CARDS : "agrupa (ON DELETE CASCADE)"

    BOARDS {
        uuid id PK
        varchar(120) name "NOT NULL"
        varchar(500) description "NULL"
        timestamptz created_at "NOT NULL"
    }

    COLUMNS {
        uuid id PK
        uuid board_id FK "NOT NULL"
        varchar(100) title "NOT NULL"
        int position "NOT NULL, >= 0"
        timestamptz created_at "NOT NULL"
    }

    TASK_CARDS {
        uuid id PK
        uuid column_id FK "NOT NULL"
        varchar(160) title "NOT NULL"
        varchar(2000) description "NULL"
        varchar(20) priority "Low | Medium | High"
        timestamptz due_date "NULL"
        int position "NOT NULL, >= 0"
        timestamptz created_at "NOT NULL"
        timestamptz updated_at "NOT NULL"
    }
```

### Restricciones e Índices Clave
- **Integridad referencial en cascada:** Eliminar un tablero elimina sus columnas y tarjetas; eliminar una columna elimina sus tarjetas.
- **Índices compuestos:** `ix_columns_board_id_position` y `ix_task_cards_column_id_position` optimizan las consultas ordenadas del tablero.
- **Validaciones en motor SQL:** Restricciones `CHECK` para evitar cadenas vacías, posiciones negativas o prioridades fuera del dominio permitido.

---

## 7. Semántica de Códigos de Respuesta HTTP

| Código | Significado | Cuándo lo retorna la API |
| :--- | :--- | :--- |
| `200 OK` | Operación exitosa | Consultas `GET`, actualizaciones `PUT` y movimientos `PATCH /api/tasks/{id}/move` |
| `201 Created` | Recurso creado | `POST /api/boards`, `POST /api/boards/{boardId}/columns`, `POST /api/tasks` |
| `204 No Content` | Eliminación exitosa | `DELETE` de tableros, columnas y tarjetas |
| `400 Bad Request` | Error de validación | Reglas de dominio (`DomainValidationException`), JSON inválido o parámetros erróneos |
| `404 Not Found` | Recurso inexistente | Identificador `Guid` de tablero, columna o tarjeta no encontrado (`NotFoundException`) |
| `500 Internal Server Error` | Error no controlado | Fallos inesperados capturados de forma segura por `GlobalExceptionMiddleware` |

---

## 8. Fragmentos Clave de Código Comentados

### 8.1 Entidad de Dominio con Validaciones de Negocio (C#)

Archivo: `backend/src/KanbanApp.Domain/Entities/TaskCard.cs`

```csharp
// La entidad encapsula sus invariantes: impide estados inválidos antes de llegar a la BD.
public void UpdateDetails(string title, string? description, TaskPriority priority, DateTime? dueDate)
{
    var normalizedTitle = title?.Trim() ?? string.Empty;

    if (string.IsNullOrWhiteSpace(normalizedTitle))
        throw new DomainValidationException("El título de la tarjeta es obligatorio.");

    if (normalizedTitle.Length > MaxTitleLength)
        throw new DomainValidationException($"El título de la tarjeta no puede superar los {MaxTitleLength} caracteres.");

    if (!Enum.IsDefined(priority))
        throw new DomainValidationException("La prioridad especificada no es válida.");

    Title = normalizedTitle;
    Description = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
    Priority = priority;
    // PostgreSQL TIMESTAMPTZ requiere fechas en UTC explícito
    DueDate = dueDate.HasValue
        ? DateTime.SpecifyKind(dueDate.Value.ToUniversalTime(), DateTimeKind.Utc)
        : null;
    UpdatedAt = DateTime.UtcNow;
}
```

### 8.2 Lógica de Movimiento de Tarjetas entre Columnas (C#)

Archivo: `backend/src/KanbanApp.Application/Services/TaskService.cs`

```csharp
// Mueve la tarjeta a otra columna y renormaliza posiciones (0..n-1) en origen y destino.
public async Task<TaskCardDto> MoveAsync(Guid id, MoveTaskDto dto, CancellationToken cancellationToken = default)
{
    var task = await taskRepository.GetByIdAsync(id, cancellationToken)
        ?? throw new NotFoundException($"No se encontró la tarjeta con identificador '{id}'.");

    await MoveTaskInternalAsync(task, dto.TargetColumnId, dto.TargetPosition, cancellationToken);
    await taskRepository.SaveChangesAsync(cancellationToken);

    return MapToDto(task);
}
```

### 8.3 Middleware Global de Manejo de Excepciones (C#)

Archivo: `backend/src/KanbanApp.API/Middleware/GlobalExceptionMiddleware.cs`

```csharp
// Traduce excepciones de dominio a códigos HTTP semánticos sin exponer trazas internas al cliente.
var (statusCode, title, detail) = exception switch
{
    DomainValidationException validationEx => (HttpStatusCode.BadRequest, "Error de validación de negocio", validationEx.Message),
    NotFoundException notFoundEx           => (HttpStatusCode.NotFound, "Recurso no encontrado", notFoundEx.Message),
    ArgumentException argumentEx           => (HttpStatusCode.BadRequest, "Solicitud inválida", argumentEx.Message),
    _                                      => (HttpStatusCode.InternalServerError, "Error interno del servidor", "Ocurrió un error inesperado.")
};
```

### 8.4 Contratos Tipados Estrictos en Frontend (TypeScript)

Archivo: `frontend/src/types/kanban.ts`

```typescript
// Tipos espejo de los DTOs C# para garantizar seguridad en tiempo de compilación (strict mode).
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface TaskCard {
  id: string;
  columnId: string;
  title: string;
  description: string | null;
  priority: TaskPriority;
  dueDate: string | null;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface MoveTaskDto {
  targetColumnId: string;
  targetPosition?: number | null;
}
```

### 8.5 Cliente HTTP Centralizado con Manejo de Errores Tipado (TypeScript)

Archivo: `frontend/src/services/api.ts`

```typescript
// Centraliza la URL base desde VITE_API_URL y convierte respuestas 4xx/5xx en instancias ApiError.
async function request<T>(endpoint: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  });

  if (!response.ok) {
    const errorData = (await response.json().catch(() => null)) as Partial<ApiErrorResponse> | null;
    throw new ApiError(
      response.status,
      errorData?.title ?? `Error HTTP ${response.status}`,
      errorData?.detail ?? 'Ocurrió un error al procesar la solicitud.',
      errorData?.traceId,
    );
  }

  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}
```

---

## 9. Verificación y Calidad

- **Backend:** Compilación limpia en .NET 10 (`dotnet build backend/KanbanApp.slnx`) con **0 advertencias y 0 errores**.
- **Frontend:** Verificación estricta de tipos y empaquetado de producción (`npm run build` ejecutando `tsc && vite build`) con **0 errores de tipos**.
- **Integración:** Verificación de extremo a extremo levantando los tres servicios simultáneamente con `docker compose up --build` y probando el flujo CRUD completo más el movimiento de tarjetas con `PATCH /api/tasks/{id}/move`.
