using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using StudyDeck.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace StudyDeck.Infrastructure.Repositories
{
    public class CardRepository : EfRepository<Card>, ICardRepository
    {
        public CardRepository(AppDbContext context) : base(context) { }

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
    }
}
