using AuctionServer.Network;
using AuctionServer.Protocol;

namespace AuctionServer.Services;

/// <summary>
/// Responsável por enviar mensagens para múltiplos clientes.
/// 
/// Demonstra o padrão publish/subscribe manual:
/// O servidor "publica" uma mensagem e todos os clientes "inscritos" recebem.
/// Itera sobre as conexões ativas e envia para cada uma.
/// </summary>
public class BroadcastService
{
    private readonly ConnectionManager _connectionManager;

    public BroadcastService(ConnectionManager connectionManager)
    {
        _connectionManager = connectionManager;
    }

    /// <summary>
    /// Envia mensagem (objeto já serializado em JSON) para TODOS os clientes conectados.
    /// </summary>
    public void BroadcastToAll(object message)
    {
        var json = MessageSerializer.Serialize(message);
        foreach (var conn in _connectionManager.GetAll())
        {
            conn.Send(json);
        }
    }

    /// <summary>
    /// Envia para todos EXCETO um (geralmente o remetente).
    /// </summary>
    public void BroadcastToAllExcept(string excludePlayerId, object message)
    {
        var json = MessageSerializer.Serialize(message);
        var sent = 0;
        foreach (var conn in _connectionManager.GetAll())
        {
            if (conn.PlayerId != excludePlayerId)
            {
                conn.Send(json);
                sent++;
            }
        }
        Console.WriteLine($"[Broadcast] Enviado para {sent} cliente(s) (exceto {excludePlayerId}): {json[..Math.Min(json.Length, 80)]}");
    }

    /// <summary>
    /// Envia string JSON já serializada para todos.
    /// </summary>
    public void BroadcastRaw(string jsonMessage)
    {
        foreach (var conn in _connectionManager.GetAll())
        {
            conn.Send(jsonMessage);
        }
    }
}
