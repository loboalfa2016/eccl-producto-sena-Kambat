using KanbanApp.Domain.Enums;

namespace KanbanApp.Application.DTOs;

public sealed record TaskCardDto(
    Guid Id,
    Guid ColumnId,
    string Title,
    string? Description,
    TaskPriority Priority,
    DateTime? DueDate,
    int Position,
    DateTime CreatedAt,
    DateTime UpdatedAt);

public sealed record CreateTaskDto(
    Guid ColumnId,
    string Title,
    string? Description = null,
    TaskPriority Priority = TaskPriority.Medium,
    DateTime? DueDate = null);

public sealed record UpdateTaskDto(
    string Title,
    string? Description,
    TaskPriority Priority,
    DateTime? DueDate,
    Guid? ColumnId = null);

public sealed record MoveTaskDto(
    Guid TargetColumnId,
    int? TargetPosition = null);
