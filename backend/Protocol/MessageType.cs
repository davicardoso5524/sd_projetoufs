namespace AuctionServer.Protocol;

/// <summary>
/// Tipos de mensagem enviadas pelo CLIENTE ao servidor.
/// Correspondem exatamente ao enum ClientMessageType do frontend.
/// </summary>
public static class ClientMessageType
{
    public const string CONNECT = "CONNECT";
    public const string BID = "BID";
    public const string CHAT_MSG = "CHAT_MSG";
    public const string LEAVE = "LEAVE";
    public const string ADMIN_START = "ADMIN_START";
    public const string ADMIN_NEXT_ITEM = "ADMIN_NEXT_ITEM";
    public const string ADMIN_PAUSE = "ADMIN_PAUSE";
}

/// <summary>
/// Tipos de mensagem enviadas pelo SERVIDOR ao cliente.
/// Correspondem exatamente ao enum ServerMessageType do frontend.
/// </summary>
public static class ServerMessageType
{
    public const string WELCOME = "WELCOME";
    public const string PLAYER_JOINED = "PLAYER_JOINED";
    public const string PLAYER_LEFT = "PLAYER_LEFT";
    public const string AUCTION_START = "AUCTION_START";
    public const string NEW_ITEM = "NEW_ITEM";
    public const string BID_ACCEPTED = "BID_ACCEPTED";
    public const string BID_REJECTED = "BID_REJECTED";
    public const string TIMER_UPDATE = "TIMER_UPDATE";
    public const string ITEM_SOLD = "ITEM_SOLD";
    public const string AUCTION_END = "AUCTION_END";
    public const string CHAT_BROADCAST = "CHAT_BROADCAST";
    public const string ERROR = "ERROR";
    public const string AUCTION_PAUSED = "AUCTION_PAUSED";
    public const string AUCTION_RESUMED = "AUCTION_RESUMED";
}
