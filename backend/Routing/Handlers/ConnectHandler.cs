using AuctionServer.Network;
using AuctionServer.Protocol;
using AuctionServer.Services;

namespace AuctionServer.Routing.Handlers;

/// <summary>
/// Processa mensagem CONNECT.
/// Registra o jogador e responde com WELCOME (estado completo da sala).
/// Notifica todos os outros com PLAYER_JOINED.
/// 
/// Entrada:  {"type":"CONNECT","playerName":"João","avatarId":1}
/// Saída:    {"type":"WELCOME","playerId":"abc","players":[...],"auctionState":"WAITING"}
/// Broadcast: {"type":"PLAYER_JOINED","player":{"id":"abc","name":"João","avatarId":1}}
/// </summary>
public class ConnectHandler : IMessageHandler
{
    private readonly StateManager _stateManager;
    private readonly BroadcastService _broadcastService;

    public ConnectHandler(StateManager stateManager, BroadcastService broadcastService)
    {
        _stateManager = stateManager;
        _broadcastService = broadcastService;
    }

    public void Handle(Message message, ClientConnection sender)
    {
        var playerName = message.GetString("playerName");
        var avatarId = message.GetInt("avatarId");

        if (string.IsNullOrWhiteSpace(playerName))
        {
            sender.Send(MessageSerializer.Serialize(new
            {
                type = ServerMessageType.ERROR,
                code = "INVALID_NAME",
                message = "Nome não pode ser vazio"
            }));
            return;
        }

        // Cria o jogador
        var player = _stateManager.AddPlayer(playerName, avatarId);

        // Associa a conexão ao jogador
        sender.PlayerId = player.Id;

        // Monta lista de jogadores para o WELCOME
        var players = _stateManager.GetAllPlayers().Select(p => new
        {
            id = p.Id,
            name = p.Name,
            avatarId = p.AvatarId
        }).ToList();

        var room = _stateManager.GetRoom();

        // Responde com WELCOME para o novo jogador
        sender.Send(MessageSerializer.Serialize(new
        {
            type = ServerMessageType.WELCOME,
            playerId = player.Id,
            players,
            isAdmin = player.IsAdmin,
            balance = player.Balance,
            auctionState = room.Status
        }));

        // Broadcast para todos os outros: alguém entrou
        Console.WriteLine($"[Connect] Enviando PLAYER_JOINED para todos exceto {player.Id}...");
        _broadcastService.BroadcastToAllExcept(player.Id, new
        {
            type = ServerMessageType.PLAYER_JOINED,
            player = new
            {
                id = player.Id,
                name = player.Name,
                avatarId = player.AvatarId
            }
        });

        Console.WriteLine($"[Connect] {playerName} entrou (ID: {player.Id}, Admin: {player.IsAdmin})");
    }
}
