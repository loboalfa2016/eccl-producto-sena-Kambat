using KanbanApp.Application.Interfaces;
using KanbanApp.Application.Services;
using Microsoft.Extensions.DependencyInjection;

namespace KanbanApp.Application;

public static class DependencyInjection
{
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        services.AddScoped<IBoardService, BoardService>();
        services.AddScoped<IColumnService, ColumnService>();
        services.AddScoped<ITaskService, TaskService>();

        return services;
    }
}
