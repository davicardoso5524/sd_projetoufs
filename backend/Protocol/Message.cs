using System.Text.Json;

namespace AuctionServer.Protocol;

/// <summary>
/// Representa uma mensagem recebida do cliente.
/// O JSON é parseado em um JsonDocument para acesso dinâmico aos campos.
/// 
/// Exemplo de mensagem recebida:
/// {"type":"CONNECT","playerName":"João","avatarId":1}
/// </summary>
public class Message
{
    public string Type { get; }
    public JsonElement Root { get; }

    private readonly JsonDocument _doc;

    public Message(string type, JsonDocument doc)
    {
        Type = type;
        _doc = doc;
        Root = doc.RootElement;
    }

    /// <summary>
    /// Atalho para obter um campo string do JSON.
    /// </summary>
    public string GetString(string field)
    {
        if (Root.TryGetProperty(field, out var prop))
        {
            return prop.GetString() ?? string.Empty;
        }
        return string.Empty;
    }

    /// <summary>
    /// Atalho para obter um campo numérico do JSON.
    /// </summary>
    public decimal GetNumber(string field)
    {
        if (Root.TryGetProperty(field, out var prop))
        {
            if (prop.ValueKind == JsonValueKind.Number)
                return prop.GetDecimal();
        }
        return 0;
    }

    /// <summary>
    /// Atalho para obter um campo int do JSON.
    /// </summary>
    public int GetInt(string field)
    {
        if (Root.TryGetProperty(field, out var prop))
        {
            if (prop.ValueKind == JsonValueKind.Number)
                return prop.GetInt32();
        }
        return 0;
    }
}
