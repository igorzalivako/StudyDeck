using Microsoft.EntityFrameworkCore;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;

namespace StudyDeck.Infrastructure.Data
{
    public class ReviewRepository : EfRepository<Review>, IReviewRepository
    {
        public ReviewRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<Review?> GetUserReviewForCardAsync(Guid userId, Guid cardId)
        {
            return await _dbSet
                .Where(r => r.CardId == cardId && r.UserId == userId)
                .FirstOrDefaultAsync();
        }

        public async Task<IEnumerable<Review>> GetUserReviewsForDeckAsync(Guid userId, Guid deckId)
        {
            return await _dbSet
                .Where(r => r.UserId == userId && r.Card!.DeckId == deckId)
                .ToListAsync();
        }
    }
}