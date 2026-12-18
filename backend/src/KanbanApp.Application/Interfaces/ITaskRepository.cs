using KanbanApp.Domain.Entities;

namespace KanbanApp.Application.Interfaces;

public interface ITaskRepository
{
    Task<TaskCard?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<List<TaskCard>> GetByColumnIdOrderedAsync(Guid columnId, CancellationToken cancellationToken = default);
    Task AddAsync(TaskCard task, CancellationToken cancellationToken = default);
    void Remove(TaskCard task);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
