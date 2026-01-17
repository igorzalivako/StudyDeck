using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;

namespace StudyDeck.Application.Services
{
    public class ShareService : IShareService
    {
        private readonly IDeckRepository _deckRepository;
        private readonly IUserRepository _userRepository;
        private readonly IDeckShareRepository _deckShareRepository;
        private readonly IPermissionCheckService _permissionCheckService;

        public ShareService(IDeckRepository deckRepository, IUserRepository userRepository, IDeckShareRepository deckSharedRepository, IPermissionCheckService permissionCheckService)
        {
            _deckRepository = deckRepository;
            _userRepository = userRepository;
            _deckShareRepository = deckSharedRepository;
            _permissionCheckService = permissionCheckService;
        }

        public async Task ShareDeckWithUserAsync(Guid deckId, Guid targetUserId, DeckPermission permission, Guid ownerId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId) ?? throw new ArgumentException("Deck not found", nameof(deckId));

            if (deck.OwnerId != ownerId)
            {
                throw new UnauthorizedAccessException("Only deck owner can share the deck");
            }

            var targetUser = await _userRepository.GetByPredicate(u => u.Id == targetUserId) 
                ?? throw new ArgumentException("Target user not found", nameof(targetUserId));

            if (targetUserId == ownerId)
            {
                throw new ArgumentException("Cannot share deck with yourself");
            }

            var existingShare = await _deckShareRepository.GetFirstByPredicate(sh => sh.DeckId == deckId && sh.Deck!.OwnerId == targetUserId);
            if (existingShare != null)
            {
                throw new InvalidOperationException("Deck is already shared with this user");
            }

            var deckShare = new DeckShare(deckId, targetUserId, permission);

            await _deckShareRepository.AddAsync(deckShare);
        }

        public async Task UpdateSharePermissionAsync(Guid deckId, Guid targetUserId, DeckPermission newPermission, Guid ownerId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null || deck.OwnerId != ownerId)
            {
                throw new UnauthorizedAccessException("Only deck owner can update share permissions");
            }

            var deckShare = await _deckShareRepository.GetFirstByPredicate(sh => sh.DeckId == deckId && sh.Deck!.OwnerId == targetUserId);
            if (deckShare == null)
            {
                throw new ArgumentException("Deck is not shared with this user");
            }

            // 3. Обновляем права
            deckShare.Permission = newPermission;

            await _deckShareRepository.UpdateAsync(deckShare);
        }

        public async Task RemoveShareAsync(Guid deckId, Guid targetUserId, Guid ownerId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null || deck.OwnerId != ownerId)
            {
                throw new UnauthorizedAccessException("Only deck owner can remove shares");
            }

            await _deckShareRepository.DeleteByPredicate(ds => ds.DeckId == deckId && ds.Deck.OwnerId == targetUserId);
        }

        public async Task MakeDeckPublicAsync(Guid deckId, Guid ownerId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null || deck.OwnerId != ownerId)
            {
                throw new UnauthorizedAccessException("Only deck owner can make deck public");
            }

            if (!deck.IsPublic)
            {
                deck.Update(deck.Title, deck.Description, true);
                await _deckRepository.UpdateAsync(deck);
            }
        }

        public async Task MakeDeckPrivateAsync(Guid deckId, Guid ownerId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null || deck.OwnerId != ownerId)
            {
                throw new UnauthorizedAccessException("Only deck owner can make deck private");
            }

            if (deck.IsPublic)
            {
                deck.Update(deck.Title, deck.Description, false);
                await _deckRepository.UpdateAsync(deck);
            }
        }

        public async Task<bool> CanUserAccessDeckAsync(Guid deckId, Guid userId)
        {
            Deck? deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null)
            {
                return false;
            }

            if (deck.OwnerId == userId)
            {
                return true;
            }

            if (deck.IsPublic)
            {
                return true;
            }

            return await _permissionCheckService.HasAccessAsync(deckId, userId, DeckPermission.Read);
        }

        public async Task<bool> CanUserEditDeckAsync(Guid deckId, Guid userId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null)
            {
                return false;
            }
            
            if (deck.OwnerId == userId) return true;

            return await _permissionCheckService.HasAccessAsync(deckId, userId, DeckPermission.Edit);
        }

        public async Task<IEnumerable<DeckShare>> GetDeckSharesAsync(Guid deckId, Guid userId)
        {
            var deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck == null || deck.OwnerId != userId)
            {
                throw new UnauthorizedAccessException("Only deck owner can view shares");
            }

            var shares = await _deckShareRepository.GetAllByPredicate(ds => ds.DeckId == deckId);
            return shares;
        }

        public async Task<IEnumerable<DeckShare>> GetSharedWithMeAsync(Guid userId)
        {
            return await _deckShareRepository.GetAllByPredicate(ds => ds.SharedWithUserId == userId);
        }

        public async Task<DeckShare?> GetShareInfoAsync(Guid deckId, Guid targetUserId)
        {
            return await _deckShareRepository.GetFirstByPredicate(ds => ds.DeckId == deckId && ds.SharedWithUserId == targetUserId);
        }
    }
}
