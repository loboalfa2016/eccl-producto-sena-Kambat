using KanbanApp.Domain.Entities;
using KanbanApp.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace KanbanApp.Infrastructure.Persistence;

public static class DatabaseInitializer
{
    public static async Task InitializeAsync(AppDbContext dbContext, ILogger logger, CancellationToken cancellationToken = default)
    {
        // Retry briefly on startup in case PostgreSQL is still finishing initialization
        const int maxRetries = 10;
        for (var attempt = 1; attempt <= maxRetries; attempt++)
        {
            try
            {
                await dbContext.Database.EnsureCreatedAsync(cancellationToken);
                break;
            }
            catch (Exception ex) when (attempt < maxRetries)
            {
                logger.LogWarning(ex, "Base de datos aún no disponible (intento {Attempt}/{Max}). Reintentando...", attempt, maxRetries);
                await Task.Delay(TimeSpan.FromSeconds(2), cancellationToken);
            }
        }

        if (await dbContext.Boards.AnyAsync(cancellationToken))
        {
            logger.LogInformation("La base de datos ya contiene tableros iniciales; se omite el seed.");
            return;
        }

        logger.LogInformation("Insertando datos semilla iniciales en la base de datos...");

        var senaBoard = new Board(
            "Proyecto Certificación SENA",
            "Tablero principal para el seguimiento de evidencias de la Norma 220501096.",
            Guid.Parse("11111111-1111-1111-1111-111111111111"));

        var todoCol = new ColumnList(senaBoard.Id, "Por hacer", 0, Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1"));
        var inProgressCol = new ColumnList(senaBoard.Id, "En progreso", 1, Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2"));
        var doneCol = new ColumnList(senaBoard.Id, "Hecho", 2, Guid.Parse("aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3"));

        var tasks = new[]
        {
            new TaskCard(
                todoCol.Id,
                "Grabar video demostrativo de evidencia",
                "Preparar recorrido funcional creando tableros, moviendo tarjetas entre columnas y mostrando Swagger.",
                TaskPriority.Medium,
                DateTime.UtcNow.AddDays(4),
                0),
            new TaskCard(
                todoCol.Id,
                "Revisar casos de prueba de API REST",
                "Validar códigos de respuesta 200, 201, 400 y 404 en los endpoints de tableros, columnas y tareas.",
                TaskPriority.High,
                DateTime.UtcNow.AddDays(2),
                1),
            new TaskCard(
                inProgressCol.Id,
                "Implementar movimiento de tarjetas entre columnas",
                "Conectar los botones rápidos y el modal de detalle con el endpoint PATCH /api/tasks/{id}/move.",
                TaskPriority.High,
                DateTime.UtcNow.AddDays(1),
                0),
            new TaskCard(
                doneCol.Id,
                "Diseñar arquitectura Clean Architecture en .NET 10",
                "Separación de responsabilidades en capas Domain, Application, Infrastructure y API.",
                TaskPriority.High,
                DateTime.UtcNow.AddDays(-1),
                0)
        };

        await dbContext.Boards.AddAsync(senaBoard, cancellationToken);
        await dbContext.Columns.AddRangeAsync([todoCol, inProgressCol, doneCol], cancellationToken);
        await dbContext.TaskCards.AddRangeAsync(tasks, cancellationToken);
        await dbContext.SaveChangesAsync(cancellationToken);

        logger.LogInformation("Datos semilla insertados correctamente.");
    }
}
