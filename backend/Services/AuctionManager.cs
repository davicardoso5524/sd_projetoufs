using AuctionServer.Domain;
using AuctionServer.Network;
using AuctionServer.Protocol;

namespace AuctionServer.Services;

/// <summary>
/// Orquestra toda a lógica do leilão:
/// - Início do leilão (ADMIN_START)
/// - Avanço automático para próximo item após venda
/// - Pausa/retomada (ADMIN_PAUSE)
/// - Validação de lances (incluindo saldo)
/// - Dedução do saldo do vencedor
/// - Ranking final com itens ganhos + saldo restante
/// 
/// Demonstra: servidor autoritativo validando comandos dos clientes.
/// </summary>
public class AuctionManager
{
    private readonly StateManager _stateManager;
    private readonly BroadcastService _broadcastService;
    private readonly TimerService _timerService;
    private readonly int _roundDuration = 30; // segundos por item
    private readonly int _delayBetweenItems = 5; // segundos entre itens

    public AuctionManager(
        StateManager stateManager,
        BroadcastService broadcastService,
        TimerService timerService)
    {
        _stateManager = stateManager;
        _broadcastService = broadcastService;
        _timerService = timerService;

        // Quando o timer acabar, finaliza a rodada
        _timerService.OnTimeUp += FinishRound;
    }

    /// <summary>
    /// Admin inicia o leilão — vai para o primeiro item.
    /// Depois disso, o leilão avança SOZINHO (automático).
    /// </summary>
    public void StartAuction()
    {
        var item = _stateManager.GetNextItem();
        if (item == null) return;

        StartItem(item);

        Console.WriteLine($"[AuctionManager] Leilão iniciado com item: {item.Name}");
    }

    /// <summary>
    /// Admin avança para o próximo item manualmente (skip).
    /// </summary>
    public void NextItem()
    {
        _timerService.Stop();

        // Finaliza item atual se estava em andamento
        var room = _stateManager.GetRoom();
        if (room.Status == "ACTIVE")
        {
            FinishRound();
            return;
        }

        AdvanceToNextItem();
    }

    /// <summary>
    /// Admin pausa/retoma o leilão.
    /// </summary>
    public void TogglePause()
    {
        var room = _stateManager.GetRoom();

        if (room.Status == "ACTIVE")
        {
            room.Status = "PAUSED";
            _timerService.Pause();
            _broadcastService.BroadcastToAll(new { type = ServerMessageType.AUCTION_PAUSED });
            Console.WriteLine("[AuctionManager] Leilão pausado");
        }
        else if (room.Status == "PAUSED")
        {
            room.Status = "ACTIVE";
            _timerService.Resume();
            _broadcastService.BroadcastToAll(new { type = ServerMessageType.AUCTION_RESUMED });
            Console.WriteLine("[AuctionManager] Leilão retomado");
        }
    }

    /// <summary>
    /// Processa um lance.
    /// </summary>
    public void ProcessBid(string playerId, decimal amount, ClientConnection sender)
    {
        var (success, error) = _stateManager.PlaceBid(playerId, amount);

        if (!success)
        {
            // Rejeita lance — responde só para o remetente
            sender.Send(MessageSerializer.Serialize(new
            {
                type = ServerMessageType.BID_REJECTED,
                reason = error
            }));
            return;
        }

        // Lance aceito — broadcast para todos
        var player = _stateManager.GetPlayer(playerId);

        _broadcastService.BroadcastToAll(new
        {
            type = ServerMessageType.BID_ACCEPTED,
            playerId,
            playerName = player?.Name ?? "?",
            amount,
            newTimer = _timerService.SecondsLeft
        });

        Console.WriteLine($"[AuctionManager] Lance aceito: {player?.Name} → R${amount} (saldo: R${player?.Balance})");
    }

    // ==================== PRIVADO ====================

    /// <summary>
    /// Inicia um item específico.
    /// </summary>
    private void StartItem(AuctionItem item)
    {
        var room = _stateManager.GetRoom();
        room.StartNewItem(item, _roundDuration);

        // Broadcast: novo item
        _broadcastService.BroadcastToAll(new
        {
            type = ServerMessageType.NEW_ITEM,
            item = new { id = item.Id, name = item.Name, image = item.Image, description = item.Description },
            startingPrice = item.StartingPrice,
            timerSeconds = _roundDuration
        });

        // Inicia contagem regressiva
        _timerService.StartCountdown(_roundDuration);
    }

    /// <summary>
    /// Chamado quando o timer acaba. Finaliza a rodada e anuncia vencedor.
    /// Depois, avança automaticamente para o próximo item.
    /// </summary>
    private void FinishRound()
    {
        var room = _stateManager.GetRoom();
        var winner = room.HighestBid;
        var item = room.CurrentItem;

        room.FinishRound();

        if (item == null) return;

        if (winner != null)
        {
            // Deduz saldo do vencedor
            var player = _stateManager.GetPlayer(winner.PlayerId);
            if (player != null)
            {
                player.Balance -= winner.Amount;  // DEDUZ DO SALDO
                player.ItemsWon++;
                player.TotalSpent += winner.Amount;
            }

            // Broadcast: item vendido
            _broadcastService.BroadcastToAll(new
            {
                type = ServerMessageType.ITEM_SOLD,
                winnerId = winner.PlayerId,
                winnerName = winner.PlayerName,
                item = new { id = item.Id, name = item.Name, image = item.Image, description = item.Description },
                finalPrice = winner.Amount
            });

            Console.WriteLine($"[AuctionManager] Vendido! {item.Name} → {winner.PlayerName} por R${winner.Amount} (saldo restante: R${player?.Balance})");
        }
        else
        {
            // Ninguém deu lance
            _broadcastService.BroadcastToAll(new
            {
                type = ServerMessageType.ITEM_SOLD,
                winnerId = "",
                winnerName = "Ninguém",
                item = new { id = item.Id, name = item.Name, image = item.Image, description = item.Description },
                finalPrice = 0
            });

            Console.WriteLine($"[AuctionManager] {item.Name} não vendido (sem lances)");
        }

        // AVANÇO AUTOMÁTICO: após delay, vai para o próximo item
        Console.WriteLine($"[AuctionManager] Próximo item em {_delayBetweenItems} segundos...");
        _ = Task.Run(async () =>
        {
            await Task.Delay(_delayBetweenItems * 1000);
            AdvanceToNextItem();
        });
    }

    /// <summary>
    /// Avança para o próximo item, ou encerra o leilão se acabaram.
    /// </summary>
    private void AdvanceToNextItem()
    {
        var item = _stateManager.GetNextItem();
        if (item == null)
        {
            // Acabaram os itens — fim do leilão!
            EndAuction();
            return;
        }

        StartItem(item);
        Console.WriteLine($"[AuctionManager] Próximo item: {item.Name}");
    }

    /// <summary>
    /// Encerra o leilão e envia ranking final.
    /// Ranking inclui: nome, itens ganhos, total gasto, saldo restante.
    /// </summary>
    private void EndAuction()
    {
        var room = _stateManager.GetRoom();
        room.Status = "ENDED";

        var ranking = _stateManager.GetRanking().Select(p => new
        {
            playerId = p.Id,
            name = p.Name,
            itemsWon = p.ItemsWon,
            totalSpent = p.TotalSpent,
            balance = p.Balance
        }).ToList();

        _broadcastService.BroadcastToAll(new
        {
            type = ServerMessageType.AUCTION_END,
            ranking
        });

        Console.WriteLine("[AuctionManager] ═══════════════════════════════════");
        Console.WriteLine("[AuctionManager] LEILÃO ENCERRADO! Ranking final:");
        foreach (var r in ranking)
        {
            Console.WriteLine($"  {r.name}: {r.itemsWon} itens | gastou R${r.totalSpent} | saldo R${r.balance}");
        }
        Console.WriteLine("[AuctionManager] ═══════════════════════════════════");
    }
}
