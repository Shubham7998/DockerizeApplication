using System.Net.WebSockets;
using System.Text;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// 🔐 Load HTTPS certificate settings from appsettings.json
builder.WebHost.ConfigureKestrel(options =>
{
    options.Configure(builder.Configuration.GetSection("Kestrel"));
});

builder.Services.AddControllers();
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:3000")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Middleware
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseWebSockets();
app.UseCors("AllowReactApp");
app.MapControllers();


var clients = new Dictionary<Guid, WebSocket>();

app.Map("/ws", async context =>
{
    if (!context.WebSockets.IsWebSocketRequest)
    {
        context.Response.StatusCode = 400;
        return;
    }

    var ws = await context.WebSockets.AcceptWebSocketAsync();

    var clientId = Guid.NewGuid();
    clients[clientId] = ws;

    Console.WriteLine("====================================");
    Console.WriteLine($"🟢 CLIENT CONNECTED: {clientId}");
    Console.WriteLine($"🌐 Total connected: {clients.Count}");
    Console.WriteLine("====================================");

    var buffer = new byte[4096];

    while (ws.State == WebSocketState.Open)
    {
        var result = await ws.ReceiveAsync(buffer, CancellationToken.None);

        if (result.MessageType == WebSocketMessageType.Close)
        {
            Console.WriteLine($"🔴 CLIENT DISCONNECTED: {clientId}");
            clients.Remove(clientId);
            Console.WriteLine($"🌐 Remaining clients: {clients.Count}");

            await ws.CloseAsync(WebSocketCloseStatus.NormalClosure, "Client left", CancellationToken.None);
            break;
        }

        var msgText = Encoding.UTF8.GetString(buffer, 0, result.Count);

        Console.WriteLine("------------------------------------");
        Console.WriteLine($"📨 MESSAGE RECEIVED from {clientId}:");
        Console.WriteLine(msgText);
        Console.WriteLine("------------------------------------");

        // Broadcast to all clients
        foreach (var otherClient in clients)
        {
            if (otherClient.Value.State == WebSocketState.Open)
            {
                Console.WriteLine($"📤 Sending message to {otherClient.Key}");
                await otherClient.Value.SendAsync(
                    Encoding.UTF8.GetBytes(msgText),
                    WebSocketMessageType.Text,
                    true,
                    CancellationToken.None
                );
            }
        }
    }
});

app.Run();
