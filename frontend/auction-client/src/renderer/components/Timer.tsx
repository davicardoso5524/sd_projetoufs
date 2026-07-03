import React from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * Timer
 * 
 * Contador regressivo do leilão.
 * - Recebe atualizações do servidor (TIMER_UPDATE)
 * - Muda cor/animação conforme tempo diminui
 * - Pulsa nos últimos 5 segundos
 */
export function Timer() {
  const { state } = useAuction();

  const seconds = state.timerSeconds;
  const isUrgent = seconds <= 5;
  const isCritical = seconds <= 3;
  const isPaused = state.auctionStatus === 'paused';

  // Formatar como MM:SS
  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;
  const display = `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;

  return (
    <div
      className={`timer ${isUrgent ? 'urgent' : ''} ${isCritical ? 'critical' : ''} ${isPaused ? 'paused' : ''}`}
    >
      <div className="timer-icon">⏱️</div>
      <div className="timer-display">{display}</div>
      {isPaused && <div className="timer-paused-label">PAUSADO</div>}
    </div>
  );
}
