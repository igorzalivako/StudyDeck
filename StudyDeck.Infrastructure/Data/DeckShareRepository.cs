using Microsoft.EntityFrameworkCore;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;

namespace StudyDeck.Infrastructure.Data
{
    public class DeckShareRepository : EfRepository<DeckShare>, IDeckShareRepository
    {
        public DeckShareRepository(AppDbContext context) : base(context)
        {
        }

        public async Task DeleteByPredicate(Predicate<DeckShare> predicate)
        {
            await _dbSet.Where(ds => predicate(ds)).ExecuteDeleteAsync();
        }

        public async Task<bool> ExistsAny(Predicate<DeckShare> predicate)
        {
            return await _dbSet.AnyAsync(ds => predicate(ds));
        }

        public async Task<IEnumerable<DeckShare>> GetAllByPredicate(Predicate<DeckShare> predicate)
        {
            return await _dbSet.Where(ds => predicate(ds)).ToListAsync();
        }

        public async Task<DeckShare?> GetFirstByPredicate(Predicate<DeckShare> predicate)
        {
            return await _dbSet.FirstOrDefaultAsync(ds => predicate(ds));
        }
    }
}
