using KanbanApp.Application.DTOs;
using KanbanApp.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace KanbanApp.API.Controllers;

[ApiController]
[Produces("application/json")]
public sealed class ColumnsController(IColumnService columnService) : ControllerBase
{
    /// <summary>Lista las columnas de un tablero ordenadas por posición.</summary>
    [HttpGet("api/boards/{boardId:guid}/columns")]
    [ProducesResponseType(typeof(IReadOnlyList<ColumnListDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IReadOnlyList<ColumnListDto>>> GetByBoardId(Guid boardId, CancellationToken cancellationToken)
    {
        var columns = await columnService.GetByBoardIdAsync(boardId, cancellationToken);
        return Ok(columns);
    }

    /// <summary>Crea una nueva columna al final de un tablero.</summary>
    [HttpPost("api/boards/{boardId:guid}/columns")]
    [ProducesResponseType(typeof(ColumnListDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ColumnListDto>> Create(
        Guid boardId,
        [FromBody] CreateColumnDto dto,
        CancellationToken cancellationToken)
    {
        var created = await columnService.CreateAsync(boardId, dto, cancellationToken);
        return StatusCode(StatusCodes.Status201Created, created);
    }

    /// <summary>Renombra o reordena una columna existente.</summary>
    [HttpPut("api/columns/{id:guid}")]
    [ProducesResponseType(typeof(ColumnListDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ColumnListDto>> Update(
        Guid id,
        [FromBody] UpdateColumnDto dto,
        CancellationToken cancellationToken)
    {
        var updated = await columnService.UpdateAsync(id, dto, cancellationToken);
        return Ok(updated);
    }

    /// <summary>Elimina una columna y renormaliza las posiciones de las columnas restantes.</summary>
    [HttpDelete("api/columns/{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await columnService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
