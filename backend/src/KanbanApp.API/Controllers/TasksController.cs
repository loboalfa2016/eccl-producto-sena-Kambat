using KanbanApp.Application.DTOs;
using KanbanApp.Application.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace KanbanApp.API.Controllers;

[ApiController]
[Route("api/tasks")]
[Produces("application/json")]
public sealed class TasksController(ITaskService taskService) : ControllerBase
{
    /// <summary>Obtiene una tarjeta de tarea por su identificador.</summary>
    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(TaskCardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskCardDto>> GetById(Guid id, CancellationToken cancellationToken)
    {
        var task = await taskService.GetByIdAsync(id, cancellationToken);
        return Ok(task);
    }

    /// <summary>Crea una nueva tarjeta dentro de una columna.</summary>
    [HttpPost]
    [ProducesResponseType(typeof(TaskCardDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskCardDto>> Create([FromBody] CreateTaskDto dto, CancellationToken cancellationToken)
    {
        var created = await taskService.CreateAsync(dto, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    /// <summary>Actualiza los detalles de una tarjeta existente (y opcionalmente su columna).</summary>
    [HttpPut("{id:guid}")]
    [ProducesResponseType(typeof(TaskCardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskCardDto>> Update(
        Guid id,
        [FromBody] UpdateTaskDto dto,
        CancellationToken cancellationToken)
    {
        var updated = await taskService.UpdateAsync(id, dto, cancellationToken);
        return Ok(updated);
    }

    /// <summary>Mueve una tarjeta a otra columna y/o posición manteniendo el orden consistente.</summary>
    [HttpPatch("{id:guid}/move")]
    [ProducesResponseType(typeof(TaskCardDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<TaskCardDto>> Move(
        Guid id,
        [FromBody] MoveTaskDto dto,
        CancellationToken cancellationToken)
    {
        var moved = await taskService.MoveAsync(id, dto, cancellationToken);
        return Ok(moved);
    }

    /// <summary>Elimina una tarjeta y reordena las restantes en su columna.</summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        await taskService.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
