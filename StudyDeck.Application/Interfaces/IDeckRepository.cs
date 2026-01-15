using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Interfaces
{
    public interface IDeckRepository : IRepository<Deck>
    {
        Task<List<Deck>> GetUserDecksAsync(Guid userId, int page, int pageSize);
        
        Task<List<Deck>> GetPublicDecksAsync(int page, int pageSize);
        
        Task<int> GetCardsCountAsync(Guid deckId);

        Task<int> GetTotalUserDecksCountAsync(Guid userId);
        
        Task<int> GetTotalPublicDecksCountAsync();

        Task<Deck?> GetByIdWithCardsAsync(Guid deckId);

        Task<Deck?> GetByIdAsync(Guid deckId);
    }
}
