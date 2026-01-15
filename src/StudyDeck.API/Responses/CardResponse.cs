using StudyDeck.Domain.Entities;

namespace StudyDeck.API.Responses
{
    public class CardResponse
    {
        public Guid Id { get; set; }
        
        public string FrontText { get; set; } = string.Empty;
        
        public string BackText { get; set; } = string.Empty;
        
        public string? Example { get; set; }
        
        public string? MediaUrl { get; set; }
        
        public CardDifficulty Difficulty { get; set; }
        
        public DateTime CreatedAt { get; set; }

        public static CardResponse FromEntity(Card card)
        {
            return new CardResponse
            {
                Id = card.Id,
                FrontText = card.FrontText,
                BackText = card.BackText,
                Example = card.Example,
                MediaUrl = card.MediaUrl,
                Difficulty = card.Difficulty,
                CreatedAt = card.CreatedAt
            };
        }
    }
}
