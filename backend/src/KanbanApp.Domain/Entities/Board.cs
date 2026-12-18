using KanbanApp.Domain.Exceptions;

namespace KanbanApp.Domain.Entities;

public class Board
{
    public const int MaxNameLength = 120;
    public const int MaxDescriptionLength = 500;

    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string? Description { get; private set; }
    public DateTime CreatedAt { get; private set; }

    private readonly List<ColumnList> _columns = [];
    public IReadOnlyCollection<ColumnList> Columns => _columns.AsReadOnly();

    private Board() { }

    public Board(string name, string? description = null, Guid? id = null)
    {
        Id = id ?? Guid.NewGuid();
        UpdateDetails(name, description);
        CreatedAt = DateTime.UtcNow;
    }

    public void UpdateDetails(string name, string? description)
    {
        var normalizedName = name?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(normalizedName))
        {
            throw new DomainValidationException("El nombre del tablero es obligatorio.");
        }

        if (normalizedName.Length > MaxNameLength)
        {
            throw new DomainValidationException($"El nombre del tablero no puede superar los {MaxNameLength} caracteres.");
        }

        var normalizedDescription = string.IsNullOrWhiteSpace(description) ? null : description.Trim();
        if (normalizedDescription is not null && normalizedDescription.Length > MaxDescriptionLength)
        {
            throw new DomainValidationException($"La descripción del tablero no puede superar los {MaxDescriptionLength} caracteres.");
        }

        Name = normalizedName;
        Description = normalizedDescription;
    }
}
