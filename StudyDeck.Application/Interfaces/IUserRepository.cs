using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Interfaces
{
    public interface IUserRepository : IRepository<User>
    {

        Task<bool> ExistsByEmailAsync(string email);

        Task<User?> GetByIdWithDecksAsync(Guid userId);

        Task<User?> GetByPredicate(Predicate<User> predicate);
    }
}