import { EventEmitter } from 'events';
import { ServerMessage } from './messageTypes';

/**
 * MessageParser
 * 
 * Responsável por fazer o "framing" do stream TCP.
 * O TCP é orientado a stream (não a mensagens), então podemos receber:
 * - Mensagens parciais (metade de um JSON)
 * - Múltiplas mensagens num único chunk
 * 
 * O delimitador é \n (newline).
 * Cada mensagem é um JSON completo terminado por \n.
 */
export class MessageParser extends EventEmitter {
  private buffer: string = '';

  /**
   * Alimenta o parser com dados recebidos do socket.
   * Chamado no evento socket.on("data", chunk)
   */
  public feed(data: Buffer | string): void {
    const chunk = typeof data === 'string' ? data : data.toString('utf-8');
    this.buffer += chunk;

    // Procura mensagens completas (delimitadas por \n)
    let newlineIndex: number;
    while ((newlineIndex = this.buffer.indexOf('\n')) !== -1) {
      const rawMessage = this.buffer.substring(0, newlineIndex).trim();
      this.buffer = this.buffer.substring(newlineIndex + 1);

      if (rawMessage.length === 0) continue;

      try {
        const parsed = JSON.parse(rawMessage) as ServerMessage;
        this.emit('message', parsed);
      } catch (err) {
        this.emit('parseError', { raw: rawMessage, error: err });
      }
    }
  }

  /**
   * Limpa o buffer (usar ao reconectar)
   */
  public reset(): void {
    this.buffer = '';
  }
}
