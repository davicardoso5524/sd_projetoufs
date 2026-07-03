import React, { useEffect } from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * WinnerModal
 * 
 * Modal overlay que aparece quando um item é vendido.
 * - Mostra vencedor, item e preço final
 * - Animação de confete/celebração
 * - Fecha automaticamente após 5 segundos
 */
export function WinnerModal() {
  const { state, dispatch } = useAuction();

  // Auto-fechar após 5 segundos
  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch({ type: 'CLEAR_WINNER' });
    }, 5000);
    return () => clearTimeout(timer);
  }, [dispatch]);

  if (!state.winner) return null;

  const { name, item, price } = state.winner;
  const isMe = state.winner.id === state.playerId;

  return (
    <div className="winner-modal-overlay">
      <div className={`winner-modal ${isMe ? 'is-me' : ''}`}>
        {/* Confete decorativo */}
        <div className="confetti-container">
          {Array.from({ length: 20 }).map((_, i) => (
            <span key={i} className={`confetti confetti-${i % 5}`} />
          ))}
        </div>

        <div className="winner-content">
          <div className="winner-trophy">🏆</div>
          <h2 className="winner-title">
            {isMe ? 'VOCÊ VENCEU!' : 'VENDIDO!'}
          </h2>
          <div className="winner-player">
            <span className="winner-crown">👑</span>
            <span className="winner-name">{name}</span>
          </div>
          <div className="winner-item">
            <div className="winner-item-name">{item.name}</div>
            <div className="winner-price">
              R$ {price.toLocaleString('pt-BR')}
            </div>
          </div>
        </div>

        <button
          className="btn-close-winner"
          onClick={() => dispatch({ type: 'CLEAR_WINNER' })}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
