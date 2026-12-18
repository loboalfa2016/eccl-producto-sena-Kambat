using KanbanApp.Application.Interfaces;
using KanbanApp.Domain.Entities;
using KanbanApp.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace KanbanApp.Infrastructure.Repositories;

public sealed class ColumnRepository(AppDbContext dbContext) : IColumnRepository
{
    public async Task<IReadOnlyList<ColumnList>> GetByBoardIdAsync(Guid boardId, CancellationToken cancellationToken = default) =>
        await dbContext.Columns
            .Include(c => c.Tasks)
            .Where(c => c.BoardId == boardId)
            .OrderBy(c => c.Position)
            .ThenBy(c => c.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<ColumnList?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.Columns.FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

    public async Task<ColumnList?> GetByIdWithTasksAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.Columns
            .Include(c => c.Tasks)
            .FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.Columns.AnyAsync(c => c.Id == id, cancellationToken);

    public async Task AddAsync(ColumnList column, CancellationToken cancellationToken = default) =>
        await dbContext.Columns.AddAsync(column, cancellationToken);

    public async Task AddRangeAsync(IEnumerable<ColumnList> columns, CancellationToken cancellationToken = default) =>
        await dbContext.Columns.AddRangeAsync(columns, cancellationToken);

    public void Remove(ColumnList column) => dbContext.Columns.Remove(column);

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        await dbContext.SaveChangesAsync(cancellationToken);
}
