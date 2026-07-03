using System.Text.Json;

namespace AuctionServer.Protocol;

/// <summary>
/// Converte a string JSON recebida do socket em um objeto Message.
/// 
/// Formato esperado: {"type":"CONNECT","playerName":"João","avatarId":1}\n
/// Cada mensagem é um JSON completo terminado por \n (newline).
/// 
/// O parsing usa System.Text.Json (nativo do .NET, sem dependência externa).
/// </summary>
public static class ProtocolParser
{
    /// <summary>
    /// Faz o parsing de uma linha JSON recebida do socket.
    /// Retorna null se o formato for inválido.
    /// </summary>
    public static Message? Parse(string rawLine)
    {
        if (string.IsNullOrWhiteSpace(rawLine))
            return null;

        try
        {
            // Tenta parsear o JSON
            var doc = JsonDocument.Parse(rawLine);

            // Toda mensagem deve ter o campo "type"
            if (!doc.RootElement.TryGetProperty("type", out var typeProp))
                return null;

            var type = typeProp.GetString();
            if (string.IsNullOrEmpty(type))
                return null;

            return new Message(type, doc);
        }
        catch (JsonException)
        {
            // JSON inválido — ignora
            return null;
        }
    }
}
