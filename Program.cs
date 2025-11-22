using System.Net.WebSockets;
using System.Text;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);

// Add services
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

app.UseAuthorization();
app.MapControllers();


// ==============================
//   🟢 WEBSOCKET CHAT SERVER
// ==============================

var clients = new List<WebSocket>(); // Store all connected clients

app.Map("/ws", async (HttpContext context) =>
{
    if (!context.WebSockets.IsWebSocketRequest)
    {
        context.Response.StatusCode = 400;
        return;
    }

    var ws = await context.WebSockets.AcceptWebSocketAsync();
    clients.Add(ws);

    Console.WriteLine("Client connected. Total clients: " + clients.Count);

    var buffer = new byte[1024 * 4];

    while (ws.State == WebSocketState.Open)
    {
        var result = await ws.ReceiveAsync(new ArraySegment<byte>(buffer), CancellationToken.None);

        if (result.MessageType == WebSocketMessageType.Close)
        {
            clients.Remove(ws);
            Console.WriteLine("Client disconnected. Total clients: " + clients.Count);
            await ws.CloseAsync(WebSocketCloseStatus.NormalClosure, "", CancellationToken.None);
            break;
        }

        // Convert message to string
        var msgString = Encoding.UTF8.GetString(buffer, 0, result.Count);

        Console.WriteLine("Received: " + msgString);

        // Broadcast to all clients
        foreach (var client in clients.Where(c => c.State == WebSocketState.Open))
        {
            await client.SendAsync(
                Encoding.UTF8.GetBytes(msgString),
                WebSocketMessageType.Text,
                true,
                CancellationToken.None
            );
        }
    }
});

app.Run();
