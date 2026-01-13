using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Domain.Entities
{
    public class DeckShare
    {
        public Guid Id { get; private set; } = Guid.NewGuid();

        public Guid DeckId { get; private set; }

        public Guid SharedWithUserId { get; private set; }

        public DeckPermission Permission { get; private set; } = DeckPermission.Read;

        // Навигация
        public Deck? Deck { get; private set; }

        public DeckShare(Guid deckId, Guid sharedWithUserId, DeckPermission permission)
        {
            DeckId = deckId;
            SharedWithUserId = sharedWithUserId;
            Permission = permission;
        }
    }

    public enum DeckPermission
    {
        Read = 0,
        Edit = 1,
        Owner = 2
    }
}
