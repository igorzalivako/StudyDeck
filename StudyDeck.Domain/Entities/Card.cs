using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Domain.Entities
{
    public class Card
    {
        public Guid Id { get; private set; } = Guid.NewGuid();

        public Guid DeckId { get; private set; }

        public string FrontText { get; private set; }

        public string BackText { get; private set; }

        public string? Example { get; private set; }

        public string? MediaUrl { get; private set; }

        public CardDifficulty Difficulty { get; private set; } = CardDifficulty.Normal;

        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

        // Navigation
        public Deck? Deck { get; private set; }

        public ICollection<Review> Reviews { get; private set; } = new List<Review>();

        public ICollection<Tag> Tags { get; private set; } = new List<Tag>();

        public Card(Guid deckId, string frontText, string backText, string? example = null, string? mediaUrl = null)
        {
            DeckId = deckId;
            FrontText = frontText;
            BackText = backText;
            Example = example;
            MediaUrl = mediaUrl;
        }

        public void UpdateContent(string front, string back, string? example, string? mediaUrl, CardDifficulty difficulty)
        {
            if (string.IsNullOrWhiteSpace(front) || string.IsNullOrWhiteSpace(back))
                throw new ArgumentException("Front and Back required");
            FrontText = front;
            BackText = back;
            Example = example;
            MediaUrl = mediaUrl;
            Difficulty = difficulty;
        }
    }

    public enum CardDifficulty
    {
        Easy = 0,
        Normal = 1,
        Hard = 2
    }
}
