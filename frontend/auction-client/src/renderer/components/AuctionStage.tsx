import React from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * AuctionStage
 * 
 * O "palco" central do leilão. Exibe:
 * - Imagem do item atual
 * - Nome do item
 * - Preço atual / maior lance
 * - Nome do líder
 */
export function AuctionStage() {
  const { state } = useAuction();

  if (!state.currentItem) {
    return (
      <div className="auction-stage empty">
        <div className="stage-curtain">
          <span className="stage-waiting">🎭 Aguardando próximo item...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="auction-stage">
      <div className="stage-spotlight">
        {/* Item */}
        <div className="stage-item">
          <div className="item-image-container">
            <img
              src={`/assets/items/${state.currentItem.image}`}
              alt={state.currentItem.name}
              className="item-image"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/items/default.png';
              }}
            />
          </div>
          <h2 className="item-name">{state.currentItem.name}</h2>
          {state.currentItem.description && (
            <p className="item-description">{state.currentItem.description}</p>
          )}
        </div>

        {/* Preço atual */}
        <div className="stage-price">
          <div className="price-label">
            {state.leaderId ? 'Maior Lance' : 'Lance Inicial'}
          </div>
          <div className="price-value">
            R$ {state.currentPrice.toLocaleString('pt-BR')}
          </div>
          {state.leaderName && (
            <div className="price-leader">
              👑 {state.leaderName}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
