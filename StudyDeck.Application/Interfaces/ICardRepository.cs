using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Interfaces
{
    public interface ICardRepository : IRepository<Card>
    {
        Task<Card?> GetByIdAsync(Guid id, CancellationToken cancellation = default);

        Task<IEnumerable<Card>> GetByDeckIdAsync(Guid deckId, CancellationToken cancellationToken = default);
        
        Task<Card?> GetWithReviewsAsync(Guid cardId, CancellationToken cancellationToken = default);

        Task<Card?> GetByIdWithDeckAsync(Guid id, CancellationToken cancellationToken = default);

        Task<IEnumerable<Card>> SearchCardsInDeckAsync(Guid deckId, string searchTerm, Guid userId = default);

        Task<Card?> GetByIdWithReviewsAsync(Guid cardId);
        Task<IEnumerable<Card>> GetByDeckIdWithReviewsAsync(Guid deckId);
    }
}

