# Kanban SENA — Aplicación Web de Gestión de Tareas Estilo Trello

Aplicación web Full-Stack de gestión de tareas bajo metodología **Kanban** (estilo Trello), desarrollada como **Evidencia de Producto** para la certificación de competencias laborales del **SENA — Norma de Competencia Laboral 220501096**: *"Desarrollar solución de software de acuerdo con especificaciones de diseño y marcos de referencia"*.

---

## Stack Tecnológico

| Capa | Tecnología |
| :--- | :--- |
| **Backend** | C# · ASP.NET Core Web API (.NET 10, solución `.slnx`) · Clean Architecture |
| **Persistencia** | PostgreSQL 16 · Entity Framework Core 10 (Code-First) + script SQL puro |
| **Frontend** | React 19 · TypeScript (strict mode) · Vite · Tailwind CSS v4 |
| **Infraestructura** | Docker (imágenes multi-stage) · Nginx · Docker Compose |
| **Documentación API** | Swagger / OpenAPI (Swashbuckle) |

---

## Estructura del Repositorio

```text
trello-sena-eccl/
├── backend/
│   ├── KanbanApp.slnx
│   ├── Dockerfile
│   └── src/
│       ├── KanbanApp.Domain/          # Entidades (Board, ColumnList, TaskCard) y validaciones
│       ├── KanbanApp.Application/     # DTOs, interfaces de repositorios y servicios de negocio
│       ├── KanbanApp.Infrastructure/  # AppDbContext, configuraciones EF Core y repositorios
│       └── KanbanApp.API/             # Controladores REST, middleware de excepciones, Swagger y CORS
├── frontend/
│   ├── Dockerfile                     # Multi-stage: Node 22 build + Nginx 1.27
│   ├── nginx.conf
│   ├── package.json
│   └── src/
│       ├── types/kanban.ts            # Tipos e interfaces TypeScript estrictas
│       ├── services/api.ts            # Cliente HTTP tipado (VITE_API_URL)
│       └── components/                # Navbar, KanbanBoard, KanbanColumn, TaskCardItem, TaskModal
├── database/
│   └── schema_and_seed.sql            # Esquema DDL en PostgreSQL y datos semilla iniciales
├── docs/
│   ├── DOCUMENTO_TECNICO.md           # Arquitectura, flujo de peticiones, diagrama ER y código comentado
│   └── MANUAL_USUARIO.md              # Guía paso a paso con espacios para capturas de pantalla
└── docker-compose.yml                 # Orquestación simultánea de db, backend y frontend
```

---

## Requisitos Previos

- **Docker Desktop** (macOS / Windows) o **Docker Engine + Docker Compose v2** (Linux).
- *(Opcional para ejecución local sin Docker)*:
  - [.NET 10 SDK](https://dotnet.microsoft.com/download)
  - [Node.js 22+](https://nodejs.org/) y npm
  - PostgreSQL 16

---

## Ejecución Rápida con Docker Compose

Desde la raíz del proyecto, ejecuta:

```bash
docker compose up --build
```

Para ejecutar en segundo plano (modo *detached*):

```bash
docker compose up --build -d
```

Para detener los contenedores conservando los datos en el volumen persistente:

```bash
docker compose down
```

Para detener y reiniciar también la base de datos desde cero (eliminando el volumen):

```bash
docker compose down -v
```

---

## URLs de Acceso

Una vez levantados los servicios, accede desde tu navegador:

| Servicio | URL | Descripción |
| :--- | :--- | :--- |
| **Aplicación Web (Frontend)** | http://localhost:3000 | Interfaz Kanban servida por Nginx |
| **Documentación API (Swagger)** | http://localhost:8080/swagger | Explorador interactivo de endpoints REST |
| **Estado de salud API** | http://localhost:8080/health | Verificación rápida del servicio backend |
| **PostgreSQL** | `localhost:5432` | Base de datos `kanban_sena` (`kanban_user` / `kanban_password`) |

---

## Endpoints Principales de la API REST

| Recurso | Método y Ruta | Descripción |
| :--- | :--- | :--- |
| **Tableros** | `GET /api/boards` | Lista todos los tableros con contadores |
| | `GET /api/boards/{id}` | Obtiene tablero con columnas y tarjetas ordenadas |
| | `POST /api/boards` | Crea un tablero (con columnas iniciales opcionales) |
| | `PUT /api/boards/{id}` | Actualiza nombre y descripción del tablero |
| | `DELETE /api/boards/{id}` | Elimina un tablero y sus elementos asociados |
| **Columnas** | `GET /api/boards/{boardId}/columns` | Lista las columnas de un tablero |
| | `POST /api/boards/{boardId}/columns` | Crea una nueva columna en un tablero |
| | `PUT /api/columns/{id}` | Renombra o reordena una columna |
| | `DELETE /api/columns/{id}` | Elimina una columna y renormaliza posiciones |
| **Tarjetas** | `GET /api/tasks/{id}` | Consulta el detalle de una tarjeta |
| | `POST /api/tasks` | Crea una nueva tarjeta en una columna |
| | `PUT /api/tasks/{id}` | Edita título, descripción, prioridad, fecha límite y columna |
| | `PATCH /api/tasks/{id}/move` | Mueve una tarjeta a otra columna y/o posición |
| | `DELETE /api/tasks/{id}` | Elimina una tarjeta y reordena las restantes |

---

## Desarrollo Local (sin Docker)

1. **Base de datos:** Crea la base de datos `kanban_sena` en PostgreSQL y ejecuta `database/schema_and_seed.sql`.
2. **Backend:**
   ```bash
   dotnet run --project backend/src/KanbanApp.API/KanbanApp.API.csproj
   ```
3. **Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Documentación de Evidencia SENA

- [Documento Técnico de Arquitectura y Diseño](docs/DOCUMENTO_TECNICO.md)
- [Manual de Usuario e Instalación](docs/MANUAL_USUARIO.md)
- [Script SQL de Esquema y Datos Semilla](database/schema_and_seed.sql)
