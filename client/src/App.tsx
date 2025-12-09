import React, { useEffect, useState } from "react";
import { weatherAPI } from "./api/services";

// Define message shape
interface ChatMessage {
  user: string;
  message: string;
}

function App() {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");
  const [forecasts, setForecasts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log("🟡 Attempting to connect WebSocket...");

    const socket = new WebSocket("ws://localhost:5028/ws");

    socket.onopen = () => {
      localStorage.removeItem("internetStatus");
      console.log("🟢 WebSocket CONNECTED");
      setWs(socket);
    };

    socket.onerror = (err) => {
      localStorage.setItem("internetStatus", "offline");
      console.log("❌ WebSocket ERROR:", err);
    };

    socket.onmessage = (event: MessageEvent) => {
      console.log("📩 Server sent message:", event.data);

      try {
        const msg: ChatMessage = JSON.parse(event.data);
        console.log("📥 Parsed message:", msg);

        setMessages((prev) => [...prev, msg]);
      } catch (error) {
        console.log("❌ Error parsing message:", error);
      }
    };

    socket.onclose = () => {
      localStorage.setItem("internetStatus", "offline");
      console.log("🔴 WebSocket DISCONNECTED");
      setWs(null);
    };

    // cleanup on unmount
    return () => {
      console.log("⚫ Closing WebSocket from frontend");
      socket.close();
    };
  }, []);

  // Fetch weather forecasts using axios interceptor
  const fetchForecasts = async () => {
    setLoading(true);
    try {
      const response = await weatherAPI.getForecasts();
      setForecasts(response.data);
      console.log("✅ Forecasts loaded:", response.data);
    } catch (error) {
      console.error("Error fetching forecasts:", error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = () => {
    if (!username.trim()) {
      console.log("❌ Please enter a username");
      return;
    }
    if (!message.trim()) {
      console.log("❌ Please enter a message");
      return;
    }
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.log("❌ Cannot send message: WebSocket not connected. State:", ws?.readyState);
      return;
    }

    const msg: ChatMessage = {
      user: username,
      message: message,
    };

    console.log("📤 Sending message:", msg);

    ws.send(JSON.stringify(msg));
    setMessage("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🔵 Real-Time Chat App (WebSockets)</h2>

      {/* Username */}
      <input
        placeholder="Your name"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={{ padding: 8, width: "200px", marginRight: 10 }}
      />

      {/* Chat Window */}
      <div
        style={{
          marginTop: 20,
          padding: 10,
          height: 300,
          width: "70%",
          border: "1px solid #ccc",
          overflowY: "scroll",
        }}
      >
        {messages.map((m, i) => (
          <div key={i}>
            <strong>{m.user}: </strong> {m.message}
          </div>
        ))}
      </div>

      {/* Message Input */}
      <div style={{ marginTop: 20 }}>
        <input
          placeholder="Type message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          style={{ padding: 8, width: "300px", marginRight: 10 }}
        />

        <button onClick={sendMessage} style={{ padding: "8px 16px" }}>
          Send
        </button>
      </div>

      {/* Weather Forecasts Section */}
      <div style={{ marginTop: 40, padding: 20, border: "1px solid #ddd" }}>
        <h3>📅 Weather Forecasts (via Axios Interceptor)</h3>
        <button onClick={fetchForecasts} style={{ padding: "8px 16px", marginBottom: 10 }}>
          {loading ? "Loading..." : "Fetch Forecasts"}
        </button>

        {forecasts.length > 0 && (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid #ccc" }}>
                <th style={{ textAlign: "left", padding: 8 }}>Date</th>
                <th style={{ textAlign: "left", padding: 8 }}>Temp (°C)</th>
                <th style={{ textAlign: "left", padding: 8 }}>Summary</th>
              </tr>
            </thead>
            <tbody>
              {forecasts.map((f, i) => (
                <tr key={i} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: 8 }}>{f.date}</td>
                  <td style={{ padding: 8 }}>{f.temperatureC}</td>
                  <td style={{ padding: 8 }}>{f.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default App;
