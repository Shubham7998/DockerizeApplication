import React, { useEffect, useState } from "react";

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

  useEffect(() => {
    console.log("🟡 Attempting to connect WebSocket...");

    const socket = new WebSocket("wss://localhost:8080/ws");

    socket.onopen = () => {
      console.log("🟢 WebSocket CONNECTED");
    };

    socket.onerror = (err) => {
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
      console.log("🔴 WebSocket DISCONNECTED");
    };

    setWs(socket);

    // cleanup on unmount
    return () => {
      console.log("⚫ Closing WebSocket from frontend");
      socket.close();
    };
  }, []);

  const sendMessage = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) {
      console.log("❌ Cannot send message: WebSocket not connected");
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
    </div>
  );
}

export default App;
