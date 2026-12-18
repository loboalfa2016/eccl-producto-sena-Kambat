using KanbanApp.Application.DTOs;

namespace KanbanApp.Application.Interfaces;

public interface ITaskService
{
    Task<TaskCardDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<TaskCardDto> CreateAsync(CreateTaskDto dto, CancellationToken cancellationToken = default);
    Task<TaskCardDto> UpdateAsync(Guid id, UpdateTaskDto dto, CancellationToken cancellationToken = default);
    Task<TaskCardDto> MoveAsync(Guid id, MoveTaskDto dto, CancellationToken cancellationToken = default);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
