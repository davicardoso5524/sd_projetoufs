using AuctionServer.Network;
using AuctionServer.Protocol;

namespace AuctionServer.Routing;

/// <summary>
/// Interface para handlers de mensagens.
/// Cada tipo de mensagem do cliente tem seu próprio handler.
/// Padrão Command: cada handler sabe processar um tipo específico.
/// </summary>
public interface IMessageHandler
{
    void Handle(Message message, ClientConnection sender);
}
