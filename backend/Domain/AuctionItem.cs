namespace AuctionServer.Domain;

/// <summary>
/// Representa um item sendo leiloado.
/// Os itens são predefinidos no servidor.
/// </summary>
public class AuctionItem
{
    public string Id { get; }
    public string Name { get; }
    public string Image { get; }
    public string? Description { get; }
    public decimal StartingPrice { get; }

    public AuctionItem(string id, string name, string image, decimal startingPrice, string? description = null)
    {
        Id = id;
        Name = name;
        Image = image;
        StartingPrice = startingPrice;
        Description = description;
    }
}
