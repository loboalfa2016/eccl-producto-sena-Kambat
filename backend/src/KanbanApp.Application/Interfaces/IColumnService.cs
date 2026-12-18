using KanbanApp.Application.DTOs;

namespace KanbanApp.Application.Interfaces;

public interface IColumnService
{
    Task<IReadOnlyList<ColumnListDto>> GetByBoardIdAsync(Guid boardId, CancellationToken cancellationToken = default);
    Task<ColumnListDto> CreateAsync(Guid boardId, CreateColumnDto dto, CancellationToken cancellationToken = default);
    Task<ColumnListDto> UpdateAsync(Guid id, UpdateColumnDto dto, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
