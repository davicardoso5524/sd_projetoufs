using AuctionServer.Network;

// ============================================================
// SERVIDOR DE LEILÃO MULTIPLAYER - TCP MANUAL
// 
// Projeto acadêmico: Sistemas Distribuídos
// Demonstra comunicação TCP manual com sockets,
// concorrência, sincronização e protocolo JSON customizado.
//
// Porta padrão: 5000
// Protocolo: JSON delimitado por \n sobre TCP puro
// ============================================================

var port = 5000;

// Permite mudar a porta via argumento: dotnet run 3000
if (args.Length > 0 && int.TryParse(args[0], out var customPort))
{
    port = customPort;
}

var server = new GameServer(port);
await server.StartAsync();
