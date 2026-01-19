using StudyDeck.Domain.Entities;
using System.Linq.Expressions;

namespace StudyDeck.Application.Interfaces
{
    public interface IUserRepository : IRepository<User>
    {

        Task<bool> ExistsByEmailAsync(string email);

        Task<User?> GetByIdWithDecksAsync(Guid userId);

        Task<User?> GetByPredicate(Expression<Func<User, bool>> predicate);
    }
}