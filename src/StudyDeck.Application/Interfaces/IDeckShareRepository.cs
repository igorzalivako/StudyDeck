using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Interfaces
{
    public interface IDeckShareRepository : IRepository<DeckShare>
    {
        Task<DeckShare?> GetFirstByPredicate(Predicate<DeckShare> predicate);

        Task<IEnumerable<DeckShare>> GetAllByPredicate(Predicate<DeckShare> predicate);

        Task DeleteByPredicate(Predicate<DeckShare> predicate);

        Task<bool> ExistsAny(Predicate<DeckShare> predicate);
    }
}
