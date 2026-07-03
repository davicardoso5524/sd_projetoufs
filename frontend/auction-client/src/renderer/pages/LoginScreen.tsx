import React, { useState } from 'react';
import { useAuction } from '../context/AuctionContext';

const AVATARS = ['🧑', '👩', '🧔', '👸', '🤠', '🥷', '🧙', '👻'];

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 5000;

export function LoginScreen() {
  const { state, dispatch } = useAuction();
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(0);
  const [host, setHost] = useState(DEFAULT_HOST);
  const [port, setPort] = useState(DEFAULT_PORT.toString());

  const isConnecting = state.connectionStatus === 'connecting';

  const handleConnect = () => {
    if (!name.trim()) return;
    dispatch({ type: 'SET_PLAYER_NAME', name: name.trim() });
    window.electronAPI.connect(host, parseInt(port), name.trim(), selectedAvatar);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleConnect();
  };

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-header">
          <h1 className="login-title">🏛️ Leilão Distribuído</h1>
          <p className="login-subtitle">Entre na sala e dispute os melhores itens!</p>
        </div>

        <div className="login-form">
          {/* Nome */}
          <div className="form-group">
            <label className="form-label">Seu Nome</label>
            <input
              type="text"
              className="form-input"
              placeholder="Digite seu nome..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={handleKeyDown}
              maxLength={20}
              disabled={isConnecting}
              autoFocus
            />
          </div>

          {/* Avatar */}
          <div className="form-group">
            <label className="form-label">Escolha seu Avatar</label>
            <div className="avatar-grid">
              {AVATARS.map((emoji, index) => (
                <button
                  key={index}
                  className={`avatar-option ${selectedAvatar === index ? 'selected' : ''}`}
                  onClick={() => setSelectedAvatar(index)}
                  disabled={isConnecting}
                  type="button"
                >
                  <span className="avatar-emoji">{emoji}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Servidor */}
          <div className="form-group server-config">
            <label className="form-label">Servidor</label>
            <div className="server-inputs">
              <input
                type="text"
                className="form-input server-host"
                placeholder="IP do servidor"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                disabled={isConnecting}
              />
              <input
                type="number"
                className="form-input server-port"
                placeholder="Porta"
                value={port}
                onChange={(e) => setPort(e.target.value)}
                disabled={isConnecting}
              />
            </div>
          </div>

          {/* Botão */}
          <button
            className={`btn-connect ${isConnecting ? 'connecting' : ''}`}
            onClick={handleConnect}
            disabled={!name.trim() || isConnecting}
          >
            {isConnecting ? (
              <>
                <span className="spinner" /> Conectando...
              </>
            ) : (
              '🚀 Entrar no Leilão'
            )}
          </button>

          {/* Erro */}
          {state.lastError && (
            <div className="login-error">
              ⚠️ {state.lastError}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
