import { useCallback } from 'react';
import { useAuction } from '../context/AuctionContext';

/**
 * useChat
 * 
 * Hook para gerenciar envio de mensagens de chat.
 */
export function useChat() {
  const { state } = useAuction();

  const sendMessage = useCallback((text: string) => {
    if (!text.trim()) return;
    window.electronAPI.sendChat(text.trim());
  }, []);

  return {
    messages: state.chatMessages,
    sendMessage,
  };
}
