import React, { useState, useEffect, useRef } from "react";
import { chatBotAPI } from "../api/fetchApi";
import { GoDotFill } from "react-icons/go";
import "./Chatbot.css";
import { IoArrowBackCircleSharp } from "react-icons/io5";
import { Link } from "react-router-dom";
import botImg from '../assets/images/ChatBotIcon.png'


const Chatbot = () => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! How can I assist you today?" },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  

  const chatEndRef = useRef(null);
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isTyping) return;

    const userMessage = input;
    setMessages((prev) => [...prev, { sender: "user", text: userMessage }]);
    setInput("");
    setIsTyping(true);

    setMessages((prev) => [...prev, { sender: "bot", text: "Typing..." }]);

    try {
      const response = await chatBotAPI(userMessage);
      setMessages((prev) => {
        const updated = [...prev];
        updated.pop(); // "Typing..." 
        return [...updated, { sender: "bot", text: response.data.answer }];
      });
    } catch (error) {
      console.error(error);
      setMessages((prev) => {
        const updated = [...prev];
        updated.pop();
        return [...updated, { sender: "bot", text: "⚠️ Server error. Try again." }];
      });
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
    <div className="chat-page-wrapper">
      <div className="chat-card">
        {/* Header Section */}
        <div className="chat-header-new">
          <div className="header-info">
            <span className="bot-icon">
              <img src={botImg} alt="Bot"  style={{height:'38px',width:'38px'}}/>
              </span>
            <div>
              <div className="bot-name">TravelSync AI</div>
              <div className="status-indicator">
                online <GoDotFill className="dot-green" />
              </div>
            </div>
            <div className="ms-auto">
              <Link to={'/'}><IoArrowBackCircleSharp style={{color:'#D32F2F',fontSize:'30px',}}/></Link>
            </div>
          </div>
        </div>
        

        {/* Chat Messages Area */}
        <div className="chat-content">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-bubble-wrapper ${msg.sender}`}>
              {msg.sender === "bot" && (
                <img src={botImg} alt="Bot" className="chat-avatar"/>
              )}
              <div className={`chat-bubble ${msg.sender}`}>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* Footer Input Section */}
        <div className="chat-input-area">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type in English or Malayalam..."
            disabled={isTyping}
          />
          <button 
            className="send-btn" 
            onClick={sendMessage} 
            disabled={isTyping || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
    </>
  );
};


export default Chatbot;