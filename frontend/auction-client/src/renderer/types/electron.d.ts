export {};

declare global {
  interface Window {
    electronAPI: {
      connect: (host: string, port: number, playerName: string, avatarId: number) => void;
      sendBid: (amount: number) => void;
      sendChat: (text: string) => void;
      leave: () => void;
      adminStart: () => void;
      adminNextItem: () => void;
      adminPause: () => void;
      onServerEvent: (callback: (event: any) => void) => () => void;
      onConnectionStatus: (callback: (status: string) => void) => () => void;
    };
  }
}
