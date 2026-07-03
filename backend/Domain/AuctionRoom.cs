namespace AuctionServer.Domain;

/// <summary>
/// Estado da sala de leilão (única).
/// Contém jogadores, item atual, lances e status.
/// </summary>
public class AuctionRoom
{
    public List<Player> Players { get; } = new();
    public AuctionItem? CurrentItem { get; set; }
    public List<Bid> Bids { get; } = new();
    public string Status { get; set; } = "WAITING"; // WAITING, ACTIVE, PAUSED
    public int TimerSeconds { get; set; }
    public int CurrentItemIndex { get; set; } = -1;

    /// <summary>
    /// Retorna o maior lance atual, ou null se não houver lances.
    /// </summary>
    public Bid? HighestBid => Bids.Count > 0 ? Bids[^1] : null;

    /// <summary>
    /// Prepara para um novo item.
    /// </summary>
    public void StartNewItem(AuctionItem item, int timerSeconds)
    {
        CurrentItem = item;
        Bids.Clear();
        Status = "ACTIVE";
        TimerSeconds = timerSeconds;
    }

    /// <summary>
    /// Finaliza a rodada atual.
    /// </summary>
    public void FinishRound()
    {
        Status = "WAITING";
        TimerSeconds = 0;
    }
}
