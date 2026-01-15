using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Interfaces
{
    public interface IShareService
    {
        Task ShareDeckWithUserAsync(Guid deckId, Guid targetUserId, DeckPermission permission, Guid ownerId);

        Task UpdateSharePermissionAsync(Guid deckId, Guid targetUserId, DeckPermission newPermission, Guid ownerId);

        Task RemoveShareAsync(Guid deckId, Guid targetUserId, Guid ownerId);

        Task MakeDeckPublicAsync(Guid deckId, Guid ownerId);

        Task MakeDeckPrivateAsync(Guid deckId, Guid ownerId);

        Task<bool> CanUserAccessDeckAsync(Guid deckId, Guid userId);

        Task<bool> CanUserEditDeckAsync(Guid deckId, Guid userId);

        Task<IEnumerable<DeckShare>> GetDeckSharesAsync(Guid deckId, Guid userId);

        Task<IEnumerable<DeckShare>> GetSharedWithMeAsync(Guid userId);

        Task<DeckShare?> GetShareInfoAsync(Guid deckId, Guid targetUserId);
    }
}
