namespace AuctionServer.Domain;

/// <summary>
/// Representa um jogador conectado ao servidor.
/// Cada jogador entra com saldo de 10000 para gastar no leilão.
/// </summary>
public class Player
{
    public string Id { get; }
    public string Name { get; }
    public int AvatarId { get; }
    public bool IsAdmin { get; set; }
    public decimal Balance { get; set; } = 10000; // Saldo inicial
    public int ItemsWon { get; set; }
    public decimal TotalSpent { get; set; }

    public Player(string id, string name, int avatarId)
    {
        Id = id;
        Name = name;
        AvatarId = avatarId;
        IsAdmin = false;
        ItemsWon = 0;
        TotalSpent = 0;
    }
}
