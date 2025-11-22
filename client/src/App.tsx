import React, { useEffect, useState } from "react";

function App() {
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [username, setUsername] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    const socket = new WebSocket("ws://localhost:5028/ws");
    setWs(socket);

    socket.onopen = () => console.log("Connected to chat server");

    socket.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      setMessages((prev) => [...prev, msg]);
    };

    socket.onclose = () => console.log("Disconnected");

    return () => socket.close();
  }, []);

  const sendMessage = () => {
    if (!ws || ws.readyState !== WebSocket.OPEN) return;

    const msgObject = { user: username, message: message };

    ws.send(JSON.stringify(msgObject));
    setMessage("");
  };

  return (
    <div style={{ padding: 20 }}>
      <h2>🔵 Real-Time Chat App (WebSockets)</h2>

      <input
        placeholder="Your name"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        style={{ padding: 8, width: "200px", marginRight: 10 }}
      />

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
