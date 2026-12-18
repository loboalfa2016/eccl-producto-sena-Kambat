using KanbanApp.Application.DTOs;
using KanbanApp.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace KanbanApp.API.Controllers;

[ApiController]
[Route("api/boards")]
[Produces("application/json")]
public sealed class BoardsController(IBoardService boardService) : ControllerBase
{
    /// <summary>Lista todos los tableros Kanban con resumen de columnas y tareas.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<BoardSummaryDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<BoardSummaryDto>>> GetAll(CancellationToken cancellationToken)
    {
        var boards = await boardService.GetAllAsync(cancellationToken);
        return Ok(boards);
    }

    /// <summary>Obtiene el detalle completo de un tablero con sus columnas y tarjetas ordenadas.</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(BoardDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<BoardDetailDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var board = await boardService.GetByIdAsync(id, cancellationToken);
        return Ok(board);
    }

    /// <summary>Crea un nuevo tablero Kanban (opcionalmente con columnas iniciales).</summary>
    [HttpPost]
    [ProducesResponseType(typeof(BoardDetailDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    public async Task<ActionResult<BoardDetailDto>> Create([FromBody] CreateBoardDto dto, CancellationToken cancellationToken)
    {
        var created = await boardService.CreateAsync(dto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Actualiza el nombre y descripción de un tablero existente.</summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(BoardDetailDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<BoardDetailDto>> Update(Guid id, [FromBody] UpdateBoardDto dto, CancellationToken cancellationToken)
    {
        var updated = await boardService.UpdateAsync(id, dto, cancellationToken);
        return Ok(updated);
    }

    /// <summary>Elimina un tablero y todas sus columnas y tarjetas asociadas.</summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await boardService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
