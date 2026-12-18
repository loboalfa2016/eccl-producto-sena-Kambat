using KanbanApp.Application.DTOs;
using KanbanApp.Application.Interfaces;
using KanbanApp.Domain.Entities;
using KanbanApp.Domain.Exceptions;

namespace KanbanApp.Application.Services;

public sealed class BoardService(
    IBoardRepository boardRepository,
    IColumnRepository columnRepository) : IBoardService
{
    private static readonly string[] DefaultColumnTitles = ["Por hacer", "En progreso", "Hecho"];

    public async Task<IReadOnlyList<BoardSummaryDto>> GetAllAsync(CancellationToken cancellationToken = default)
    {
        var boards = await boardRepository.GetAllWithStatsAsync(cancellationToken);

        return boards
            .Select(board => new BoardSummaryDto(
                board.Id,
                board.Name,
                board.Description,
                board.CreatedAt,
                board.Columns.Count,
                board.Columns.Sum(c => c.Tasks.Count)))
            .ToList();
    }

    public async Task<BoardDetailDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var board = await boardRepository.GetByIdWithDetailsAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró el tablero con identificador '{id}'.");

        return MapToDetailDto(board);
    }

    public async Task<BoardDetailDto> CreateAsync(CreateBoardDto dto, CancellationToken cancellationToken = default)
    {
        var board = new Board(dto.Name, dto.Description);
        await boardRepository.AddAsync(board, cancellationToken);

        if (dto.CreateDefaultColumns)
        {
            var defaultColumns = DefaultColumnTitles
                .Select((title, index) => new ColumnList(board.Id, title, index))
                .ToList();

            await columnRepository.AddRangeAsync(defaultColumns, cancellationToken);
        }

        await boardRepository.SaveChangesAsync(cancellationToken);

        var created = await boardRepository.GetByIdWithDetailsAsync(board.Id, cancellationToken)
            ?? throw new NotFoundException($"No se pudo cargar el tablero recién creado '{board.Id}'.");

        return MapToDetailDto(created);
    }

    public async Task<BoardDetailDto> UpdateAsync(Guid id, UpdateBoardDto dto, CancellationToken cancellationToken = default)
    {
        var board = await boardRepository.GetByIdWithDetailsAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró el tablero con identificador '{id}'.");

        board.UpdateDetails(dto.Name, dto.Description);
        await boardRepository.SaveChangesAsync(cancellationToken);

        return MapToDetailDto(board);
    }

    public async Task DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var board = await boardRepository.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException($"No se encontró el tablero con identificador '{id}'.");

        boardRepository.Remove(board);
        await boardRepository.SaveChangesAsync(cancellationToken);
    }

    private static BoardDetailDto MapToDetailDto(Board board) =>
        new(
            board.Id,
            board.Name,
            board.Description,
            board.CreatedAt,
            board.Columns
                .OrderBy(c => c.Position)
                .ThenBy(c => c.CreatedAt)
                .Select(c => new ColumnListDto(
                    c.Id,
                    c.BoardId,
                    c.Title,
                    c.Position,
                    c.CreatedAt,
                    c.Tasks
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
                        .ToList()))
                .ToList());
}
