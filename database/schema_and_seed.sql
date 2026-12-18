-- =============================================================================
-- Sistema de Gestión de Tareas Estilo Trello (Kanban)
-- Evidencia de Producto - SENA (Norma 220501096)
-- Motor: PostgreSQL 16+
-- Descripción: Esquema DDL relacional y datos semilla (seed) idempotentes.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 1. DEFINICIÓN DE TABLAS (DDL)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS boards (
    id          UUID PRIMARY KEY,
    name        VARCHAR(120) NOT NULL CHECK (length(trim(name)) > 0),
    description VARCHAR(500) NULL,
    created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS columns (
    id         UUID PRIMARY KEY,
    board_id   UUID         NOT NULL,
    title      VARCHAR(100) NOT NULL CHECK (length(trim(title)) > 0),
    position   INTEGER      NOT NULL CHECK (position >= 0),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_columns_board
        FOREIGN KEY (board_id)
        REFERENCES boards (id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_columns_board_id_position
    ON columns (board_id, position);

CREATE TABLE IF NOT EXISTS task_cards (
    id          UUID PRIMARY KEY,
    column_id   UUID          NOT NULL,
    title       VARCHAR(160)  NOT NULL CHECK (length(trim(title)) > 0),
    description VARCHAR(2000) NULL,
    priority    VARCHAR(20)   NOT NULL DEFAULT 'Medium'
                CHECK (priority IN ('Low', 'Medium', 'High')),
    due_date    TIMESTAMPTZ   NULL,
    position    INTEGER       NOT NULL CHECK (position >= 0),
    created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_task_cards_column
        FOREIGN KEY (column_id)
        REFERENCES columns (id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS ix_task_cards_column_id_position
    ON task_cards (column_id, position);

-- -----------------------------------------------------------------------------
-- 2. DATOS DE PRUEBA (SEED)
-- -----------------------------------------------------------------------------

-- Tablero 1: Proyecto de Certificación SENA
INSERT INTO boards (id, name, description, created_at)
VALUES
    (
        '11111111-1111-1111-1111-111111111111',
        'Proyecto Certificación SENA',
        'Tablero principal para el seguimiento de evidencias de la Norma 220501096.',
        NOW() - INTERVAL '5 days'
    ),
    (
        '22222222-2222-2222-2222-222222222222',
        'Planificación Sprint Producto',
        'Backlog y tareas de evolución de la plataforma Kanban.',
        NOW() - INTERVAL '2 days'
    )
ON CONFLICT (id) DO NOTHING;

-- Columnas del Tablero 1
INSERT INTO columns (id, board_id, title, position, created_at)
VALUES
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', '11111111-1111-1111-1111-111111111111', 'Por hacer',    0, NOW() - INTERVAL '5 days'),
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', '11111111-1111-1111-1111-111111111111', 'En progreso',  1, NOW() - INTERVAL '5 days'),
    ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', '11111111-1111-1111-1111-111111111111', 'Hecho',        2, NOW() - INTERVAL '5 days')
ON CONFLICT (id) DO NOTHING;

-- Columnas del Tablero 2
INSERT INTO columns (id, board_id, title, position, created_at)
VALUES
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1', '22222222-2222-2222-2222-222222222222', 'Ideas',        0, NOW() - INTERVAL '2 days'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2', '22222222-2222-2222-2222-222222222222', 'En revisión',  1, NOW() - INTERVAL '2 days'),
    ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb3', '22222222-2222-2222-2222-222222222222', 'Aprobado',     2, NOW() - INTERVAL '2 days')
ON CONFLICT (id) DO NOTHING;

-- Tarjetas del Tablero 1
INSERT INTO task_cards (id, column_id, title, description, priority, due_date, position, created_at, updated_at)
VALUES
    (
        'c1000000-0000-0000-0000-000000000001',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
        'Grabar video demostrativo de evidencia',
        'Preparar recorrido funcional creando tableros, moviendo tarjetas entre columnas y mostrando Swagger.',
        'Medium',
        NOW() + INTERVAL '4 days',
        0,
        NOW() - INTERVAL '3 days',
        NOW() - INTERVAL '3 days'
    ),
    (
        'c1000000-0000-0000-0000-000000000002',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
        'Revisar casos de prueba de API REST',
        'Validar códigos de respuesta 200, 201, 400 y 404 en los endpoints de tableros, columnas y tareas.',
        'High',
        NOW() + INTERVAL '2 days',
        1,
        NOW() - INTERVAL '2 days',
        NOW() - INTERVAL '2 days'
    ),
    (
        'c1000000-0000-0000-0000-000000000003',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
        'Tomar capturas de pantalla para el Manual de Usuario',
        'Insertar capturas en docs/MANUAL_USUARIO.md en cada marcador indicado.',
        'Low',
        NOW() + INTERVAL '6 days',
        2,
        NOW() - INTERVAL '1 day',
        NOW() - INTERVAL '1 day'
    ),
    (
        'c1000000-0000-0000-0000-000000000004',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
        'Implementar movimiento de tarjetas entre columnas',
        'Conectar los botones rápidos y el modal de detalle con el endpoint PATCH /api/tasks/{id}/move.',
        'High',
        NOW() + INTERVAL '1 day',
        0,
        NOW() - INTERVAL '4 days',
        NOW() - INTERVAL '1 day'
    ),
    (
        'c1000000-0000-0000-0000-000000000005',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
        'Afinar diseño responsivo en Tailwind CSS',
        'Verificar el desplazamiento horizontal del tablero Kanban en pantallas pequeñas y escritorio.',
        'Medium',
        NOW() + INTERVAL '3 days',
        1,
        NOW() - INTERVAL '2 days',
        NOW() - INTERVAL '1 day'
    ),
    (
        'c1000000-0000-0000-0000-000000000006',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
        'Diseñar arquitectura Clean Architecture en .NET 10',
        'Separación de responsabilidades en capas Domain, Application, Infrastructure y API.',
        'High',
        NOW() - INTERVAL '1 day',
        0,
        NOW() - INTERVAL '5 days',
        NOW() - INTERVAL '2 days'
    ),
    (
        'c1000000-0000-0000-0000-000000000007',
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
        'Configurar PostgreSQL y docker-compose.yml',
        'Definir volumen persistente, healthcheck de base de datos y contenedores de backend y frontend.',
        'Medium',
        NOW() - INTERVAL '1 day',
        1,
        NOW() - INTERVAL '5 days',
        NOW() - INTERVAL '1 day'
    )
ON CONFLICT (id) DO NOTHING;

-- Tarjetas del Tablero 2
INSERT INTO task_cards (id, column_id, title, description, priority, due_date, position, created_at, updated_at)
VALUES
    (
        'c2000000-0000-0000-0000-000000000001',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb1',
        'Agregar filtro por prioridad en el tablero',
        'Permitir filtrar tarjetas visibles por Baja, Media o Alta.',
        'Low',
        NOW() + INTERVAL '10 days',
        0,
        NOW() - INTERVAL '2 days',
        NOW() - INTERVAL '2 days'
    ),
    (
        'c2000000-0000-0000-0000-000000000002',
        'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbb2',
        'Documentar arquitectura en Mermaid',
        'Incluir diagrama Entidad-Relación actualizado en docs/DOCUMENTO_TECNICO.md.',
        'Medium',
        NOW() + INTERVAL '5 days',
        0,
        NOW() - INTERVAL '1 day',
        NOW() - INTERVAL '1 day'
    )
ON CONFLICT (id) DO NOTHING;
