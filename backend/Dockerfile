# Etapa 1: Compilación y publicación con SDK .NET 10
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

COPY KanbanApp.slnx ./
COPY src/KanbanApp.Domain/KanbanApp.Domain.csproj src/KanbanApp.Domain/
COPY src/KanbanApp.Application/KanbanApp.Application.csproj src/KanbanApp.Application/
COPY src/KanbanApp.Infrastructure/KanbanApp.Infrastructure.csproj src/KanbanApp.Infrastructure/
COPY src/KanbanApp.API/KanbanApp.API.csproj src/KanbanApp.API/

RUN dotnet restore KanbanApp.slnx

COPY src/ src/
RUN dotnet publish src/KanbanApp.API/KanbanApp.API.csproj -c Release -o /app/publish /p:UseAppHost=false

# Etapa 2: Imagen liviana de ejecución ASP.NET Core 10
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app

ENV ASPNETCORE_URLS=http://+:8080
EXPOSE 8080

COPY --from=build /app/publish ./

ENTRYPOINT ["dotnet", "KanbanApp.API.dll"]
