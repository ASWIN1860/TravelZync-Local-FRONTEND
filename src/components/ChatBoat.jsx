import React, { useState } from "react";
import { chatBotAPI } from "../api/fetchApi";
import "./Chatbot.css";

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! How can I assist you today?" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input;

    // 1️⃣ Show user message
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInput("");

    // 2️⃣ Show typing indicator
    setIsTyping(true);
    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: "Typing…" },
    ]);

    try {
      const response = await chatBotAPI(userMessage);

      // 3️⃣ Replace typing indicator with actual reply
      setMessages((prev) => {
        const updated = [...prev];
        updated.pop(); // remove "Typing…"
        return [
          ...updated,
          { sender: "bot", text: response.data.answer },
        ];
      });
    } catch (error) {
      console.error(error);
      setMessages((prev) => {
        const updated = [...prev];
        updated.pop();
        return [
          ...updated,
          { sender: "bot", text: "⚠️ Server error" },
        ];
      });
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="chat-wrapper">
      <div className="chat-container">
        <div className="chat-header">🤖 TravelSync AI</div>

        <div className="chat-body">
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
        </div>

        <div className="chat-footer">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Ask in English or Malayalam"
            disabled={isTyping}
          />
          <button onClick={sendMessage} disabled={isTyping}>
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;
