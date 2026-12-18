using KanbanApp.Application.DTOs;
using KanbanApp.Application.Interfaces;
using KanbanApp.Domain.Entities;
using KanbanApp.Domain.Exceptions;

namespace KanbanApp.Application.Services;

public sealed class TaskService(
    IColumnRepository columnRepository,
    ITaskRepository taskRepository) : ITaskService
{
    public async Task<TaskCardDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la tarjeta con identificador '{id}'.");

        return MapToDto(task);
    }

    public async Task<TaskCardDto> CreateAsync(CreateTaskDto dto, CancellationToken cancellationToken = default)
    {
        if (!await columnRepository.ExistsAsync(dto.ColumnId, cancellationToken))
        {
            throw new NotFoundException($"No se encontró la columna con identificador '{dto.ColumnId}'.");
        }

        var existingTasks = await taskRepository.GetByColumnIdOrderedAsync(dto.ColumnId, cancellationToken);
        var nextPosition = existingTasks.Count;

        var task = new TaskCard(
            dto.ColumnId,
            dto.Title,
            dto.Description,
            dto.Priority,
            dto.DueDate,
            nextPosition);

        await taskRepository.AddAsync(task, cancellationToken);
        await taskRepository.SaveChangesAsync(cancellationToken);

        return MapToDto(task);
    }

    public async Task<TaskCardDto> UpdateAsync(Guid id, UpdateTaskDto dto, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la tarjeta con identificador '{id}'.");

        task.UpdateDetails(dto.Title, dto.Description, dto.Priority, dto.DueDate);

        if (dto.ColumnId.HasValue && dto.ColumnId.Value != task.ColumnId)
        {
            await MoveTaskInternalAsync(task, dto.ColumnId.Value, null, cancellationToken);
        }

        await taskRepository.SaveChangesAsync(cancellationToken);

        return MapToDto(task);
    }

    public async Task<TaskCardDto> MoveAsync(Guid id, MoveTaskDto dto, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la tarjeta con identificador '{id}'.");

        await MoveTaskInternalAsync(task, dto.TargetColumnId, dto.TargetPosition, cancellationToken);
        await taskRepository.SaveChangesAsync(cancellationToken);

        return MapToDto(task);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var task = await taskRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la tarjeta con identificador '{id}'.");

        var columnId = task.ColumnId;
        taskRepository.Remove(task);
        await taskRepository.SaveChangesAsync(cancellationToken);

        var remaining = await taskRepository.GetByColumnIdOrderedAsync(columnId, cancellationToken);
        for (var i = 0; i < remaining.Count; i++)
        {
            remaining[i].UpdatePosition(i);
        }

        await taskRepository.SaveChangesAsync(cancellationToken);
    }

    private async Task MoveTaskInternalAsync(
        TaskCard task,
        Guid targetColumnId,
        int? targetPosition,
        CancellationToken cancellationToken)
    {
        if (!await columnRepository.ExistsAsync(targetColumnId, cancellationToken))
        {
            throw new NotFoundException($"No se encontró la columna de destino con identificador '{targetColumnId}'.");
        }

        if (targetPosition.HasValue && targetPosition.Value < 0)
        {
            throw new DomainValidationException("La posición de destino no puede ser negativa.");
        }

        var sourceColumnId = task.ColumnId;

        if (sourceColumnId == targetColumnId)
        {
            var tasks = await taskRepository.GetByColumnIdOrderedAsync(sourceColumnId, cancellationToken);
            tasks.RemoveAll(t => t.Id == task.Id);

            var insertIndex = targetPosition.HasValue
                ? Math.Clamp(targetPosition.Value, 0, tasks.Count)
                : tasks.Count;

            tasks.Insert(insertIndex, task);

            for (var i = 0; i < tasks.Count; i++)
            {
                tasks[i].UpdatePosition(i);
            }
        }
        else
        {
            var sourceTasks = await taskRepository.GetByColumnIdOrderedAsync(sourceColumnId, cancellationToken);
            sourceTasks.RemoveAll(t => t.Id == task.Id);
            for (var i = 0; i < sourceTasks.Count; i++)
            {
                sourceTasks[i].UpdatePosition(i);
            }

            var targetTasks = await taskRepository.GetByColumnIdOrderedAsync(targetColumnId, cancellationToken);
            var insertIndex = targetPosition.HasValue
                ? Math.Clamp(targetPosition.Value, 0, targetTasks.Count)
                : targetTasks.Count;

            task.MoveTo(targetColumnId, insertIndex);
            targetTasks.Insert(insertIndex, task);

            for (var i = 0; i < targetTasks.Count; i++)
            {
                if (targetTasks[i].Id == task.Id)
                {
                    targetTasks[i].MoveTo(targetColumnId, i);
                }
                else
                {
                    targetTasks[i].UpdatePosition(i);
                }
            }
        }
    }

    private static TaskCardDto MapToDto(TaskCard task) =>
        new(
            task.Id,
            task.ColumnId,
            task.Title,
            task.Description,
            task.Priority,
            task.DueDate,
            task.Position,
            task.CreatedAt,
            task.UpdatedAt);
}
