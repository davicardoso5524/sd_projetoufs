using System.Text.Json;
using System.Text.Json.Serialization;

namespace AuctionServer.Protocol;

/// <summary>
/// Converte objetos em JSON string para envio pelo socket.
/// 
/// O servidor constrói objetos anônimos (ou DTOs) e serializa para JSON.
/// O \n é adicionado pelo ClientConnection ao enviar.
/// 
/// Exemplo de saída:
/// {"type":"WELCOME","playerId":"abc123","players":[...],"auctionState":"WAITING"}
/// </summary>
public static class MessageSerializer
{
    private static readonly JsonSerializerOptions _options = new()
    {
        PropertyNamingPolicy = JsonNamingPolicy.CamelCase,
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull
    };

    /// <summary>
    /// Serializa qualquer objeto em JSON string.
    /// Usado com objetos anônimos: Serialize(new { type = "WELCOME", playerId = "abc" })
    /// </summary>
    public static string Serialize(object message)
    {
        return JsonSerializer.Serialize(message, _options);
    }
}
