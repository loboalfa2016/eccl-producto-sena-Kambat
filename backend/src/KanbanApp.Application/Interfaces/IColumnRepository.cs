using KanbanApp.Domain.Entities;

namespace KanbanApp.Application.Interfaces;

public interface IColumnRepository
{
    Task<IReadOnlyList<ColumnList>> GetByBoardIdAsync(Guid boardId, CancellationToken cancellationToken = default);
    Task<ColumnList?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<ColumnList?> GetByIdWithTasksAsync(Guid id, CancellationToken cancellationToken = default);
    Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default);
    Task AddAsync(ColumnList column, CancellationToken cancellationToken = default);
    Task AddRangeAsync(IEnumerable<ColumnList> columns, CancellationToken cancellationToken = default);
    void Remove(ColumnList column);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
