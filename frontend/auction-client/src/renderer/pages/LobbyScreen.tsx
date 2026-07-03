import React from 'react';
import { useAuction } from '../context/AuctionContext';
import { Chat } from '../components/Chat';

const AVATARS = ['🧑', '👩', '🧔', '👸', '🤠', '🥷', '🧙', '👻'];

export function LobbyScreen() {
  const { state } = useAuction();

  const handleStartAuction = () => {
    window.electronAPI.adminStart();
  };

  const handleLeave = () => {
    window.electronAPI.leave();
  };

  return (
    <div className="lobby-screen">
      <div className="lobby-header">
        <h1>🏛️ Sala de Espera</h1>
        <p className="lobby-info">
          Aguardando jogadores... ({state.players.length} conectado{state.players.length !== 1 ? 's' : ''})
        </p>
      </div>

      <div className="lobby-content">
        {/* Jogadores conectados */}
        <div className="lobby-players">
          <h2>Jogadores na Sala</h2>
          <div className="player-chairs">
            {state.players.map((player) => (
              <div
                key={player.id}
                className={`lobby-seat ${player.id === state.playerId ? 'is-me' : ''}`}
              >
                <div className="lobby-seat-avatar">
                  {AVATARS[player.avatarId] || '👤'}
                </div>
                <div className="lobby-seat-name">
                  {player.name}
                  {player.id === state.playerId && <span className="tag-you"> (você)</span>}
                </div>
              </div>
            ))}
            {/* Cadeiras vazias */}
            {Array.from({ length: Math.max(0, 8 - state.players.length) }).map((_, i) => (
              <div key={`empty-${i}`} className="lobby-seat empty">
                <div className="lobby-seat-avatar">💺</div>
                <div className="lobby-seat-name">Vazio</div>
              </div>
            ))}
          </div>
        </div>

        {/* Chat */}
        <div className="lobby-chat">
          <Chat />
        </div>
      </div>

      <div className="lobby-actions">
        {/* Admin: iniciar leilão */}
        {state.isAdmin && (
          <button className="btn-start" onClick={handleStartAuction}>
            🎬 Iniciar Leilão
          </button>
        )}
        <button className="btn-leave" onClick={handleLeave}>
          🚪 Sair
        </button>
      </div>
    </div>
  );
}
