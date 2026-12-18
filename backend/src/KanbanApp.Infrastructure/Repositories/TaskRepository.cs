using KanbanApp.Application.Interfaces;
using KanbanApp.Domain.Entities;
using KanbanApp.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace KanbanApp.Infrastructure.Repositories;

public sealed class TaskRepository(AppDbContext dbContext) : ITaskRepository
{
    public async Task<TaskCard?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.TaskCards.FirstOrDefaultAsync(t => t.Id == id, cancellationToken);

    public async Task<List<TaskCard>> GetByColumnIdOrderedAsync(Guid columnId, CancellationToken cancellationToken = default) =>
        await dbContext.TaskCards
            .Where(t => t.ColumnId == columnId)
            .OrderBy(t => t.Position)
            .ThenBy(t => t.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task AddAsync(TaskCard task, CancellationToken cancellationToken = default) =>
        await dbContext.TaskCards.AddAsync(task, cancellationToken);

    public void Remove(TaskCard task) => dbContext.TaskCards.Remove(task);

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        await dbContext.SaveChangesAsync(cancellationToken);
}
