using System.Net;
using System.Net.Sockets;
using AuctionServer.Protocol;
using AuctionServer.Routing;
using AuctionServer.Services;

namespace AuctionServer.Network;

/// <summary>
/// Classe principal do servidor TCP.
/// 
/// Responsabilidades:
/// - Abre o TcpListener na porta configurada
/// - Aceita conexões em loop infinito (cada conexão = novo cliente)
/// - Coordena todos os serviços
/// - Processa mensagens recebidas via MessageRouter
/// 
/// Demonstra claramente:
/// - Abertura de servidor TCP (TcpListener)
/// - Porta TCP
/// - Aceitação de conexões (AcceptTcpClientAsync)
/// - Despacho de mensagens
/// - Tratamento de desconexão
/// </summary>
public class GameServer
{
    private readonly TcpListener _listener;
    private readonly int _port;
    private readonly ConnectionManager _connectionManager;
    private readonly MessageRouter _router;
    private readonly StateManager _stateManager;
    private readonly BroadcastService _broadcastService;
    private readonly AuctionManager _auctionManager;
    private readonly TimerService _timerService;

    public GameServer(int port = 5000)
    {
        _port = port;

        // Inicializa todos os serviços (injeção manual — sem framework DI)
        _connectionManager = new ConnectionManager();
        _stateManager = new StateManager();
        _broadcastService = new BroadcastService(_connectionManager);
        _timerService = new TimerService(_broadcastService, _stateManager);
        _auctionManager = new AuctionManager(_stateManager, _broadcastService, _timerService);
        _router = new MessageRouter(_stateManager, _broadcastService, _auctionManager);

        // Cria o TcpListener — escuta em TODAS as interfaces (aceita conexões externas)
        _listener = new TcpListener(IPAddress.Any, _port);

        // Registra eventos
        _connectionManager.OnMessageReceived += HandleRawMessage;
        _connectionManager.OnClientDisconnected += HandleDisconnect;
    }

    /// <summary>
    /// Inicia o servidor.
    /// Fica em loop infinito aceitando novas conexões TCP.
    /// 
    /// Cada chamada a AcceptTcpClientAsync() bloqueia até um cliente se conectar.
    /// Quando conecta, registra o cliente e volta a esperar o próximo.
    /// </summary>
    public async Task StartAsync()
    {
        // Abre o socket no sistema operacional
        _listener.Start();

        Console.WriteLine("╔═══════════════════════════════════════════════════╗");
        Console.WriteLine("║     SERVIDOR DE LEILAO - TCP MANUAL              ║");
        Console.WriteLine($"║     Porta: {_port,-39}║");
        Console.WriteLine($"║     Endereco: 0.0.0.0:{_port,-28}║");
        Console.WriteLine("║     Protocolo: JSON sobre TCP                    ║");
        Console.WriteLine("║     Aguardando conexoes...                       ║");
        Console.WriteLine("╚═══════════════════════════════════════════════════╝");
        Console.WriteLine();
        Console.WriteLine($"[Server] {_stateManager.GetAllItems().Count} itens carregados para leilao");
        Console.WriteLine();

        // Loop infinito: aceita conexões uma a uma
        while (true)
        {
            try
            {
                // BLOQUEIA aqui até um novo cliente se conectar
                TcpClient tcpClient = await _listener.AcceptTcpClientAsync();

                Console.WriteLine($"[Server] Nova conexao de: {tcpClient.Client.RemoteEndPoint}");

                // Registra a conexão (loop de leitura inicia dentro)
                _connectionManager.AddConnection(tcpClient);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"[Server] Erro ao aceitar conexao: {ex.Message}");
            }
        }
    }

    /// <summary>
    /// Chamado quando uma mensagem bruta (string JSON) é recebida de um cliente.
    /// Faz o parsing e roteia para o handler correto.
    /// </summary>
    private void HandleRawMessage(ClientConnection sender, string rawMessage)
    {
        Console.WriteLine($"[Server] << {sender.PlayerId ?? sender.Id}: {rawMessage}");

        // 1. Parsing: string JSON → objeto Message
        var message = ProtocolParser.Parse(rawMessage);

        if (message == null)
        {
            Console.WriteLine($"[Server] Mensagem invalida ignorada: {rawMessage}");
            return;
        }

        // 2. Roteia para o handler correto baseado no campo "type"
        _router.Route(message, sender);
    }

    /// <summary>
    /// Chamado quando um cliente desconecta (conexão perdida ou fechada).
    /// Limpa o estado: remove jogador, notifica outros.
    /// Demonstra: tratamento de desconexão e broadcast de saída.
    /// </summary>
    private void HandleDisconnect(ClientConnection connection)
    {
        if (connection.PlayerId == null) return;

        var player = _stateManager.GetPlayer(connection.PlayerId);
        if (player == null) return;

        Console.WriteLine($"[Server] Jogador desconectado: {player.Name}");

        // Remove do estado
        _stateManager.RemovePlayer(connection.PlayerId);

        // Broadcast para todos: jogador saiu
        _broadcastService.BroadcastToAll(new
        {
            type = ServerMessageType.PLAYER_LEFT,
            playerId = connection.PlayerId
        });
    }
}
