import React from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * Ranking
 * 
 * Exibe o ranking dos jogadores:
 * - Itens ganhos
 * - Total gasto
 * - Destaque para o pódio (1º, 2º, 3º)
 */
export function Ranking() {
  const { state } = useAuction();

  const ranking = state.ranking.length > 0
    ? state.ranking
    : state.players.map((p) => ({
        playerId: p.id,
        name: p.name,
        itemsWon: 0,
        totalSpent: 0,
        balance: 0,
      }));

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="ranking">
      <h3 className="ranking-title">🏆 Ranking</h3>
      <div className="ranking-list">
        {ranking.map((entry, index) => (
          <div
            key={entry.playerId}
            className={`ranking-entry ${entry.playerId === state.playerId ? 'is-me' : ''}`}
          >
            <span className="ranking-position">
              {index < 3 ? medals[index] : `${index + 1}º`}
            </span>
            <span className="ranking-name">{entry.name}</span>
            <span className="ranking-stats">
              {entry.itemsWon > 0 && (
                <span className="ranking-items">🎁 {entry.itemsWon}</span>
              )}
              {entry.totalSpent > 0 && (
                <span className="ranking-spent">
                  R$ {entry.totalSpent.toLocaleString('pt-BR')}
                </span>
              )}
              {entry.balance !== undefined && (
                <span className={`ranking-balance ${entry.balance <= 0 ? 'zero' : ''}`}>
                  💰 R$ {entry.balance.toLocaleString('pt-BR')}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
