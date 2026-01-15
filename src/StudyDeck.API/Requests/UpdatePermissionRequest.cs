using StudyDeck.Domain.Entities;
using System.ComponentModel.DataAnnotations;

namespace StudyDeck.API.Requests
{
    public class UpdatePermissionRequest
    {
        [Required]
        public DeckPermission NewPermission { get; set; }
    }
}
