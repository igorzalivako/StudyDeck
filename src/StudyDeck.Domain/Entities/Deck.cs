using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Domain.Entities
{
    public class Deck
    {
        public Guid Id { get; private set; } = Guid.NewGuid();

        public Guid OwnerId { get; private set; }

        public string Title { get; private set; }

        public string? Description { get; private set; }

        public bool IsPublic { get; private set; } = false;

        public DateTime CreatedAt { get; private set; } = DateTime.UtcNow;

        // Navigation
        public User? Owner { get; private set; }

        public ICollection<Card> Cards { get; private set; } = new List<Card>();

        public ICollection<Tag> Tags { get; private set; } = new List<Tag>();

        public ICollection<DeckShare> Shares { get; private set; } = new List<DeckShare>();

        public Deck(Guid ownerId, string title, string? description = null, bool isPublic = false)
        {
            OwnerId = ownerId;
            Title = title;
            Description = description;
            IsPublic = isPublic;
        }

        public void Update(string title, string? description, bool isPublic)
        {
            if (string.IsNullOrWhiteSpace(title)) throw new ArgumentException("Title required");
            Title = title;
            Description = description;
            IsPublic = isPublic;
        }
    }
}
