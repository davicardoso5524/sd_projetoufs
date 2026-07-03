import { ipcMain, BrowserWindow } from 'electron';
import { TcpClientService } from '../network/TcpClientService';
import { ClientMessageType, ClientMessage } from '../protocol/messageTypes';

/**
 * IPC Handlers
 * 
 * Ponte entre o Renderer (React) e o TcpClientService.
 * - Recebe comandos do React via ipcMain.on
 * - Envia eventos do servidor ao React via mainWindow.webContents.send
 */

let tcpClient: TcpClientService;
let playerId: string | null = null;

export function setupIpcHandlers(mainWindow: BrowserWindow): void {
  tcpClient = new TcpClientService();

  // --- Eventos do TcpClientService → React ---

  tcpClient.on('message', (msg) => {
    // Se for WELCOME, guardar o playerId
    if (msg.type === 'WELCOME') {
      playerId = msg.playerId;
    }
    mainWindow.webContents.send('server:event', msg);
  });

  tcpClient.on('statusChange', (status: string) => {
    mainWindow.webContents.send('connection:status', status);
  });

  tcpClient.on('error', (err: Error) => {
    mainWindow.webContents.send('server:event', {
      type: 'ERROR',
      code: 'CONNECTION_ERROR',
      message: err.message,
    });
  });

  // --- Comandos do React → TcpClientService ---

  ipcMain.on('tcp:connect', (_event, data: { host: string; port: number; playerName: string; avatarId: number }) => {
    const { host, port, playerName, avatarId } = data;

    // Conectar ao servidor
    tcpClient.connect(host, port);

    // Quando conectado, enviar mensagem CONNECT
    const onConnected = () => {
      const msg: ClientMessage = {
        type: ClientMessageType.CONNECT,
        playerName,
        avatarId,
      };
      tcpClient.send(msg);
      tcpClient.removeListener('statusChange', onStatusChange);
    };

    const onStatusChange = (status: string) => {
      if (status === 'connected') {
        onConnected();
      }
    };

    // Se já está conectado, enviar direto
    if (tcpClient.getStatus() === 'connected') {
      onConnected();
    } else {
      tcpClient.on('statusChange', onStatusChange);
    }
  });

  ipcMain.on('tcp:bid', (_event, data: { amount: number }) => {
    if (!playerId) return;
    tcpClient.send({
      type: ClientMessageType.BID,
      playerId,
      amount: data.amount,
    });
  });

  ipcMain.on('tcp:chat', (_event, data: { text: string }) => {
    if (!playerId) return;
    tcpClient.send({
      type: ClientMessageType.CHAT_MSG,
      playerId,
      text: data.text,
    });
  });

  ipcMain.on('tcp:leave', () => {
    if (!playerId) return;
    tcpClient.send({
      type: ClientMessageType.LEAVE,
      playerId,
    });
    tcpClient.disconnect();
    playerId = null;
  });

  ipcMain.on('tcp:admin-start', () => {
    if (!playerId) return;
    tcpClient.send({
      type: ClientMessageType.ADMIN_START,
      adminId: playerId,
    });
  });

  ipcMain.on('tcp:admin-next-item', () => {
    if (!playerId) return;
    tcpClient.send({
      type: ClientMessageType.ADMIN_NEXT_ITEM,
      adminId: playerId,
    });
  });

  ipcMain.on('tcp:admin-pause', () => {
    if (!playerId) return;
    tcpClient.send({
      type: ClientMessageType.ADMIN_PAUSE,
      adminId: playerId,
    });
  });
}

export function cleanupIpc(): void {
  if (tcpClient) {
    tcpClient.disconnect();
  }
}
