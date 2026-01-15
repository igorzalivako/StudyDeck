using StudyDeck.Application.DTOs;

namespace StudyDeck.Application.Interfaces
{
    public interface IAuthService
    {
        Task<AuthResponse> LoginAsync(LoginRequest request);
        
        Task<AuthResponse> RegisterAsync(RegisterRequest request);

        Task LogoutAsync(Guid userId);
    }
}
