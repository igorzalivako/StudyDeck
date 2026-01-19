using StudyDeck.Application.DTOs;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Services
{ 
    public class AuthService : IAuthService
    {
        private readonly IUserRepository _userRepository;
        private readonly IPasswordHasher _passwordHasher;
        private readonly ITokenService _tokenService;

        public AuthService(
            IUserRepository userRepository,
            IPasswordHasher passwordHasher,
            ITokenService tokenService)
        {
            _userRepository = userRepository;
            _passwordHasher = passwordHasher;
            _tokenService = tokenService;
        }

        public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
        {
            User? existingUser = await _userRepository.GetByPredicate(u => u.Email == request.Email);

            if (existingUser != null)
            {
                throw new ArgumentException("User with this email already exists");
            }

            var user = new User(request.Email, request.DisplayName, new List<User.Role> { User.Role.User });

            string passwordHash = _passwordHasher.HashPassword(request.Password);
            user.PasswordHash = passwordHash;

            await _userRepository.AddAsync(user);

            AuthResponse tokens = await _tokenService.GenerateTokensAsync(user);

            return new AuthResponse(
                tokens.AccessToken,
                tokens.ExpiresIn,
                tokens.RefreshToken
            );
        }

        public async Task<AuthResponse> LoginAsync(LoginRequest request)
        {
            User user = await _userRepository.GetByPredicate(u => u.Email == request.Email) 
                ?? throw new UnauthorizedAccessException("Invalid email or password"); 

            bool isPasswordValid = _passwordHasher.VerifyPassword(user.PasswordHash, request.Password);
            if (!isPasswordValid)
            {
                throw new UnauthorizedAccessException("Invalid email or password");
            }

            var tokens = await _tokenService.GenerateTokensAsync(user);

            return new AuthResponse(tokens.AccessToken, tokens.ExpiresIn, tokens.RefreshToken);
        }

        // Выход
        public async Task LogoutAsync(Guid userId)
        {
            await _tokenService.RevokeAllTokensForUserAsync(userId);
        }
    }
}
