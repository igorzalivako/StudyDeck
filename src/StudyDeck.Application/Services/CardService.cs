using StudyDeck.Application.Exceptions;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Services
{
    public class CardService : ICardService
    {
        private readonly ICardRepository _cardRepository;
        private readonly IDeckRepository _deckRepository;
        private readonly IPermissionCheckService _permissionCheckService;

        public CardService(
            ICardRepository cardRepository,
            IDeckRepository deckRepository,
            IPermissionCheckService permissionCheckService)
        {
            _cardRepository = cardRepository;
            _deckRepository = deckRepository;
            _permissionCheckService = permissionCheckService;
        }

        public async Task<Card> CreateCardAsync(
            Guid deckId, 
            Guid userId,
            string frontText,
            string backText,
            string? example = null,
            string? mediaUrl = null
            )
        {
            _ = await _deckRepository.GetByIdWithCardsAsync(deckId)
                ?? throw new DeckNotFoundException($"Deck with id {deckId} not found");

            bool canUserEditDeck = await _permissionCheckService.HasAccessAsync(deckId, userId, DeckPermission.Edit);

            if (!canUserEditDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {deckId}");
            }

            var card = new Card(deckId, frontText, backText, example, mediaUrl);

            await _cardRepository.AddAsync(card);

            return card;
        }

        public async Task<Card> UpdateCardAsync(
            Guid cardId, 
            Guid userId,
            string frontText,
            string backText,
            string? example = null,
            string? mediaUrl = null,
            CardDifficulty difficulty = CardDifficulty.Normal
            )
        {
            Card? card = await _cardRepository.GetByIdWithDeckAsync(cardId) 
                ?? throw new CardNotFoundException($"Card with id {cardId} not found");

            bool canUserEditDeck = await _permissionCheckService.HasAccessAsync(card.DeckId, userId, DeckPermission.Edit);

            if (!canUserEditDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {card.DeckId}");
            }

            card.UpdateContent(frontText, backText, example, mediaUrl, difficulty);

            await _cardRepository.UpdateAsync(card);

            return card;
        }

        public async Task DeleteCardAsync(Guid cardId, Guid userId = default)
        {
            Card card = await _cardRepository.GetByIdWithDeckAsync(cardId) 
                ?? throw new CardNotFoundException($"Card with id {cardId} not found");
            
            bool canUserEditDeck = await _permissionCheckService.HasAccessAsync(card.DeckId, userId, DeckPermission.Edit);

            if (!canUserEditDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {card.DeckId}");
            }

            await _cardRepository.RemoveAsync(card);
        }

        public async Task<Card?> GetCardByIdAsync(Guid cardId, Guid userId = default)
        {
            var card = await _cardRepository.GetByIdWithDeckAsync(cardId);

            if (card == null)
            {
                return null;
            }

            bool canUserReadDeck = await _permissionCheckService.HasAccessAsync(card.DeckId, userId, DeckPermission.Read);

            if (!canUserReadDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot access deck {card.DeckId}");
            }

            return card;
        }

        public async Task<IEnumerable<Card>> GetCardsByDeckAsync(Guid deckId, Guid userId = default)
        {
            bool canUserReadDeck = await _permissionCheckService.HasAccessAsync(deckId, userId, DeckPermission.Read);

            if (!canUserReadDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot access deck {deckId}");
            }

            return await _cardRepository.GetByDeckIdAsync(deckId);
        }

        public async Task MoveCardToDeckAsync(Guid cardId, Guid targetDeckId, Guid userId)
        {
            var card = await _cardRepository.GetByIdWithDeckAsync(cardId) 
                ?? throw new CardNotFoundException($"Card with id {cardId} not found");

            bool canUserEditDeck = await _permissionCheckService.HasAccessAsync(card.DeckId, userId, DeckPermission.Edit);

            if (!canUserEditDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {card.DeckId}");
            }

            bool canUserEditTargetDeck = await _permissionCheckService.HasAccessAsync(targetDeckId, userId, DeckPermission.Edit);

            if (!canUserEditTargetDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {targetDeckId}");
            }

            _ = await _deckRepository.GetByIdAsync(targetDeckId)
                ?? throw new DeckNotFoundException($"Target deck with id {targetDeckId} not found");

            card.DeckId = targetDeckId;

            await _cardRepository.UpdateAsync(card);
        }

        public async Task ChangeCardDifficultyAsync(Guid cardId, CardDifficulty difficulty, Guid userId = default)
        {
            var card = await GetCardByIdAsync(cardId, userId) 
                ?? throw new CardNotFoundException($"Card with id {cardId} not found");

            bool canUserEditDeck = await _permissionCheckService.HasAccessAsync(card.DeckId, userId, DeckPermission.Edit);

            if (!canUserEditDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {card.DeckId}");
            }

            card.Difficulty = difficulty;

            await _cardRepository.UpdateAsync(card);
        }

        public async Task<IEnumerable<Card>> SearchCardsInDeckAsync(Guid deckId, string searchTerm, Guid userId = default)
        {

            if (string.IsNullOrWhiteSpace(searchTerm))
            {
                return await GetCardsByDeckAsync(deckId, userId);
            }

            bool canUserReadDeck = await _permissionCheckService.HasAccessAsync(deckId, userId, DeckPermission.Read);

            if (!canUserReadDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {deckId}");
            }

            return await SearchCardsInDeckAsync(deckId, searchTerm, userId);
        }

        public async Task<int> GetCardCountInDeckAsync(Guid deckId, Guid userId = default)
        {
            bool canUserReadDeck = await _permissionCheckService.HasAccessAsync(deckId, userId, DeckPermission.Read);

            if (!canUserReadDeck)
            {
                throw new UnauthorizedAccessException($"User {userId} cannot edit deck {deckId}");
            }

            return await _deckRepository.GetCardsCountAsync(deckId);
        }
    }
}
