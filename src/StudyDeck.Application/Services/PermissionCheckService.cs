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
        private readonly IDeckRepository _deckRepository;

        public PermissionCheckService(IDeckShareRepository deckShareRepository, IDeckRepository deckRepository)
        {
            _deckShareRepository = deckShareRepository;
            _deckRepository = deckRepository;
        }

        public async Task<bool> HasAccessAsync(Guid deckId, Guid userId, DeckPermission? minPermission = null)
        {
            Deck? deck = await _deckRepository.GetByIdAsync(deckId);
            if (deck != null)
            {
                if (deck.OwnerId == userId)
                {
                    return true;
                }
                else if (deck.IsPublic && minPermission <= DeckPermission.Read)
                {
                    return true;
                }
            }

            return await _deckShareRepository.ExistsAny(ds => ds.DeckId == deckId
                && ds.SharedWithUserId == userId
                && (minPermission == null || ds.Permission >= minPermission.Value));
        }
    }
}
