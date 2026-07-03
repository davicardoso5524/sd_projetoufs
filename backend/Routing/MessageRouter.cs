using AuctionServer.Network;
using AuctionServer.Protocol;
using AuctionServer.Routing.Handlers;
using AuctionServer.Services;

namespace AuctionServer.Routing;

/// <summary>
/// Recebe uma Message e despacha para o handler correto com base no "type".
/// 
/// Padrão Strategy: cada tipo de mensagem tem seu handler registrado num dicionário.
/// Para adicionar novo comando: cria handler + registra aqui. Fácil de estender.
/// </summary>
public class MessageRouter
{
    private readonly Dictionary<string, IMessageHandler> _handlers = new();

    public MessageRouter(
        StateManager stateManager,
        BroadcastService broadcastService,
        AuctionManager auctionManager)
    {
        // Registra cada handler para seu tipo de mensagem
        var connectHandler = new ConnectHandler(stateManager, broadcastService);
        var bidHandler = new BidHandler(auctionManager);
        var chatHandler = new ChatHandler(stateManager, broadcastService);
        var adminHandler = new AdminHandler(auctionManager, stateManager);
        var leaveHandler = new LeaveHandler(stateManager, broadcastService);

        _handlers[ClientMessageType.CONNECT] = connectHandler;
        _handlers[ClientMessageType.BID] = bidHandler;
        _handlers[ClientMessageType.CHAT_MSG] = chatHandler;
        _handlers[ClientMessageType.ADMIN_START] = adminHandler;
        _handlers[ClientMessageType.ADMIN_NEXT_ITEM] = adminHandler;
        _handlers[ClientMessageType.ADMIN_PAUSE] = adminHandler;
        _handlers[ClientMessageType.LEAVE] = leaveHandler;
    }

    /// <summary>
    /// Roteia a mensagem para o handler correto.
    /// Se o tipo não tem handler registrado, ignora.
    /// </summary>
    public void Route(Message message, ClientConnection sender)
    {
        if (_handlers.TryGetValue(message.Type, out var handler))
        {
            handler.Handle(message, sender);
        }
        else
        {
            Console.WriteLine($"[Router] Tipo de mensagem desconhecido: {message.Type}");
        }
    }
}
