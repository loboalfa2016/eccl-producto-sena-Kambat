using KanbanApp.Application.DTOs;

namespace KanbanApp.Application.Interfaces;

public interface IBoardService
{
    Task<IReadOnlyList<BoardSummaryDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<BoardDetailDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<BoardDetailDto> CreateAsync(CreateBoardDto dto, CancellationToken cancellationToken = default);
    Task<BoardDetailDto> UpdateAsync(Guid id, UpdateBoardDto dto, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
