using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Interfaces
{
    public interface IStudyService
    {
        Task StartStudySession(Guid deckId, Guid userId);

        Task<Card?> GetNextCardForReview(Guid deckId, Guid userId);

        Task SubmitReview(Guid cardId, int quality, Guid userId);

        Task<List<Card>> GetDueCards(Guid deckId, Guid userId);

        Task<List<Card>> GetNewCards(Guid deckId, Guid userId, int limit = 10);

        Task ResetDeckProgress(Guid deckId, Guid userId);

        Task<Review?> GetCardReview(Guid cardId, Guid userId);
    }
}
