import { ClientMessage } from './messageTypes';

/**
 * MessageSerializer
 * 
 * Converte uma mensagem (objeto) em Buffer pronto para envio via TCP.
 * Formato: JSON + \n (delimitador)
 */
export class MessageSerializer {
  /**
   * Serializa uma mensagem do cliente para Buffer
   */
  public static serialize(message: ClientMessage): Buffer {
    const json = JSON.stringify(message);
    return Buffer.from(json + '\n', 'utf-8');
  }
}
