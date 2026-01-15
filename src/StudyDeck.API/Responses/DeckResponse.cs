using StudyDeck.Domain.Entities;

namespace StudyDeck.API.Responses
{
    public class DeckResponse
    {
        public Guid Id { get; set; }
        
        public string Title { get; set; } = string.Empty;
        
        public string? Description { get; set; }
        
        public bool IsPublic { get; set; }
        
        public DateTime CreatedAt { get; set; }
        
        public int CardCount { get; set; }

        public static DeckResponse FromEntity(Deck deck)
        {
            return new DeckResponse
            {
                Id = deck.Id,
                Title = deck.Title,
                Description = deck.Description,
                IsPublic = deck.IsPublic,
                CreatedAt = deck.CreatedAt,
                CardCount = deck.Cards?.Count ?? 0
            };
        }
    }
}
