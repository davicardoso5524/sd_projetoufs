import { useEffect } from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * useServerEvents
 * 
 * Escuta eventos vindos do Main Process (via preload) e faz dispatch
 * no AuctionContext. Esse hook é o ÚNICO ponto onde o React
 * recebe dados da rede.
 */
export function useServerEvents(): void {
  const { dispatch } = useAuction();

  useEffect(() => {
    // Escutar eventos do servidor
    const unsubEvent = window.electronAPI.onServerEvent((event) => {
      // O evento já vem como objeto parseado do protocolo.
      // O type do evento do servidor mapeia direto para o type da action.
      switch (event.type) {
        case 'WELCOME':
          dispatch({
            type: 'WELCOME',
            playerId: event.playerId,
            players: event.players,
            auctionState: event.auctionState,
            isAdmin: event.isAdmin ?? false,
            balance: event.balance ?? 10000,
          });
          break;

        case 'PLAYER_JOINED':
          dispatch({ type: 'PLAYER_JOINED', player: event.player });
          break;

        case 'PLAYER_LEFT':
          dispatch({ type: 'PLAYER_LEFT', playerId: event.playerId });
          break;

        case 'AUCTION_START':
          dispatch({
            type: 'AUCTION_START',
            item: event.item,
            startingPrice: event.startingPrice,
            timerSeconds: event.timerSeconds,
          });
          break;

        case 'NEW_ITEM':
          dispatch({
            type: 'NEW_ITEM',
            item: event.item,
            startingPrice: event.startingPrice,
            timerSeconds: event.timerSeconds,
          });
          break;

        case 'BID_ACCEPTED':
          dispatch({
            type: 'BID_ACCEPTED',
            playerId: event.playerId,
            playerName: event.playerName,
            amount: event.amount,
            newTimer: event.newTimer,
          });
          break;

        case 'BID_REJECTED':
          dispatch({ type: 'BID_REJECTED', reason: event.reason });
          break;

        case 'TIMER_UPDATE':
          dispatch({ type: 'TIMER_UPDATE', secondsLeft: event.secondsLeft });
          break;

        case 'ITEM_SOLD':
          dispatch({
            type: 'ITEM_SOLD',
            winnerId: event.winnerId,
            winnerName: event.winnerName,
            item: event.item,
            finalPrice: event.finalPrice,
          });
          break;

        case 'AUCTION_END':
          dispatch({ type: 'AUCTION_END', ranking: event.ranking });
          break;

        case 'CHAT_BROADCAST':
          dispatch({
            type: 'CHAT_BROADCAST',
            playerId: event.playerId,
            playerName: event.playerName,
            text: event.text,
            timestamp: event.timestamp,
          });
          break;

        case 'AUCTION_PAUSED':
          dispatch({ type: 'AUCTION_PAUSED' });
          break;

        case 'AUCTION_RESUMED':
          dispatch({ type: 'AUCTION_RESUMED' });
          break;

        case 'ERROR':
          dispatch({ type: 'ERROR', code: event.code, message: event.message });
          break;

        default:
          console.warn('[useServerEvents] Unknown event type:', event.type);
      }
    });

    // Escutar mudanças de status da conexão
    const unsubStatus = window.electronAPI.onConnectionStatus((status) => {
      dispatch({
        type: 'SET_CONNECTION_STATUS',
        status: status as any,
      });
    });

    // Cleanup ao desmontar
    return () => {
      unsubEvent();
      unsubStatus();
    };
  }, [dispatch]);
}
