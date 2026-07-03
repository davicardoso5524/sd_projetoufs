import React from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * AdminPanel
 * 
 * Visível para qualquer jogador que queira atuar como admin.
 * (O servidor valida se realmente é admin)
 * 
 * Botões:
 * - Iniciar Leilão
 * - Próximo Item
 * - Pausar / Retomar
 */
export function AdminPanel() {
  const { state } = useAuction();

  // Só exibe se o jogador for admin
  if (!state.isAdmin) return null;

  const isPaused = state.auctionStatus === 'paused';
  const isActive = state.auctionStatus === 'active';
  const isWaiting = state.auctionStatus === 'waiting';

  const handleStart = () => window.electronAPI.adminStart();
  const handleNextItem = () => window.electronAPI.adminNextItem();
  const handlePause = () => window.electronAPI.adminPause();

  return (
    <div className="admin-panel">
      <div className="admin-header">
        <span className="admin-icon">⚙️</span>
        <span className="admin-title">Painel Admin</span>
        <span className="admin-players">
          👥 {state.players.length} jogador{state.players.length !== 1 ? 'es' : ''}
        </span>
      </div>
      <div className="admin-actions">
        {isWaiting && (
          <button className="btn-admin btn-admin-start" onClick={handleStart}>
            ▶️ Iniciar Leilão
          </button>
        )}
        {(isActive || isPaused) && (
          <button className="btn-admin btn-admin-pause" onClick={handlePause}>
            {isPaused ? '▶️ Retomar' : '⏸️ Pausar'}
          </button>
        )}
      </div>
    </div>
  );
}
