using AuctionServer.Network;
using AuctionServer.Protocol;
using AuctionServer.Services;

namespace AuctionServer.Routing.Handlers;

/// <summary>
/// Processa mensagem BID.
/// Valida o lance via AuctionManager (servidor autoritativo).
/// Se válido: broadcast BID_ACCEPTED para todos.
/// Se inválido: responde BID_REJECTED apenas ao remetente.
/// 
/// Entrada: {"type":"BID","playerId":"abc","amount":1500}
/// </summary>
public class BidHandler : IMessageHandler
{
    private readonly AuctionManager _auctionManager;

    public BidHandler(AuctionManager auctionManager)
    {
        _auctionManager = auctionManager;
    }

    public void Handle(Message message, ClientConnection sender)
    {
        var playerId = message.GetString("playerId");
        var amount = message.GetNumber("amount");

        if (string.IsNullOrEmpty(playerId) || amount <= 0)
        {
            sender.Send(MessageSerializer.Serialize(new
            {
                type = ServerMessageType.BID_REJECTED,
                reason = "Dados inválidos"
            }));
            return;
        }

        _auctionManager.ProcessBid(playerId, amount, sender);
    }
}
