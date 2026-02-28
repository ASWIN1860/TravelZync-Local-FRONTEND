import React, { useState, useEffect, useRef } from "react";
import { chatBotAPI } from "../api/fetchApi";
import { GoDotFill } from "react-icons/go";
import "./Chatbot.css";
import { IoArrowBackCircleSharp } from "react-icons/io5";
import { FaMicrophone } from "react-icons/fa";
import { Link } from "react-router-dom";
import botImg from "../assets/images/ChatBotIcon.png";

import ReactMarkdown from 'react-markdown';


const Chatbot = () => {
  const [messages, setMessages] = useState([
    { sender: "bot", text: "Hello! How can I assist you today?" },
  ]);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isBackendOnline, setIsBackendOnline] = useState(true);
  const [isListening, setIsListening] = useState(false);

  // 🎤 Mic language only
  const [micLanguage, setMicLanguage] = useState(null);
  const [showMicOptions, setShowMicOptions] = useState(false);

  const chatEndRef = useRef(null);
  const recognitionRef = useRef(null);

  // ==============================
  // Scroll
  // ==============================
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ==============================
  // Detect Language (for typing)
  // ==============================
  const detectLanguage = (text) => {
    const malRegex = /[\u0D00-\u0D7F]/;
    return malRegex.test(text) ? "ml" : "en";
  };

  // ==============================
  // Speech Recognition Setup
  // ==============================
  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) return;

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => {
      setIsListening(false);
      setMicLanguage(null);
    };
    recognition.onerror = () => setIsListening(false);

    recognition.onresult = (event) => {
      let transcript = "";

      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }

      setInput(transcript);

      if (event.results[event.results.length - 1].isFinal) {
        sendMessage(transcript, micLanguage);
      }
    };

    recognitionRef.current = recognition;
  }, [micLanguage]);

  // ==============================
  // Text To Speech
  // ==============================
  const speakResponse = (text, lang) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "ml" ? "ml-IN" : "en-IN";
    speechSynthesis.cancel();
    speechSynthesis.speak(utterance);
  };

  // ==============================
  // Backend Status
  // ==============================
  useEffect(() => {
    const checkBackend = async () => {
      try {
        await chatBotAPI("ping");
        setIsBackendOnline(true);
      } catch {
        setIsBackendOnline(false);
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 5000);
    return () => clearInterval(interval);
  }, []);

  // ==============================
  // SEND MESSAGE
  // ==============================
  const sendMessage = async (voiceText = null, voiceLang = null) => {
    const userMessage = voiceText || input;
    if (!userMessage.trim() || isTyping) return;

    // 🔥 If voice → use micLanguage
    // 🔥 If typing → auto detect
    const finalLang = voiceLang || detectLanguage(userMessage);

    setMessages((prev) => [
      ...prev,
      { sender: "user", text: userMessage },
    ]);

    setInput("");
    setIsTyping(true);

    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: "Typing..." },
    ]);

    try {
      const response = await chatBotAPI(userMessage, finalLang);
      const botReply = response.data.answer;

      setMessages((prev) => {
        const updated = [...prev];
        updated.pop();
        return [...updated, { sender: "bot", text: botReply }];
      });

      // speakResponse(botReply, finalLang);

      setIsBackendOnline(true);
    } catch {
      setIsBackendOnline(false);

      setMessages((prev) => {
        const updated = [...prev];
        updated.pop();
        return [
          ...updated,
          { sender: "bot", text: "⚠️ Server error. Try again." },
        ];
      });
    } finally {
      setIsTyping(false);
    }
  };

  // ==============================
  // Start Mic with selected language
  // ==============================
  const startListening = (lang) => {
    if (!recognitionRef.current || isListening) return;

    setMicLanguage(lang);
    recognitionRef.current.lang = lang === "ml" ? "ml-IN" : "en-IN";
    recognitionRef.current.start();
    setShowMicOptions(false);
  };

  return (
    <div className="chat-page-wrapper">
      <div className="chat-card">

        {/* HEADER */}
        <div className="chat-header-new">
          <div className="header-info">
            <img
              src={botImg}
              alt="Bot"
              style={{ height: "38px", width: "38px" }}
            />

            <div>
              <div className="bot-name">TravelZync AI</div>
              <div className="status-indicator">
                {isBackendOnline ? (
                  <>online <GoDotFill style={{ color: "green" }} /></>
                ) : (
                  <>offline <GoDotFill style={{ color: "orange" }} /></>
                )}
              </div>
            </div>

            <div className="ms-auto">
              <Link to={"/"}>
                <IoArrowBackCircleSharp
                  style={{ color: "#D32F2F", fontSize: "30px" }}
                />
              </Link>
            </div>
          </div>
        </div>

        {/* MESSAGES */}
        <div className="chat-content">
          {messages.map((msg, i) => (
            <div key={i} className={`chat-bubble-wrapper ${msg.sender}`}>
              {msg.sender === "bot" && (
                <img src={botImg} alt="Bot" className="chat-avatar" />
              )}
              <div className={`chat-bubble ${msg.sender}`}>
                {/* {msg.text} */}

                 {/* response as points*/}
                <ReactMarkdown>
                  {msg.text}
                </ReactMarkdown>


              </div>
            </div>
          ))}
          <div ref={chatEndRef} />
        </div>

        {/* INPUT */}
        <div className="chat-input-area">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type or speak..."
            disabled={isTyping}
          />

          {/* 🎤 Mic */}
          <div style={{ position: "relative" }}>
            <FaMicrophone
              style={{
                fontSize: "23px",
                marginTop: "12px",
                cursor: "pointer",
                color: isListening ? "red" : "black",
              }}
              onClick={() => setShowMicOptions(!showMicOptions)}
            />

            {showMicOptions && (
              <div
                style={{
                  position: "absolute",
                  bottom: "40px",
                  right: "0",
                  background: "#fff",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                  padding: "5px",
                  boxShadow: "0 4px 10px rgba(0,0,0,0.1)"
                }}
              >
                <div
                  style={{ padding: "5px", cursor: "pointer" }}
                  onClick={() => startListening("en")}
                >
                  English
                </div>
                <div
                  style={{ padding: "5px", cursor: "pointer" }}
                  onClick={() => startListening("ml")}
                >
                  Malayalam
                </div>
              </div>
            )}
          </div>

          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={isTyping || !input.trim()}
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbot;