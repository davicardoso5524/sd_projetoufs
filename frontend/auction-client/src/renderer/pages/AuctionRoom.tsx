import React from 'react';
import { useAuction } from '../context/AuctionContext';
import { AuctionStage } from '../components/AuctionStage';
import { PlayerSeat } from '../components/PlayerSeat';
import { BidBoard } from '../components/BidBoard';
import { Timer } from '../components/Timer';
import { Ranking } from '../components/Ranking';
import { Chat } from '../components/Chat';
import { WinnerModal } from '../components/WinnerModal';
import { AdminPanel } from '../components/AdminPanel';

export function AuctionRoom() {
  const { state } = useAuction();

  return (
    <div className="auction-room">
      {/* Painel do Admin (se for admin) */}
      <AdminPanel />

      {/* Layout principal */}
      <div className="auction-layout">
        {/* Coluna esquerda: palco + jogadores + bid board */}
        <div className="auction-main">
          {/* Palco com item e timer */}
          <div className="stage-area">
            <AuctionStage />
            <Timer />
          </div>

          {/* Status de pausa */}
          {state.auctionStatus === 'paused' && (
            <div className="pause-overlay">
              ⏸️ Leilão pausado pelo administrador
            </div>
          )}

          {/* Cadeiras dos jogadores */}
          <div className="players-area">
            {state.players.map((player) => (
              <PlayerSeat
                key={player.id}
                player={player}
                isLeader={player.id === state.leaderId}
                isMe={player.id === state.playerId}
              />
            ))}
          </div>

          {/* Painel de lances */}
          <BidBoard />
        </div>

        {/* Coluna direita: ranking + chat */}
        <div className="auction-sidebar">
          <Ranking />
          <Chat />
        </div>
      </div>

      {/* Modal do vencedor */}
      {state.winner && <WinnerModal />}
    </div>
  );
}
