using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Services
{
    public class DeckService : IDeckService
    {
        private readonly IDeckRepository _deckRepository;
        private readonly IUserRepository _userRepository;
        private readonly IPermissionCheckService _permissionCheckService;

        public DeckService(IDeckRepository deckRepository, IUserRepository userRepository, IPermissionCheckService permissionCheckService)
        {
            _deckRepository = deckRepository;
            _userRepository = userRepository;
            _permissionCheckService = permissionCheckService;
        }

        public async Task<Deck> CreateDeckAsync(string title, string? description, bool isPublic, Guid userId)
        {
            var user = await _userRepository.GetByIdWithDecksAsync(userId) 
                ?? throw new ArgumentException($"User with id {userId} not found", nameof(userId));
            var deck = new Deck(userId, title, description, isPublic);

            await _deckRepository.AddAsync(deck);

            return deck;
        }

        public async Task<Deck> UpdateDeckAsync(Guid deckId, string title, string? description, bool isPublic, Guid userId)
        {
            var deck = await GetDeckWithOwnershipCheckAsync(deckId, userId);

            deck.Update(title, description, isPublic);

            await _deckRepository.UpdateAsync(deck);

            return deck;
        }

        public async Task DeleteDeckAsync(Guid deckId, Guid userId)
        {
            var deck = await GetDeckWithOwnershipCheckAsync(deckId, userId);

            await _deckRepository.RemoveAsync(deck);
        }

        public async Task<Deck?> GetDeckByIdAsync(Guid deckId, Guid userId)
        {
            Deck? deck;
            deck = await _deckRepository.GetByIdWithCardsAsync(deckId);

            if (deck == null)
            {
                return null;
            }

            if (!await CanUserAccessDeckAsync(deck, userId))
            {
                throw new UnauthorizedAccessException($"User doesn't have access to deck {deckId}");
            }

            return deck;
        }

        public async Task<List<Deck>> GetUserDecksAsync(Guid userId, int page = 1, int pageSize = 20)
        {
            ValidatePaginationParameters(page, pageSize);

            var decks = await _deckRepository.GetUserDecksAsync(userId, page, pageSize);

            return decks;
        }

        public async Task<List<Deck>> GetPublicDecksAsync(int page = 1, int pageSize = 20)
        {
            ValidatePaginationParameters(page, pageSize);

            var decks = await _deckRepository.GetPublicDecksAsync(page, pageSize);

            return decks;
        }

        public async Task<int> GetDeckCardCountAsync(Guid deckId)
        {
            var count = await _deckRepository.GetCardsCountAsync(deckId);
            return count;
        }

        private async Task<Deck> GetDeckWithOwnershipCheckAsync(Guid deckId, Guid userId)
        {
            var deck = await _deckRepository.GetByIdWithCardsAsync(deckId) ?? throw new KeyNotFoundException($"Deck with id {deckId} not found");
            if (deck.OwnerId != userId)
            {
                throw new UnauthorizedAccessException($"User is not the owner of deck {deckId}");
            }

            return deck;
        }

        public async Task<bool> IsDeckOwnerAsync(Guid deckId, Guid userId)
        {
            var deck = await _deckRepository.GetByIdWithCardsAsync(deckId);
            if (deck == null)
            {
                return false;
            }
            return deck.OwnerId == userId;
        }

        private async Task<bool> CanUserAccessDeckAsync(Deck deck, Guid userId)
        {
            if (deck.OwnerId == userId)
            {
                return true;
            }

            if (deck.IsPublic)
            {
                return true;
            }

            
            var hasShare = await _permissionCheckService.HasAccessAsync(deck.Id, userId);
            return hasShare;

        }

        private void ValidatePaginationParameters(int page, int pageSize)
        {
            if (page < 1)
            {
                throw new ArgumentException("Page must be greater than 0", nameof(page));
            }
            if (pageSize < 1 || pageSize > 100)
            {
                throw new ArgumentException("PageSize must be between 1 and 100", nameof(pageSize));
            }
        }
    }
}