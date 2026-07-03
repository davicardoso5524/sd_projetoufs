import net from 'net';
import { EventEmitter } from 'events';
import { MessageParser } from '../protocol/MessageParser';
import { MessageSerializer } from '../protocol/MessageSerializer';
import { ClientMessage, ServerMessage } from '../protocol/messageTypes';

export interface ConnectionConfig {
  host: string;
  port: number;
}

export type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

/**
 * TcpClientService
 * 
 * Gerencia a conexão TCP com o servidor C#.
 * Usa exclusivamente net.Socket do Node.js.
 * 
 * Eventos emitidos:
 * - 'message': ServerMessage recebida e parseada
 * - 'statusChange': status da conexão mudou
 * - 'error': erro na conexão
 */
export class TcpClientService extends EventEmitter {
  private socket: net.Socket | null = null;
  private parser: MessageParser;
  private config: ConnectionConfig | null = null;
  private status: ConnectionStatus = 'disconnected';
  private reconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 3;
  private reconnectDelay: number = 2000;
  private reconnectTimer: NodeJS.Timeout | null = null;

  constructor() {
    super();
    this.parser = new MessageParser();

    // Quando o parser emitir uma mensagem completa, repassar
    this.parser.on('message', (msg: ServerMessage) => {
      this.emit('message', msg);
    });

    this.parser.on('parseError', (err) => {
      console.error('[TcpClient] Parse error:', err);
    });
  }

  /**
   * Conecta ao servidor TCP
   */
  public connect(host: string, port: number): void {
    if (this.status === 'connected' || this.status === 'connecting') {
      return;
    }

    this.config = { host, port };
    this.reconnectAttempts = 0;
    this.doConnect();
  }

  /**
   * Envia uma mensagem ao servidor
   */
  public send(message: ClientMessage): boolean {
    if (!this.socket || this.status !== 'connected') {
      console.warn('[TcpClient] Cannot send: not connected');
      return false;
    }

    const buffer = MessageSerializer.serialize(message);
    return this.socket.write(buffer);
  }

  /**
   * Desconecta do servidor
   */
  public disconnect(): void {
    this.clearReconnectTimer();
    this.reconnectAttempts = this.maxReconnectAttempts; // Prevent auto-reconnect

    if (this.socket) {
      this.socket.destroy();
      this.socket = null;
    }

    this.parser.reset();
    this.setStatus('disconnected');
  }

  /**
   * Retorna o status atual da conexão
   */
  public getStatus(): ConnectionStatus {
    return this.status;
  }

  // --- Privado ---

  private doConnect(): void {
    if (!this.config) return;

    this.setStatus('connecting');
    this.parser.reset();

    this.socket = new net.Socket();

    // Evento: conexão estabelecida
    this.socket.on('connect', () => {
      console.log(`[TcpClient] Connected to ${this.config!.host}:${this.config!.port}`);
      this.socket!.setTimeout(0); // Desabilita o timeout após conectar
      this.reconnectAttempts = 0;
      this.setStatus('connected');
    });

    // Evento: dados recebidos do servidor
    this.socket.on('data', (data: Buffer) => {
      this.parser.feed(data);
    });

    // Evento: conexão fechada
    this.socket.on('close', (hadError: boolean) => {
      console.log(`[TcpClient] Connection closed (hadError: ${hadError})`);
      this.socket = null;
      this.handleDisconnect();
    });

    // Evento: erro na conexão
    this.socket.on('error', (err: Error) => {
      console.error(`[TcpClient] Socket error:`, err.message);
      this.emit('error', err);
    });

    // Timeout de conexão (5 segundos)
    this.socket.setTimeout(5000, () => {
      console.warn('[TcpClient] Connection timeout');
      this.socket?.destroy();
    });

    // Conectar
    this.socket.connect(this.config.port, this.config.host);
  }

  private handleDisconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      this.setStatus('reconnecting');
      console.log(`[TcpClient] Reconnecting (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

      this.reconnectTimer = setTimeout(() => {
        this.doConnect();
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
      this.setStatus('disconnected');
    }
  }

  private setStatus(newStatus: ConnectionStatus): void {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.emit('statusChange', newStatus);
    }
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }
}
