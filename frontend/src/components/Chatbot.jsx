import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, Bot, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Hello! I am your AI Banking Assistant. How can I help you manage your accounts today?',
      time: new Date(),
    },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { apiUrl } = useAuth();
  
  const location = useLocation();
  const messagesEndRef = useRef(null);
  const chatBodyRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (chatBodyRef.current) {
      chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    if (!textToSend.trim()) return;

    const userMessage = {
      id: Date.now(),
      sender: 'user',
      text: textToSend,
      time: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    try {
      const res = await fetch(`${apiUrl}/chatbot`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: textToSend,
          currentPage: location.pathname,
        }),
      });

      const data = await res.json();
      
      setIsTyping(false);
      
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'bot',
            text: data.reply,
            time: new Date(),
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now() + 1,
            sender: 'bot',
            text: 'I apologize, but I encountered a network issue. Please check your connection and try again.',
            time: new Date(),
          },
        ]);
      }
    } catch (err) {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Connection error. I cannot reach the banking assistant server right now.',
          time: new Date(),
        },
      ]);
    }
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    handleSendMessage(inputValue);
  };

  const quickSuggestions = [
    'How do I transfer money?',
    'How do I deposit money?',
    'What does the dashboard show?',
    'Is my account secure?',
  ];

  return (
    <>
      {/* Floating Trigger Button */}
      <button className="chatbot-trigger" onClick={() => setIsOpen(!isOpen)} aria-label="Open Banking Assistant Chat">
        {isOpen ? <X /> : <MessageSquare />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="chatbot-window glass-panel">
          {/* Header */}
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">
                <Bot size={20} />
              </div>
              <div className="chatbot-status">
                <span className="chatbot-name">AI Assistant</span>
                <span className="chatbot-online-indicator">
                  <span className="chatbot-online-dot"></span>
                  Online
                </span>
              </div>
            </div>
            <button className="chatbot-close" onClick={() => setIsOpen(false)} aria-label="Close Chat">
              <X size={18} />
            </button>
          </div>

          {/* Messages Body */}
          <div className="chatbot-body" ref={chatBodyRef}>
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-bubble ${
                  msg.sender === 'bot' ? 'chat-bubble-bot' : 'chat-bubble-user'
                }`}
              >
                {msg.text}
              </div>
            ))}
            {isTyping && (
              <div className="typing-indicator">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            )}
          </div>

          {/* Quick Suggestions Chips */}
          <div className="chatbot-chips">
            {quickSuggestions.map((suggestion, idx) => (
              <button
                key={idx}
                className="chatbot-chip"
                onClick={() => handleSendMessage(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>

          {/* Chat Footer Input Form */}
          <form className="chatbot-footer" onSubmit={handleFormSubmit}>
            <input
              type="text"
              className="chatbot-input"
              placeholder="Ask a question..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <button type="submit" className="chatbot-send" aria-label="Send Message">
              <Send size={16} />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

export default Chatbot;
