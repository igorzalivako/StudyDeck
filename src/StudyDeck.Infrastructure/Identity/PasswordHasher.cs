using StudyDeck.Application.Interfaces;
using System.Security.Cryptography;

namespace StudyDeck.Infrastructure.Identity
{
    public class PasswordHasher : IPasswordHasher
    {
        private const int SaltSize = 16; // 128 bit
        private const int KeySize = 32;  // 256 bit
        private const int Iterations = 10000;
        private static readonly HashAlgorithmName Algorithm = HashAlgorithmName.SHA256;

        private const char SegmentDelimiter = ':';

        public string HashPassword(string password)
        {
            var salt = RandomNumberGenerator.GetBytes(SaltSize);
            var hash = Rfc2898DeriveBytes.Pbkdf2(
                password,
                salt,
                Iterations,
                Algorithm,
                KeySize
            );

            return string.Join(
                SegmentDelimiter,
                Convert.ToBase64String(salt),
                Convert.ToBase64String(hash)
            );
        }

        public bool VerifyPassword(string hashedPassword, string providedPassword)
        {
            var segments = hashedPassword.Split(SegmentDelimiter);
            if (segments.Length != 2)
                return false;

            var salt = Convert.FromBase64String(segments[0]);
            var hash = Convert.FromBase64String(segments[1]);

            var providedHash = Rfc2898DeriveBytes.Pbkdf2(
                providedPassword,
                salt,
                Iterations,
                Algorithm,
                KeySize
            );

            return CryptographicOperations.FixedTimeEquals(hash, providedHash);
        }
    }

}
