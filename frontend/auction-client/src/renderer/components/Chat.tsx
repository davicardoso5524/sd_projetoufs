import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../hooks/useChat';
import { useAuction } from '../context/AuctionContext';

/**
 * Chat
 * 
 * Painel de chat em tempo real.
 * - Mostra mensagens de jogadores e do sistema
 * - Input para enviar mensagens
 * - Auto-scroll
 */
export function Chat() {
  const { messages, sendMessage } = useChat();
  const { state } = useAuction();
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll quando nova mensagem chega
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = () => {
    if (!input.trim()) return;
    sendMessage(input);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat">
      <h3 className="chat-title">💬 Chat</h3>

      <div className="chat-messages">
        {messages.length === 0 && (
          <div className="chat-empty">Nenhuma mensagem ainda...</div>
        )}
        {messages.map((msg, index) => (
          <div
            key={index}
            className={`chat-message ${msg.isSystem ? 'system' : ''} ${msg.playerId === state.playerId ? 'mine' : ''}`}
          >
            {!msg.isSystem && (
              <span className="chat-author">{msg.playerName}:</span>
            )}
            <span className="chat-text">{msg.text}</span>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-area">
        <input
          type="text"
          className="chat-input"
          placeholder="Digite uma mensagem..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={200}
        />
        <button className="btn-chat-send" onClick={handleSend} disabled={!input.trim()}>
          ➤
        </button>
      </div>
    </div>
  );
}
