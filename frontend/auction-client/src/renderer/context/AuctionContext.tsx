import React, { createContext, useContext, useReducer, ReactNode } from 'react';

// --- Tipos do estado ---

export interface Player {
  id: string;
  name: string;
  avatarId: number;
}

export interface AuctionItem {
  id: string;
  name: string;
  image: string;
  description?: string;
}

export interface ChatMessage {
  playerId: string;
  playerName: string;
  text: string;
  timestamp: number;
  isSystem?: boolean;
}

export interface RankingEntry {
  playerId: string;
  name: string;
  itemsWon: number;
  totalSpent: number;
  balance: number;
}

export type AppScreen = 'login' | 'lobby' | 'auction' | 'results';
export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

export interface AuctionState {
  // Navegação
  screen: AppScreen;

  // Conexão
  connectionStatus: ConnectionStatus;

  // Jogador local
  playerId: string | null;
  playerName: string | null;
  isAdmin: boolean;
  balance: number;

  // Sala
  players: Player[];

  // Leilão
  auctionStatus: 'waiting' | 'active' | 'paused' | 'ended';
  currentItem: AuctionItem | null;
  currentPrice: number;
  leaderId: string | null;
  leaderName: string | null;
  timerSeconds: number;
  startingPrice: number;

  // Chat
  chatMessages: ChatMessage[];

  // Ranking
  ranking: RankingEntry[];

  // Winner modal
  winner: { id: string; name: string; item: AuctionItem; price: number } | null;

  // Erros
  lastError: string | null;
  bidRejectedReason: string | null;
}

// --- Estado inicial ---

const initialState: AuctionState = {
  screen: 'login',
  connectionStatus: 'disconnected',
  playerId: null,
  playerName: null,
  isAdmin: false,
  balance: 0,
  players: [],
  auctionStatus: 'waiting',
  currentItem: null,
  currentPrice: 0,
  leaderId: null,
  leaderName: null,
  timerSeconds: 0,
  startingPrice: 0,
  chatMessages: [],
  ranking: [],
  winner: null,
  lastError: null,
  bidRejectedReason: null,
};

// --- Actions ---

export type AuctionAction =
  | { type: 'SET_CONNECTION_STATUS'; status: ConnectionStatus }
  | { type: 'WELCOME'; playerId: string; players: Player[]; auctionState: string; isAdmin: boolean; balance: number }
  | { type: 'PLAYER_JOINED'; player: Player }
  | { type: 'PLAYER_LEFT'; playerId: string }
  | { type: 'AUCTION_START'; item: AuctionItem; startingPrice: number; timerSeconds: number }
  | { type: 'NEW_ITEM'; item: AuctionItem; startingPrice: number; timerSeconds: number }
  | { type: 'BID_ACCEPTED'; playerId: string; playerName: string; amount: number; newTimer: number }
  | { type: 'BID_REJECTED'; reason: string }
  | { type: 'TIMER_UPDATE'; secondsLeft: number }
  | { type: 'ITEM_SOLD'; winnerId: string; winnerName: string; item: AuctionItem; finalPrice: number }
  | { type: 'AUCTION_END'; ranking: RankingEntry[] }
  | { type: 'CHAT_BROADCAST'; playerId: string; playerName: string; text: string; timestamp: number }
  | { type: 'AUCTION_PAUSED' }
  | { type: 'AUCTION_RESUMED' }
  | { type: 'ERROR'; code: string; message: string }
  | { type: 'SET_PLAYER_NAME'; name: string }
  | { type: 'CLEAR_WINNER' }
  | { type: 'CLEAR_BID_REJECTION' }
  | { type: 'RESET' };

// --- Reducer ---

function auctionReducer(state: AuctionState, action: AuctionAction): AuctionState {
  switch (action.type) {
    case 'SET_CONNECTION_STATUS':
      return {
        ...state,
        connectionStatus: action.status,
        // Se desconectou, voltar para login
        ...(action.status === 'disconnected' && state.screen !== 'login'
          ? { screen: 'login' as AppScreen, lastError: 'Conexão perdida' }
          : {}),
      };

    case 'WELCOME':
      return {
        ...state,
        playerId: action.playerId,
        players: action.players,
        isAdmin: action.isAdmin,
        balance: action.balance,
        screen: action.auctionState === 'ACTIVE' ? 'auction' : 'lobby',
        auctionStatus: action.auctionState === 'ACTIVE' ? 'active' : 'waiting',
        connectionStatus: 'connected',
        lastError: null,
      };

    case 'PLAYER_JOINED':
      return {
        ...state,
        players: [...state.players, action.player],
        chatMessages: [
          ...state.chatMessages,
          {
            playerId: 'system',
            playerName: 'Sistema',
            text: `${action.player.name} entrou no leilão`,
            timestamp: Date.now(),
            isSystem: true,
          },
        ],
      };

    case 'PLAYER_LEFT': {
      const leftPlayer = state.players.find((p) => p.id === action.playerId);
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.playerId),
        chatMessages: [
          ...state.chatMessages,
          {
            playerId: 'system',
            playerName: 'Sistema',
            text: `${leftPlayer?.name ?? 'Jogador'} saiu do leilão`,
            timestamp: Date.now(),
            isSystem: true,
          },
        ],
      };
    }

    case 'AUCTION_START':
    case 'NEW_ITEM':
      return {
        ...state,
        screen: 'auction',
        auctionStatus: 'active',
        currentItem: action.item,
        startingPrice: action.startingPrice,
        currentPrice: action.startingPrice,
        timerSeconds: action.timerSeconds,
        leaderId: null,
        leaderName: null,
        winner: null,
        bidRejectedReason: null,
      };

    case 'BID_ACCEPTED':
      return {
        ...state,
        currentPrice: action.amount,
        leaderId: action.playerId,
        leaderName: action.playerName,
        timerSeconds: action.newTimer,
        bidRejectedReason: null,
        // Atualiza saldo local se o lance aceito for do jogador local
        balance: action.playerId === state.playerId
          ? state.balance - action.amount
          : state.balance,
      };

    case 'BID_REJECTED':
      return {
        ...state,
        bidRejectedReason: action.reason,
      };

    case 'TIMER_UPDATE':
      return {
        ...state,
        timerSeconds: action.secondsLeft,
      };

    case 'ITEM_SOLD':
      return {
        ...state,
        winner: {
          id: action.winnerId,
          name: action.winnerName,
          item: action.item,
          price: action.finalPrice,
        },
        auctionStatus: 'waiting',
      };

    case 'AUCTION_END':
      return {
        ...state,
        screen: 'results',
        auctionStatus: 'ended',
        ranking: action.ranking,
        currentItem: null,
      };

    case 'CHAT_BROADCAST':
      return {
        ...state,
        chatMessages: [
          ...state.chatMessages,
          {
            playerId: action.playerId,
            playerName: action.playerName,
            text: action.text,
            timestamp: action.timestamp,
          },
        ],
      };

    case 'AUCTION_PAUSED':
      return { ...state, auctionStatus: 'paused' };

    case 'AUCTION_RESUMED':
      return { ...state, auctionStatus: 'active' };

    case 'ERROR':
      return { ...state, lastError: action.message };

    case 'SET_PLAYER_NAME':
      return { ...state, playerName: action.name };

    case 'CLEAR_WINNER':
      return { ...state, winner: null };

    case 'CLEAR_BID_REJECTION':
      return { ...state, bidRejectedReason: null };

    case 'RESET':
      return initialState;

    default:
      return state;
  }
}

// --- Context ---

interface AuctionContextValue {
  state: AuctionState;
  dispatch: React.Dispatch<AuctionAction>;
}

const AuctionContext = createContext<AuctionContextValue | null>(null);

export function AuctionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(auctionReducer, initialState);

  return (
    <AuctionContext.Provider value={{ state, dispatch }}>
      {children}
    </AuctionContext.Provider>
  );
}

export function useAuction(): AuctionContextValue {
  const ctx = useContext(AuctionContext);
  if (!ctx) {
    throw new Error('useAuction must be used within AuctionProvider');
  }
  return ctx;
}
