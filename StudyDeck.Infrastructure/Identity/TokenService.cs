using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using System.Security.Cryptography;
using StudyDeck.Application.DTOs;

namespace StudyDeck.Infrastructure.Identity
{
    public class JwtOptions
    {
        public string Key { get; set; } = "";
        public string Issuer { get; set; } = "";
        public string Audience { get; set; } = "";
        public int AccessTokenExpiryMinutes { get; set; } = 15;
        public int RefreshTokenExpiryDays { get; set; } = 2;
    }

    public class TokenService : ITokenService
    {
        private readonly JwtOptions _jwtOptions;
        private readonly IUserRepository _userRepository;
        private readonly TokenValidationParameters _tokenValidationParameters;

        public TokenService(IOptions<JwtOptions> jwtOptions, IUserRepository userRepository)
        {
            _jwtOptions = jwtOptions.Value;
            _userRepository = userRepository;

            _tokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = _jwtOptions.Issuer,
                ValidateAudience = true,
                ValidAudience = _jwtOptions.Audience,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtOptions.Key)),
                ValidateLifetime = true,
                ClockSkew = TimeSpan.FromSeconds(30)
            };
        }

        // 1. Генерация новой пары токенов
        public Task<AuthResponse> GenerateTokensAsync(User user)
        {
            string? accessToken = GenerateAccessToken(user);
            string? refreshToken = GenerateRefreshToken(user);

            return Task.FromResult(new AuthResponse(accessToken, _jwtOptions.AccessTokenExpiryMinutes * 60, refreshToken));
        }

        // 2. Обновление токенов по Refresh Token
        public async Task<AuthResponse> RefreshTokensAsync(string accessToken, string refreshToken)
        {
            // Валидируем старый Access Token (без проверки срока)
            ClaimsPrincipal expiredTokenPrincipal = GetPrincipalFromExpiredToken(accessToken) ?? throw new SecurityTokenException("Invalid access token");
            string? userId = expiredTokenPrincipal.FindFirstValue(ClaimTypes.NameIdentifier);
            if (string.IsNullOrEmpty(userId))
            {
                throw new SecurityTokenException("Invalid token claims");
            }

            // Валидируем Refresh Token
            ClaimsPrincipal refreshTokenPrincipal = ValidateRefreshToken(refreshToken) ?? throw new SecurityTokenException("Invalid refresh token");
            string? refreshTokenUserId = refreshTokenPrincipal.FindFirstValue(ClaimTypes.NameIdentifier);
            string? refreshTokenVersion = refreshTokenPrincipal.FindFirstValue("token_version");
            string? refreshTokenJti = refreshTokenPrincipal.FindFirstValue(JwtRegisteredClaimNames.Jti);

            // Проверяем соответствие токенов
            if (userId != refreshTokenUserId)
            {
                throw new SecurityTokenException("Token mismatch");
            }

            // Проверяем пользователя и версию токена
            var user = await _userRepository.GetByPredicate(u => u.Id == Guid.Parse(userId)) ?? throw new SecurityTokenException("User not found");
            if (user.TokenVersion.ToString() != refreshTokenVersion)
                throw new SecurityTokenException("Token revoked");

            // Всё ок - генерируем новую пару
            return await GenerateTokensAsync(user);
        }

        // 3. Валидация Access Token (для middleware)
        public ClaimsPrincipal? ValidateAccessToken(string token)
        {
            try
            {
                var tokenHandler = new JwtSecurityTokenHandler();
                return tokenHandler.ValidateToken(token, _tokenValidationParameters, out _);
            }
            catch
            {
                return null;
            }
        }

        // 4. Отзыв ВСЕХ токенов пользователя
        public async Task RevokeAllTokensForUserAsync(Guid userId)
        {
            var user = await _userRepository.GetByPredicate(u => u.Id == userId);
            if (user != null)
            {
                user.TokenVersion++;
                await _userRepository.UpdateAsync(user);
            }
        }

        // 5. Проверка валидности Refresh Token
        public async Task<bool> IsRefreshTokenValidAsync(Guid userId, string refreshToken)
        {
            try
            {
                var principal = ValidateRefreshToken(refreshToken);
                if (principal == null)
                {
                    return false;
                }

                string? tokenUserId = principal.FindFirstValue(ClaimTypes.NameIdentifier);
                string? tokenVersion = principal.FindFirstValue("token_version");

                if (tokenUserId == null || tokenVersion == null || userId != Guid.Parse(tokenUserId))
                {
                    return false;
                }

                var user = await _userRepository.GetByPredicate(u => u.Id == userId);
                return user != null && user.TokenVersion.ToString() == tokenVersion;
            }
            catch
            {
                return false;
            }
        }

        private string GenerateAccessToken(User user)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_jwtOptions.Key);

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new(ClaimTypes.Email, user.Email),
                new(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new(JwtRegisteredClaimNames.Iat, new DateTimeOffset(DateTime.UtcNow).ToUnixTimeSeconds().ToString(), ClaimValueTypes.Integer64)
            };

            // Добавляем роли
            foreach (var role in user.Roles)
            {
                claims.Add(new Claim(ClaimTypes.Role, role.ToString()));
            }
           
            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(_jwtOptions.AccessTokenExpiryMinutes),
                Issuer = _jwtOptions.Issuer,
                Audience = _jwtOptions.Audience,
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            SecurityToken token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        private string GenerateRefreshToken(User user)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.UTF8.GetBytes(_jwtOptions.Key);

            var claims = new List<Claim>
            {
                new(ClaimTypes.NameIdentifier, user.Id.ToString()),
                new Claim("token_version", user.TokenVersion.ToString()), // Ключевое поле!
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString()),
                new Claim(JwtRegisteredClaimNames.Typ, "refresh"),
                new Claim(JwtRegisteredClaimNames.Iat,
                    new DateTimeOffset(DateTime.UtcNow).ToUnixTimeSeconds().ToString(),
                    ClaimValueTypes.Integer64)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddDays(_jwtOptions.RefreshTokenExpiryDays),
                Issuer = _jwtOptions.Issuer,
                Audience = _jwtOptions.Audience,
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }

        private ClaimsPrincipal? ValidateRefreshToken(string token)
        {
            try
            {
                var tokenHandler = new JwtSecurityTokenHandler();
                var principal = tokenHandler.ValidateToken(token, _tokenValidationParameters, out var validatedToken);

                // Дополнительная проверка, что это именно Refresh Token
                if (validatedToken is JwtSecurityToken jwtSecurityToken)
                {
                    var typ = jwtSecurityToken.Header.Typ;
                    if (typ != "refresh")
                    {
                        return null;
                    }
                }
                else
                {
                    return null;
                }

                return principal;
            }
            catch
            {
                return null;
            }
        }

        private ClaimsPrincipal? GetPrincipalFromExpiredToken(string token)
        {
            var tokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer = true,
                ValidIssuer = _jwtOptions.Issuer,
                ValidateAudience = true,
                ValidAudience = _jwtOptions.Audience,
                ValidateIssuerSigningKey = true,
                IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwtOptions.Key)),
                ValidateLifetime = false // не проверяем срок
            };

            try
            {
                var tokenHandler = new JwtSecurityTokenHandler();
                var principal = tokenHandler.ValidateToken(token, tokenValidationParameters, out var securityToken);

                if (securityToken is not JwtSecurityToken jwtSecurityToken
                    || !jwtSecurityToken.Header.Alg.Equals(SecurityAlgorithms.HmacSha256, StringComparison.InvariantCultureIgnoreCase))
                {
                    return null;
                }

                return principal;
            }
            catch
            {
                return null;
            }
        }
    }
}
