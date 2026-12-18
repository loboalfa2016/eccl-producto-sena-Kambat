using KanbanApp.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace KanbanApp.Infrastructure.Persistence;

public sealed class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Board> Boards => Set<Board>();
    public DbSet<ColumnList> Columns => Set<ColumnList>();
    public DbSet<TaskCard> TaskCards => Set<TaskCard>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);
    }
}
