import { contextBridge, ipcRenderer } from 'electron';

/**
 * Preload Script
 * 
 * Ponte segura entre o Main Process e o Renderer (React).
 * Usa contextBridge para expor uma API tipada.
 * O React NUNCA acessa ipcRenderer diretamente.
 */

export interface ElectronAPI {
  // Comandos do cliente → servidor (via main process)
  connect: (host: string, port: number, playerName: string, avatarId: number) => void;
  sendBid: (amount: number) => void;
  sendChat: (text: string) => void;
  leave: () => void;
  adminStart: () => void;
  adminNextItem: () => void;
  adminPause: () => void;

  // Eventos do servidor → cliente (via main process)
  onServerEvent: (callback: (event: any) => void) => () => void;
  onConnectionStatus: (callback: (status: string) => void) => () => void;
}

contextBridge.exposeInMainWorld('electronAPI', {
  // --- Comandos (React → Main → TCP → Servidor) ---

  connect: (host: string, port: number, playerName: string, avatarId: number) => {
    ipcRenderer.send('tcp:connect', { host, port, playerName, avatarId });
  },

  sendBid: (amount: number) => {
    ipcRenderer.send('tcp:bid', { amount });
  },

  sendChat: (text: string) => {
    ipcRenderer.send('tcp:chat', { text });
  },

  leave: () => {
    ipcRenderer.send('tcp:leave');
  },

  adminStart: () => {
    ipcRenderer.send('tcp:admin-start');
  },

  adminNextItem: () => {
    ipcRenderer.send('tcp:admin-next-item');
  },

  adminPause: () => {
    ipcRenderer.send('tcp:admin-pause');
  },

  // --- Eventos (Main → React) ---

  onServerEvent: (callback: (event: any) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, data: any) => {
      callback(data);
    };
    ipcRenderer.on('server:event', handler);

    // Retorna função de cleanup
    return () => {
      ipcRenderer.removeListener('server:event', handler);
    };
  },

  onConnectionStatus: (callback: (status: string) => void) => {
    const handler = (_event: Electron.IpcRendererEvent, status: string) => {
      callback(status);
    };
    ipcRenderer.on('connection:status', handler);

    return () => {
      ipcRenderer.removeListener('connection:status', handler);
    };
  },
} satisfies ElectronAPI);
