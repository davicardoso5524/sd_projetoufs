using AuctionServer.Domain;

namespace AuctionServer.Services;

/// <summary>
/// Fonte única da verdade (Single Source of Truth).
/// Armazena o estado global do jogo: jogadores, sala, itens predefinidos.
/// 
/// Acesso protegido por lock para garantir consistência
/// quando múltiplos clientes acessam ao mesmo tempo (concorrência).
/// 
/// Como a sala é única, o estado é simples e centralizado.
/// </summary>
public class StateManager
{
    private readonly AuctionRoom _room = new();
    private readonly List<AuctionItem> _items;
    private readonly object _lock = new();

    public StateManager()
    {
        // Itens predefinidos no servidor (não precisam ser criados pelo admin)
        _items = new List<AuctionItem>
        {
            new("item1", "Quadro Mona Lisa", "🖼️", 1000, "Réplica autenticada da obra-prima de Da Vinci"),
            new("item2", "Relógio Vintage", "⌚", 500, "Relógio suíço de 1960, funcionando perfeitamente"),
            new("item3", "Violão Gibson 1975", "🎸", 2000, "Instrumento raro em excelente estado"),
            new("item4", "Coleção de Selos Raros", "📮", 300, "150 selos de edições limitadas"),
            new("item5", "Espada Medieval", "⚔️", 1500, "Espada decorativa do século XV"),
            new("item6", "Câmera Polaroid Original", "📷", 400, "Modelo 1970, com caixa original"),
        };
    }

    // ==================== SALA ====================

    public AuctionRoom GetRoom()
    {
        lock (_lock) { return _room; }
    }

    // ==================== JOGADORES ====================

    public Player AddPlayer(string name, int avatarId)
    {
        lock (_lock)
        {
            var id = Guid.NewGuid().ToString("N")[..8];
            var player = new Player(id, name, avatarId);

            // Primeiro jogador é admin
            if (_room.Players.Count == 0)
            {
                player.IsAdmin = true;
            }

            _room.Players.Add(player);
            return player;
        }
    }

    public Player? GetPlayer(string playerId)
    {
        lock (_lock)
        {
            return _room.Players.FirstOrDefault(p => p.Id == playerId);
        }
    }

    public void RemovePlayer(string playerId)
    {
        lock (_lock)
        {
            _room.Players.RemoveAll(p => p.Id == playerId);
        }
    }

    public List<Player> GetAllPlayers()
    {
        lock (_lock)
        {
            return _room.Players.ToList();
        }
    }

    // ==================== ITENS ====================

    public List<AuctionItem> GetAllItems() => _items;

    public AuctionItem? GetNextItem()
    {
        lock (_lock)
        {
            _room.CurrentItemIndex++;
            if (_room.CurrentItemIndex >= _items.Count)
                return null; // Acabaram os itens

            return _items[_room.CurrentItemIndex];
        }
    }

    public AuctionItem? GetCurrentItem()
    {
        lock (_lock)
        {
            if (_room.CurrentItemIndex < 0 || _room.CurrentItemIndex >= _items.Count)
                return null;
            return _items[_room.CurrentItemIndex];
        }
    }

    // ==================== LANCES ====================

    /// <summary>
    /// Tenta registrar um lance. Retorna (sucesso, motivo do erro).
    /// Demonstra: servidor autoritativo rejeitando comandos inválidos.
    /// </summary>
    public (bool success, string error) PlaceBid(string playerId, decimal amount)
    {
        lock (_lock)
        {
            if (_room.Status != "ACTIVE")
                return (false, "Nenhum leilão em andamento");

            if (_room.CurrentItem == null)
                return (false, "Nenhum item disponível");

            var player = _room.Players.FirstOrDefault(p => p.Id == playerId);
            if (player == null)
                return (false, "Jogador não encontrado");

            // Validação de saldo: não pode dar lance maior que tem
            if (amount > player.Balance)
                return (false, $"Saldo insuficiente (você tem R${player.Balance})");

            // Valor mínimo: deve ser maior que o lance atual ou o preço inicial
            var minValue = _room.HighestBid?.Amount ?? _room.CurrentItem.StartingPrice;
            if (amount <= minValue)
                return (false, $"Lance deve ser maior que {minValue}");

            // Lance válido!
            var bid = new Bid(playerId, player.Name, amount);
            _room.Bids.Add(bid);

            return (true, string.Empty);
        }
    }

    // ==================== RANKING ====================

    public List<Player> GetRanking()
    {
        lock (_lock)
        {
            return _room.Players
                .OrderByDescending(p => p.ItemsWon)
                .ThenByDescending(p => p.TotalSpent)
                .ToList();
        }
    }
}
