using StudyDeck.Application.DTOs;
using StudyDeck.Domain.Entities;
using System.Security.Claims;

namespace StudyDeck.Application.Interfaces
{
    public interface ITokenService
    {
        Task<AuthResponse> GenerateTokensAsync(User user);
        
        Task<AuthResponse> RefreshTokensAsync(string accessToken, string refreshToken);
        
        ClaimsPrincipal? ValidateAccessToken(string token);
        
        Task RevokeAllTokensForUserAsync(Guid userId);
        
        Task<bool> IsRefreshTokenValidAsync(Guid userId, string refreshToken);
    }
}
