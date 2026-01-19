using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Interfaces
{
    public interface IDeckShareRepository : IRepository<DeckShare>
    {
        Task<DeckShare?> GetFirstByPredicate(Expression<Func<DeckShare, bool>> predicate);

        Task<IEnumerable<DeckShare>> GetAllByPredicate(Expression<Func<DeckShare, bool>> predicate);

        Task DeleteByPredicate(Expression<Func<DeckShare, bool>> predicate);

        Task<bool> ExistsAny(Expression<Func<DeckShare, bool>> predicate);
    }
}
