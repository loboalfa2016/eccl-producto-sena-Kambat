using KanbanApp.Domain.Entities;
using KanbanApp.Domain.Enums;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace KanbanApp.Infrastructure.Persistence.Configurations;

public sealed class TaskCardConfiguration : IEntityTypeConfiguration<TaskCard>
{
    public void Configure(EntityTypeBuilder<TaskCard> builder)
    {
        builder.ToTable("task_cards");

        builder.HasKey(t => t.Id);
        builder.Property(t => t.Id)
            .HasColumnName("id")
            .ValueGeneratedNever();

        builder.Property(t => t.ColumnId)
            .HasColumnName("column_id")
            .IsRequired();

        builder.Property(t => t.Title)
            .HasColumnName("title")
            .HasMaxLength(TaskCard.MaxTitleLength)
            .IsRequired();

        builder.Property(t => t.Description)
            .HasColumnName("description")
            .HasMaxLength(TaskCard.MaxDescriptionLength);

        builder.Property(t => t.Priority)
            .HasColumnName("priority")
            .HasConversion<string>()
            .HasMaxLength(20)
            .HasDefaultValue(TaskPriority.Medium)
            .IsRequired();

        builder.Property(t => t.DueDate)
            .HasColumnName("due_date");

        builder.Property(t => t.Position)
            .HasColumnName("position")
            .IsRequired();

        builder.Property(t => t.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.Property(t => t.UpdatedAt)
            .HasColumnName("updated_at")
            .IsRequired();

        builder.HasIndex(t => new { t.ColumnId, t.Position })
            .HasDatabaseName("ix_task_cards_column_id_position");
    }
}
