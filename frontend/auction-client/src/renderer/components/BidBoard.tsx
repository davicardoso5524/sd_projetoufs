import React, { useState, useEffect } from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * BidBoard
 * 
 * Painel onde o jogador realiza lances.
 * - Mostra lance mínimo
 * - Input de valor
 * - Botões de lance rápido
 * - Feedback de rejeição
 */
export function BidBoard() {
  const { state, dispatch } = useAuction();
  const [bidAmount, setBidAmount] = useState('');

  const minBid = state.currentPrice + 100; // Incremento mínimo de 100
  const isActive = state.auctionStatus === 'active';

  // Limpar rejeição após 3 segundos
  useEffect(() => {
    if (state.bidRejectedReason) {
      const timer = setTimeout(() => {
        dispatch({ type: 'CLEAR_BID_REJECTION' });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [state.bidRejectedReason, dispatch]);

  const handleBid = () => {
    const amount = parseInt(bidAmount);
    if (isNaN(amount) || amount < minBid) return;
    window.electronAPI.sendBid(amount);
    setBidAmount('');
  };

  const handleQuickBid = (increment: number) => {
    const amount = state.currentPrice + increment;
    window.electronAPI.sendBid(amount);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleBid();
  };

  return (
    <div className={`bid-board ${!isActive ? 'disabled' : ''}`}>
      <div className="bid-info">
        <div className="bid-info-row">
          <span className="bid-label">Lance Mínimo:</span>
          <span className="bid-min-value">R$ {minBid.toLocaleString('pt-BR')}</span>
        </div>
        <div className="bid-info-row">
          <span className="bid-label">Seu Saldo:</span>
          <span className={`bid-balance ${state.balance < minBid ? 'low' : ''}`}>
            R$ {state.balance.toLocaleString('pt-BR')}
          </span>
        </div>
      </div>

      <div className="bid-controls">
        {/* Input manual */}
        <div className="bid-input-group">
          <span className="bid-currency">R$</span>
          <input
            type="number"
            className="bid-input"
            placeholder={minBid.toString()}
            value={bidAmount}
            onChange={(e) => setBidAmount(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isActive}
            min={minBid}
          />
          <button
            className="btn-bid"
            onClick={handleBid}
            disabled={!isActive || !bidAmount || parseInt(bidAmount) < minBid}
          >
            🔨 Lance!
          </button>
        </div>

        {/* Lances rápidos */}
        <div className="quick-bids">
          <button
            className="btn-quick-bid"
            onClick={() => handleQuickBid(100)}
            disabled={!isActive}
          >
            +100
          </button>
          <button
            className="btn-quick-bid"
            onClick={() => handleQuickBid(500)}
            disabled={!isActive}
          >
            +500
          </button>
          <button
            className="btn-quick-bid"
            onClick={() => handleQuickBid(1000)}
            disabled={!isActive}
          >
            +1.000
          </button>
          <button
            className="btn-quick-bid"
            onClick={() => handleQuickBid(5000)}
            disabled={!isActive}
          >
            +5.000
          </button>
        </div>
      </div>

      {/* Feedback de rejeição */}
      {state.bidRejectedReason && (
        <div className="bid-rejected">
          ❌ {state.bidRejectedReason}
        </div>
      )}
    </div>
  );
}
