using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Interfaces
{
    public interface IReviewRepository : IRepository<Review>
    {
        Task<Review?> GetUserReviewForCardAsync(Guid userId, Guid cardId);

        Task<IEnumerable<Review>> GetUserReviewsForDeckAsync(Guid userId, Guid deckId);
    }
}
