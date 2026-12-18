using KanbanApp.Domain.Enums;
using KanbanApp.Domain.Exceptions;

namespace KanbanApp.Domain.Entities;

public class TaskCard
{
    public const int MaxTitleLength = 160;
    public const int MaxDescriptionLength = 2000;

    public Guid Id { get; private set; }
    public Guid ColumnId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public TaskPriority Priority { get; private set; }
    public DateTime? DueDate { get; private set; }
    public int Position { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }

    public ColumnList? Column { get; private set; }

    private TaskCard() { }

    public TaskCard(
        Guid columnId,
        string title,
        string? description,
        TaskPriority priority,
        DateTime? dueDate,
        int position,
        Guid? id = null)
    {
        if (columnId == Guid.Empty)
        {
            throw new DomainValidationException("La tarjeta debe pertenecer a una columna válida.");
        }

        Id = id ?? Guid.NewGuid();
        ColumnId = columnId;
        UpdateDetails(title, description, priority, dueDate);
        UpdatePosition(position);
        CreatedAt = DateTime.UtcNow;
        UpdatedAt = CreatedAt;
    }

    public void UpdateDetails(string title, string? description, TaskPriority priority, DateTime? dueDate)
    {
        var normalizedTitle = title?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(normalizedTitle))
        {
            throw new DomainValidationException("El título de la tarjeta es obligatorio.");
        }

        if (normalizedTitle.Length > MaxTitleLength)
        {
            throw new DomainValidationException($"El título de la tarjeta no puede superar los {MaxTitleLength} caracteres.");
        }

        var normalizedDescription = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        if (normalizedDescription is not null && normalizedDescription.Length > MaxDescriptionLength)
        {
            throw new DomainValidationException($"La descripción de la tarjeta no puede superar los {MaxDescriptionLength} caracteres.");
        }

        if (!Enum.IsDefined(priority))
        {
            throw new DomainValidationException("La prioridad especificada no es válida.");
        }

        Title = normalizedTitle;
        Description = normalizedDescription;
        Priority = priority;
        DueDate = dueDate.HasValue
            ? DateTime.SpecifyKind(dueDate.Value.ToUniversalTime(), DateTimeKind.Utc)
            : null;
        UpdatedAt = DateTime.UtcNow;
    }

    public void MoveTo(Guid targetColumnId, int targetPosition)
    {
        if (targetColumnId == Guid.Empty)
        {
            throw new DomainValidationException("La columna de destino debe ser válida.");
        }

        ColumnId = targetColumnId;
        UpdatePosition(targetPosition);
    }

    public void UpdatePosition(int position)
    {
        if (position < 0)
        {
            throw new DomainValidationException("La posición de la tarjeta no puede ser negativa.");
        }

        Position = position;
        UpdatedAt = DateTime.UtcNow;
    }
}
