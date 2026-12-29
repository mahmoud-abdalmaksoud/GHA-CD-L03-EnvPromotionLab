using System.Diagnostics;
using System.Text.Json;
using Microsoft.AspNetCore.Diagnostics.HealthChecks;
using Microsoft.Extensions.Diagnostics.HealthChecks;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddHealthChecks()
    .AddCheck("self", () => HealthCheckResult.Healthy("Process is alive"), tags: ["live"])
    .AddCheck("readiness_dependency", () =>
    {
        var simulateDown = string.Equals(
            Environment.GetEnvironmentVariable("SIMULATE_DEP_DOWN"),
            "true",
            StringComparison.OrdinalIgnoreCase);

        return simulateDown
            ? HealthCheckResult.Unhealthy("Simulated dependency outage (SIMULATE_DEP_DOWN=true)")
            : HealthCheckResult.Healthy("All dependencies ready");
    }, tags: ["ready"]);

var app = builder.Build();

var startedAtUtc = DateTimeOffset.UtcNow;
long requestCounter = 0;

app.Use(async (context, next) =>
{
    Interlocked.Increment(ref requestCounter);
    await next();
});

var sampleEvents = new[]
{
    new EventItem(1, "DevOps Summit Cairo 2026", "Cairo International Conference Center", "2026-06-15", 120.00m, 45),
    new EventItem(2, "Cloud-Native & GitHub Actions Live", "Alexandria Bibliotheca Hall", "2026-07-22", 85.00m, 120),
    new EventItem(3, "Continuous Delivery Architecture Workshop", "Smart Village Tech Hub", "2026-09-10", 150.00m, 30)
};

app.MapGet("/api/events", () => Results.Ok(sampleEvents));

app.MapGet("/api/version", (IConfiguration config) =>
{
    var payload = new
    {
        service = "TicketFlow.Api",
        version = config["APP_VERSION"] ?? "0.0.0-local",
        commitSha = config["APP_COMMIT_SHA"] ?? "local-dev",
        environment = config["ASPNETCORE_ENVIRONMENT"] ?? app.Environment.EnvironmentName,
        logLevel = config["Logging:LogLevel:Default"] ?? config["LOG_LEVEL"] ?? "Information",
        maxTicketsPerOrder = int.TryParse(config["TicketFlow:MaxTicketsPerOrder"], out var max) ? max : 5,
        featureBannerText = config["TicketFlow:FeatureBannerText"] ?? "Standard Release",
        hostname = Environment.MachineName,
        timestampUtc = DateTimeOffset.UtcNow
    };
    return Results.Ok(payload);
});

app.MapGet("/metrics", () =>
{
    using var proc = Process.GetCurrentProcess();
    return Results.Ok(new
    {
        workingSetMb = Math.Round(proc.WorkingSet64 / (1024.0 * 1024.0), 2),
        uptimeSeconds = Math.Round((DateTimeOffset.UtcNow - startedAtUtc).TotalSeconds, 1),
        requestCount = Interlocked.Read(ref requestCounter)
    });
});

static Task WriteHealthJson(HttpContext context, HealthReport report)
{
    context.Response.ContentType = "application/json; charset=utf-8";
    var payload = new
    {
        status = report.Status.ToString(),
        checks = report.Entries.Select(e => new
        {
            name = e.Key,
            status = e.Value.Status.ToString(),
            description = e.Value.Description
        })
    };
    return context.Response.WriteAsync(JsonSerializer.Serialize(payload));
}

app.MapHealthChecks("/health/live", new HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("live"),
    ResponseWriter = WriteHealthJson
});

app.MapHealthChecks("/health/ready", new HealthCheckOptions
{
    Predicate = check => check.Tags.Contains("ready"),
    ResponseWriter = WriteHealthJson
});

app.Run();

public record EventItem(int Id, string Title, string Venue, string Date, decimal PriceUsd, int AvailableTickets);

public partial class Program { }
