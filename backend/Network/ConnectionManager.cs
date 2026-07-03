using System.Collections.Concurrent;
using System.Net.Sockets;

namespace AuctionServer.Network;

/// <summary>
/// Gerencia todas as conexões TCP ativas.
/// 
/// Responsabilidades:
/// - Manter dicionário thread-safe de conexões ativas
/// - Adicionar novas conexões quando aceitas pelo servidor
/// - Remover conexões quando o cliente desconecta
/// - Buscar conexão por PlayerId
/// 
/// Usa ConcurrentDictionary para acesso seguro entre múltiplas threads.
/// Demonstra: concorrência com estrutura de dados thread-safe.
/// </summary>
public class ConnectionManager
{
    // Dicionário thread-safe: ConnectionId → ClientConnection
    private readonly ConcurrentDictionary<string, ClientConnection> _connections = new();

    // Evento quando uma mensagem é recebida de qualquer cliente
    public event Action<ClientConnection, string>? OnMessageReceived;

    // Evento quando um cliente desconecta
    public event Action<ClientConnection>? OnClientDisconnected;

    /// <summary>
    /// Registra uma nova conexão TCP.
    /// Cria o ClientConnection, registra os eventos e inicia o loop de leitura.
    /// </summary>
    public void AddConnection(TcpClient tcpClient)
    {
        var connection = new ClientConnection(tcpClient);

        // Quando essa conexão receber mensagem, repassa para cima
        connection.OnMessageReceived += (conn, rawMessage) =>
        {
            OnMessageReceived?.Invoke(conn, rawMessage);
        };

        // Quando desconectar, remove do dicionário
        connection.OnDisconnected += (conn) =>
        {
            _connections.TryRemove(conn.Id, out _);
            OnClientDisconnected?.Invoke(conn);
            Console.WriteLine($"[ConnectionManager] Cliente desconectado: {conn.Id}");
        };

        _connections[connection.Id] = connection;
        Console.WriteLine($"[ConnectionManager] Nova conexão: {connection.Id} | Total: {_connections.Count}");

        // Inicia loop de leitura em Task separada (cada cliente roda em paralelo)
        _ = Task.Run(() => connection.StartReadingAsync());
    }

    /// <summary>
    /// Retorna todas as conexões ativas.
    /// </summary>
    public IEnumerable<ClientConnection> GetAll()
    {
        return _connections.Values;
    }

    /// <summary>
    /// Retorna o número de conexões ativas.
    /// </summary>
    public int Count => _connections.Count;
}
