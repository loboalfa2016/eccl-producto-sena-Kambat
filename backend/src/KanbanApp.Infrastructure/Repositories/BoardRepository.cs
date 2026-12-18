using KanbanApp.Application.Interfaces;
using KanbanApp.Domain.Entities;
using KanbanApp.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace KanbanApp.Infrastructure.Repositories;

public sealed class BoardRepository(AppDbContext dbContext) : IBoardRepository
{
    public async Task<IReadOnlyList<Board>> GetAllWithStatsAsync(CancellationToken cancellationToken = default) =>
        await dbContext.Boards
            .AsNoTracking()
            .Include(b => b.Columns)
                .ThenInclude(c => c.Tasks)
            .OrderBy(b => b.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<Board?> GetByIdWithDetailsAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.Boards
            .Include(b => b.Columns)
                .ThenInclude(c => c.Tasks)
            .FirstOrDefaultAsync(b => b.Id == id, cancellationToken);

    public async Task<Board?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.Boards.FirstOrDefaultAsync(b => b.Id == id, cancellationToken);

    public async Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default) =>
        await dbContext.Boards.AnyAsync(b => b.Id == id, cancellationToken);

    public async Task AddAsync(Board board, CancellationToken cancellationToken = default) =>
        await dbContext.Boards.AddAsync(board, cancellationToken);

    public void Remove(Board board) => dbContext.Boards.Remove(board);

    public async Task SaveChangesAsync(CancellationToken cancellationToken = default) =>
        await dbContext.SaveChangesAsync(cancellationToken);
}
