namespace AuctionServer.Domain;

/// <summary>
/// Representa um lance dado por um jogador.
/// </summary>
public class Bid
{
    public string PlayerId { get; }
    public string PlayerName { get; }
    public decimal Amount { get; }
    public DateTime Timestamp { get; }

    public Bid(string playerId, string playerName, decimal amount)
    {
        PlayerId = playerId;
        PlayerName = playerName;
        Amount = amount;
        Timestamp = DateTime.Now;
    }
}
