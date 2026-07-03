using AuctionServer.Network;
using AuctionServer.Protocol;
using AuctionServer.Services;

namespace AuctionServer.Routing.Handlers;

/// <summary>
/// Processa comandos administrativos:
/// - ADMIN_START: inicia o leilão (primeiro item)
/// - ADMIN_NEXT_ITEM: avança para o próximo item
/// - ADMIN_PAUSE: pausa/retoma o leilão
/// 
/// Apenas o primeiro jogador (admin) pode executar esses comandos.
/// </summary>
public class AdminHandler : IMessageHandler
{
    private readonly AuctionManager _auctionManager;
    private readonly StateManager _stateManager;

    public AdminHandler(AuctionManager auctionManager, StateManager stateManager)
    {
        _auctionManager = auctionManager;
        _stateManager = stateManager;
    }

    public void Handle(Message message, ClientConnection sender)
    {
        var adminId = message.GetString("adminId");

        // Verifica se é admin
        var player = _stateManager.GetPlayer(adminId);
        if (player == null || !player.IsAdmin)
        {
            sender.Send(MessageSerializer.Serialize(new
            {
                type = ServerMessageType.ERROR,
                code = "NOT_ADMIN",
                message = "Apenas o administrador pode fazer isso"
            }));
            return;
        }

        switch (message.Type)
        {
            case ClientMessageType.ADMIN_START:
                _auctionManager.StartAuction();
                Console.WriteLine($"[Admin] {player.Name} iniciou o leilão");
                break;

            case ClientMessageType.ADMIN_NEXT_ITEM:
                _auctionManager.NextItem();
                Console.WriteLine($"[Admin] {player.Name} avançou para próximo item");
                break;

            case ClientMessageType.ADMIN_PAUSE:
                _auctionManager.TogglePause();
                Console.WriteLine($"[Admin] {player.Name} pausou/retomou o leilão");
                break;
        }
    }
}
