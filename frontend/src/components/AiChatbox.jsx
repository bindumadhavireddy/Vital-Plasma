import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const AiChatbox = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'ai', text: "Hi! I'm the VitalPlasma AI Assistant. How can I help?" }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    const updatedMessages = [...messages, { sender: 'user', text: userMsg }];
    
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/chat', {
        messages: updatedMessages
      });
      
      setMessages(prev => [...prev, { sender: 'ai', text: res.data.text }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { sender: 'ai', text: 'Error: Could not connect to AI server. Please try again later.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      {!isOpen && (
        <div 
          onClick={() => setIsOpen(true)}
          style={{
            position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000,
            width: '60px', height: '60px', borderRadius: '30px',
            background: 'var(--neon-blue)', display: 'flex', justifyContent: 'center', alignItems: 'center',
            cursor: 'pointer', boxShadow: '0 0 20px rgba(0, 243, 255, 0.4)'
          }}
        >
          <span style={{ fontSize: '24px' }}>💬</span>
        </div>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div 
          className="premium-card-wrapper"
          style={{
            position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000,
            width: '350px', height: '500px',
            display: 'flex', flexDirection: 'column'
          }}
        >
          <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>
            {/* Header */}
            <div style={{ padding: '1rem', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
              <h3 className="neon-text-blue" style={{ margin: 0 }}>AI Assistant</h3>
              <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '18px' }}>✕</button>
            </div>

            {/* Messages */}
            <div style={{ flex: 1, padding: '1rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {messages.map((m, i) => (
                <div key={i} style={{ alignSelf: m.sender === 'user' ? 'flex-end' : 'flex-start', maxWidth: '80%' }}>
                  <div style={{
                    padding: '0.8rem 1rem', borderRadius: '15px',
                    background: m.sender === 'user' ? 'rgba(0, 243, 255, 0.15)' : 'rgba(255, 255, 255, 0.05)',
                    border: m.sender === 'user' ? '1px solid rgba(0, 243, 255, 0.3)' : '1px solid var(--glass-border)',
                    color: m.sender === 'user' ? 'var(--neon-blue)' : 'var(--text-primary)'
                  }}>
                    {m.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div style={{ alignSelf: 'flex-start', maxWidth: '80%' }}>
                  <div style={{
                    padding: '0.8rem 1rem', borderRadius: '15px',
                    background: 'rgba(255, 255, 255, 0.05)',
                    border: '1px solid var(--glass-border)',
                    color: 'var(--text-secondary)',
                    fontStyle: 'italic'
                  }}>
                    AI is thinking...
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} style={{ padding: '1rem', borderTop: '1px solid var(--glass-border)', display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                value={input} 
                onChange={(e) => setInput(e.target.value)} 
                placeholder="Ask me anything..."
                style={{ flex: 1, marginBottom: 0, borderRadius: '20px', padding: '0.5rem 1rem' }} 
              />
              <button type="submit" className="neon-button" style={{ padding: '0.5rem 1rem', borderRadius: '20px' }}>Send</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default AiChatbox;
