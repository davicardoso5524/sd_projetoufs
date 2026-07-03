using System.Net.Sockets;
using AuctionServer.Protocol;

namespace AuctionServer.Network;

/// <summary>
/// Encapsula a conexão TCP de um cliente individual.
/// 
/// Responsabilidades:
/// - Manter o TcpClient, NetworkStream, StreamReader e StreamWriter
/// - Executar loop de leitura contínua em uma Task separada
/// - Enviar mensagens de forma thread-safe
/// - Detectar desconexão
/// 
/// Cada ClientConnection roda em sua própria Task (concorrência visível).
/// Demonstra: leitura contínua do socket, envio manual, detecção de falhas.
/// </summary>
public class ClientConnection
{
    public string Id { get; }
    public string? PlayerId { get; set; }

    private readonly TcpClient _tcpClient;
    private readonly NetworkStream _stream;
    private readonly StreamReader _reader;
    private readonly StreamWriter _writer;
    private readonly object _writeLock = new(); // Sincronização para escrita
    private bool _connected;

    // Evento disparado quando uma mensagem (linha) é recebida
    public event Action<ClientConnection, string>? OnMessageReceived;

    // Evento disparado quando o cliente desconecta
    public event Action<ClientConnection>? OnDisconnected;

    public ClientConnection(TcpClient tcpClient)
    {
        Id = Guid.NewGuid().ToString("N")[..8];
        _tcpClient = tcpClient;
        _stream = tcpClient.GetStream();
        _reader = new StreamReader(_stream, System.Text.Encoding.UTF8);
        _writer = new StreamWriter(_stream, System.Text.Encoding.UTF8) { AutoFlush = true };
        _connected = true;
    }

    /// <summary>
    /// Inicia o loop de leitura contínua.
    /// Cada linha recebida (\n) é uma mensagem JSON completa.
    /// Roda em Task separada — demonstra concorrência entre clientes.
    /// </summary>
    public async Task StartReadingAsync()
    {
        try
        {
            while (_connected)
            {
                // ReadLineAsync() bloqueia até receber \n (delimitador de mensagem)
                var line = await _reader.ReadLineAsync();

                if (line == null)
                {
                    // Cliente fechou a conexão (EOF)
                    break;
                }

                if (string.IsNullOrWhiteSpace(line)) continue;

                // Dispara evento com a linha JSON bruta
                OnMessageReceived?.Invoke(this, line);
            }
        }
        catch (IOException)
        {
            // Conexão perdida (cliente fechou abruptamente)
        }
        catch (ObjectDisposedException)
        {
            // Socket já foi descartado
        }
        finally
        {
            Disconnect();
        }
    }

    /// <summary>
    /// Envia uma mensagem JSON serializada para este cliente.
    /// Thread-safe: usa lock para garantir que duas threads não escrevam ao mesmo tempo.
    /// Adiciona \n como delimitador de mensagem.
    /// </summary>
    public void Send(string jsonMessage)
    {
        if (!_connected) return;

        try
        {
            lock (_writeLock)
            {
                // WriteLine adiciona \n automaticamente
                _writer.WriteLine(jsonMessage);
            }
        }
        catch (IOException)
        {
            Disconnect();
        }
        catch (ObjectDisposedException)
        {
            // Já desconectado
        }
    }

    /// <summary>
    /// Fecha a conexão e libera recursos.
    /// </summary>
    public void Disconnect()
    {
        if (!_connected) return;
        _connected = false;

        try { _tcpClient.Close(); } catch { }

        OnDisconnected?.Invoke(this);
    }

    public bool IsConnected => _connected;
}
