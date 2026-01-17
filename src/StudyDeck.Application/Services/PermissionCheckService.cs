using StudyDeck.Application.Interfaces;
using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Services
{
    public class PermissionCheckService : IPermissionCheckService
    {
        private readonly IDeckShareRepository _deckShareRepository;

        public PermissionCheckService(IDeckShareRepository deckShareRepository)
        {
            _deckShareRepository = deckShareRepository;
        }

        public async Task<bool> HasAccessAsync(Guid deckId, Guid userId, DeckPermission? minPermission = null)
        {
            return await _deckShareRepository.ExistsAny(ds => HasUserAccessToDeck(ds, deckId, userId, minPermission));
        }

        private static bool HasUserAccessToDeck(DeckShare deckShare, Guid deckId, Guid userId, DeckPermission? minPermission = null)
        {
            return deckShare.DeckId == deckId
                && deckShare.SharedWithUserId == userId
                && (minPermission == null || deckShare.Permission >= minPermission.Value);
        }
    }
}
