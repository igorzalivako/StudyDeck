using Microsoft.EntityFrameworkCore;
using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using System.Linq.Expressions;

namespace StudyDeck.Infrastructure.Data
{
    public class UserRepository : EfRepository<User>, IUserRepository
    {
        public UserRepository(AppDbContext context) : base(context)
        {
        }

        public async Task<bool> ExistsByEmailAsync(string email)
        {
            return await _dbSet.AnyAsync(u => u.Email.ToLower() == email.ToLower());
        }

        public async Task<User?> GetByPredicate(Expression<Func<User, bool>> predicate)
        {
            return await _dbSet.FirstOrDefaultAsync(predicate);           
        }

        public async Task<User?> GetByIdWithDecksAsync(Guid userId)
        {
            return await _dbSet.Where(u => u.Id == userId).Include(u => u.Decks).FirstAsync();
        }
    }
}
