using StudyDeck.Domain.Entities;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace StudyDeck.Application.Interfaces
{
    public interface IPermissionCheckService
    {
        public Task<bool> HasAccessAsync(Guid deckId, Guid userId, DeckPermission? minPermission = null);
    }
}
