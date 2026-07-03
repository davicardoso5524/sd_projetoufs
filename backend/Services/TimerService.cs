using AuctionServer.Protocol;

namespace AuctionServer.Services;

/// <summary>
/// Controla a contagem regressiva do leilão.
/// 
/// O timer é CENTRALIZADO no servidor — clientes não controlam o próprio tempo.
/// Isso garante que todos vejam o mesmo tempo (clock autoritativo).
/// 
/// Demonstra: sincronização de tempo em sistema distribuído.
/// Usa System.Threading.Timer com lock para thread-safety.
/// </summary>
public class TimerService
{
    private readonly BroadcastService _broadcastService;
    private readonly StateManager _stateManager;
    private Timer? _timer;
    private int _secondsLeft;
    private readonly object _timerLock = new();

    // Evento disparado quando o tempo acaba
    public event Action? OnTimeUp;

    public TimerService(BroadcastService broadcastService, StateManager stateManager)
    {
        _broadcastService = broadcastService;
        _stateManager = stateManager;
    }

    /// <summary>
    /// Inicia contagem regressiva.
    /// Envia TIMER_UPDATE a cada segundo para todos os clientes.
    /// </summary>
    public void StartCountdown(int seconds)
    {
        lock (_timerLock)
        {
            _secondsLeft = seconds;

            // Timer que dispara a cada 1 segundo
            _timer = new Timer(Tick, null, TimeSpan.FromSeconds(1), TimeSpan.FromSeconds(1));

            Console.WriteLine($"[TimerService] Contagem iniciada: {seconds}s");
        }
    }

    /// <summary>
    /// Chamado a cada segundo pelo Timer.
    /// </summary>
    private void Tick(object? state)
    {
        lock (_timerLock)
        {
            _secondsLeft--;

            // Envia tick para todos
            var msg = MessageSerializer.Serialize(new
            {
                type = ServerMessageType.TIMER_UPDATE,
                secondsLeft = _secondsLeft
            });
            _broadcastService.BroadcastRaw(msg);

            // Tempo acabou!
            if (_secondsLeft <= 0)
            {
                Stop();
                OnTimeUp?.Invoke();
            }
        }
    }

    /// <summary>
    /// Para o timer.
    /// </summary>
    public void Stop()
    {
        _timer?.Dispose();
        _timer = null;
    }

    /// <summary>
    /// Pausa o timer (mantém o tempo restante).
    /// </summary>
    public void Pause()
    {
        lock (_timerLock)
        {
            _timer?.Dispose();
            _timer = null;
        }
    }

    /// <summary>
    /// Retoma o timer de onde parou.
    /// </summary>
    public void Resume()
    {
        lock (_timerLock)
        {
            if (_secondsLeft > 0)
            {
                _timer = new Timer(Tick, null, TimeSpan.FromSeconds(1), TimeSpan.FromSeconds(1));
            }
        }
    }

    public int SecondsLeft => _secondsLeft;
}
