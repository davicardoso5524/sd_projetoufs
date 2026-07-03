import React from 'react';
import { useAuction } from './context/AuctionContext';
import { useServerEvents } from './hooks/useServerEvents';
import { LoginScreen } from './pages/LoginScreen';
import { LobbyScreen } from './pages/LobbyScreen';
import { AuctionRoom } from './pages/AuctionRoom';

/**
 * App
 * 
 * Roteamento por estado (não por URL).
 * A tela exibida depende do state.screen no AuctionContext,
 * que é controlado pelos eventos vindos do servidor.
 * 
 * Fluxo:
 * login → (WELCOME) → lobby → (AUCTION_START) → auction → (AUCTION_END) → results
 */
function AppContent() {
  const { state } = useAuction();

  // Hook que conecta eventos do servidor ao state
  useServerEvents();

  // Roteamento por estado
  switch (state.screen) {
    case 'login':
      return <LoginScreen />;
    case 'lobby':
      return <LobbyScreen />;
    case 'auction':
      return <AuctionRoom />;
    case 'results':
      return <AuctionRoom />;
    default:
      return <LoginScreen />;
  }
}

export function App() {
  return <AppContent />;
}
