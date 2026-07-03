using AuctionServer.Network;
using AuctionServer.Protocol;
using AuctionServer.Services;

namespace AuctionServer.Routing.Handlers;

/// <summary>
/// Processa mensagem CHAT_MSG.
/// Faz broadcast de CHAT_BROADCAST para todos os jogadores.
/// 
/// Entrada:  {"type":"CHAT_MSG","playerId":"abc","text":"Boa sorte!"}
/// Broadcast: {"type":"CHAT_BROADCAST","playerId":"abc","playerName":"João","text":"Boa sorte!","timestamp":1234567}
/// </summary>
public class ChatHandler : IMessageHandler
{
    private readonly StateManager _stateManager;
    private readonly BroadcastService _broadcastService;

    public ChatHandler(StateManager stateManager, BroadcastService broadcastService)
    {
        _stateManager = stateManager;
        _broadcastService = broadcastService;
    }

    public void Handle(Message message, ClientConnection sender)
    {
        var playerId = message.GetString("playerId");
        var text = message.GetString("text");

        if (string.IsNullOrWhiteSpace(text)) return;

        var player = _stateManager.GetPlayer(playerId);
        if (player == null) return;

        // Broadcast para todos
        _broadcastService.BroadcastToAll(new
        {
            type = ServerMessageType.CHAT_BROADCAST,
            playerId,
            playerName = player.Name,
            text,
            timestamp = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds()
        });

        Console.WriteLine($"[Chat] {player.Name}: {text}");
    }
}
