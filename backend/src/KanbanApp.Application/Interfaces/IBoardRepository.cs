using KanbanApp.Domain.Entities;

namespace KanbanApp.Application.Interfaces;

public interface IBoardRepository
{
    Task<IReadOnlyList<Board>> GetAllWithStatsAsync(CancellationToken cancellationToken = default);
    Task<Board?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default);
    Task<Board?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task AddAsync(Board board, CancellationToken cancellationToken = default);
    void Remove(Board board);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
