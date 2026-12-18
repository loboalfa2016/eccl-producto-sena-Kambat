namespace KanbanApp.Application.DTOs;

public sealed record BoardSummaryDto(
    Guid Id,
    string Name,
    string? Description,
    DateTime CreatedAt,
    int ColumnCount,
    int TaskCount);

public sealed record BoardDetailDto(
    Guid Id,
    string Name,
    string? Description,
    DateTime CreatedAt,
    IReadOnlyList<ColumnListDto> Columns);

public sealed record CreateBoardDto(
    string Name,
    string? Description = null,
    bool CreateDefaultColumns = true);

public sealed record UpdateBoardDto(
    string Name,
    string? Description = null);
