using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Interfaces
{
    public interface IDeckService
    {
        Task<Deck> CreateDeckAsync(string title, string? description, bool isPublic, Guid userId);
        
        Task<Deck> UpdateDeckAsync(Guid deckId, string title, string? description, bool isPublic, Guid userId);
        
        Task DeleteDeckAsync(Guid deckId, Guid userId);

        Task<Deck?> GetDeckByIdAsync(Guid deckId, Guid userId);
        
        Task<List<Deck>> GetUserDecksAsync(Guid userId, int page = 1, int pageSize = 20);
        
        Task<List<Deck>> GetPublicDecksAsync(int page = 1, int pageSize = 20);

        Task<int> GetDeckCardCountAsync(Guid deckId);
        
        Task<bool> IsDeckOwnerAsync(Guid deckId, Guid userId);
    }
}
