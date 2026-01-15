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

        public CardService(
            ICardRepository cardRepository,
            IDeckRepository deckRepository)
        {
            _cardRepository = cardRepository;
            _deckRepository = deckRepository;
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
            var deck = await _deckRepository.GetByIdWithCardsAsync(deckId);
            if (deck == null)
                throw new DeckNotFoundException($"Deck with id {deckId} not found");

            // TODO: проверить, что пользователь может редактировать колоду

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
            var card = await _cardRepository.GetByIdWithDeckAsync(cardId);
            if (card == null)
            {
                throw new CardNotFoundException($"Card with id {cardId} not found");
            }

            // TODO: убедиться, что пользователь может редактировать колоду

            card.UpdateContent(frontText, backText, example, mediaUrl, difficulty);

            await _cardRepository.UpdateAsync(card);

            return card;
        }

        public async Task DeleteCardAsync(Guid cardId, Guid userId = default)
        {
            var card = await _cardRepository.GetByIdWithDeckAsync(cardId);
            if (card == null)
            {
                throw new CardNotFoundException($"Card with id {cardId} not found");
            }

            // TODO: убедиться, что пользователь может редактировать колоду

            // 2. Удаление
            await _cardRepository.RemoveAsync(card);
        }

        public async Task<Card?> GetCardByIdAsync(Guid cardId, Guid userId = default)
        {
            var card = await _cardRepository.GetByIdWithDeckAsync(cardId);

            if (card == null) return null;

            // TODO: убедиться, что пользователь может редактировать колоду

            return card;
        }

        public async Task<IEnumerable<Card>> GetCardsByDeckAsync(Guid deckId, Guid userId = default)
        {
            // TODO: убедиться, что пользователь может редактировать колоду

            return await _cardRepository.GetByDeckIdAsync(deckId);
        }

        public async Task MoveCardToDeckAsync(Guid cardId, Guid targetDeckId, Guid userId)
        {
            var card = await _cardRepository.GetByIdWithDeckAsync(cardId);
            if (card == null)
                throw new CardNotFoundException($"Card with id {cardId} not found");

            // TODO: убедиться, что пользователь может редактировать колоду (исходную и целевую)

            // 3. Проверка что целевая колода существует
            var targetDeck = await _deckRepository.GetByIdAsync(targetDeckId);
            if (targetDeck == null)
                throw new DeckNotFoundException($"Target deck with id {targetDeckId} not found");

            // 4. Перемещение
            card.DeckId = targetDeckId;

            // 5. Сохранение
            await _cardRepository.UpdateAsync(card);
        }

        public async Task ChangeCardDifficultyAsync(Guid cardId, CardDifficulty difficulty, Guid userId = default)
        {
            var card = await GetCardByIdAsync(cardId, userId);
            if (card == null)
                throw new CardNotFoundException($"Card with id {cardId} not found");

            card.Difficulty = difficulty;

            await _cardRepository.UpdateAsync(card);
        }

        public async Task<IEnumerable<Card>> SearchCardsInDeckAsync(Guid deckId, string searchTerm, Guid userId = default)
        {
            // TODO: убедиться, что пользователь может просматривать колоду (исходную и целевую)

            if (string.IsNullOrWhiteSpace(searchTerm))
            {
                return await GetCardsByDeckAsync(deckId, userId);
            }

            return await SearchCardsInDeckAsync(deckId, searchTerm, userId);
        }

        public async Task<int> GetCardCountInDeckAsync(Guid deckId, Guid userId = default)
        {
            // TODO: убедиться, что пользователь может просматривать колоду

            return await _deckRepository.GetCardsCountAsync(deckId);
        }
    }
}
