using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Infrastructure.Identity
{
    public class RefreshToken
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        
        public Guid UserId { get; set; }
        
        public required string Token { get; set; }
        
        public DateTime CreatedAt { get; set; }
        
        public string? CreatedByIp { get; set; }
        
        public DateTime ExpiresAt { get; set; }
        
        public DateTime? RevokedAt { get; set; }
        
        public string? RevokedByIp { get; set; }
        
        public bool IsRevoked => RevokedAt.HasValue;
    }

}
