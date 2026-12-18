using KanbanApp.Domain.Exceptions;

namespace KanbanApp.Domain.Entities;

public class ColumnList
{
    public const int MaxTitleLength = 100;

    public Guid Id { get; private set; }
    public Guid BoardId { get; private set; }
    public string Title { get; private set; } = string.Empty;
    public int Position { get; private set; }
    public DateTime CreatedAt { get; private set; }

    public Board? Board { get; private set; }

    private readonly List<TaskCard> _tasks = [];
    public IReadOnlyCollection<TaskCard> Tasks => _tasks.AsReadOnly();

    private ColumnList() { }

    public ColumnList(Guid boardId, string title, int position, Guid? id = null)
    {
        if (boardId == Guid.Empty)
        {
            throw new DomainValidationException("La columna debe estar asociada a un tablero válido.");
        }

        Id = id ?? Guid.NewGuid();
        BoardId = boardId;
        Rename(title);
        UpdatePosition(position);
        CreatedAt = DateTime.UtcNow;
    }

    public void Rename(string title)
    {
        var normalizedTitle = title?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(normalizedTitle))
        {
            throw new DomainValidationException("El título de la columna es obligatorio.");
        }

        if (normalizedTitle.Length > MaxTitleLength)
        {
            throw new DomainValidationException($"El título de la columna no puede superar los {MaxTitleLength} caracteres.");
        }

        Title = normalizedTitle;
    }

    public void UpdatePosition(int position)
    {
        if (position < 0)
        {
            throw new DomainValidationException("La posición de la columna no puede ser negativa.");
        }

        Position = position;
    }
}
