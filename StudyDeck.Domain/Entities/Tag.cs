using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Domain.Entities
{
    public class Tag
    {
        public Guid Id { get; private set; } = Guid.NewGuid();
        public string Name { get; private set; }

        // Navigation
        public ICollection<Deck> Decks { get; private set; } = new List<Deck>();
        public ICollection<Card> Cards { get; private set; } = new List<Card>();

        public Tag(string name)
        {
            if (string.IsNullOrWhiteSpace(name))
            {
                throw new ArgumentException("Tag name required");
            }
            Name = name;
        }
    }
}
