using AuctionServer.Network;
using AuctionServer.Protocol;
using AuctionServer.Services;

namespace AuctionServer.Routing.Handlers;

/// <summary>
/// Processa mensagem LEAVE.
/// Remove o jogador e notifica todos com PLAYER_LEFT.
/// 
/// Entrada:  {"type":"LEAVE","playerId":"abc"}
/// Broadcast: {"type":"PLAYER_LEFT","playerId":"abc"}
/// </summary>
public class LeaveHandler : IMessageHandler
{
    private readonly StateManager _stateManager;
    private readonly BroadcastService _broadcastService;

    public LeaveHandler(StateManager stateManager, BroadcastService broadcastService)
    {
        _stateManager = stateManager;
        _broadcastService = broadcastService;
    }

    public void Handle(Message message, ClientConnection sender)
    {
        var playerId = message.GetString("playerId");
        if (string.IsNullOrEmpty(playerId)) return;

        var player = _stateManager.GetPlayer(playerId);
        if (player == null) return;

        _stateManager.RemovePlayer(playerId);

        // Broadcast para todos
        _broadcastService.BroadcastToAll(new
        {
            type = ServerMessageType.PLAYER_LEFT,
            playerId
        });

        Console.WriteLine($"[Leave] {player.Name} saiu voluntariamente");
    }
}
