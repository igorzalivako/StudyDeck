using Microsoft.EntityFrameworkCore;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using System.Linq.Expressions;

namespace StudyDeck.Infrastructure.Data
{
    public class DeckShareRepository : EfRepository<DeckShare>, IDeckShareRepository
    {
        public DeckShareRepository(AppDbContext context) : base(context)
        {
        }

        public async Task DeleteByPredicate(Expression<Func<DeckShare, bool>> predicate)
        {
            await _dbSet.Where(predicate).ExecuteDeleteAsync();
        }

        public async Task<bool> ExistsAny(Expression<Func<DeckShare, bool>> predicate)
        {
            return await _dbSet.AnyAsync(predicate);
        }

        public async Task<IEnumerable<DeckShare>> GetAllByPredicate(Expression<Func<DeckShare, bool>> predicate)
        {
            return await _dbSet.Where(predicate).ToListAsync();
        }

        public async Task<DeckShare?> GetFirstByPredicate(Expression<Func<DeckShare, bool>> predicate)
        {
            return await _dbSet.FirstOrDefaultAsync(predicate);
        }
    }
}
