using KanbanApp.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace KanbanApp.Infrastructure.Persistence.Configurations;

public sealed class ColumnListConfiguration : IEntityTypeConfiguration<ColumnList>
{
    public void Configure(EntityTypeBuilder<ColumnList> builder)
    {
        builder.ToTable("columns");

        builder.HasKey(c => c.Id);
        builder.Property(c => c.Id)
            .HasColumnName("id")
            .ValueGeneratedNever();

        builder.Property(c => c.BoardId)
            .HasColumnName("board_id")
            .IsRequired();

        builder.Property(c => c.Title)
            .HasColumnName("title")
            .HasMaxLength(ColumnList.MaxTitleLength)
            .IsRequired();

        builder.Property(c => c.Position)
            .HasColumnName("position")
            .IsRequired();

        builder.Property(c => c.CreatedAt)
            .HasColumnName("created_at")
            .IsRequired();

        builder.HasIndex(c => new { c.BoardId, c.Position })
            .HasDatabaseName("ix_columns_board_id_position");

        builder.HasMany(c => c.Tasks)
            .WithOne(t => t.Column)
            .HasForeignKey(t => t.ColumnId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.Navigation(c => c.Tasks)
            .UsePropertyAccessMode(PropertyAccessMode.Field);
    }
}
