using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using StudyDeck.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace StudyDeck.Infrastructure.Repositories
{
    public class CardRepository : EfRepository<Card>, ICardRepository
    {
        public CardRepository(AppDbContext context) : base(context) { }

        public async Task<Card?> GetByIdAsync(Guid cardId, CancellationToken cancellation = default)
        {
            return await _dbSet.Where(c => c.Id == cardId).FirstOrDefaultAsync(cancellation);
        }

        public async Task<IEnumerable<Card>> GetByDeckIdAsync(Guid deckId, CancellationToken cancellationToken = default)
        {
            return await _dbSet
                .Where(c => c.DeckId == deckId)
                .ToListAsync(cancellationToken);
        }

        public async Task<Card?> GetWithReviewsAsync(Guid cardId, CancellationToken cancellationToken = default)
        {
            return await _dbSet
                .Include(c => c.Reviews)
                .FirstOrDefaultAsync(c => c.Id == cardId, cancellationToken);
        }

        public async Task<Card?> GetByIdWithDeckAsync(Guid cardId, CancellationToken cancellationToken = default)
        {
            return await _dbSet
                .Where(c => c.Id == cardId)
                .Include(c => c.Deck)
                .FirstOrDefaultAsync(cancellationToken);
        }

        public async Task<IEnumerable<Card>> SearchCardsInDeckAsync(Guid deckId, string searchTerm, Guid userId = default)
        {
            return await _dbSet
                .Where(c => (c.FrontText.Contains(searchTerm) ||
                           c.BackText.Contains(searchTerm) ||
                           (c.Example != null && c.Example.Contains(searchTerm)))
                           && (c.DeckId == deckId) && (c.Deck!.OwnerId == userId || userId == default))
                .OrderBy(c => c.CreatedAt)
                .ToListAsync();
        }

        public async Task<Card?> GetByIdWithReviewsAsync(Guid cardId)
        {
            return await _dbSet
                .Where(c => c.Id == cardId)
                .Include(c => c.Reviews)
                .FirstOrDefaultAsync();
        }

        public async Task<IEnumerable<Card>> GetByDeckIdWithReviewsAsync(Guid deckId)
        {
            return await _dbSet
                .Where(c => c.DeckId == deckId)
                .Include(c => c.Reviews)
                .ToListAsync();
        }
    }
}
