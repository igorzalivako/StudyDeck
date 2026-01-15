using StudyDeck.Domain.Entities;
using System.ComponentModel.DataAnnotations;

namespace StudyDeck.API.Requests
{
    public class UpdateCardRequest
    {
        [Required, MaxLength(1000)]
        public string FrontText { get; set; } = string.Empty;

        [Required, MaxLength(1000)]
        public string BackText { get; set; } = string.Empty;

        [MaxLength(2000)]
        public string? Example { get; set; }

        public string? MediaUrl { get; set; }

        public CardDifficulty Difficulty { get; set; } = CardDifficulty.Normal;
    }
}
