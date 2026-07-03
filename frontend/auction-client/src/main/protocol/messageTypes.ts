// ===== TIPOS DE MENSAGENS DO PROTOCOLO =====
// JSON delimitado por \n sobre TCP puro

// --- Enums ---

export enum ClientMessageType {
  CONNECT = 'CONNECT',
  BID = 'BID',
  CHAT_MSG = 'CHAT_MSG',
  LEAVE = 'LEAVE',
  ADMIN_START = 'ADMIN_START',
  ADMIN_NEXT_ITEM = 'ADMIN_NEXT_ITEM',
  ADMIN_PAUSE = 'ADMIN_PAUSE',
}

export enum ServerMessageType {
  WELCOME = 'WELCOME',
  PLAYER_JOINED = 'PLAYER_JOINED',
  PLAYER_LEFT = 'PLAYER_LEFT',
  AUCTION_START = 'AUCTION_START',
  NEW_ITEM = 'NEW_ITEM',
  BID_ACCEPTED = 'BID_ACCEPTED',
  BID_REJECTED = 'BID_REJECTED',
  TIMER_UPDATE = 'TIMER_UPDATE',
  ITEM_SOLD = 'ITEM_SOLD',
  AUCTION_END = 'AUCTION_END',
  CHAT_BROADCAST = 'CHAT_BROADCAST',
  ERROR = 'ERROR',
  AUCTION_PAUSED = 'AUCTION_PAUSED',
  AUCTION_RESUMED = 'AUCTION_RESUMED',
}

// --- Tipos compartilhados ---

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

export interface RankingEntry {
  playerId: string;
  name: string;
  itemsWon: number;
  totalSpent: number;
}

// --- Mensagens Cliente → Servidor ---

export interface ConnectMessage {
  type: ClientMessageType.CONNECT;
  playerName: string;
  avatarId: number;
}

export interface BidMessage {
  type: ClientMessageType.BID;
  playerId: string;
  amount: number;
}

export interface ChatMsgMessage {
  type: ClientMessageType.CHAT_MSG;
  playerId: string;
  text: string;
}

export interface LeaveMessage {
  type: ClientMessageType.LEAVE;
  playerId: string;
}

export interface AdminStartMessage {
  type: ClientMessageType.ADMIN_START;
  adminId: string;
}

export interface AdminNextItemMessage {
  type: ClientMessageType.ADMIN_NEXT_ITEM;
  adminId: string;
}

export interface AdminPauseMessage {
  type: ClientMessageType.ADMIN_PAUSE;
  adminId: string;
}

export type ClientMessage =
  | ConnectMessage
  | BidMessage
  | ChatMsgMessage
  | LeaveMessage
  | AdminStartMessage
  | AdminNextItemMessage
  | AdminPauseMessage;

// --- Mensagens Servidor → Cliente ---

export interface WelcomeMessage {
  type: ServerMessageType.WELCOME;
  playerId: string;
  players: Player[];
  auctionState: string;
}

export interface PlayerJoinedMessage {
  type: ServerMessageType.PLAYER_JOINED;
  player: Player;
}

export interface PlayerLeftMessage {
  type: ServerMessageType.PLAYER_LEFT;
  playerId: string;
}

export interface AuctionStartMessage {
  type: ServerMessageType.AUCTION_START;
  item: AuctionItem;
  startingPrice: number;
  timerSeconds: number;
}

export interface NewItemMessage {
  type: ServerMessageType.NEW_ITEM;
  item: AuctionItem;
  startingPrice: number;
  timerSeconds: number;
}

export interface BidAcceptedMessage {
  type: ServerMessageType.BID_ACCEPTED;
  playerId: string;
  playerName: string;
  amount: number;
  newTimer: number;
}

export interface BidRejectedMessage {
  type: ServerMessageType.BID_REJECTED;
  reason: string;
}

export interface TimerUpdateMessage {
  type: ServerMessageType.TIMER_UPDATE;
  secondsLeft: number;
}

export interface ItemSoldMessage {
  type: ServerMessageType.ITEM_SOLD;
  winnerId: string;
  winnerName: string;
  item: AuctionItem;
  finalPrice: number;
}

export interface AuctionEndMessage {
  type: ServerMessageType.AUCTION_END;
  ranking: RankingEntry[];
}

export interface ChatBroadcastMessage {
  type: ServerMessageType.CHAT_BROADCAST;
  playerId: string;
  playerName: string;
  text: string;
  timestamp: number;
}

export interface ErrorMessage {
  type: ServerMessageType.ERROR;
  code: string;
  message: string;
}

export interface AuctionPausedMessage {
  type: ServerMessageType.AUCTION_PAUSED;
}

export interface AuctionResumedMessage {
  type: ServerMessageType.AUCTION_RESUMED;
}

export type ServerMessage =
  | WelcomeMessage
  | PlayerJoinedMessage
  | PlayerLeftMessage
  | AuctionStartMessage
  | NewItemMessage
  | BidAcceptedMessage
  | BidRejectedMessage
  | TimerUpdateMessage
  | ItemSoldMessage
  | AuctionEndMessage
  | ChatBroadcastMessage
  | ErrorMessage
  | AuctionPausedMessage
  | AuctionResumedMessage;
