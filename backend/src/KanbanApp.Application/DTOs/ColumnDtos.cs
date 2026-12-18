namespace KanbanApp.Application.DTOs;

public sealed record ColumnListDto(
    Guid Id,
    Guid BoardId,
    string Title,
    int Position,
    DateTime CreatedAt,
    IReadOnlyList<TaskCardDto> Tasks);

public sealed record CreateColumnDto(
    string Title);

public sealed record UpdateColumnDto(
    string Title,
    int? Position = null);
