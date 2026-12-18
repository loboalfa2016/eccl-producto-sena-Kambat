using KanbanApp.Application.DTOs;
using KanbanApp.Application.Interfaces;
using KanbanApp.Domain.Entities;
using KanbanApp.Domain.Exceptions;

namespace KanbanApp.Application.Services;

public sealed class ColumnService(
    IBoardRepository boardRepository,
    IColumnRepository columnRepository) : IColumnService
{
    public async Task<IReadOnlyList<ColumnListDto>> GetByBoardIdAsync(Guid boardId, CancellationToken cancellationToken = default)
    {
        if (!await boardRepository.ExistsAsync(boardId, cancellationToken))
        {
            throw new NotFoundException($"No se encontró el tablero con identificador '{boardId}'.");
        }

        var columns = await columnRepository.GetByBoardIdAsync(boardId, cancellationToken);
        return columns.Select(MapToDto).ToList();
    }

    public async Task<ColumnListDto> CreateAsync(Guid boardId, CreateColumnDto dto, CancellationToken cancellationToken = default)
    {
        if (!await boardRepository.ExistsAsync(boardId, cancellationToken))
        {
            throw new NotFoundException($"No se encontró el tablero con identificador '{boardId}'.");
        }

        var existingColumns = await columnRepository.GetByBoardIdAsync(boardId, cancellationToken);
        var nextPosition = existingColumns.Count;

        var column = new ColumnList(boardId, dto.Title, nextPosition);
        await columnRepository.AddAsync(column, cancellationToken);
        await columnRepository.SaveChangesAsync(cancellationToken);

        return MapToDto(column);
    }

    public async Task<ColumnListDto> UpdateAsync(Guid id, UpdateColumnDto dto, CancellationToken cancellationToken = default)
    {
        var column = await columnRepository.GetByIdWithTasksAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la columna con identificador '{id}'.");

        column.Rename(dto.Title);

        if (dto.Position.HasValue)
        {
            var boardColumns = (await columnRepository.GetByBoardIdAsync(column.BoardId, cancellationToken))
                .OrderBy(c => c.Position)
                .ThenBy(c => c.CreatedAt)
                .ToList();

            boardColumns.RemoveAll(c => c.Id == column.Id);
            var clampedPosition = Math.Clamp(dto.Position.Value, 0, boardColumns.Count);
            boardColumns.Insert(clampedPosition, column);

            for (var i = 0; i < boardColumns.Count; i++)
            {
                boardColumns[i].UpdatePosition(i);
            }
        }

        await columnRepository.SaveChangesAsync(cancellationToken);

        return MapToDto(column);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var column = await columnRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró la columna con identificador '{id}'.");

        var boardId = column.BoardId;
        columnRepository.Remove(column);
        await columnRepository.SaveChangesAsync(cancellationToken);

        var remaining = (await columnRepository.GetByBoardIdAsync(boardId, cancellationToken))
            .OrderBy(c => c.Position)
            .ThenBy(c => c.CreatedAt)
            .ToList();

        for (var i = 0; i < remaining.Count; i++)
        {
            remaining[i].UpdatePosition(i);
        }

        await columnRepository.SaveChangesAsync(cancellationToken);
    }

    private static ColumnListDto MapToDto(ColumnList column) =>
        new(
            column.Id,
            column.BoardId,
            column.Title,
            column.Position,
            column.CreatedAt,
            column.Tasks
                .OrderBy(t => t.Position)
                .ThenBy(t => t.CreatedAt)
                .Select(t => new TaskCardDto(
                    t.Id,
                    t.ColumnId,
                    t.Title,
                    t.Description,
                    t.Priority,
                    t.DueDate,
                    t.Position,
                    t.CreatedAt,
                    t.UpdatedAt))
                .ToList());
}
