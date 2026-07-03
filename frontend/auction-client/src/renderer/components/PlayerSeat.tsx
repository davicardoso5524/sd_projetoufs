import React from 'react';

const AVATARS = ['🧑', '👩', '🧔', '👸', '🤠', '🥷', '🧙', '👻'];

interface PlayerSeatProps {
  player: {
    id: string;
    name: string;
    avatarId: number;
  };
  isLeader: boolean;
  isMe: boolean;
}

/**
 * PlayerSeat
 * 
 * Representa uma "cadeira" no auditório para cada jogador.
 * - Mostra avatar e nome
 * - Placa que SOBE quando o jogador é o líder do lance
 * - Destaque visual para o líder
 */
export function PlayerSeat({ player, isLeader, isMe }: PlayerSeatProps) {
  return (
    <div
      className={`player-seat ${isLeader ? 'is-leader' : ''} ${isMe ? 'is-me' : ''}`}
    >
      {/* Placa de lance */}
      <div className={`bid-paddle ${isLeader ? 'raised' : ''}`}>
        <span className="paddle-text">🏷️</span>
      </div>

      {/* Avatar */}
      <div className="seat-avatar">
        <span className="avatar-face">{AVATARS[player.avatarId] || '👤'}</span>
        {isLeader && <span className="leader-crown">👑</span>}
      </div>

      {/* Nome */}
      <div className="seat-name">
        {player.name}
        {isMe && <span className="tag-me"> (eu)</span>}
      </div>
    </div>
  );
}
