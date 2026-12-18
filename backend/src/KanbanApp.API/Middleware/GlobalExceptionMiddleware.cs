using System.Net;
using System.Text.Json;
using KanbanApp.Domain.Exceptions;

namespace KanbanApp.API.Middleware;

public sealed class GlobalExceptionMiddleware(
    RequestDelegate next,
    ILogger<GlobalExceptionMiddleware> logger)
{
    private static readonly JsonSerializerOptions SerializerOptions = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase
    };

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            await HandleExceptionAsync(context, ex);
        }
    }

    private async Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        var (statusCode, title, detail) = exception switch
        {
            DomainValidationException validationEx => (
                HttpStatusCode.BadRequest,
                "Error de validación de negocio",
                validationEx.Message),

            NotFoundException notFoundEx => (
                HttpStatusCode.NotFound,
                "Recurso no encontrado",
                notFoundEx.Message),

            ArgumentException argumentEx => (
                HttpStatusCode.BadRequest,
                "Solicitud inválida",
                argumentEx.Message),

            JsonException => (
                HttpStatusCode.BadRequest,
                "Formato JSON inválido",
                "El cuerpo de la solicitud contiene datos con un formato no válido."),

            _ => (
                HttpStatusCode.InternalServerError,
                "Error interno del servidor",
                "Ocurrió un error inesperado al procesar la solicitud.")
        };

        if (statusCode == HttpStatusCode.InternalServerError)
        {
            logger.LogError(exception, "Error no controlado. TraceId: {TraceId}", context.TraceIdentifier);
        }
        else
        {
            logger.LogWarning("Solicitud rechazada ({StatusCode}): {Message}", (int)statusCode, exception.Message);
        }

        context.Response.ContentType = "application/json";
        context.Response.StatusCode = (int)statusCode;

        var payload = new
        {
            status = (int)statusCode,
            title,
            detail,
            traceId = context.TraceIdentifier,
            timestamp = DateTime.UtcNow
        };

        await context.Response.WriteAsync(JsonSerializer.Serialize(payload, SerializerOptions));
    }
}
