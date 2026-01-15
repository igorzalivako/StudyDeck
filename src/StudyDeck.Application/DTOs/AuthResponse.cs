namespace StudyDeck.Application.DTOs
{
    public record AuthResponse(string AccessToken, int ExpiresIn, string RefreshToken, string TokenType = "Bearer");

}
