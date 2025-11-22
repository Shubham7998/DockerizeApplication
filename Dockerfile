# Base image for running the app
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS base
WORKDIR /app

# Expose your API port
EXPOSE 8080

# Set environment so Program.cs disables HTTPS redirection
ENV ASPNETCORE_ENVIRONMENT=Docker

# ---------------------------------------------------------

# Build image
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY ["WebApplication1.csproj", "./"]
RUN dotnet restore "WebApplication1.csproj"

COPY . .
RUN dotnet build "WebApplication1.csproj" -c Release -o /app/build

# ---------------------------------------------------------

# Publish image
FROM build AS publish
RUN dotnet publish "WebApplication1.csproj" -c Release -o /app/publish /p:UseAppHost=false

# ---------------------------------------------------------

# Final runtime container
FROM base AS final
WORKDIR /app
COPY --from=publish /app/publish .

ENTRYPOINT ["dotnet", "WebApplication1.dll"]
