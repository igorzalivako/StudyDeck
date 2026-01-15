using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Interfaces
{
    public interface ICardService
    {
        Task<Card> CreateCardAsync(Guid deckId, Guid userId, string frontText, string backText,
            string? example = null, string? mediaUrl = null);

        Task<Card> UpdateCardAsync(Guid cardId, Guid userId, string frontText, string backText,
            string? example = null, string? mediaUrl = null, CardDifficulty difficulty = CardDifficulty.Normal);

        Task DeleteCardAsync(Guid cardId, Guid userId);

        Task<IEnumerable<Card>> GetCardsByDeckAsync(Guid deckId, Guid userId);
        
        Task<Card?> GetCardByIdAsync(Guid cardId, Guid userId);

        Task MoveCardToDeckAsync(Guid cardId, Guid targetDeckId, Guid userId);

        Task ChangeCardDifficultyAsync(Guid cardId, CardDifficulty difficulty, Guid userId = default);

        Task<IEnumerable<Card>> SearchCardsInDeckAsync(Guid deckId, string searchTerm, Guid userId = default);

        Task<int> GetCardCountInDeckAsync(Guid deckId, Guid userId = default);
    }
}
