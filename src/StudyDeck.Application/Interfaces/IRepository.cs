using System.Linq.Expressions;

namespace StudyDeck.Application.Interfaces
{
    public interface IRepository<T> where T : class
    {
        Task<IEnumerable<T>> ListAsync(CancellationToken cancellationToken = default); 
        
        Task<IEnumerable<T>> FindAsync(Expression<Func<T, bool>> predicate, CancellationToken cancellationToken = default);
        
        Task AddAsync(T entity, CancellationToken cancellationToken = default);
        
        Task UpdateAsync(T entity);
        
        Task RemoveAsync(T entity);
        
        Task<int> CountAsync(CancellationToken cancellationToken = default);
    }
}
